"use client";

import { useState } from "react";
import {
  Send,
  Loader2,
  Sparkles,
  ChevronRight,
  LightbulbIcon,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Download,
  Code2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { InsightResponse } from "@/lib/summarizer";

interface ApiResponse {
  insight?: InsightResponse;
  meta?: { collection: string; resultCount: number; durationMs: number };
  pipeline?: Record<string, unknown>[];
  rawData?: Record<string, unknown>[];
  error?: string;
}

const EXAMPLE_QUESTIONS = [
  "How many leads were generated this month?",
  "Which car model has the highest lead volume?",
  "Show me distribution of failure reasons this month",
  "Which state generates the most leads?",
  "Show me leads by source type",
  "Compare lead success vs failure by source",
  "How many unique leads came from Facebook this month?",
  "Which city has the most active dealers?",
  "Show me monthly lead trend for the last 6 months",
  "What are the top 10 campaign lead failure reasons?",
  "Which car models are trending right now?",
  "How many EV campaigns are currently active?",
];

// ─── Sub-components ────────────────────────────────────────────────────────────

function SingleResult({ insight }: { insight: InsightResponse }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <p className="text-2xl font-bold text-slate-900 leading-snug">{insight.summary}</p>
      {insight.dataSnapshot && (
        <p className="mt-3 text-sm text-slate-500 bg-slate-50 rounded-lg px-4 py-2.5 font-mono">
          {insight.dataSnapshot}
        </p>
      )}
    </div>
  );
}

