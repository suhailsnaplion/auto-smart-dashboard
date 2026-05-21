/**
 * Response Summarizer
 *
 * Produces structured, type-aware responses. The AI decides the best format
 * (table, single value, breakdown, comparison, trend) based on the question and data.
 * Key takeaways and next steps are only included when genuinely useful.
 */

import { openai, DEPLOYMENT } from "@/lib/azure-openai";

// ─── Response types ────────────────────────────────────────────────────────────
export type ResponseType = "single" | "table" | "breakdown" | "comparison" | "trend" | "empty";

export interface InsightResponse {
  responseType: ResponseType;
  summary: string;                        // always present — 1-3 sentences
  tableHeaders?: string[];                // only for table / breakdown
  tableRows?: (string | number)[][];      // only for table / breakdown
  keyTakeaways?: string[];                // only when genuinely useful
  nextSteps?: string[];                   // only when genuinely useful
  dataSnapshot?: string;                  // key numbers callout, optional
}

const SUMMARIZER_SYSTEM = `
You are a senior business analyst for HT Auto — India's leading automotive media and lead management platform.
You receive a business question and raw MongoDB data. Produce a structured, visually useful response.

RESPONSE TYPE RULES — pick the most appropriate:
- "single"     → question asks for one number, one fact, a yes/no, or a brief lookup (e.g. "how many leads this month?")
- "table"      → question asks for a distribution, breakdown, ranking, or list with multiple attributes (e.g. "failure reasons by count", "leads by state", "top models")
- "breakdown"  → question asks for a percentage or proportion split (e.g. "success rate by source", "lead share by city")
- "comparison" → question explicitly compares two or more things (e.g. "Facebook vs Autolead", "this month vs last month")
- "trend"      → question is about change over time (e.g. "monthly trend", "week over week", "growth")
- "empty"      → data returned was empty or the question could not be answered

JSON SHAPE TO RETURN:
{
  "responseType": "single" | "table" | "breakdown" | "comparison" | "trend" | "empty",
  "summary": "1-3 sentence plain-English answer. For 'single', lead with the number. For 'table'/'breakdown', describe what the table shows.",
  "tableHeaders": ["Column 1", "Column 2", ...],   // REQUIRED for table, breakdown, comparison. Omit for single/trend/empty.
  "tableRows": [["value1", 1234], ["value2", 567]], // REQUIRED if tableHeaders present. Max 20 rows. Numbers MUST be plain integers/floats — never comma-formatted strings.
  "keyTakeaways": ["observation 1", "observation 2"], // ONLY include for: failure analysis, comparisons, trends, breakdowns. OMIT for simple counts/lookups.
  "nextSteps": ["action 1", "action 2"],              // ONLY include when there are clear actionable recommendations. OMIT otherwise.
  "dataSnapshot": "e.g. Top state: Uttar Pradesh (7,070 leads)"  // OPTIONAL. Only for table/breakdown to highlight #1 finding.
}

STRICT RULES:
- Never fabricate numbers. Only use data from the provided sample.
- In tableRows, always use plain integers/floats (e.g. 17900, not "17,900"). The UI handles formatting. Strings with commas WILL break JSON parsing.
- For "table" type, tableRows must mirror the raw data — do not summarise rows away.
- keyTakeaways and nextSteps must be null/omitted for "single" and "empty" types.
- For "empty", summary must explain why data may be missing.
- Return JSON only. No markdown. No extra keys.
`;

export async function summarizeResults(
  question: string,
  data: Record<string, unknown>[],
  collection: string
): Promise<InsightResponse> {
  const trimmedData = data.slice(0, 50);
  const dataStr = JSON.stringify(trimmedData, null, 2);

  const userMessage = `
Question: ${question}
Collection queried: ${collection}
Total records returned: ${data.length}
Data sample (up to 50 rows):
${dataStr}
`;

  const response = await openai.chat.completions.create({
    model: DEPLOYMENT,
    messages: [
      { role: "system", content: SUMMARIZER_SYSTEM },
      { role: "user", content: userMessage },
    ],
    temperature: 0.2,
    max_tokens: 1200,
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0]?.message?.content ?? "{}";
  const parsed: InsightResponse = JSON.parse(raw);
  return parsed;
}
