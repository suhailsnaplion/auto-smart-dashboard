/**
 * GET /api/dashboards/campaign-delivery?from=YYYY-MM-DD&to=YYYY-MM-DD
 *
 * Returns 4 datasets for the Campaign Delivery dashboard:
 *   1. campaignTable       — attempted vs delivered per campaign, with delivery %
 *   2. sourceCategoryTable — source category breakdown of delivered leads per campaign
 *   3. targetTable         — monthly target vs delivered per model group (from config)
 *   4. typeWiseTable       — type-wise target vs delivered
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { CAMPAIGN_TARGETS, matchesPatterns, CONFIG_VERSION, type TargetEntry } from "@/lib/campaign-targets";

/**
 * Source → Category mapping for lms_leads_campaign_v4.
 *
 * Real source distribution (all-time delivered):
 *   social / Social / ig / fb / facebook / social-ppc / social_google → Paid (163K+)
 *   whatsapp / WhatsApp → WhatsApp (13K)
 *   htauto_* → Organic (HT Auto lead forms)
 *   echoht / echolm / echolh / htds / lm_site / ht_site → Cross-sell
 *   competition / competition_manual → Competition
 *   referral → Referral
 *   sms / social_sms → SMS
 */
function sourceCategoryExpr() {
  const src = { $ifNull: ["$source", ""] };
  const match = (regex: string) => ({
    $regexMatch: { input: src, regex, options: "i" },
  });
  return {
    $switch: {
      branches: [
        // WhatsApp — must come before Paid (social) to avoid overlap
        { case: match("whatsapp"), then: "WhatsApp" },
        // Paid: social (biggest bucket), ig, fb, facebook, DFP, banner, social-ppc
        {
          case: match("^(social|ig|fb|facebook|social-ppc|social_google|social_sms|socialsouth|dfp|bannerads|social1|social2)"),
          then: "Paid",
        },
        // Organic: HT Auto lead forms / listing / popup / brochure
        { case: match("^htauto"), then: "Organic" },
        // Cross-sell: Echo HT / LH / LM + HT DS + site referrals
        {
          case: match("^(echoht|echolm|echolh|htds|lm_site|ht_site)"),
          then: "Cross-sell",
        },
        // Competition leads
        { case: match("^competition"), then: "Competition" },
        // Referral traffic
        { case: match("^referral"), then: "Referral" },
        // SMS
        { case: match("^sms"), then: "SMS" },
        // Email
        { case: match("^email"), then: "Email" },
      ],
      default: "Other",
    },
  };
}

