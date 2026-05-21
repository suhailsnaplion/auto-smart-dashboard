/**
 * GET /api/history
 * Returns the last 50 queries made by the current user.
 */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export async function GET(_req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  const logs = await db
    .collection("query_audit_log")
    .find({ userEmail: session.user.email })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();

  return NextResponse.json({ logs });
}
