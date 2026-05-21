/**
 * NL-to-Mongo Query Engine
 *
 * Converts a plain-English question into a safe, read-only MongoDB aggregation pipeline.
 * Security: read-only user + server-side operator whitelist + collection whitelist.
 */

import { openai, DEPLOYMENT } from "@/lib/azure-openai";
import { getDb } from "@/lib/mongodb";

// ─── Security: only these collections are queryable ───────────────────────────
export const ALLOWED_COLLECTIONS = [
  "lms_leads",
  "lms_leads_campaign_v4",
  "lead_campaign_execution_logs",
  "leadCampaignExecutionLog",
  "lms_user_v4",
  "campaign_v5",
  "campaign_v4",
  "dealers_v1",
  "car_model_v24",
  "car_manufacturer_v22",
  "variants_v25",
  "bookings_v1",
  "lms_offers_v2",
  "lead_communication_log",
  "tvs_retail_data",
  "purchase",
  "ask_auto",
  "query_audit_log",
];

// ─── Security: forbidden aggregation stages ───────────────────────────────────
const FORBIDDEN_STAGES = ["$out", "$merge", "$indexStats", "$currentOp", "$listSessions"];

// ─── Mongo schema hints sent to the AI (update to match your actual schema) ──
const SCHEMA_CONTEXT = `
You are connected to the HT Auto (ht-vernacular) MongoDB database — India's leading automotive media and lead management platform.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
COLLECTION ROUTING RULES — FOLLOW STRICTLY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

RULE 1 — "LEADS" QUERIES → lms_leads (ALWAYS)
Use lms_leads whenever the user says "leads", "lead volume", "leads generated", "how many leads", "lead data", "leads with source X".
This includes ANY source filter — if the user asks "leads from whatsapp" or "leads with source facebook", STILL use lms_leads.
lms_leads schema includes: createdDate, userId, cityName, modelSlugName, modelName, source, medium, campaign, pageUrl, timesVisited.
Default count = $match → $count (one doc per lead, NO $group). Only group on userId when user explicitly asks for UNIQUE leads.
ALWAYS filter source with anchored case-insensitive regex (exact value, not substring): { source: { $regex: "^<term>$", $options: "i" } }
Apply the same anchored regex to short enum-like fields (source, medium): { field: { $regex: "^<value>$", $options: "i" } }
For descriptive-name fields (campaign, modelSlugName, modelName, cityName), use UNANCHORED substring regex: { field: { $regex: "<value>", $options: "i" } } — campaign names are long strings that contain the search term, not exact equals.

RULE 2 — "CAMPAIGN" QUERIES → lms_leads_campaign_v4 (ONLY for campaign-specific data)
Use lms_leads_campaign_v4 ONLY when user explicitly asks about:
- campaign performance, campaign leads, campaign success/failure rates
- lead delivery to OEMs/dealers, lead outcomes
- "which campaigns", "campaign-wise", "campaign data"
success = true → lead was successfully delivered. success = false → lead failed.
For UNIQUE leads, group on leadId field.
ALWAYS filter source with anchored case-insensitive regex (exact value, not substring): { source: { $regex: "^<term>$", $options: "i" } }
Apply anchored regex to short enum-like fields (source, medium): { field: { $regex: "^<value>$", $options: "i" } }
For descriptive-name fields (campaign, modelSlugName, modelName, cityName), use UNANCHORED substring regex: { field: { $regex: "<value>", $options: "i" } }

RULE 3 — FAILURE REASON QUERIES → lead_campaign_execution_logs
Use lead_campaign_execution_logs ONLY when user asks about:
- why leads failed, failure reasons, failure analysis, campaign errors

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
COLLECTION SCHEMAS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

lms_leads (2.3M docs — raw lead events, one doc = one lead):
{ _id, createdDate (ISODate), modifiedDate (ISODate), userId (string — use for unique lead dedup), clientLeadId (string — e.g. "00QT...", use for Salesforce/CRM lead ID lookups), cityName, modelSlugName, modelName, source (string — case-inconsistent, always use $regex $options:"i" to filter), medium (string), campaign (string), pageUrl, timesVisited, interestedIn, _class }
NOTE: lms_leads has NO "type", "brand", or "manufacturerName" field. To filter/group by vehicle type or brand, you MUST join with car_model_v24 via $lookup on modelSlugName = slugName.
NOTE: source field exists on ~2M of 2.3M docs. ALWAYS use anchored regex for source: { source: { $regex: "^<term>$", $options: "i" } } — exact match only. NEVER use bare unanchored regex like { $regex: "whatsapp" } for source/medium as it matches substrings.
NOTE: For prefix queries ("starts with"), use: { field: { $regex: "^<prefix>", $options: "i" } } — anchor at start only, no $ at end.

lms_leads_campaign_v4 (710K docs — campaign lead delivery log):
{ _id, createdDate (ISODate), updatedDate (ISODate), leadId (string — internal MongoDB-style ID, NOT the CRM lead ID), clientLeadId (string — CRM/Salesforce lead ID, e.g. starts with "00Q"; SPARSE field, not present on all docs), userName, emailId, mobileNo, cityName, state, modelSlugName, campaign (string), source (string: "facebook"|"autolead"|"htauto_lead-form"|"htauto_whatsapp"|"htauto_chatbot"), success (bool: true=delivered, false=failed), campaignType, campaignFlow, _class }
IMPORTANT: When user asks about "clientLeadId", "client lead id", "CRM lead id", "Salesforce lead id", or IDs starting with "00Q" — use the field "clientLeadId" (NOT "leadId"). "leadId" is an internal ID and will never match "00Q..." patterns.
NOTE: The 'status' field stores raw upstream API responses and is NOT usable for filtering. NEVER filter on status. Use ONLY 'success' (boolean) for lead outcome: { success: true } for successful/delivered leads, { success: false } for failed leads. NEVER use { status: "success" } or { status: "delivered" } — those will always return 0 results.

lead_campaign_execution_logs (2.3M docs — failure reason log):
{ _id, leadId, campaign, executedAt (ISODate), modelSlugName, userMobile, source, identificationReasons (array), failureReason (string), _class }

lms_user_v4 (1.1M docs — registered users):
{ _id, userName, mobileNo, emailId, otpVerified (bool), callVerified (bool), whatsAppVerified (bool), createdDate (ISODate), modifiedDate (ISODate) }

campaign_v5 (278 docs — active campaign config):
{ _id, name, brand, model, active (bool), type, isEv (bool), brandUrl, modelUrl, campaignType }

dealers_v1 (7K docs — dealer master):
{ _id, dealerName, city, state, pinCode, isActive (bool), isApproved (bool), manufacturerName, manufacturerSlugName, testDriveAvailable (bool) }

car_model_v24 (2.3K docs — car model master):
{ _id, name, slugName, manufacturerName, minPrice (number), maxPrice (number), isApproved (bool), isUpcoming (bool), isTrending (bool), launchDate (ISODate), rating (number), type (string: "CAR"|"BIKE"|"BUS"|"TRUCK"|"THREE WHEELER"|null — vehicle segment, use this for type-wise breakdowns) }

car_manufacturer_v22 (219 docs — car brand master):
{ _id, manufactureName, slugName, isApproved (bool), tier (string: "T1"|"T2"|"T3"), type (string: "car"|"bike"), popularityIndex (number) }

variants_v25 (2.9K docs — variant specs and pricing):
{ _id, name, slugName, carModelObjectId, isApproved (bool), variantSpec (object), price (object), createdDate (ISODate) }

bookings_v1 (30 docs — online car bookings):
{ _id, bookingId, userId, model, status (string: "pending"|"confirmed"|"delivered"|"cancelled"), bookingAmount (number), createdAt (ISODate) }

lms_offers_v2 (111K docs — offers per model/city):
{ _id, startDate (ISODate), endDate (ISODate), modelSlugName, cities (array), state, offerDetail (object), type }
`;

