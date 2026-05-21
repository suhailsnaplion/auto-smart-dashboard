/**
 * GET /api/dashboards/failure-analysis?from=ISO&to=ISO
 *
 * For each active campaign target, returns the distribution of failure reasons
 * for leads that failed (success=false) during the specified period.
 *
 * Response shape:
 * {
 *   models: [{
 *     label: string,
 *     vehicleType: string,
 *     totalAttempted: number,
 *     totalFailed: number,
 *     failurePct: number,
 *     reasons: [{ reason: string, count: number, pct: number }]
 *   }],
 *   dateRange: { from: string, to: string }
 * }
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  CAMPAIGN_TARGETS,
  CONFIG_VERSION,
  matchesPatterns,
  type TargetEntry,
} from "@/lib/campaign-targets";

// ── Status → readable failure category ───────────────────────────────────────
function categorizeStatus(raw: string | null | undefined): string {
  const s = (raw ?? "").toLowerCase().trim();
  if (!s) return "Unknown";

  // Duplicate
  if (
    s === "duplicate_lead" ||
    s === "duplicate" ||
    s.includes("duplicate_data") ||
    s.includes("already exists") ||
    s.includes("already a customer") ||
    s.includes("existing lead") ||
    s.includes("already been claimed") ||
    s.includes("duplicate data")
  )
    return "Duplicate Lead";

  // No dealer / showroom
  if (
    s.includes("dealer id is missing") ||
    s.includes("no showroom available") ||
    s.includes("invalid/inactive dealer") ||
    s.includes("dealer or branch")
  )
    return "No Dealer / Showroom";

  // Invalid source channel
  if (s.includes("invalid source channel") || s.includes("sourcechannel=invalid"))
    return "Invalid Source Channel";

  // Validation — hub
  if (s.includes("hub") && s.includes("not allowed to be empty")) return "Missing Hub";

  // Validation — pincode
  if (s.includes("pincode")) return "Invalid Pincode";

  // Validation — email
  if (s.includes("email") && (s.includes("valid") || s.includes("formed")))
    return "Invalid Email";

  // Validation — name format
  if (s.includes("name") && (s.includes("format") || s.includes("only letters")))
    return "Invalid Name Format";

  // Validation — state
  if (s.includes('"state"') && s.includes("not allowed")) return "Missing State";

  // Picklist / field value
  if (s.includes("picklist") || (s.includes("bad value") && s.includes("restricted")))
    return "Invalid Field Value";

  // Phone / mobile
  if (s.includes("mobile no") || s.includes("phone number is not valid"))
    return "Invalid Phone Number";

  // HTTP 403
  if (s.startsWith("403") || s.includes("access denied") || s.includes("forbidden"))
    return "Access Denied (403)";

  // HTTP 500
  if (
    s === "500 internal_server_error" ||
    s.startsWith("500 internal server error")
  )
    return "Server Error (500)";

  // HTTP 502
  if (s === "502 bad_gateway" || s.startsWith("502 ")) return "Bad Gateway (502)";

  // HTTP 503
  if (s === "503 service_unavailable" || s.startsWith("503 ")) return "Service Unavailable (503)";

  // HTTP 504
  if (
    s === "504 gateway_timeout" ||
    s.startsWith("504 ") ||
    s.includes("gateway time-out")
  )
    return "Gateway Timeout (504)";

  // Generic API failure (catch-all for remaining api failure:: / api call failed:)
  if (s.startsWith("api failure") || s.startsWith("api call failed"))
    return "API Failure";

  // Lead update
  if (s.startsWith("lead update")) return "Lead Update Error";

  // Success statuses that somehow ended up in failed bucket (success=false but status=Success)
  if (s === "success" || s === "success - none" || s.startsWith("success "))
    return "Success (Mismatch)";

  return "Other";
}

// ── Helpers (same as campaign-delivery route) ─────────────────────────────────
function typeLabel(t: string): string {
  switch ((t ?? "OTHER").toUpperCase()) {
    case "CAR":           return "Car";
    case "BIKE":          return "Bike";
    case "THREE WHEELER": return "3-Wheeler";
    case "BUS":           return "Bus";
    case "TRUCK":         return "Truck";
    default:              return t ?? "Other";
  }
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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

    // ── Load active targets (same versioned seeding as campaign-delivery) ──
    let activeTargets: TargetEntry[] = [];
    try {
      const metaColl = db.collection("campaign_targets_meta");
      const targetsColl = db.collection("campaign_targets");
      const meta = await metaColl.findOne({ _id: "version" } as Record<string, unknown>);
      const storedVersion = (meta as { value?: number } | null)?.value ?? 0;

      if (storedVersion < CONFIG_VERSION) {
        await targetsColl.deleteMany({});
        await metaColl.deleteMany({});
        await targetsColl.insertMany(
          CAMPAIGN_TARGETS.map((t) => ({ ...t, createdAt: new Date(), updatedAt: new Date() }))
        );
        await metaColl.insertOne({ _id: "version", value: CONFIG_VERSION } as Record<string, unknown>);
        activeTargets = CAMPAIGN_TARGETS;
      } else {
        const dbTargets = await targetsColl.find({}).toArray();
        activeTargets =
          dbTargets.length > 0
            ? dbTargets.map((t) => ({
                label: t.label as string,
                slugPatterns: t.slugPatterns as string[],
                target: t.target as number,
                vehicleType: t.vehicleType as TargetEntry["vehicleType"],
                matchField: (t.matchField as TargetEntry["matchField"]) ?? "modelSlug",
              }))
            : CAMPAIGN_TARGETS;
      }
    } catch {
      activeTargets = CAMPAIGN_TARGETS;
    }

    // ── Two parallel queries: attempts + failures ─────────────────────────────
    const [failedRaw, attemptedRaw] = await Promise.all([
      // Failed leads: group by modelSlugName + campaign + status
      db.collection("lms_leads_campaign_v4").aggregate(
        [
          { $match: { ...dateMatch, success: false } },
          {
            $group: {
              _id: {
                modelSlugName: "$modelSlugName",
                campaign: "$campaign",
                status: "$status",
              },
              count: { $sum: 1 },
            },
          },
        ],
        { maxTimeMS: 30000 }
      ).toArray(),

      // All attempts: group by modelSlugName + campaign (for failure %)
      db.collection("lms_leads_campaign_v4").aggregate(
        [
          { $match: dateMatch },
          {
            $group: {
              _id: {
                modelSlugName: "$modelSlugName",
                campaign: "$campaign",
              },
              total: { $sum: 1 },
            },
          },
        ],
        { maxTimeMS: 30000 }
      ).toArray(),
    ]);

    type FailedDoc = {
      _id: { modelSlugName: string; campaign: string; status: string };
      count: number;
    };
    type AttemptedDoc = {
      _id: { modelSlugName: string; campaign: string };
      total: number;
    };

    const failed = failedRaw as FailedDoc[];
    const attempted = attemptedRaw as AttemptedDoc[];

    // ── Build per-target failure distribution ─────────────────────────────────
    const models = activeTargets.map((tgt) => {
      const useField = tgt.matchField === "campaign" ? "campaign" : "modelSlugName";

      // Filter failed rows matching this target
      const matchingFailed = failed.filter((r) =>
        matchesPatterns((r._id[useField] ?? "").toLowerCase(), tgt.slugPatterns)
      );

      // Filter attempt rows matching this target
      const matchingAttempted = attempted.filter((r) =>
        matchesPatterns((r._id[useField] ?? "").toLowerCase(), tgt.slugPatterns)
      );

      const totalAttempted = matchingAttempted.reduce((s, r) => s + r.total, 0);
      const totalFailed = matchingFailed.reduce((s, r) => s + r.count, 0);

      // Aggregate by failure category
      const reasonMap = new Map<string, number>();
      for (const r of matchingFailed) {
        const category = categorizeStatus(r._id.status);
        reasonMap.set(category, (reasonMap.get(category) ?? 0) + r.count);
      }

      const reasons = Array.from(reasonMap.entries())
        .map(([reason, count]) => ({
          reason,
          count,
          pct: totalFailed > 0 ? Math.round((count / totalFailed) * 100) : 0,
        }))
        .sort((a, b) => b.count - a.count);

      return {
        label: tgt.label,
        vehicleType: typeLabel(tgt.vehicleType),
        totalAttempted,
        totalFailed,
        failurePct:
          totalAttempted > 0
            ? Math.round((totalFailed / totalAttempted) * 100)
            : 0,
        reasons,
      };
    });

    // Only include models that had at least one failed lead
    const modelsWithFailures = models.filter((m) => m.totalFailed > 0);

    return NextResponse.json({
      models: modelsWithFailures,
      dateRange: { from: dateFrom.toISOString(), to: dateTo.toISOString() },
    });
  } catch (err: unknown) {
    console.error("[/api/dashboards/failure-analysis]", err);
    const message = err instanceof Error ? err.message : "An error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
