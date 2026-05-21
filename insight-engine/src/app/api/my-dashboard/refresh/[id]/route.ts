/**
 * POST /api/my-dashboard/refresh/[id]
 * Re-runs the stored pipeline for a widget and updates cachedData.
 * Only the owning user can refresh their own widget.
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { runQuery } from "@/lib/query-engine";
import { summarizeResults } from "@/lib/summarizer";

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = params;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  try {
    const db = await getDb();
    const widget = await db.collection("user_dashboards").findOne({
      _id: new ObjectId(id),
      userEmail: session.user.email,
    });

    if (!widget)
      return NextResponse.json({ error: "Widget not found." }, { status: 404 });

    const { data, collection, error: queryError } = await runQuery(widget.question as string);
    if (queryError)
      return NextResponse.json({ error: queryError }, { status: 422 });

    const insight = await summarizeResults(widget.question as string, data, collection);

    await db.collection("user_dashboards").updateOne(
      { _id: new ObjectId(id) },
      { $set: { cachedData: data, insight, updatedAt: new Date() } }
    );

    return NextResponse.json({ cachedData: data, insight });
  } catch (err) {
    console.error("[my-dashboard refresh]", err);
    return NextResponse.json({ error: "Failed to refresh." }, { status: 500 });
  }
}
