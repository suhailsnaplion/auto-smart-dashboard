"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Download, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { downloadExcel } from "@/lib/excel";

// ── Types ─────────────────────────────────────────────────────────────────────
type MonthRow = Record<string, string | number>;

interface ModelRow {
  model: string;
  modelName: string;
  total: number;
  direct: number;
  similar: number;
}

interface Summary {
  totalLeads: number;
  currentMonthTotal: number;
  prevMonthTotal: number;
  mom: number | null;
  topModel: string;
  totalModels: number;
}

interface ApiResponse {
  monthSourceData: MonthRow[];
  monthMediumData: MonthRow[];
  modelData: ModelRow[];
  sourceTypes: string[];
  mediumTypes: string[];
  summary: Summary;
  dateRange: { from: string; to: string; months: string[] };
}

// ── Colour palettes ───────────────────────────────────────────────────────────
const SOURCE_COLOURS: Record<string, string> = {
  "Direct WhatsApp": "#25D366",
  "Similar Vehicle Offers": "#128C7E",
};

const MEDIUM_COLOURS: Record<string, string> = {
  "Chatbot": "#6366f1",
  "User Initiated": "#22c55e",
  "Automated Retargeting": "#f59e0b",
  "Cross Sell": "#ec4899",
  "GrowthArc": "#14b8a6",
  "Other": "#94a3b8",
  "Unknown": "#cbd5e1",
};

const MODEL_COLOURS = [
  "#25D366", "#128C7E", "#075E54", "#34D399", "#059669",
  "#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#ef4444",
  "#14b8a6", "#0ea5e9", "#84cc16", "#f97316", "#a855f7",
];

// ── Tab definitions ───────────────────────────────────────────────────────────
const TABS = [
  { key: "source", label: "Month-on-Month by Source" },
  { key: "medium", label: "Month-on-Month by Channel" },
  { key: "model", label: "Model-wise Distribution" },
];