const SYSTEM_PROMPT = `
${SCHEMA_CONTEXT}

Your job is to convert a business analyst's plain-English question into a MongoDB aggregation pipeline.

MANDATORY SUCCESS FILTER RULE (CRITICAL — never skip):
- When the user says "successfully delivered", "delivered successfully", "successful leads", "success leads", "delivered leads", or "success=true" → you MUST add { "success": true } to the $match stage.
- When the user says "failed leads", "failed deliveries", "unsuccessful" → you MUST add { "success": false } to the $match stage.
- This filter ALWAYS goes inside the FIRST $match stage, alongside the date filter. Example: { $match: { createdDate: { ... }, success: true, modelSlugName: { $ne: null } } }
- NEVER omit success filter when the user specifies delivery status. It is a boolean field — use true/false, NOT "success"/"failed" strings.

MANDATORY COLLECTION ROUTING (never deviate):
- ANY question containing "leads", "lead volume", "lead data", "leads generated", "leads with source", "leads from <channel>" → ALWAYS use lms_leads. Source filtering is done on the lms_leads.source field.
- ONLY use lms_leads_campaign_v4 when user explicitly says "campaign", "campaign performance", "campaign success/failure", "lead delivery".
- ONLY use lead_campaign_execution_logs when user asks about "failure reasons", "why leads failed", "execution errors".
- For short enum fields (source, medium): use anchored regex for exact case-insensitive match: { field: { $regex: "^<value>$", $options: "i" } }. These have fixed values like "whatsapp", "meta", "social" — unanchored would match substrings like "htauto_meta".
- For descriptive-name fields (campaign, modelName, modelSlugName, cityName): use UNANCHORED substring regex: { field: { $regex: "<value>", $options: "i" } }. Campaign names are long descriptive strings (e.g. "TVS IQube Electric Q1 2026") — anchored regex would return 0 results.
- For PREFIX queries ("starts with X", "begins with X"): use start-anchored regex: { field: { $regex: "^<prefix>", $options: "i" } } — anchor at start only, NO $ at end.

MANDATORY DATE RULES:
- All date comparisons MUST use: { "$date": "YYYY-MM-DDTHH:MM:SSZ" } format (not plain strings).
- "this month" = createdDate >= { "$date": "2026-05-01T00:00:00Z" }
- "this year" = createdDate >= { "$date": "2026-01-01T00:00:00Z" }
- "last 7 days" = createdDate >= { "$date": "2026-05-07T00:00:00Z" }
- "last 30 days" = createdDate >= { "$date": "2026-04-14T00:00:00Z" }
- Today's date is 2026-05-14. Always compute dates relative to this.

COUNTING RULES (CRITICAL — follow exactly):
- DEFAULT COUNT ("how many leads", "total leads", "count leads"): $match → $count. NO $group stage at all.
- UNIQUE COUNT ("unique leads", "distinct users", "unique users"): $match → $group { _id: "$userId" } → $count.
- DO NOT add a $group stage unless the user explicitly uses the word "unique" or "distinct".
- lms_leads has one document per lead event. Counting documents = counting leads. No deduplication needed by default.

PIPELINE RULES:
1. Return ONLY valid JSON: { "collection": "...", "pipeline": [...] }
2. collection MUST be one of: ${ALLOWED_COLLECTIONS.join(", ")}. This is the PRIMARY collection to aggregate from.
3. NEVER use: ${FORBIDDEN_STAGES.join(", ")}, $where, $function, or any JS execution.
4. For COUNT queries (how many, total count): use $match then $count — do NOT add $limit before $count.
   For GROUP/BREAKDOWN queries: add $sort as the last stage — do NOT add $limit (the system handles it).
   For LIST queries (raw rows): add $limit as the LAST stage (max 500).
5. Use $group + $sort for all analytical/aggregation queries.
6. TYPE-WISE QUERIES — when user asks for breakdown by vehicle type ("type wise", "by type", "bikes vs cars", "segment wise", or filters like "bike leads", "car leads", "3-wheeler leads", "bus leads", "truck leads", "commercial vehicle leads"):
   - The "type" field ONLY exists in car_model_v24 (NOT in lms_leads or lms_leads_campaign_v4). NEVER filter lms_leads.modelSlugName with a regex like "bus|truck|car" — that is wrong and returns incorrect results.
   - ALWAYS join the source collection → car_model_v24 using $lookup on modelSlugName = slugName, then filter/group on car_model_v24.type.
   - Valid type values (exact strings): "CAR", "BIKE", "BUS", "TRUCK", "THREE WHEELER". null means unknown.
   - Commercial vehicles = BUS + TRUCK + THREE WHEELER. Non-commercial = CAR + BIKE.
   - ALWAYS place $match BEFORE $lookup to pre-filter by date, success, etc. NEVER skip any user-specified filters (success, date range, source, etc.) — they ALL go in the first $match stage.
   - MANDATORY pipeline order for type-filtered queries:
     1. { $match: { <date filter>, <success filter if requested>, modelSlugName: { $ne: null } } }
     2. { $lookup: { from: "car_model_v24", localField: "modelSlugName", foreignField: "slugName", as: "modelDoc" } }
     3. { $unwind: { path: "$modelDoc", preserveNullAndEmptyArrays: false } }
     4. { $match: { "modelDoc.type": <type filter> } }   ← ALWAYS add this if user specifies a type
     5. { $group: { _id: <grouping field>, count: { $sum: 1 } } }
     6. { $sort: { ... } }
   - Example for "CAR leads by month with success=true":
     [ { $match: { createdDate: { $gte: {...}, $lt: {...} }, success: true, modelSlugName: { $ne: null } } }, { $lookup: { from: "car_model_v24", localField: "modelSlugName", foreignField: "slugName", as: "modelDoc" } }, { $unwind: { path: "$modelDoc", preserveNullAndEmptyArrays: false } }, { $match: { "modelDoc.type": "CAR" } }, { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdDate" } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } } ]
   - Example for commercial vehicles (bus+truck+three wheeler):
     Step 4 becomes: { $match: { "modelDoc.type": { $in: ["BUS", "TRUCK", "THREE WHEELER"] } } }
   - NEVER use car_manufacturer_v22.type for this — it is ambiguous.

7. CROSS-COLLECTION QUERIES — use $lookup when the question needs data from two collections:
   - ALWAYS place a $match BEFORE $lookup to filter documents first (never $lookup on full collections).
   - Example joining lms_leads → lms_leads_campaign_v4 on userId+modelSlugName:
     { "$lookup": { "from": "lms_leads_campaign_v4", "let": { "uid": "$userId", "slug": "$modelSlugName" }, "pipeline": [ { "$match": { "$expr": { "$and": [ { "$eq": ["$leadId", "$$uid"] }, { "$eq": ["$modelSlugName", "$$slug"] } ] } } } ], "as": "campaignData" } }
   - Use $lookup only when a question explicitly compares or combines data across collections (e.g. "received vs delivered", "leads vs campaign success").
8. If question cannot be answered: { "collection": null, "pipeline": null, "error": "reason" }

Return JSON only. No markdown. No explanation.
`;

