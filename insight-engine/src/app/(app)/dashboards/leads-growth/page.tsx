"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import { Loader2, RefreshCw, TrendingUp, Download } from "lucide-react";
import { downloadExcel } from "@/lib/excel";

// ── Types ─────────────────────────────────────────────────────────────────────
interface MomPoint { month: string; uniqueLeads: number; }
interface ModelPoint { model: string; uniqueLeads: number; }
interface BrandPoint { brand: string; uniqueLeads: number; }

interface DashboardData {
  momTrend: MomPoint[];
  categoryTrend: Record<string, unknown>[];
  categoryNames: string[];
  typeWiseMoM: Record<string, unknown>[];
  typeNames: string[];
  topModels: ModelPoint[];
  topBrands: BrandPoint[];
  currentMonth: string;
}

// ── Color palettes ────────────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, string> = {
  "WhatsApp":          "#25D366",
  "Paid":              "#6366f1",
  "Organic":           "#3b82f6",
  "Cross sell core":   "#f59e0b",
  "Cross sell organic":"#14b8a6",
  "Other":             "#94a3b8",
};

const TYPE_COLORS = ["#6366f1", "#3b82f6", "#f59e0b", "#14b8a6", "#f43f5e", "#94a3b8"];
const TYPE_COLOR_MAP: Record<string, string> = {
  Car:  "#6366f1",
  Bike: "#3b82f6",
};
const getTypeColor = (name: string, i: number) => TYPE_COLOR_MAP[name] ?? TYPE_COLORS[i % TYPE_COLORS.length];
const BAR_COLORS  = ["#6366f1", "#818cf8", "#a5b4fc", "#c7d2fe", "#e0e7ff",
                     "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe", "#dbeafe"];

// ── Formatters ────────────────────────────────────────────────────────────────
const fmtMonth = (m: string) => {
  const [year, month] = m.split("-");
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleString("en-US", { month: "short", year: "2-digit" });
};
const fmtNum = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);

