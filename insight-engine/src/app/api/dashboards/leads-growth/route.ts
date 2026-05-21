/**
 * GET /api/dashboards/leads-growth
 *
 * Returns 5 data sets for the Leads Growth dashboard:
 *   1. momTrend       — Month-on-month unique leads, last 6 months
 *   2. categoryTrend  — Category-wise unique leads, last 3 months (trend)
 *   3. typeWiseMoM    — Vehicle type unique leads, month-on-month last 6 months
 *   4. topModels      — Top 10 models, current month only
 *   5. topBrands      — Top 10 brands, current month only
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { buildCategoryExpression } from "@/lib/source-category";

// ── Date helpers ──────────────────────────────────────────────────────────────
function monthsAgo(n: number): Date {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  d.setMonth(d.getMonth() - n);
  return d;
}

function currentMonthLabel(): string {
  return new Date().toLocaleString("en-US", { month: "long", year: "numeric" });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await getDb();

    const since6m = monthsAgo(6);
    const since3m = monthsAgo(3);
    const currentMonthStart = monthsAgo(0); // 1st of current month
    const nextMonthStart = new Date(currentMonthStart);
    nextMonthStart.setMonth(nextMonthStart.getMonth() + 1);

    // ── Run all queries in parallel ───────────────────────────────────────────
    const [
      momRaw,
      categoryRaw,
      typeLeadsRaw,
      currentModelLeadsRaw,
      allModelsRaw,
    ] = await Promise.all([

      // 1. MoM unique leads — last 6 months
      db.collection("lms_leads").aggregate([
        { $match: { createdDate: { $gte: since6m } } },
        {
          $group: {
            _id: {
              month: { $dateToString: { format: "%Y-%m", date: "$createdDate" } },
              userId: "$userId",
              model: "$modelSlugName",
            },
          },
        },
        { $group: { _id: "$_id.month", uniqueLeads: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ], { maxTimeMS: 30000 }).toArray(),

      // 2. Category-wise unique leads — last 3 months
      db.collection("lms_leads").aggregate([
        { $match: { createdDate: { $gte: since3m } } },
        { $addFields: { category: buildCategoryExpression() } },
        {
          $group: {
            _id: {
              month: { $dateToString: { format: "%Y-%m", date: "$createdDate" } },
              userId: "$userId",
              model: "$modelSlugName",
              category: "$category",
            },
          },
        },
        {
          $group: {
            _id: { month: "$_id.month", category: "$_id.category" },
            uniqueLeads: { $sum: 1 },
          },
        },
        { $sort: { "_id.month": 1 } },
      ], { maxTimeMS: 30000 }).toArray(),

      // 3. Unique leads per model+month — last 6 months (for type-wise MoM)
      db.collection("lms_leads").aggregate([
        { $match: { createdDate: { $gte: since6m } } },
        {
          $group: {
            _id: {
              month: { $dateToString: { format: "%Y-%m", date: "$createdDate" } },
              userId: "$userId",
              model: "$modelSlugName",
            },
            modelSlugName: { $first: "$modelSlugName" },
          },
        },
        {
          $group: {
            _id: { month: "$_id.month", model: "$_id.model" },
            uniqueLeads: { $sum: 1 },
          },
        },
        { $sort: { "_id.month": 1 } },
      ], { maxTimeMS: 30000 }).toArray(),

      // 4. Current month unique leads per model (for top models + brands)
      db.collection("lms_leads").aggregate([
        { $match: { createdDate: { $gte: currentMonthStart, $lt: nextMonthStart } } },
        {
          $group: {
            _id: { userId: "$userId", model: "$modelSlugName" },
            modelName: { $first: "$modelName" },
            modelSlugName: { $first: "$modelSlugName" },
          },
        },
        {
          $group: {
            _id: "$_id.model",
            modelName: { $first: "$modelName" },
            uniqueLeads: { $sum: 1 },
          },
        },
        { $sort: { uniqueLeads: -1 } },
      ], { maxTimeMS: 30000 }).toArray(),

      // car_model_v24 — slugName → manufacturerName + type (per-model, not per-manufacturer)
      db.collection("car_model_v24")
        .find({}, { projection: { slugName: 1, manufacturerName: 1, type: 1, _id: 0 } })
        .toArray(),
    ]);

    // ── Lookup maps ───────────────────────────────────────────────────────────
    // Use car_model_v24.type directly — avoids multi-type manufacturer ambiguity
    // (e.g. Bajaj is both BIKE and THREE WHEELER in car_manufacturer_v22)
    type ModelDoc = { slugName: string; manufacturerName: string; type: string };
    const slugToManufacturer = new Map<string, string>(
      (allModelsRaw as unknown as ModelDoc[]).map((m) => [
        m.slugName?.toLowerCase(),
        m.manufacturerName,
      ])
    );
    const slugToType = new Map<string, string>(
      (allModelsRaw as unknown as ModelDoc[]).map((m) => [
        m.slugName?.toLowerCase(),
        (m.type ?? "OTHER").toUpperCase(),
      ])
    );
    const resolveType = (slug: string) => {
      const t = slugToType.get(slug?.toLowerCase()) ?? "OTHER";
      return t === "CAR" ? "Car" : t === "BIKE" ? "Bike" : t === "THREE WHEELER" ? "3-Wheeler" : t;
    };

    // ── 1. MoM trend ──────────────────────────────────────────────────────────
    const momTrend = momRaw.map((r) => ({
      month: r._id as string,
      uniqueLeads: r.uniqueLeads as number,
    }));

    // ── 2. Category trend — pivot to { month, WhatsApp, Paid, ... } ──────────
    const categoryMonths = Array.from(new Set(categoryRaw.map((r) => (r._id as { month: string }).month))).sort();
    const categoryNames = Array.from(new Set(categoryRaw.map((r) => (r._id as { category: string }).category)));
    const categoryTrend = categoryMonths.map((month) => {
      const row: Record<string, unknown> = { month };
      for (const cat of categoryNames) {
        const match = categoryRaw.find(
          (r) =>
            (r._id as { month: string; category: string }).month === month &&
            (r._id as { month: string; category: string }).category === cat
        );
        row[cat] = match ? (match.uniqueLeads as number) : 0;
      }
      return row;
    });

    // ── 3. Type-wise MoM — pivot to { month, Car, Bike, ... } ────────────────
    const typeMonths = Array.from(new Set(typeLeadsRaw.map((r) => (r._id as { month: string }).month))).sort();
    const typeSet = new Set<string>();
    // First pass: collect all type labels
    for (const r of typeLeadsRaw) {
      typeSet.add(resolveType((r._id as { model: string }).model));
    }
    const typeNames = Array.from(typeSet);
    const typeWiseMoM = typeMonths.map((month) => {
      const row: Record<string, unknown> = { month };
      for (const typeName of typeNames) {
        let sum = 0;
        for (const r of typeLeadsRaw) {
          const rid = r._id as { month: string; model: string };
          if (rid.month === month && resolveType(rid.model) === typeName) {
            sum += r.uniqueLeads as number;
          }
        }
        row[typeName] = sum;
      }
      return row;
    });

    // ── 4. Top 10 models — current month ─────────────────────────────────────
    const topModels = currentModelLeadsRaw.slice(0, 10).map((r) => ({
      model: (r.modelName as string) || (r._id as string),
      uniqueLeads: r.uniqueLeads as number,
    }));

    // ── 5. Top 10 brands — current month ─────────────────────────────────────
    const brandMap = new Map<string, number>();
    for (const row of currentModelLeadsRaw) {
      const slug = (row._id as string)?.toLowerCase();
      const brand = slugToManufacturer.get(slug) ?? "Unknown";
      brandMap.set(brand, (brandMap.get(brand) ?? 0) + (row.uniqueLeads as number));
    }
    const topBrands = Array.from(brandMap.entries())
      .map(([brand, uniqueLeads]) => ({ brand, uniqueLeads }))
      .sort((a, b) => b.uniqueLeads - a.uniqueLeads)
      .slice(0, 10);

    return NextResponse.json({
      momTrend,
      categoryTrend,
      categoryNames,
      typeWiseMoM,
      typeNames,
      topModels,
      topBrands,
      currentMonth: currentMonthLabel(),
    });
  } catch (err: unknown) {
    console.error("[/api/dashboards/leads-growth]", err);
    const message = err instanceof Error ? err.message : "An error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