export interface QueryResult {
  collection: string | null;
  pipeline: Record<string, unknown>[] | null;
  error?: string;
}

export async function buildMongoQuery(question: string): Promise<QueryResult> {
  // ── Deterministic collection routing ──────────────────────────────────────
  // This overrides whatever the AI picks — prevents hallucinated routing.
  const q = question.toLowerCase();
  let forcedCollection: string | null = null;

  if (/failure.?reason|why.*fail|execution.?error|campaign.?fail/i.test(question)) {
    forcedCollection = "lead_campaign_execution_logs";
  } else if (
    /campaign.?perform|campaign.?success|campaign.?fail|lead.?deliver|campaign.?wise|campaign.?data/i.test(question) ||
    /\bcampaign\b.*(lead|success|fail|model|group|count|total)/i.test(question) ||
    /(lead|success|fail).*(in|for|from|through|via).*\bcampaign\b/i.test(question) ||
    /successful.?lead|failed.?lead|delivered.?lead/i.test(question)
  ) {
    // Explicit campaign-context queries → lms_leads_campaign_v4 (has success field)
    forcedCollection = "lms_leads_campaign_v4";
  } else if (/\blead[s]?\b/i.test(question)) {
    // Generic "leads" question (no campaign context) → lms_leads
    forcedCollection = "lms_leads";
  }

  // Build prompt hint so AI generates the right pipeline for the forced collection
  const successRequired = /successf|delivered successfully|successfully delivered|success leads|success=true/i.test(question);
  const failRequired = /\bfailed\b|fail leads|unsuccessful|success=false/i.test(question);
  const successHint = successRequired
    ? `\n\nMANDATORY: The user wants successfully delivered leads. You MUST include { "success": true } inside the first $match stage.`
    : failRequired
    ? `\n\nMANDATORY: The user wants failed leads. You MUST include { "success": false } inside the first $match stage.`
    : "";

  const collectionHint = forcedCollection
    ? `\n\nMANDATORY: Use collection "${forcedCollection}" for this query. Do not use any other collection.`
    : "";

  const response = await openai.chat.completions.create({
    model: DEPLOYMENT,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: question + collectionHint + successHint },
    ],
    temperature: 0,
    max_tokens: 3000,
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0]?.message?.content ?? "{}";
  let parsed: QueryResult;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    // Truncated JSON — surface a clean error instead of crashing
    console.error("[query-engine] JSON parse failed (truncated response?). Length:", raw.length, e);
    return { error: "The AI response was too long and got cut off. Please ask a more specific question or reduce the scope.", collection: "lms_leads", pipeline: [] };
  }

  // Override collection with the deterministic routing result.
  // If the AI returned an error but we have a forced collection, the AI is wrong —
  // clear the error and force a retry with an even more explicit instruction.
  if (forcedCollection) {
    parsed.collection = forcedCollection;
    if (parsed.error && !parsed.pipeline) {
      // AI refused or errored — retry with blunt override
      const retryResponse = await openai.chat.completions.create({
        model: DEPLOYMENT,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content:
              question +
              `\n\nYOU MUST use collection "${forcedCollection}". Ignore any routing rules that suggest otherwise. Generate only the aggregation pipeline for "${forcedCollection}". Return valid JSON.`,
          },
        ],
        temperature: 0,
        max_tokens: 3000,
        response_format: { type: "json_object" },
      });
      const retryRaw = retryResponse.choices[0]?.message?.content ?? "{}";
      let retryParsed: QueryResult;
      try {
        retryParsed = JSON.parse(retryRaw);
      } catch (e) {
        console.error("[query-engine] Retry JSON parse failed. Length:", retryRaw.length, e);
        return { error: "The AI response was too long and got cut off. Please ask a more specific question.", collection: forcedCollection, pipeline: [] };
      }
      retryParsed.collection = forcedCollection;
      return retryParsed;
    }
  }

  return parsed;
}

