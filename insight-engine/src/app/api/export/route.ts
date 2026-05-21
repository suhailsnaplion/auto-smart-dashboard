/**
 * POST /api/export
 * Converts tableRows from a query result to CSV and streams it back.
 * Logs the export event to activity_log.
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logActivity } from "@/lib/activity-log";

function toCSV(headers: string[], rows: (string | number)[][]): string {
  const escape = (v: string | number) => {
    const s = String(v ?? "");
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  const lines = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ];
  return lines.join("\r\n");
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { headers, rows, question, collection } = body;

  if (!Array.isArray(headers) || !Array.isArray(rows)) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const csv = toCSV(headers, rows);
  const filename = `insight-export-${Date.now()}.csv`;

  // Log the export (fire and forget)
  logActivity({
    userEmail: session.user.email!,
    userName: session.user.name ?? undefined,
    event: "export",
    detail: question ?? "Exported query results",
    meta: { collection, rowCount: rows.length },
  }).catch(() => {});

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
