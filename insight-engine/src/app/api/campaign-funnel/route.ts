/**
 * POST /api/campaign-funnel
 * Returns per-model campaign funnel:
 *   - uniqueLeads: distinct (userId, modelSlugName) pairs from lms_leads
 *   - deliveredLeads: successful campaign deliveries from lms_leads_campaign_v4 (success=true)
 *   - deliveredPct: deliveredLeads / uniqueLeads × 100
 *
 * Accepts optional filters: { startDate, endDate, campaign }
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

interface FunnelRow {
  modelName: string;
  modelSlugName: string;
  uniqueLeads: number;
  deliveredLeads: number;
  deliveredPct: string;
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { startDate, endDate, campaign } = body as {
    startDate?: string;
    endDate?: string;
    campaign?: string;
  };

  try {
  const db = await getDb();

  // ── Build date filter ──────────────────────────────────────────────────────
  const dateFilter: Record<string, unknown> = {};
  if (startDate) dateFilter.$gte = new Date(startDate);
  if (endDate) dateFilter.$lt = new Date(endDate);
  const hasDateFilter = Object.keys(dateFilter).length > 0;

  // ── 1. Unique leads per model from lms_leads ───────────────────────────────
  // "Unique lead" = distinct (userId, modelSlugName) combination
  const leadsMatch: Record<string, unknown> = {};
  if (hasDateFilter) leadsMatch.createdDate = dateFilter;

  const uniqueLeadsPipeline = [
    { $match: leadsMatch },
    {
      $group: {
        _id: { userId: "$userId", modelSlugName: "$modelSlugName" },
        modelName: { $first: "$modelName" },
        modelSlugName: { $first: "$modelSlugName" },
      },
    },
    {
      $group: {
        _id: "$_id.modelSlugName",
        modelName: { $first: "$modelName" },
        uniqueLeads: { $sum: 1 },
      },
    },
  ];

  // ── 2. Delivered leads per model from lms_leads_campaign_v4 ───────────────
  const campaignMatch: Record<string, unknown> = { success: true };
  if (hasDateFilter) campaignMatch.createdDate = dateFilter;
  if (campaign) campaignMatch.campaign = { $regex: campaign, $options: "i" };

  const deliveredPipeline = [
    { $match: campaignMatch },
    {
      $group: {
        _id: "$modelSlugName",
        deliveredLeads: { $sum: 1 },
      },
    },
  ];

  // Run both in parallel
  const [uniqueLeadsRaw, deliveredRaw] = await Promise.all([
    db
      .collection("lms_leads")
      .aggregate(uniqueLeadsPipeline, { allowDiskUse: false, maxTimeMS: 30000 })
      .toArray(),
    db
      .collection("lms_leads_campaign_v4")
      .aggregate(deliveredPipeline, { allowDiskUse: false, maxTimeMS: 30000 })
      .toArray(),
  ]);

  // ── 3. Join by modelSlugName ───────────────────────────────────────────────
  const deliveredMap = new Map<string, number>(
    deliveredRaw.map((d) => [d._id as string, d.deliveredLeads as number])
  );

  const rows: FunnelRow[] = uniqueLeadsRaw
    .map((u) => {
      const slug = u._id as string;
      const uniqueLeads = u.uniqueLeads as number;
      const deliveredLeads = deliveredMap.get(slug) ?? 0;
      const deliveredPct =
        uniqueLeads > 0
          ? ((deliveredLeads / uniqueLeads) * 100).toFixed(1) + "%"
          : "0.0%";
      return {
        modelName: (u.modelName as string) || slug || "Unknown",
        modelSlugName: slug,
        uniqueLeads,
        deliveredLeads,
        deliveredPct,
      };
    })
    .sort((a, b) => b.uniqueLeads - a.uniqueLeads);

  const totalUnique = rows.reduce((s, r) => s + r.uniqueLeads, 0);
  const totalDelivered = rows.reduce((s, r) => s + r.deliveredLeads, 0);
  const overallPct =
    totalUnique > 0
      ? ((totalDelivered / totalUnique) * 100).toFixed(1) + "%"
      : "0.0%";

  return NextResponse.json({
    rows,
    totals: { uniqueLeads: totalUnique, deliveredLeads: totalDelivered, deliveredPct: overallPct },
    meta: { rowCount: rows.length },
  });
  } catch (err: unknown) {
    console.error("[/api/campaign-funnel] error:", err);
    const message = err instanceof Error ? err.message : "An error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