/**
 * Recursively walks a pipeline and converts any ISO date strings
 * (including { "$date": "..." } extended JSON) to real JS Date objects.
 * This is necessary because the AI outputs strings but MongoDB needs Date objects.
 */
function hydrateDates(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    // Plain ISO date string
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) return d;
    }
    return value;
  }
  if (Array.isArray(value)) return value.map(hydrateDates);
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    // Handle { "$date": "..." } extended JSON format
    if ("$date" in obj && typeof obj["$date"] === "string") {
      const d = new Date(obj["$date"] as string);
      if (!isNaN(d.getTime())) return d;
    }
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      result[k] = hydrateDates(v);
    }
    return result;
  }
  return value;
}

export async function runQuery(question: string): Promise<{
  data: Record<string, unknown>[];
  collection: string;
  pipeline: Record<string, unknown>[];
  error?: string;
}> {
  const querySpec = await buildMongoQuery(question);

  if (querySpec.error || !querySpec.collection || !querySpec.pipeline) {
    return { data: [], collection: "", pipeline: [], error: querySpec.error ?? "Could not build a query for this question." };
  }

  // Security: validate collection is in whitelist
  if (!ALLOWED_COLLECTIONS.includes(querySpec.collection)) {
    return { data: [], collection: "", pipeline: [], error: "Access to this data is not permitted." };
  }

  // Security: validate no forbidden stages crept in
  for (const stage of querySpec.pipeline) {
    const key = Object.keys(stage)[0];
    if (FORBIDDEN_STAGES.includes(key)) {
      return { data: [], collection: "", pipeline: [], error: "Query contains a disallowed operation." };
    }
  }

  // Safety: $lookup must always be preceded by a $match to avoid full-collection scans
  const hasLookup = querySpec.pipeline.some((s) => "$lookup" in s);
  if (hasLookup) {
    const firstStageKey = Object.keys(querySpec.pipeline[0] ?? {})[0];
    if (firstStageKey !== "$match") {
      return { data: [], collection: "", pipeline: [], error: "Cross-collection queries require a date or field filter before joining. Please narrow your question (e.g. add a date range or model name)." };
    }
    // Also validate the $lookup 'from' collection is in the whitelist
    for (const stage of querySpec.pipeline) {
      if ("$lookup" in stage) {
        const fromCol = (stage.$lookup as Record<string, unknown>)?.from as string;
        if (fromCol && !ALLOWED_COLLECTIONS.includes(fromCol)) {
          return { data: [], collection: "", pipeline: [], error: "Access to this data is not permitted." };
        }
      }
    }
  }

  // Convert ISO date strings → real Date objects so $gte/$lte work correctly
  const hydratedPipeline = hydrateDates(querySpec.pipeline) as Record<string, unknown>[];

  // ── Enforce success filter if user asked for delivered/failed leads ────────
  // Guards against AI dropping the success boolean even when explicitly requested.
  const q = question.toLowerCase();
  const wantsSuccess = /successf|delivered successfully|successfully delivered|success leads/i.test(question);
  const wantsFailed = /\bfailed\b|fail leads|unsuccessful/i.test(question);
  if ((wantsSuccess || wantsFailed) && querySpec.collection === "lms_leads_campaign_v4") {
    const firstMatch = hydratedPipeline[0] as Record<string, unknown> | undefined;
    if (firstMatch && "$match" in firstMatch) {
      const matchClause = firstMatch.$match as Record<string, unknown>;
      if (!("success" in matchClause)) {
        matchClause.success = wantsSuccess ? true : false;
      }
    }
  }
  void q; // suppress unused var

  // ── Optimise $lookup pipelines: pre-group by modelSlugName+month before joining ──
  // A naive $lookup on 700K+ docs is slow (45s+). Instead, group by slug (+ any
  // date grouping key) first to get ~2K-10K unique combinations, lookup once, then
  // restore counts. This rewrites any pipeline that has:
  //   $match → $lookup(car_model_v24) → $unwind → ...
  const hasCarModelLookup = hydratedPipeline.some(
    (s) => "$lookup" in s && (s.$lookup as Record<string, unknown>)?.from === "car_model_v24"
  );
  let optimisedPipeline = hydratedPipeline;
  if (hasCarModelLookup) {
    const lookupIdx = hydratedPipeline.findIndex((s) => "$lookup" in s);
    const preStages = hydratedPipeline.slice(0, lookupIdx);
    const postStages = hydratedPipeline.slice(lookupIdx + 2); // skip $lookup + $unwind

    // Detect if there's a date grouping in the post-stages (e.g. $dateToString on createdDate)
    const postStr = JSON.stringify(postStages);
    const hasDateGroup = postStr.includes("$dateToString") || postStr.includes("$month") || postStr.includes("$year");

    let preGroupId: Record<string, unknown>;
    if (hasDateGroup) {
      // Group by slug + month so we preserve the time dimension
      preGroupId = {
        slug: "$modelSlugName",
        month: { $dateToString: { format: "%Y-%m", date: "$createdDate" } },
      };
    } else {
      preGroupId = { slug: "$modelSlugName" };
    }

    const slugGroupStage = {
      $group: { _id: preGroupId, _count: { $sum: 1 } },
    };
    const rewrittenLookup = {
      $lookup: {
        from: "car_model_v24",
        localField: hasDateGroup ? "_id.slug" : "_id",
        foreignField: "slugName",
        as: "modelDoc",
      },
    };
    const rewrittenUnwind = { $unwind: { path: "$modelDoc", preserveNullAndEmptyArrays: false } };

    // Remap post-stages: replace $sum:1 with $sum:"$_count", and date expressions
    // to use the pre-grouped _id.month instead of raw createdDate
    const remapStage = (stage: Record<string, unknown>): Record<string, unknown> => {
      let str = JSON.stringify(stage);
      if (hasDateGroup) {
        // Replace date-to-string expressions referencing createdDate with pre-grouped month
        str = str.replace(
          /\{\s*"\$dateToString"\s*:\s*\{[^}]*"date"\s*:\s*"\$createdDate"[^}]*\}\s*\}/g,
          '"$_id.month"'
        );
      }
      // $sum: 1 → $sum: "$_count"
      str = str.replace(/"(\$sum)":\s*1([,}\]])/g, '"$sum":"$_count"$2');
      return JSON.parse(str);
    };

    optimisedPipeline = [
      ...preStages,
      slugGroupStage,
      rewrittenLookup,
      rewrittenUnwind,
      ...postStages.map(remapStage),
    ];
  }

  // ── Fix $limit placement ──────────────────────────────────────────────────
  // If the AI placed $limit BEFORE a $count or $group stage, it would cap the
  // input to the aggregation and produce wrong counts. Strip any early $limit,
  // then re-add it only as the final stage for list queries.
  const isCountQuery = optimisedPipeline.some((s) => "$count" in s);
  const isGroupQuery = optimisedPipeline.some((s) => "$group" in s);
  const sanitized: Record<string, unknown>[] = [];
  for (const stage of optimisedPipeline) {
    if ("$limit" in stage) continue; // strip all AI-placed $limit — we re-add below if needed
    sanitized.push(stage);
  }
  if (isCountQuery) {
    // $count returns a single document — no limit needed
  } else if (isGroupQuery) {
    // Breakdown / group-by query — each row is an aggregated bucket (not a raw doc).
    // Use a high cap so all distinct groups (e.g. all car models) are returned.
    sanitized.push({ $limit: 5000 });
  } else {
    // Raw list query — cap at 500 documents
    sanitized.push({ $limit: 500 });
  }

  const db = await getDb();
  const data = await db
    .collection(querySpec.collection)
    .aggregate(sanitized, { allowDiskUse: true, maxTimeMS: 60000 })
    .toArray();

  return {
    data: data as Record<string, unknown>[],
    collection: querySpec.collection,
    pipeline: sanitized,
  };
}
