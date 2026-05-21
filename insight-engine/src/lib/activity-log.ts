import { getDb } from "@/lib/mongodb";

export type ActivityEvent = "login" | "query" | "export" | "dashboard_view";

export async function logActivity(params: {
  userEmail: string;
  userName?: string;
  event: ActivityEvent;
  detail?: string;
  meta?: Record<string, unknown>;
}) {
  try {
    const db = await getDb();
    await db.collection("activity_log").insertOne({
      ...params,
      timestamp: new Date(),
    });
  } catch {
    // Never let logging break the main request
  }
}
