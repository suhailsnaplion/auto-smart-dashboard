"use client";

import { useState, useEffect, useCallback } from "react";
import { Download, ChevronDown, ChevronRight, AlertTriangle } from "lucide-react";
import { downloadExcel } from "@/lib/excel";

// ── Types ────────────────────────────────────────────────────────────────────

interface FailureReason {
  reason: string;
  count: number;
  pct: number;
}

interface ModelFailure {
  label: string;
  vehicleType: string;
  totalAttempted: number;
  totalFailed: number;
  failurePct: number;
  reasons: FailureReason[];
}

interface ApiResponse {
  models: ModelFailure[];
  dateRange: { from: string; to: string };
}

// ── Month options ─────────────────────────────────────────────────────────────

function buildMonthOptions() {
  const options: { label: string; from: string; to: string }[] = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const from = d.toISOString();
    const to = new Date(d.getFullYear(), d.getMonth() + 1, 1).toISOString();
    options.push({
      label: d.toLocaleString("default", { month: "long", year: "numeric" }),
      from,
      to,
    });
  }
  return options;
}

const MONTH_OPTIONS = buildMonthOptions();

// ── Colour palette for reason bars (cycles through 8 colours) ────────────────

const REASON_COLOURS = [
  "bg-red-500",
  "bg-orange-500",
  "bg-amber-500",
  "bg-yellow-500",
  "bg-rose-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-slate-400",
];

function reasonColour(idx: number) {
  return REASON_COLOURS[idx % REASON_COLOURS.length];
}

// ── Sub-component: reason breakdown row ─────────────────────────────────────

function ReasonBreakdown({ reasons }: { reasons: FailureReason[] }) {
  if (reasons.length === 0) {
    return (
      <tr>
        <td colSpan={5} className="px-6 py-3 text-xs text-slate-400 italic pl-12">
          No failure data available
        </td>
      </tr>
    );
  }

  return (
    <>
      {reasons.map((r, idx) => (
        <tr key={r.reason} className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700">
          {/* indent */}
          <td className="pl-14 pr-4 py-2 text-xs text-slate-500 dark:text-slate-400">
            <span className={`inline-block w-2 h-2 rounded-full mr-2 ${reasonColour(idx)}`} />
            {r.reason}
          </td>
          <td className="px-4 py-2 text-xs text-center text-slate-500 dark:text-slate-400">—</td>
          <td className="px-4 py-2 text-xs text-center font-medium text-slate-700 dark:text-slate-300">
            {r.count.toLocaleString()}
          </td>
          {/* pct bar */}
          <td className="px-4 py-2 text-xs" colSpan={2}>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-2 max-w-[160px]">
                <div
                  className={`h-2 rounded-full ${reasonColour(idx)}`}
                  style={{ width: `${r.pct}%` }}
                />
              </div>
              <span className="text-slate-600 dark:text-slate-400 w-10 text-right">
                {r.pct}%
              </span>
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function FailureAnalysisPage() {
  const [selectedMonth, setSelectedMonth] = useState(MONTH_OPTIONS[0]);
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/dashboards/failure-analysis?from=${encodeURIComponent(
          selectedMonth.from
        )}&to=${encodeURIComponent(selectedMonth.to)}`
      );
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const json: ApiResponse = await res.json();
      setData(json);
      // Expand all by default
      setExpanded(new Set(json.models.map((m) => m.label)));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, [selectedMonth]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function toggleExpand(label: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }

  function expandAll() {
    if (!data) return;
    setExpanded(new Set(data.models.map((m) => m.label)));
  }

  function collapseAll() {
    setExpanded(new Set());
  }

  // ── Export helpers ──────────────────────────────────────────────────────────

  function handleExportSummary() {
    if (!data) return;
    const rows = data.models.map((m) => ({
      Model: m.label,
      "Vehicle Type": m.vehicleType,
      "Total Attempted": m.totalAttempted,
      "Total Failed": m.totalFailed,
      "Failure %": `${m.failurePct}%`,
      "Top Reason": m.reasons[0]?.reason ?? "-",
      "Top Reason Count": m.reasons[0]?.count ?? 0,
      "Top Reason %": m.reasons[0] ? `${m.reasons[0].pct}%` : "-",
    }));
    downloadExcel(rows, `failure-summary-${selectedMonth.label.replace(/\s/g, "-")}.xlsx`);
  }

  function handleExportDetailed() {
    if (!data) return;
    const rows: Record<string, unknown>[] = [];
    for (const m of data.models) {
      for (const r of m.reasons) {
        rows.push({
          Model: m.label,
          "Vehicle Type": m.vehicleType,
          "Total Failed": m.totalFailed,
          "Failure Reason": r.reason,
          Count: r.count,
          "% of Model Failures": `${r.pct}%`,
        });
      }
    }
    downloadExcel(rows, `failure-detail-${selectedMonth.label.replace(/\s/g, "-")}.xlsx`);
  }

  // ── Summary stats ───────────────────────────────────────────────────────────

  const totalFailed = data?.models.reduce((s, m) => s + m.totalFailed, 0) ?? 0;
  const totalAttempted = data?.models.reduce((s, m) => s + m.totalAttempted, 0) ?? 0;
  const overallFailPct = totalAttempted > 0 ? Math.round((totalFailed / totalAttempted) * 100) : 0;

  // Top failure reason across all models
  const globalReasonMap = new Map<string, number>();
  data?.models.forEach((m) =>
    m.reasons.forEach((r) => {
      globalReasonMap.set(r.reason, (globalReasonMap.get(r.reason) ?? 0) + r.count);
    })
  );
  const topGlobalReason =
    globalReasonMap.size > 0
      ? [...globalReasonMap.entries()].sort((a, b) => b[1] - a[1])[0]
      : null;

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Campaign Failure Analysis
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Failure reason distribution for active campaign models
          </p>
        </div>

        {/* Month filter */}
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={selectedMonth.from}
            onChange={(e) => {
              const opt = MONTH_OPTIONS.find((o) => o.from === e.target.value);
              if (opt) setSelectedMonth(opt);
            }}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm px-3 py-2 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {MONTH_OPTIONS.map((o) => (
              <option key={o.from} value={o.from}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <SummaryCard
          title="Active Models"
          value={data?.models.length.toString() ?? "—"}
          loading={loading}
        />
        <SummaryCard
          title="Total Attempted"
          value={totalAttempted.toLocaleString()}
          loading={loading}
        />
        <SummaryCard
          title="Total Failed"
          value={totalFailed.toLocaleString()}
          subValue={`${overallFailPct}% failure rate`}
          highlight
          loading={loading}
        />
        <SummaryCard
          title="Top Failure Reason"
          value={topGlobalReason?.[0] ?? "—"}
          subValue={
            topGlobalReason
              ? `${topGlobalReason[1].toLocaleString()} leads`
              : undefined
          }
          loading={loading}
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-400 px-4 py-3 text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Table toolbar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={expandAll}
            className="text-xs text-blue-600 hover:underline"
          >
            Expand all
          </button>
          <span className="text-slate-300 dark:text-slate-600">|</span>
          <button
            onClick={collapseAll}
            className="text-xs text-blue-600 hover:underline"
          >
            Collapse all
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportSummary}
            disabled={!data || loading}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="h-3.5 w-3.5" />
            Export Summary
          </button>
          <button
            onClick={handleExportDetailed}
            disabled={!data || loading}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1.5 text-xs font-medium text-white shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="h-3.5 w-3.5" />
            Export Detailed
          </button>
        </div>
      </div>

      {/* Main table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
              <th className="text-left px-4 py-3 font-semibold text-slate-700 dark:text-slate-200 w-64">
                Model / Failure Reason
              </th>
              <th className="text-center px-4 py-3 font-semibold text-slate-700 dark:text-slate-200 w-24">
                Type
              </th>
              <th className="text-center px-4 py-3 font-semibold text-slate-700 dark:text-slate-200 w-28">
                Failed
              </th>
              <th className="text-left px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                % of Model Failures
              </th>
              <th className="text-center px-4 py-3 font-semibold text-slate-700 dark:text-slate-200 w-24">
                Failure Rate
              </th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                    Loading data…
                  </div>
                </td>
              </tr>
            )}
            {!loading && data && data.models.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  No failure data found for {selectedMonth.label}.
                </td>
              </tr>
            )}
            {!loading &&
              data?.models.map((model) => {
                const isOpen = expanded.has(model.label);
                return [
                  // ── Model header row ────────────────────────────────────
                  <tr
                    key={`model-${model.label}`}
                    className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/40 cursor-pointer select-none"
                    onClick={() => toggleExpand(model.label)}
                  >
                    <td className="px-4 py-3 flex items-center gap-2 font-semibold text-slate-800 dark:text-white">
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      {model.label}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs px-2 py-0.5">
                        {model.vehicleType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-red-600 dark:text-red-400">
                      {model.totalFailed.toLocaleString()}
                    </td>
                    {/* Mini stacked bar of top 4 reasons */}
                    <td className="px-4 py-3">
                      <StackedBar reasons={model.reasons} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                          model.failurePct >= 30
                            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                            : model.failurePct >= 15
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                            : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        }`}
                      >
                        {model.failurePct}%
                      </span>
                    </td>
                  </tr>,
                  // ── Breakdown rows (only when expanded) ─────────────────
                  ...(isOpen
                    ? [
                        <ReasonBreakdown
                          key={`reasons-${model.label}`}
                          reasons={model.reasons}
                        />,
                      ]
                    : []),
                ];
              })}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      {data && data.models.length > 0 && (
        <div className="text-xs text-slate-400 dark:text-slate-500">
          * Failure Rate = Failed / Total Attempted for that model's campaign.
          Click any model row to toggle failure reason breakdown.
        </div>
      )}
    </div>
  );
}