// ── Custom tooltip ────────────────────────────────────────────────────────────
const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + (p.value ?? 0), 0);
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg p-3 text-xs min-w-[180px]">
      <p className="font-semibold text-slate-700 dark:text-white mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-4 mb-1">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-slate-500 dark:text-slate-400">{p.name}</span>
          </span>
          <span className="font-medium text-slate-700 dark:text-slate-200">{p.value?.toLocaleString()}</span>
        </div>
      ))}
      {payload.length > 1 && (
        <div className="border-t border-slate-100 dark:border-slate-700 mt-1 pt-1 flex justify-between">
          <span className="text-slate-500">Total</span>
          <span className="font-semibold">{total.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
export default function WhatsAppPerformancePage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("source");

  useEffect(() => {
    fetch("/api/dashboards/whatsapp-performance")
      .then((r) => {
        if (!r.ok) throw new Error(`Request failed: ${r.status}`);
        return r.json();
      })
      .then((d: ApiResponse) => setData(d))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Failed to load."))
      .finally(() => setLoading(false));
  }, []);

  function handleExportSource() {
    if (!data) return;
    downloadExcel(data.monthSourceData as Record<string, unknown>[], "whatsapp-source-monthly.xlsx");
  }

  function handleExportMedium() {
    if (!data) return;
    downloadExcel(data.monthMediumData as Record<string, unknown>[], "whatsapp-medium-monthly.xlsx");
  }

  function handleExportModels() {
    if (!data) return;
    const rows = data.modelData.map((r) => ({
      Model: r.model,
      "Total WA Leads": r.total,
      "Direct WhatsApp": r.direct,
      "Similar Vehicle Offers": r.similar,
    }));
    downloadExcel(rows, "whatsapp-model-distribution.xlsx");
  }

  const s = data?.summary;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          WhatsApp Performance Dashboard
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Lead generation via WhatsApp — last 6 months
          {data && ` (${data.dateRange.months[0]} – ${data.dateRange.months[data.dateRange.months.length - 1]})`}
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <SummaryCard
          title="Total WA Leads (6m)"
          value={s?.totalLeads.toLocaleString() ?? "—"}
          loading={loading}
          accent="green"
        />
        <SummaryCard
          title="This Month"
          value={s?.currentMonthTotal.toLocaleString() ?? "—"}
          sub={
            s?.mom !== null && s?.mom !== undefined ? (
              <span className={`flex items-center gap-1 text-xs ${s.mom >= 0 ? "text-green-600" : "text-red-500"}`}>
                {s.mom >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {s.mom >= 0 ? "+" : ""}{s.mom}% vs last month
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-slate-400"><Minus className="w-3 h-3" />No prior data</span>
            )
          }
          loading={loading}
          accent="green"
        />
        <SummaryCard
          title="Top Model"
          value={s?.topModel ?? "—"}
          loading={loading}
        />
        <SummaryCard
          title="Models Reached"
          value={s?.totalModels ? `${s.totalModels} models` : "—"}
          loading={loading}
        />
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-400 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 w-fit">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === t.key
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Month-on-Month by Source */}
      {activeTab === "source" && (
        <ChartCard
          title="Monthly WhatsApp Leads — by Source Type"
          subtitle="Direct WhatsApp vs Similar Vehicle Offers"
          onExport={handleExportSource}
          loading={loading}
        >
          {data && (
            <>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={data.monthSourceData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}K` : v} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {data.sourceTypes.map((st) => (
                    <Bar key={st} dataKey={st} stackId="a" fill={SOURCE_COLOURS[st] ?? "#94a3b8"} radius={st === data.sourceTypes[data.sourceTypes.length - 1] ? [4, 4, 0, 0] : [0, 0, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
              {/* Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="text-left py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">Month</th>
                      {data.sourceTypes.map((st) => (
                        <th key={st} className="text-right py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">{st}</th>
                      ))}
                      <th className="text-right py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.monthSourceData.map((row) => (
                      <tr key={row.month as string} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                        <td className="py-2 px-3 font-medium text-slate-700 dark:text-slate-200">{row.month}</td>
                        {data.sourceTypes.map((st) => (
                          <td key={st} className="py-2 px-3 text-right text-slate-600 dark:text-slate-300">{(row[st] as number).toLocaleString()}</td>
                        ))}
                        <td className="py-2 px-3 text-right font-semibold text-green-600 dark:text-green-400">{(row.total as number).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </ChartCard>
      )}

      {/* Tab: Month-on-Month by Channel */}
      {activeTab === "medium" && (
        <ChartCard
          title="Monthly WhatsApp Leads — by Channel / Medium"
          subtitle="Chatbot, User Initiated, Automated Retargeting, Cross Sell, GrowthArc"
          onExport={handleExportMedium}
          loading={loading}
        >
          {data && (
            <>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={data.monthMediumData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}K` : v} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {data.mediumTypes
                    .filter((mt) => data.monthMediumData.some((r) => (r[mt] as number) > 0))
                    .map((mt, i, arr) => (
                      <Bar key={mt} dataKey={mt} stackId="a" fill={MEDIUM_COLOURS[mt] ?? "#94a3b8"} radius={i === arr.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]} />
                    ))}
                </BarChart>
              </ResponsiveContainer>
              {/* Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="text-left py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">Month</th>
                      {data.mediumTypes
                        .filter((mt) => data.monthMediumData.some((r) => (r[mt] as number) > 0))
                        .map((mt) => (
                          <th key={mt} className="text-right py-2 px-3 font-semibold text-slate-600 dark:text-slate-300 text-xs">{mt}</th>
                        ))}
                      <th className="text-right py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.monthMediumData.map((row) => (
                      <tr key={row.month as string} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                        <td className="py-2 px-3 font-medium text-slate-700 dark:text-slate-200">{row.month}</td>
                        {data.mediumTypes
                          .filter((mt) => data.monthMediumData.some((r) => (r[mt] as number) > 0))
                          .map((mt) => (
                            <td key={mt} className="py-2 px-3 text-right text-slate-600 dark:text-slate-300">{(row[mt] as number).toLocaleString()}</td>
                          ))}
                        <td className="py-2 px-3 text-right font-semibold text-indigo-600 dark:text-indigo-400">{(row.total as number).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </ChartCard>
      )}

      {/* Tab: Model-wise Distribution */}
      {activeTab === "model" && (
        <ChartCard
          title="Model-wise WhatsApp Lead Distribution"
          subtitle="Top 25 models by total WhatsApp leads — last 6 months"
          onExport={handleExportModels}
          loading={loading}
        >
          {data && (
            <>
              <ResponsiveContainer width="100%" height={420}>
                <BarChart
                  data={data.modelData}
                  layout="vertical"
                  margin={{ top: 0, right: 40, left: 160, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}K` : v} />
                  <YAxis type="category" dataKey="modelName" tick={{ fontSize: 11 }} width={155} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="direct" name="Direct WhatsApp" stackId="a" fill={SOURCE_COLOURS["Direct WhatsApp"]}>
                    {data.modelData.map((_, i) => (
                      <Cell key={i} fill={MODEL_COLOURS[i % MODEL_COLOURS.length]} opacity={0.9} />
                    ))}
                  </Bar>
                  <Bar dataKey="similar" name="Similar Vehicle Offers" stackId="a" fill={SOURCE_COLOURS["Similar Vehicle Offers"]} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>

              {/* Table */}
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="text-left py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">#</th>
                      <th className="text-left py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">Model</th>
                      <th className="text-right py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">Direct WA</th>
                      <th className="text-right py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">Similar Offers</th>
                      <th className="text-right py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">Total</th>
                      <th className="text-left py-2 px-3 font-semibold text-slate-600 dark:text-slate-300">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.modelData.map((row, i) => {
                      const grandTotal = data.summary.totalLeads || 1;
                      const pct = Math.round((row.total / grandTotal) * 100);
                      return (
                        <tr key={row.model} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                          <td className="py-2 px-3 text-slate-400 dark:text-slate-500">{i + 1}</td>
                      <td className="py-2 px-3 font-medium text-slate-700 dark:text-slate-200">{row.modelName || row.model}</td>
                          <td className="py-2 px-3 text-right text-slate-600 dark:text-slate-300">{row.direct.toLocaleString()}</td>
                          <td className="py-2 px-3 text-right text-slate-600 dark:text-slate-300">{row.similar.toLocaleString()}</td>
                          <td className="py-2 px-3 text-right font-semibold text-green-600 dark:text-green-400">{row.total.toLocaleString()}</td>
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                                <div
                                  className="h-1.5 rounded-full"
                                  style={{ width: `${pct}%`, background: MODEL_COLOURS[i % MODEL_COLOURS.length] }}
                                />
                              </div>
                              <span className="text-xs text-slate-500 dark:text-slate-400">{pct}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </ChartCard>
      )}
    </div>
  );
}

// ── ChartCard ─────────────────────────────────────────────────────────────────
function ChartCard({
  title,
  subtitle,
  onExport,
  loading,
  children,
}: {
  title: string;
  subtitle: string;
  onExport: () => void;
  loading: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-6">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-800 dark:text-white">{title}</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <button
          onClick={onExport}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-600 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          Export
        </button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center h-48 text-slate-400 gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-green-500 border-t-transparent" />
          Loading…
        </div>
      ) : (
        children
      )}
    </div>
  );
}

// ── SummaryCard ───────────────────────────────────────────────────────────────
function SummaryCard({
  title,
  value,
  sub,
  loading,
  accent,
}: {
  title: string;
  value: string;
  sub?: React.ReactNode;
  loading?: boolean;
  accent?: "green";
}) {
  return (
    <div className={`rounded-xl border px-5 py-4 shadow-sm bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700`}>
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">{title}</p>
      {loading ? (
        <div className="h-7 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      ) : (
        <>
          <p className={`text-2xl font-bold ${accent === "green" ? "text-green-600 dark:text-green-400" : "text-slate-800 dark:text-white"}`}>
            {value}
          </p>
          {sub && <div className="mt-0.5">{sub}</div>}
        </>
      )}
    </div>
  );
}