function typeLabel(t: string): string {
  switch ((t ?? "OTHER").toUpperCase()) {
    case "CAR": return "Car";
    case "BIKE": return "Bike";
    case "THREE WHEELER": return "3-Wheeler";
    case "BUS": return "Bus";
    case "TRUCK": return "Truck";
    default: return t ?? "Other";
  }
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const now = new Date();
  const defaultFrom = new Date(now.getFullYear(), now.getMonth(), 1);
  const defaultTo = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const dateFrom = fromParam ? new Date(fromParam) : defaultFrom;
  const dateTo = toParam ? new Date(toParam) : defaultTo;
  const dateMatch = { createdDate: { $gte: dateFrom, $lt: dateTo } };

  try {
    const db = await getDb();

    const [campaignRaw, sourceCatRaw, modelDeliveredRaw, typeDeliveredRaw, campaignDeliveredRaw] =
      await Promise.all([
        // 1. Campaign delivery: total attempted + delivered
        db
          .collection("lms_leads_campaign_v4")
          .aggregate(
            [
              { $match: dateMatch },
              {
                $group: {
                  _id: "$campaign",
                  attempted: { $sum: 1 },
                  delivered: { $sum: { $cond: ["$success", 1, 0] } },
                },
              },
              { $sort: { _id: 1 } },
            ],
            { maxTimeMS: 30000 }
          )
          .toArray(),

        // 2. Source category of ALL leads per campaign (irrespective of success status)
        db
          .collection("lms_leads_campaign_v4")
          .aggregate(
            [
              { $match: dateMatch },
              { $addFields: { sourceCategory: sourceCategoryExpr() } },
              {
                $group: {
                  _id: {
                    campaign: "$campaign",
                    category: "$sourceCategory",
                  },
                  count: { $sum: 1 },
                },
              },
              { $sort: { "_id.campaign": 1 } },
            ],
            { maxTimeMS: 30000 }
          )
          .toArray(),

        // 3. Delivered per modelSlugName (for target achievement matching)
        db
          .collection("lms_leads_campaign_v4")
          .aggregate(
            [
              { $match: { ...dateMatch, success: true } },
              { $group: { _id: "$modelSlugName", delivered: { $sum: 1 } } },
            ],
            { maxTimeMS: 30000 }
          )
          .toArray(),

        // 4. Type-wise delivered: join with car_model_v24 for vehicle type
        db
          .collection("lms_leads_campaign_v4")
          .aggregate(
            [
              { $match: { ...dateMatch, success: true } },
              { $group: { _id: "$modelSlugName", delivered: { $sum: 1 } } },
              {
                $lookup: {
                  from: "car_model_v24",
                  localField: "_id",
                  foreignField: "slugName",
                  as: "modelInfo",
                },
              },
              {
                $addFields: {
                  vehicleType: {
                    $ifNull: [
                      { $arrayElemAt: ["$modelInfo.type", 0] },
                      "OTHER",
                    ],
                  },
                },
              },
              {
                $group: {
                  _id: "$vehicleType",
                  delivered: { $sum: "$delivered" },
                },
              },
              { $sort: { delivered: -1 } },
            ],
            { maxTimeMS: 30000 }
          )
          .toArray(),

        // 5. Delivered per campaign name (for targets with matchField="campaign")
        db
          .collection("lms_leads_campaign_v4")
          .aggregate(
            [
              { $match: { ...dateMatch, success: true } },
              { $group: { _id: "$campaign", delivered: { $sum: 1 } } },
            ],
            { maxTimeMS: 30000 }
          )
          .toArray(),
      ]);

    // ── 1. Campaign delivery table ────────────────────────────────────────────
    const campaignTable = campaignRaw.map((r) => ({
      campaign: (r._id as string) ?? "(unknown)",
      attempted: r.attempted as number,
      delivered: r.delivered as number,
      deliveryPct:
        (r.attempted as number) > 0
          ? Math.round(
              ((r.delivered as number) / (r.attempted as number)) * 100
            )
          : 0,
    }));

    // ── 2. Source category table ──────────────────────────────────────────────
    const allCats = Array.from(
      new Set(
        sourceCatRaw.map(
          (r) => (r._id as { campaign: string; category: string }).category
        )
      )
    ).sort();

    const catMapByCampaign = new Map<string, Record<string, number>>();
    for (const r of sourceCatRaw) {
      const { campaign, category } = r._id as {
        campaign: string;
        category: string;
      };
      if (!catMapByCampaign.has(campaign)) catMapByCampaign.set(campaign, {});
      catMapByCampaign.get(campaign)![category] = r.count as number;
    }

    const sourceCategoryTable = Array.from(catMapByCampaign.entries())
      .map(([campaign, cats]) => {
        const total = Object.values(cats).reduce((a, b) => a + b, 0);
        const row: Record<string, unknown> = { campaign, total };
        for (const cat of allCats) {
          row[cat] = cats[cat] ?? 0;
          row[`${cat}Pct`] =
            total > 0 ? Math.round(((cats[cat] ?? 0) / total) * 100) : 0;
        }
        return row;
      })
      .sort((a, b) =>
        String(a.campaign).localeCompare(String(b.campaign))
      );

    // ── 3. Target achievement ─────────────────────────────────────────────────
    // Load targets from MongoDB. Force re-seed if stale (version mismatch or
    // missing matchField — happens when static config is updated after initial seed).
    let activeTargets: TargetEntry[] = [];
    try {
      const targetsColl = db.collection("campaign_targets");
      const metaColl = db.collection("campaign_targets_meta");

      // Check stored version
      const meta = await metaColl.findOne({ _id: "version" } as Record<string, unknown>);
      const storedVersion = (meta as { value?: number } | null)?.value ?? 0;
      const isStale = storedVersion < CONFIG_VERSION;

      if (isStale) {
        // Drop + re-seed with current static config
        await targetsColl.deleteMany({});
        await metaColl.deleteMany({});
        await targetsColl.insertMany(
          CAMPAIGN_TARGETS.map((t) => ({ ...t, createdAt: new Date(), updatedAt: new Date() }))
        );
        await metaColl.insertOne({ _id: "version", value: CONFIG_VERSION } as Record<string, unknown>);
        activeTargets = CAMPAIGN_TARGETS;
      } else {
        const dbTargets = await targetsColl.find({}).toArray();
        if (dbTargets.length > 0) {
          activeTargets = dbTargets.map((t) => ({
            label: t.label as string,
            slugPatterns: t.slugPatterns as string[],
            target: t.target as number,
            vehicleType: t.vehicleType as TargetEntry["vehicleType"],
            matchField: (t.matchField as TargetEntry["matchField"]) ?? "modelSlug",
          }));
        } else {
          await targetsColl.insertMany(
            CAMPAIGN_TARGETS.map((t) => ({ ...t, createdAt: new Date(), updatedAt: new Date() }))
          );
          await metaColl.insertOne({ _id: "version", value: CONFIG_VERSION } as Record<string, unknown>);
          activeTargets = CAMPAIGN_TARGETS;
        }
      }
    } catch {
      activeTargets = CAMPAIGN_TARGETS;
    }

    const modelDeliveredMap = new Map<string, number>(
      (modelDeliveredRaw as { _id: string; delivered: number }[]).map((r) => [
        (r._id ?? "").toLowerCase(),
        r.delivered,
      ])
    );

    // Map for campaign-field matching (e.g. Herofincorp, TVS direct campaigns)
    const campaignDeliveredMap = new Map<string, number>(
      (campaignDeliveredRaw as { _id: string; delivered: number }[]).map((r) => [
        (r._id ?? "").toLowerCase(),
        r.delivered,
      ])
    );

    const targetTable = activeTargets.map((tgt) => {
      let delivered = 0;
      const useMap = tgt.matchField === "campaign" ? campaignDeliveredMap : modelDeliveredMap;
      for (const [slug, count] of Array.from(useMap.entries())) {
        if (matchesPatterns(slug, tgt.slugPatterns)) delivered += count;
      }
      return {
        label: tgt.label,
        vehicleType: typeLabel(tgt.vehicleType),
        target: tgt.target,
        delivered,
        achievedPct:
          tgt.target > 0 ? Math.round((delivered / tgt.target) * 100) : 0,
      };
    });

    const targetTotals = {
      target: targetTable.reduce((s, r) => s + r.target, 0),
      delivered: targetTable.reduce((s, r) => s + r.delivered, 0),
      achievedPct: 0,
    };
    targetTotals.achievedPct =
      targetTotals.target > 0
        ? Math.round((targetTotals.delivered / targetTotals.target) * 100)
        : 0;

    // ── 4. Type-wise targets + delivery ──────────────────────────────────────
    const typeTargetMap = new Map<string, number>();
    for (const tgt of activeTargets) {
      const lbl = typeLabel(tgt.vehicleType);
      typeTargetMap.set(lbl, (typeTargetMap.get(lbl) ?? 0) + tgt.target);
    }

    const typeDeliveredMap = new Map<string, number>(
      (typeDeliveredRaw as { _id: string; delivered: number }[]).map((r) => [
        typeLabel(r._id),
        r.delivered,
      ])
    );

    const typeWiseTable = Array.from(typeTargetMap.entries())
      .map(([type, target]) => {
        const delivered = typeDeliveredMap.get(type) ?? 0;
        return {
          type,
          target,
          delivered,
          achievedPct:
            target > 0 ? Math.round((delivered / target) * 100) : 0,
        };
      })
      .sort((a, b) => b.target - a.target);

    return NextResponse.json({
      campaignTable,
      sourceCategoryTable,
      sourceCategories: allCats,
      targetTable,
      targetTotals,
      typeWiseTable,
      dateRange: { from: dateFrom.toISOString(), to: dateTo.toISOString() },
    });
  } catch (err: unknown) {
    console.error("[/api/dashboards/campaign-delivery]", err);
    const message = err instanceof Error ? err.message : "An error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
