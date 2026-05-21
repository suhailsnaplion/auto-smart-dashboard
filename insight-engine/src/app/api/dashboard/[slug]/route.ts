/**
 * GET /api/dashboard/[slug]
 * Returns aggregated data for a named dashboard widget.
 * All queries are pre-defined — no user-supplied query strings.
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

type Params = { params: { slug: string } };

// ─── Pre-defined dashboard queries ────────────────────────────────────────────
async function getDashboardData(slug: string) {
  const db = await getDb();

  switch (slug) {
    // KPI: total leads (enriched campaign leads table)
    case "leads-total":
      return db.collection("lms_leads_campaign_v4").estimatedDocumentCount();

    // KPI: converted leads
    case "leads-converted":
      return db.collection("lms_leads_campaign_v4").countDocuments({ status: "converted" });

    // KPI: total bookings
    case "bookings-total":
      return db.collection("bookings_v1").estimatedDocumentCount();

    // KPI: confirmed/delivered bookings
    case "bookings-delivered":
      return db.collection("bookings_v1").countDocuments({ status: { $in: ["confirmed", "delivered"] } });

    // Leads by status (donut chart)
    case "leads-by-status":
      return db.collection("lms_leads_campaign_v4").aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]).toArray();

    // Leads by source (bar chart)
    case "leads-by-source":
      return db.collection("lms_leads_campaign_v4").aggregate([
        { $match: { source: { $ne: null } } },
        { $group: { _id: "$source", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]).toArray();

    // Monthly leads trend — last 6 months
    case "leads-monthly-trend":
      return db.collection("lms_leads_campaign_v4").aggregate([
        {
          $match: {
            createdDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) },
          },
        },
        {
          $group: {
            _id: { year: { $year: "$createdDate" }, month: { $month: "$createdDate" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]).toArray();

    // Top car models by lead volume
    case "top-models-bookings":
      return db.collection("lms_leads_campaign_v4").aggregate([
        { $match: { modelSlugName: { $ne: null } } },
        { $group: { _id: "$modelSlugName", bookings: { $sum: 1 } } },
        { $sort: { bookings: -1 } },
        { $limit: 8 },
      ]).toArray();

    // Test drive / success rate (leads with success=true)
    case "test-drive-completion":
      return db.collection("lms_leads_campaign_v4").aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ["$success", true] }, 1, 0] } },
          },
        },
      ]).toArray();

    // Leads by state — top 10
    case "leads-by-state":
      return db.collection("lms_leads_campaign_v4").aggregate([
        { $match: { state: { $ne: null } } },
        { $group: { _id: "$state", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]).toArray();

    // Campaign performance
    case "campaign-performance":
      return db.collection("campaign_v5").aggregate([
        { $match: { active: true } },
        {
          $project: {
            name: 1,
            channel: { $ifNull: ["$campaignType", "digital"] },
            leads_generated: { $ifNull: ["$leadsGenerated", 0] },
            budget: { $ifNull: ["$budget", 0] },
            spend: { $ifNull: ["$spend", 0] },
            roi: { $ifNull: ["$roi", 0] },
            model: 1,
            brand: 1,
          },
        },
        { $sort: { leads_generated: -1 } },
        { $limit: 10 },
      ]).toArray();

    // Dealer leaderboard (by city from dealers_v1)
    case "dealer-leaderboard":
      return db.collection("dealers_v1").aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: "$city",
            bookings: { $sum: 1 },
            dealerName: { $first: "$dealerName" },
            city: { $first: "$city" },
          },
        },
        { $sort: { bookings: -1 } },
        { $limit: 10 },
        {
          $project: {
            bookings: 1,
            revenue: { $multiply: ["$bookings", 0] },
            dealerName: 1,
            city: 1,
          },
        },
      ]).toArray();

    // ─── HT Auto Business Dashboard ──────────────────────────────────────────

    // Unique leads MTD from lms_leads (unique by userId + modelSlugName)
    case "leads-mtd-unique": {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const result = await db.collection("lms_leads").aggregate([
        { $match: { createdDate: { $gte: startOfMonth } } },
        { $group: { _id: { user: "$userId", model: "$modelSlugName" } } },
        { $count: "total" },
      ]).toArray();
      return result[0]?.total ?? 0;
    }

    // MTD lead growth: project current month pace vs last month actual (unique leads)
    case "leads-mtd-growth": {
      const now = new Date();
      const dayOfMonth = now.getDate();
      const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

      const [thisMTDArr, lastMonthArr] = await Promise.all([
        db.collection("lms_leads").aggregate([
          { $match: { createdDate: { $gte: startOfThisMonth } } },
          { $group: { _id: { user: "$userId", model: "$modelSlugName" } } },
          { $count: "total" },
        ]).toArray(),
        db.collection("lms_leads").aggregate([
          { $match: { createdDate: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
          { $group: { _id: { user: "$userId", model: "$modelSlugName" } } },
          { $count: "total" },
        ]).toArray(),
      ]);

      const thisMTD = thisMTDArr[0]?.total ?? 0;
      const lastMonth = lastMonthArr[0]?.total ?? 0;
      const daysInMonth = 30;
      const projected = dayOfMonth > 0 ? Math.round((thisMTD / dayOfMonth) * daysInMonth) : 0;
      const growth = lastMonth > 0 ? Math.round(((projected - lastMonth) / lastMonth) * 100) : 0;
      return { thisMTD, projected, lastMonth, growth };
    }

    // Organic vs Paid lead distribution MTD (Paid = source "social", Organic = rest)
    case "leads-organic-paid": {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const results = await db.collection("lms_leads").aggregate([
        { $match: { createdDate: { $gte: startOfMonth } } },
        {
          $group: {
            _id: {
              $cond: [
                { $regexMatch: { input: { $ifNull: ["$source", ""] }, regex: "social", options: "i" } },
                "Paid",
                "Organic",
              ],
            },
            count: { $sum: 1 },
          },
        },
      ]).toArray();
      return results.map((r) => ({ name: r._id, value: r.count }));
    }

    // Top 10 models by leads MTD from lms_leads
    case "leads-top-models-mtd": {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return db.collection("lms_leads").aggregate([
        { $match: { createdDate: { $gte: startOfMonth }, modelSlugName: { $ne: null } } },
        { $group: { _id: "$modelSlugName", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]).toArray();
    }

    // Top 10 brands by leads MTD — join lms_leads → car_model_v24 to get manufacturerName
    case "leads-top-brands-mtd": {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return db.collection("lms_leads").aggregate([
        { $match: { createdDate: { $gte: startOfMonth }, modelSlugName: { $ne: null } } },
        { $group: { _id: "$modelSlugName", count: { $sum: 1 } } },
        {
          $lookup: {
            from: "car_model_v24",
            let: { slug: "$_id" },
            pipeline: [
              { $match: { $expr: { $eq: ["$slugName", "$$slug"] } } },
              { $project: { manufacturerName: 1, _id: 0 } },
              { $limit: 1 },
            ],
            as: "model",
          },
        },
        { $unwind: { path: "$model", preserveNullAndEmptyArrays: false } },
        { $group: { _id: "$model.manufacturerName", count: { $sum: "$count" } } },
        { $match: { _id: { $ne: null } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]).toArray();
    }

    // Lead type distribution MTD from lms_leads
    case "leads-by-type-mtd": {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return db.collection("lms_leads").aggregate([
        { $match: { createdDate: { $gte: startOfMonth } } },
        { $group: { _id: { $ifNull: ["$type", "Unknown"] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]).toArray();
    }

    // Active unique campaigns from lms_leads_campaign_v4 (all herofincorp = 1) — current month only
    case "campaigns-active-count": {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const result = await db.collection("lms_leads_campaign_v4").aggregate([
        { $match: { campaign: { $ne: null }, createdDate: { $gte: startOfMonth } } },
        { $group: { _id: "$campaign" } },
        {
          $project: {
            normalized: {
              $cond: [
                { $regexMatch: { input: { $ifNull: ["$_id", ""] }, regex: "herofincorp", options: "i" } },
                "__herofincorp__",
                "$_id",
              ],
            },
          },
        },
        { $group: { _id: "$normalized" } },
        { $count: "total" },
      ]).toArray();
      return result[0]?.total ?? 0;
    }

    // Campaign count growth: this month unique vs last month unique
    case "campaigns-growth": {
      const now = new Date();
      const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

      const normalizePipeline = (matchStage: object) => [
        { $match: { ...matchStage as object, campaign: { $ne: null } } },
        { $group: { _id: "$campaign" } },
        {
          $project: {
            normalized: {
              $cond: [
                { $regexMatch: { input: { $ifNull: ["$_id", ""] }, regex: "herofincorp", options: "i" } },
                "__herofincorp__",
                "$_id",
              ],
            },
          },
        },
        { $group: { _id: "$normalized" } },
        { $count: "total" },
      ];

      const [thisMonthArr, lastMonthArr] = await Promise.all([
        db.collection("lms_leads_campaign_v4").aggregate(
          normalizePipeline({ createdDate: { $gte: startOfThisMonth } })
        ).toArray(),
        db.collection("lms_leads_campaign_v4").aggregate(
          normalizePipeline({ createdDate: { $gte: startOfLastMonth, $lte: endOfLastMonth } })
        ).toArray(),
      ]);

      const thisMonth = thisMonthArr[0]?.total ?? 0;
      const lastMonth = lastMonthArr[0]?.total ?? 0;
      const growth = lastMonth > 0 ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : 0;
      return { thisMonth, lastMonth, growth };
    }

    // Campaign delivery rate: delivered / target for current month
    case "campaign-delivery-rate": {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const result = await db.collection("lms_leads_campaign_v4").aggregate([
        { $match: { createdDate: { $gte: startOfMonth } } },
        {
          $group: {
            _id: null,
            totalTarget: { $sum: { $ifNull: ["$targetCount", 1] } },
            totalDelivered: {
              $sum: {
                $cond: [
                  { $in: ["$status", ["delivered", "success", "converted", "sent"]] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]).toArray();
      const row = result[0] ?? { totalTarget: 0, totalDelivered: 0 };
      const rate = row.totalTarget > 0
        ? Math.round((row.totalDelivered / row.totalTarget) * 100)
        : 0;
      return { totalTarget: row.totalTarget, totalDelivered: row.totalDelivered, rate };
    }

    default:
      return null;
  }
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await getDashboardData(params.slug);
    if (data === null) {
      return NextResponse.json({ error: "Unknown dashboard widget." }, { status: 404 });
    }
    return NextResponse.json({ data });
  } catch (err) {
    console.error("[/api/dashboard] error:", err);
    return NextResponse.json({ error: "Failed to load dashboard data." }, { status: 500 });
  }
}
