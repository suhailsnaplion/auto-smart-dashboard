/**
 * GET /api/dashboards/whatsapp-performance
 *
 * Returns WhatsApp lead analytics:
 * 1. Month-on-month totals (last 6 months) stacked by source sub-type
 * 2. Month-on-month totals stacked by medium/channel category
 * 3. Model-wise WhatsApp lead distribution (last 6 months)
 *
 * WhatsApp source values: whatsapp, WhatsApp, whatsapp_similar_vehicles_offers, WhatsApp_similar_vehicles_offers
 * Medium values: chatbot*, automated_retargetting, user_initiated*, cross_sell_whatsapp, growthArc, etc.
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

// ── Normalise source sub-type ──────────────────────────────────────────────
function normalizeSource(src: string): string {
  const s = (src ?? "").toLowerCase();
  if (s.includes("similar_vehicles") || s.includes("similar vehicles"))
    return "Similar Vehicle Offers";
  return "Direct WhatsApp";
}

// ── Normalise medium/channel ───────────────────────────────────────────────
function normalizeMedium(m: string): string {
  const s = (m ?? "").toLowerCase().trim();
  if (!s) return "Unknown";
  if (s.startsWith("user_initiated")) return "User Initiated";
  if (s.startsWith("chatbot")) return "Chatbot";
  if (s === "automated_retargetting" || s === "automated_retargeting") return "Automated Retargeting";
  if (s === "cross_sell_whatsapp") return "Cross Sell";
  if (s === "growtharc") return "GrowthArc";
  if (s === "whatsapp_msg" || s === "whatsapp_message") return "WhatsApp Broadcast";
  if (s === "launch_alert") return "Launch Alert";
  return "Other";
}

// Month label helper: { year: 2026, month: 5 } → "May 2026"
function monthLabel(year: number, month: number): string {
  return new Date(year, month - 1, 1).toLocaleString("default", {
    month: "short",
    year: "numeric",
  });
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Date range: last 6 full months + current month
  const now = new Date();
  const dateFrom = new Date(now.getFullYear(), now.getMonth() - 5, 1); // 6 months back
  const whatsappMatch = {
    source: { $regex: /whatsapp/i },
    createdDate: { $gte: dateFrom },
  };

  try {
    const db = await getDb();
    const col = db.collection("lms_leads");

    // Run 3 aggregations in parallel
    const [monthSourceRaw, monthMediumRaw, modelRaw] = await Promise.all([
      // 1. Month × source
      col.aggregate(
        [
          { $match: whatsappMatch },
          {
            $group: {
              _id: {
                year: { $year: "$createdDate" },
                month: { $month: "$createdDate" },
                source: "$source",
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
        ],
        { maxTimeMS: 30000 }
      ).toArray(),

      // 2. Month × medium
      col.aggregate(
        [
          { $match: whatsappMatch },
          {
            $group: {
              _id: {
                year: { $year: "$createdDate" },
                month: { $month: "$createdDate" },
                medium: "$medium",
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
        ],
        { maxTimeMS: 30000 }
      ).toArray(),

      // 3. Model-wise totals (last 6 months, top 25)
      col.aggregate(
        [
          { $match: whatsappMatch },
          {
            $group: {
              _id: { model: "$modelSlugName", modelName: "$modelName" },
              total: { $sum: 1 },
              direct: {
                $sum: {
                  $cond: [
                    { $not: [{ $regexMatch: { input: { $ifNull: ["$source", ""] }, regex: /similar/i } }] },
                    1,
                    0,
                  ],
                },
              },
              similar: {
                $sum: {
                  $cond: [
                    { $regexMatch: { input: { $ifNull: ["$source", ""] }, regex: /similar/i } },
                    1,
                    0,
                  ],
                },
              },
            },
          },
          { $sort: { total: -1 } },
          { $limit: 25 },
        ],
        { maxTimeMS: 30000 }
      ).toArray(),
    ]);

    // ── Build ordered month list (last 6 months + current) ──────────────────
    const months: { year: number; month: number; label: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ year: d.getFullYear(), month: d.getMonth() + 1, label: monthLabel(d.getFullYear(), d.getMonth() + 1) });
    }

    // ── 1. Month-on-month by source sub-type ────────────────────────────────
    const SOURCE_TYPES = ["Direct WhatsApp", "Similar Vehicle Offers"];
    type MonthSourceRow = Record<string, string | number>;
    const monthSourceMap = new Map<string, MonthSourceRow>();
    months.forEach(({ label }) => {
      const row: MonthSourceRow = { month: label, total: 0 };
      SOURCE_TYPES.forEach((t) => (row[t] = 0));
      monthSourceMap.set(label, row);
    });

    for (const r of monthSourceRaw as { _id: { year: number; month: number; source: string }; count: number }[]) {
      const lbl = monthLabel(r._id.year, r._id.month);
      const row = monthSourceMap.get(lbl);
      if (!row) continue;
      const cat = normalizeSource(r._id.source);
      row[cat] = ((row[cat] as number) ?? 0) + r.count;
      row.total = ((row.total as number) ?? 0) + r.count;
    }
    const monthSourceData = months.map(({ label }) => monthSourceMap.get(label)!);

    // ── 2. Month-on-month by medium category ────────────────────────────────
    const MEDIUM_TYPES = ["Chatbot", "User Initiated", "WhatsApp Broadcast", "Automated Retargeting", "Cross Sell", "GrowthArc", "Launch Alert", "Other", "Unknown"];
    type MonthMediumRow = Record<string, string | number>;
    const monthMediumMap = new Map<string, MonthMediumRow>();
    months.forEach(({ label }) => {
      const row: MonthMediumRow = { month: label, total: 0 };
      MEDIUM_TYPES.forEach((t) => (row[t] = 0));
      monthMediumMap.set(label, row);
    });

    for (const r of monthMediumRaw as { _id: { year: number; month: number; medium: string }; count: number }[]) {
      const lbl = monthLabel(r._id.year, r._id.month);
      const row = monthMediumMap.get(lbl);
      if (!row) continue;
      const cat = normalizeMedium(r._id.medium);
      row[cat] = ((row[cat] as number) ?? 0) + r.count;
      row.total = ((row.total as number) ?? 0) + r.count;
    }
    const monthMediumData = months.map(({ label }) => monthMediumMap.get(label)!);

    // ── 3. Model distribution ────────────────────────────────────────────────
    const modelData = (modelRaw as { _id: { model: string; modelName: string }; total: number; direct: number; similar: number }[]).map((r) => ({
      model: r._id?.model ?? "Unknown",
      modelName: r._id?.modelName ?? r._id?.model ?? "Unknown",
      total: r.total,
      direct: r.direct,
      similar: r.similar,
    }));

    // ── Summary stats ────────────────────────────────────────────────────────
    const totalLeads = monthSourceData.reduce((s, r) => s + (r.total as number), 0);
    const currentMonthTotal = (monthSourceData[monthSourceData.length - 1]?.total as number) ?? 0;
    const prevMonthTotal = (monthSourceData[monthSourceData.length - 2]?.total as number) ?? 0;
    const mom = prevMonthTotal > 0
      ? Math.round(((currentMonthTotal as number) - (prevMonthTotal as number)) / (prevMonthTotal as number) * 100)
      : null;
    const topModel = modelData[0]?.modelName ?? "-";

    return NextResponse.json({
      monthSourceData,
      monthMediumData,
      modelData,
      sourceTypes: SOURCE_TYPES,
      mediumTypes: MEDIUM_TYPES,
      summary: {
        totalLeads,
        currentMonthTotal,
        prevMonthTotal,
        mom,
        topModel,
        totalModels: modelData.length,
      },
      dateRange: {
        from: dateFrom.toISOString(),
        to: now.toISOString(),
        months: months.map((m) => m.label),
      },
    });
  } catch (err: unknown) {
    console.error("[/api/dashboards/whatsapp-performance]", err);
    const message = err instanceof Error ? err.message : "An error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