// ── Chart card wrapper ────────────────────────────────────────────────────────
function ChartCard({ title, subtitle, onExport, children }: { title: string; subtitle?: string; onExport?: () => void; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="font-semibold text-slate-800 text-base">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {onExport && (
          <button
            onClick={onExport}
            className="flex-shrink-0 flex items-center gap-1.5 border border-gray-300 text-gray-600 hover:bg-gray-50 px-2.5 py-1 rounded-lg text-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function LeadsGrowthDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboards/leads-growth");
      const json = await res.json();
      if (!res.ok || json.error) {
        setError(json.error ?? `Server error ${res.status}`);
      } else {
        setData(json as DashboardData);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-500" />
            Leads Growth
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Unique lead trends · Last 6 months · Source category breakdown · Vehicle type · Top models & brands
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 border border-slate-200 text-slate-600 px-3 py-2 rounded-xl text-sm hover:bg-slate-50 transition disabled:opacity-40"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm">{error}</div>
      )}

      {/* Loading skeleton */}
      {loading && !data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-80 animate-pulse">
              <div className="h-4 bg-slate-100 rounded w-1/3 mb-2" />
              <div className="h-3 bg-slate-100 rounded w-1/2 mb-6" />
              <div className="h-48 bg-slate-50 rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* 1. MoM unique leads trend */}
          <ChartCard
            title="Month-on-Month Unique Leads"
            subtitle="Last 6 months — distinct user + model combinations"
            onExport={() =>
              downloadExcel(
                (data.momTrend ?? []).map((r) => ({ Month: r.month, "Unique Leads": r.uniqueLeads })),
                "mom-unique-leads.xlsx",
                { sheetName: "MoM Trend" }
              )
            }
          >
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data.momTrend} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tickFormatter={fmtMonth} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis tickFormatter={fmtNum} tick={{ fontSize: 11, fill: "#94a3b8" }} width={48} />
                <Tooltip
                  formatter={(v: number) => [v.toLocaleString("en-US"), "Unique Leads"]}
                  labelFormatter={fmtMonth}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="uniqueLeads"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  dot={{ fill: "#6366f1", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 2. Category-wise trend */}
          <ChartCard
            title="Source Category Trend"
            subtitle="Last 3 months — unique leads by channel category"
            onExport={() =>
              downloadExcel(
                (data.categoryTrend ?? []).map((r) => {
                  const row: Record<string, unknown> = { Month: r["month"] };
                  data.categoryNames.forEach((cat) => { row[cat] = (r[cat] as number) ?? 0; });
                  return row;
                }),
                "category-trend.xlsx",
                { sheetName: "Category Trend" }
              )
            }
          >
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data.categoryTrend} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tickFormatter={fmtMonth} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis tickFormatter={fmtNum} tick={{ fontSize: 11, fill: "#94a3b8" }} width={48} />
                <Tooltip
                  formatter={(v: number, name: string) => [v.toLocaleString("en-US"), name]}
                  labelFormatter={fmtMonth}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                {data.categoryNames.map((cat) => (
                  <Line
                    key={cat}
                    type="monotone"
                    dataKey={cat}
                    stroke={CATEGORY_COLORS[cat] ?? "#94a3b8"}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 3. Type-wise MoM bar chart */}
          <ChartCard
            title="Leads by Vehicle Type"
            subtitle="Unique leads month-on-month — Car, Bike & other categories"
            onExport={() =>
              downloadExcel(
                (data.typeWiseMoM ?? []).map((r) => {
                  const row: Record<string, unknown> = { Month: r["month"] };
                  data.typeNames.forEach((t) => { row[t] = (r[t] as number) ?? 0; });
                  return row;
                }),
                "type-wise-mom.xlsx",
                { sheetName: "Type MoM" }
              )
            }
          >
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.typeWiseMoM} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tickFormatter={fmtMonth} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis tickFormatter={fmtNum} tick={{ fontSize: 11, fill: "#94a3b8" }} width={48} />
                <Tooltip
                  formatter={(v: number, name: string) => [v.toLocaleString("en-US"), name]}
                  labelFormatter={fmtMonth}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                {data.typeNames.map((typeName, i) => (
                  <Bar key={typeName} dataKey={typeName} fill={getTypeColor(typeName, i)} radius={[3, 3, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 4a. Top 10 models — current month */}
          <ChartCard
            title="Top 10 Models"
            subtitle={`By unique leads — ${data.currentMonth}`}
            onExport={() =>
              downloadExcel(
                (data.topModels ?? []).map((r) => ({ Model: r.model, "Unique Leads": r.uniqueLeads })),
                `top-models-${data.currentMonth}.xlsx`,
                { sheetName: "Top Models" }
              )
            }
          >
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={data.topModels}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tickFormatter={fmtNum} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <YAxis
                  type="category"
                  dataKey="model"
                  width={110}
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  tickFormatter={(v: string) => v.length > 16 ? v.slice(0, 16) + "…" : v}
                />
                <Tooltip
                  formatter={(v: number) => [v.toLocaleString("en-US"), "Unique Leads"]}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                />
                <Bar dataKey="uniqueLeads" radius={[0, 4, 4, 0]}>
                  {data.topModels.map((_, i) => (
                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 4b. Top 10 brands — current month, full width */}
          <div className="lg:col-span-2">
            <ChartCard
              title="Top 10 Brands"
              subtitle={`By unique leads — ${data.currentMonth}`}
              onExport={() =>
                downloadExcel(
                  (data.topBrands ?? []).map((r) => ({ Brand: r.brand, "Unique Leads": r.uniqueLeads })),
                  `top-brands-${data.currentMonth}.xlsx`,
                  { sheetName: "Top Brands" }
                )
              }
            >
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.topBrands} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="brand" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis tickFormatter={fmtNum} tick={{ fontSize: 11, fill: "#94a3b8" }} width={48} />
                  <Tooltip
                    formatter={(v: number) => [v.toLocaleString("en-US"), "Unique Leads"]}
                    contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                  />
                  <Bar dataKey="uniqueLeads" radius={[4, 4, 0, 0]}>
                    {data.topBrands.map((_, i) => (
                      <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

        </div>
      )}
    </div>
  );
}
