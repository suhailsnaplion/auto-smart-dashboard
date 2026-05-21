import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-guard";

// GET /api/admin/logs?event=query&email=x@y.com&limit=100&page=1
export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const { searchParams } = new URL(req.url);
  const event = searchParams.get("event") || undefined;
  const email = searchParams.get("email") || undefined;
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "100"), 500);
  const page = Math.max(parseInt(searchParams.get("page") ?? "1"), 1);

  const filter: Record<string, unknown> = {};
  if (event) filter.event = event;
  if (email) filter.userEmail = email;

  const db = await getDb();
  const [logs, total] = await Promise.all([
    db
      .collection("activity_log")
      .find(filter)
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    db.collection("activity_log").countDocuments(filter),
  ]);

  return NextResponse.json({
    total,
    page,
    limit,
    logs: logs.map((l) => ({ ...l, _id: l._id.toString() })),
  });
}
