/**
 * GET    /api/my-dashboard         – list current user's widgets
 * POST   /api/my-dashboard         – add a new widget (runs the query, caches result)
 * PATCH  /api/my-dashboard?id=...  – rename or change chartType
 * DELETE /api/my-dashboard?id=...  – remove a widget
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { runQuery } from "@/lib/query-engine";
import { summarizeResults, type InsightResponse } from "@/lib/summarizer";

const COL = "user_dashboards";

export type ChartType = "bar" | "line" | "pie" | "table" | "number";

export interface DashboardWidget {
  _id?: string;
  userEmail: string;
  title: string;
  question: string;
  chartType: ChartType;
  collection: string;
  pipeline: unknown[];
  // Cached result — re-fetched on demand via /api/my-dashboard/refresh/[id]
  cachedData: Record<string, unknown>[];
  insight: InsightResponse | string;
  createdAt: Date;
  updatedAt: Date;
  position: number; // order in the grid
}

// ── Infer best chart type from data ──────────────────────────────────────────
function inferChartType(data: Record<string, unknown>[]): ChartType {
  if (!data || data.length === 0) return "table";
  if (data.length === 1) {
    const keys = Object.keys(data[0]);
    // Single number result
    if (keys.length <= 2) return "number";
  }
  const keys = Object.keys(data[0] ?? {});
  // Has a date-like key → line
  if (keys.some(k => /date|month|year|week|day/i.test(k))) return "line";
  // Has an _id string + count-like key → bar
  if (keys.includes("_id") || keys.some(k => /count|total|sum|avg/i.test(k))) return "bar";
  // Small array with percentage-like values → pie
  if (data.length <= 8 && keys.some(k => /pct|percent|share/i.test(k))) return "pie";
  return "bar";
}

// ── GET — load widgets for current user ───────────────────────────────────────
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const db = await getDb();
    const widgets = await db
      .collection(COL)
      .find({ userEmail: session.user.email })
      .sort({ position: 1, createdAt: 1 })
      .toArray();

    return NextResponse.json({ widgets });
  } catch (err) {
    console.error("[my-dashboard GET]", err);
    return NextResponse.json({ error: "Failed to load dashboard." }, { status: 500 });
  }
}

// ── POST — add a widget ────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { question?: string; title?: string; chartType?: ChartType };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const question = (body.question ?? "").trim();
  if (!question || question.length < 5)
    return NextResponse.json({ error: "Question is too short." }, { status: 400 });
  if (question.length > 500)
    return NextResponse.json({ error: "Question too long." }, { status: 400 });

  try {
    // Run query via the existing engine
    const { data, collection, pipeline, error: queryError } = await runQuery(question);
    if (queryError)
      return NextResponse.json({ error: queryError }, { status: 422 });

    const insight = await summarizeResults(question, data, collection);
    const chartType: ChartType = body.chartType ?? inferChartType(data as Record<string, unknown>[]);
    const title = body.title?.trim() || question.slice(0, 60);

    const db = await getDb();

    // Count existing widgets to set position
    const existing = await db
      .collection(COL)
      .countDocuments({ userEmail: session.user.email });

    const widget: Omit<DashboardWidget, "_id"> = {
      userEmail: session.user.email,
      title,
      question,
      chartType,
      collection,
      pipeline: pipeline ?? [],
      cachedData: data as Record<string, unknown>[],
      insight,
      createdAt: new Date(),
      updatedAt: new Date(),
      position: existing,
    };

    const result = await db.collection(COL).insertOne(widget);
    return NextResponse.json({ widget: { ...widget, _id: result.insertedId } }, { status: 201 });
  } catch (err) {
    console.error("[my-dashboard POST]", err);
    return NextResponse.json({ error: "Failed to create widget." }, { status: 500 });
  }
}

// ── PATCH — rename / change chartType ─────────────────────────────────────────
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  let body: { title?: string; chartType?: ChartType };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const update: Record<string, unknown> = { updatedAt: new Date() };
  if (body.title) update.title = body.title.trim();
  if (body.chartType) update.chartType = body.chartType;

  try {
    const db = await getDb();
    const res = await db.collection(COL).updateOne(
      { _id: new ObjectId(id), userEmail: session.user.email },
      { $set: update }
    );
    if (res.matchedCount === 0)
      return NextResponse.json({ error: "Widget not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[my-dashboard PATCH]", err);
    return NextResponse.json({ error: "Failed to update." }, { status: 500 });
  }
}

// ── DELETE — remove a widget ──────────────────────────────────────────────────
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  try {
    const db = await getDb();
    const res = await db.collection(COL).deleteOne({
      _id: new ObjectId(id),
      userEmail: session.user.email,
    });
    if (res.deletedCount === 0)
      return NextResponse.json({ error: "Widget not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[my-dashboard DELETE]", err);
    return NextResponse.json({ error: "Failed to delete." }, { status: 500 });
  }
}