// ── Stacked bar for top reasons ───────────────────────────────────────────────

function StackedBar({ reasons }: { reasons: FailureReason[] }) {
  const top = reasons.slice(0, 5);
  const rest = reasons.slice(5).reduce((s, r) => s + r.pct, 0);
  const segments = rest > 0 ? [...top, { reason: "Other", pct: rest } as FailureReason] : top;

  if (segments.length === 0) {
    return <span className="text-slate-300 text-xs">—</span>;
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex h-4 rounded overflow-hidden w-40 min-w-[160px]">
        {segments.map((s, i) => (
          <div
            key={s.reason}
            className={`${reasonColour(i)} h-full`}
            style={{ width: `${s.pct}%` }}
            title={`${s.reason}: ${s.pct}%`}
          />
        ))}
      </div>
      <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
        {top[0]?.reason}
      </span>
    </div>
  );
}

// ── Summary card ─────────────────────────────────────────────────────────────

function SummaryCard({
  title,
  value,
  subValue,
  highlight,
  loading,
}: {
  title: string;
  value: string;
  subValue?: string;
  highlight?: boolean;
  loading?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-5 py-4 shadow-sm ${
        highlight
          ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700"
          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
      }`}
    >
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
        {title}
      </p>
      {loading ? (
        <div className="h-7 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      ) : (
        <>
          <p
            className={`text-2xl font-bold ${
              highlight
                ? "text-red-600 dark:text-red-400"
                : "text-slate-800 dark:text-white"
            }`}
          >
            {value}
          </p>
          {subValue && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{subValue}</p>
          )}
        </>
      )}
    </div>
  );
}