function TableResult({ insight }: { insight: InsightResponse }) {
  const headers = insight.tableHeaders ?? [];
  const rows = insight.tableRows ?? [];

  // Compute column totals — only for numeric columns (skip col 0 = label column)
  const totals = headers.map((_, ci) => {
    if (ci === 0) return null;
    const sum = rows.reduce((acc, row) => {
      const v = row[ci];
      return acc + (typeof v === "number" ? v : 0);
    }, 0);
    return sum;
  });
  const hasNumericCols = totals.some((t) => t !== null && t > 0);

  return (
    <div className="space-y-4">
      {insight.summary && (
        <p className="text-slate-600 text-sm leading-relaxed">{insight.summary}</p>
      )}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {headers.map((h, i) => (
                  <th
                    key={i}
                    className={`px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide whitespace-nowrap ${
                      i === 0 ? "text-left" : "text-right"
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
              {hasNumericCols && (
                <tr className="bg-indigo-50 border-b-2 border-indigo-200">
                  {totals.map((total, ci) => (
                    <td
                      key={ci}
                      className={`px-4 py-2.5 font-bold text-indigo-700 text-sm tabular-nums ${
                        ci === 0 ? "text-left" : "text-right"
                      }`}
                    >
                      {ci === 0 ? "Total" : total !== null ? total.toLocaleString("en-US") : ""}
                    </td>
                  ))}
                </tr>
              )}
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr
                  key={ri}
                  className={`border-b border-slate-100 hover:bg-slate-50 transition ${
                    ri === 0 ? "font-medium" : ""
                  }`}
                >
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`px-4 py-3 text-slate-700 ${ci === 0 ? "text-left" : "text-right tabular-nums"}`}
                    >
                      {ci > 0 && typeof cell === "number"
                        ? cell.toLocaleString("en-US")
                        : String(cell ?? "—")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {insight.dataSnapshot && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">
            {insight.dataSnapshot}
          </div>
        )}
      </div>
    </div>
  );
}

function BreakdownResult({ insight }: { insight: InsightResponse }) {
  const headers = insight.tableHeaders ?? [];
  const rows = insight.tableRows ?? [];
  const maxVal = Math.max(...rows.map((r) => (typeof r[1] === "number" ? r[1] : 0)));
  const total = rows.reduce((acc, r) => acc + (typeof r[1] === "number" ? r[1] : 0), 0);

  return (
    <div className="space-y-4">
      {insight.summary && (
        <p className="text-slate-600 text-sm leading-relaxed">{insight.summary}</p>
      )}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Total banner */}
        {total > 0 && (
          <div className="px-4 py-2.5 bg-indigo-50 border-b-2 border-indigo-200 flex items-center justify-between">
            <span className="text-sm font-bold text-indigo-700">Total</span>
            <span className="text-sm font-bold text-indigo-700 tabular-nums">{total.toLocaleString("en-US")}</span>
          </div>
        )}
        <div className="px-4 py-3 border-b border-slate-100 flex gap-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
          {headers.map((h, i) => (
            <span key={i} className={i === 0 ? "flex-1" : "w-24 text-right"}>{h}</span>
          ))}
        </div>
        <div className="divide-y divide-slate-50">
          {rows.map((row, ri) => {
            const val = typeof row[1] === "number" ? row[1] : 0;
            const pct = maxVal > 0 ? (val / maxVal) * 100 : 0;
            return (
              <div key={ri} className="px-4 py-3 flex items-center gap-4 hover:bg-slate-50">
                <span className="flex-1 text-sm text-slate-700 font-medium truncate">{String(row[0] ?? "—")}</span>
                <div className="flex items-center gap-2 w-40">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm tabular-nums text-slate-600 w-16 text-right">
                    {val.toLocaleString("en-US")}
                  </span>
                </div>
                {row[2] !== undefined && (
                  <span className="text-xs text-slate-400 w-12 text-right">{String(row[2])}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TrendResult({ insight }: { insight: InsightResponse }) {
  // Reuse table view for trend data — clear tabular format
  return <TableResult insight={insight} />;
}

function InsightCards({ insight }: { insight: InsightResponse }) {
  const hasTakeaways = insight.keyTakeaways && insight.keyTakeaways.length > 0;
  const hasNextSteps = insight.nextSteps && insight.nextSteps.length > 0;
  if (!hasTakeaways && !hasNextSteps) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {hasTakeaways && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
            Key Takeaways
          </h3>
          <ul className="space-y-2">
            {insight.keyTakeaways!.map((t, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700">
                <span className="w-5 h-5 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
      {hasNextSteps && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            <LightbulbIcon className="w-3.5 h-3.5 text-amber-500" />
            Suggested Next Steps
          </h3>
          <ul className="space-y-2">
            {insight.nextSteps!.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ResultRenderer({ insight }: { insight: InsightResponse }) {
  switch (insight.responseType) {
    case "single":
      return <SingleResult insight={insight} />;
    case "table":
    case "comparison":
      return <TableResult insight={insight} />;
    case "breakdown":
      return <BreakdownResult insight={insight} />;
    case "trend":
      return <TrendResult insight={insight} />;
    case "empty":
      return (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-amber-800 text-sm">
          {insight.summary}
        </div>
      );
    default:
      return <SingleResult insight={insight} />;
  }
}

// ─── Main page ─────────────────────────────────────────────────────────────────

export default function QueryPage() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [exporting, setExporting] = useState(false);
  const [showPipeline, setShowPipeline] = useState(false);

  async function handleExport() {
    if (!result?.insight) return;
    setExporting(true);
    try {
      // Use full raw pipeline data if available; fall back to AI-summarized tableRows
      let headers: string[];
      let rows: (string | number)[][];
      if (result.rawData && result.rawData.length > 0) {
        const rawKeys = Object.keys(result.rawData[0]);
        // For group-by queries, MongoDB stores the group key in "_id".
        // Use the AI's tableHeaders for human-readable column names; fall back to raw field names.
        headers = rawKeys.map((k, i) => {
          if (k === "_id") return result.insight!.tableHeaders?.[0] ?? "Group";
          return result.insight!.tableHeaders?.[i] ?? k;
        });
        rows = result.rawData.map((row) =>
          rawKeys.map((k) => {
            const v = row[k];
            return v === null || v === undefined
              ? ""
              : typeof v === "object"
              ? JSON.stringify(v)
              : (v as string | number);
          })
        );
      } else if (result.insight.tableHeaders && result.insight.tableRows) {
        headers = result.insight.tableHeaders;
        rows = result.insight.tableRows;
      } else {
        return;
      }
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headers,
          rows,
          question,
          collection: result.meta?.collection,
        }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `insight-export-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  async function handleAsk(q?: string) {
    const query = (q ?? question).trim();
    if (!query || loading) return;
    if (q) setQuestion(q);

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query }),
      });
      const data: ApiResponse = await res.json();
      setResult(data);
    } catch {
      setResult({ error: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-500" />
          Ask Your Data
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Type any business question in plain English — we'll fetch and explain the answer.
        </p>
      </div>

      {/* Input area */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-6">
        <div className="flex gap-3 items-end">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleAsk();
              }
            }}
            placeholder="e.g. Show me distribution of failure reasons this month"
            rows={3}
            maxLength={500}
            className="flex-1 resize-none text-sm text-slate-800 placeholder-slate-400 focus:outline-none leading-relaxed"
          />
          <button
            onClick={() => handleAsk()}
            disabled={loading || !question.trim()}
            className="flex-shrink-0 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-700 transition disabled:opacity-40 flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {loading ? "Thinking…" : "Ask"}
          </button>
        </div>
        <div className="flex justify-end mt-1">
          <span className="text-xs text-slate-400">{question.length}/500</span>
        </div>
      </div>

      {/* Example questions */}
      {!result && !loading && (
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3">Try asking</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EXAMPLE_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => handleAsk(q)}
                className="text-left text-sm text-slate-600 bg-white border border-slate-200 rounded-xl px-4 py-3 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50 transition flex items-center gap-2 group"
              >
                <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-indigo-400 flex-shrink-0" />
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 animate-pulse">
          <div className="h-4 bg-slate-100 rounded w-3/4" />
          <div className="h-4 bg-slate-100 rounded w-1/2" />
          <div className="h-32 bg-slate-50 rounded-xl mt-4" />
        </div>
      )}

      {/* Error */}
      {result?.error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-800 text-sm">Couldn't get an answer</p>
            <p className="text-red-600 text-sm mt-0.5">{result.error}</p>
          </div>
        </div>
      )}

      {/* Result */}
      {result?.insight && (
        <div className="space-y-4 animate-fade-in">
          {/* Meta pill + Query toggle */}
          {result.meta && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="bg-slate-100 px-2.5 py-1 rounded-full">
                {result.meta.resultCount.toLocaleString("en-IN")} records · <strong>{result.meta.collection}</strong>
              </span>
              <span className="bg-slate-100 px-2.5 py-1 rounded-full">
                {(result.meta.durationMs / 1000).toFixed(1)}s
              </span>
              <span className="bg-slate-100 px-2.5 py-1 rounded-full capitalize">
                {result.insight.responseType}
              </span>
            </div>
            {result.pipeline && (
              <button
                onClick={() => setShowPipeline((v) => !v)}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 border border-slate-200 hover:border-indigo-300 bg-white px-3 py-1.5 rounded-lg transition"
              >
                <Code2 className="w-3.5 h-3.5" />
                View Query
                {showPipeline ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
            </div>
          )}

          {/* Collapsible pipeline panel */}
          {showPipeline && result.pipeline && (
            <div className="bg-slate-900 rounded-2xl border border-slate-700 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">MongoDB Aggregation Pipeline</span>
                  <span className="text-xs text-slate-500 font-mono bg-slate-800 px-2 py-0.5 rounded">db.{result.meta?.collection}.aggregate([...])</span>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(result.pipeline, null, 2));
                  }}
                  className="text-xs text-slate-400 hover:text-white transition px-2 py-1 rounded hover:bg-slate-700"
                >
                  Copy
                </button>
              </div>
              <pre className="p-4 text-xs text-emerald-300 overflow-x-auto leading-relaxed max-h-80 overflow-y-auto">
                {JSON.stringify(result.pipeline, null, 2)}
              </pre>
            </div>
          )}

          {/* Primary result — type-aware */}
          <ResultRenderer insight={result.insight} />

          {/* Takeaways + Next steps — only when AI decides they're relevant */}
          <InsightCards insight={result.insight} />

          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => { setResult(null); setQuestion(""); }}
              className="text-sm text-slate-500 hover:text-slate-800 transition"
            >
              Ask another question →
            </button>
            {(result.rawData?.length || (result.insight.tableHeaders && result.insight.tableRows)) && (
              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex items-center gap-2 border border-slate-200 text-slate-600 px-3 py-2 rounded-xl text-sm hover:bg-slate-50 transition disabled:opacity-40"
              >
                {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {exporting ? "Exporting…" : "Export CSV"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}



