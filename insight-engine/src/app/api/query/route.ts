/**
 * POST /api/query
 * Accepts a natural-language question, runs NL→Mongo→summarize pipeline.
 * Logs every query for audit purposes.
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { runQuery } from "@/lib/query-engine";
import { summarizeResults } from "@/lib/summarizer";
import { getDb } from "@/lib/mongodb";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let question: string;
  try {
    const body = await req.json();
    question = (body.question ?? "").toString().trim();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!question || question.length < 5) {
    return NextResponse.json({ error: "Question is too short." }, { status: 400 });
  }

  if (question.length > 500) {
    return NextResponse.json({ error: "Question too long (max 500 chars)." }, { status: 400 });
  }

  const startedAt = Date.now();

  try {
    const { data, collection, pipeline, error: queryError } = await runQuery(question);

    if (queryError) {
      return NextResponse.json({ error: queryError }, { status: 422 });
    }

    const insight = await summarizeResults(question, data, collection);
    const durationMs = Date.now() - startedAt;

    // Audit log (fire and forget — don't block response)
    getDb().then((db) =>
      db.collection("query_audit_log").insertOne({
        userEmail: session.user?.email,
        question,
        collection,
        pipeline,
        resultCount: data.length,
        durationMs,
        createdAt: new Date(),
      })
    ).catch(() => {}); // never fail the request over an audit log error

    return NextResponse.json({
      insight,
      meta: { collection, resultCount: data.length, durationMs },
      pipeline,
      rawData: data,
    });
  } catch (err) {
    console.error("[/api/query] error:", err);
    const message = err instanceof Error ? err.message : "An error occurred processing your query.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
