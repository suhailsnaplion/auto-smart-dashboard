"use client";

import { useState, useEffect, useRef } from "react";
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  TrendingUp,
  Target,
  BarChart2,
  // Layers, // unused while Source Category tab is hidden
  RefreshCw,
  Download,
} from "lucide-react";
import { downloadExcel } from "@/lib/excel";

// ── Types ─────────────────────────────────────────────────────────────────────
interface CampaignRow extends Record<string, unknown> {
  campaign: string;
  attempted: number;
  delivered: number;
  deliveryPct: number;
}
interface SourceCatRow extends Record<string, unknown> {
  campaign: string;
  total: number;
}
interface TargetRow extends Record<string, unknown> {
  label: string;
  vehicleType: string;
  target: number;
  delivered: number;
  achievedPct: number;
}
interface TypeWiseRow extends Record<string, unknown> {
  type: string;
  target: number;
  delivered: number;
  achievedPct: number;
}
interface ApiData {
  campaignTable: CampaignRow[];
  sourceCategoryTable: SourceCatRow[];
  sourceCategories: string[];
  targetTable: TargetRow[];
  targetTotals: { target: number; delivered: number; achievedPct: number };
  typeWiseTable: TypeWiseRow[];
  dateRange: { from: string; to: string };
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmtNum(n: number) {
  return (n ?? 0).toLocaleString("en-IN");
}

function pctClass(pct: number, lo = 50, hi = 80) {
  if (pct >= hi) return "bg-green-100 text-green-700";
  if (pct >= lo) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

function barClass(pct: number, lo = 50, hi = 80) {
  if (pct >= hi) return "bg-green-500";
  if (pct >= lo) return "bg-amber-500";
  return "bg-red-500";
}

function PctBadge({
  pct,
  lo = 50,
  hi = 80,
}: {
  pct: number;
  lo?: number;
  hi?: number;
}) {
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${pctClass(pct, lo, hi)}`}
    >
      {pct}%
    </span>
  );
}

// ── Sorting ───────────────────────────────────────────────────────────────────
type SortDir = "asc" | "desc" | null;
interface SortState {
  key: string;
  dir: SortDir;
}

function sortedData<T extends Record<string, unknown>>(
  data: T[],
  state: SortState
): T[] {
  if (!state.dir) return data;
  return [...data].sort((a, b) => {
    const av = a[state.key];
    const bv = b[state.key];
    let cmp =
      typeof av === "number" && typeof bv === "number"
        ? av - bv
        : String(av ?? "").localeCompare(String(bv ?? ""));
    return state.dir === "asc" ? cmp : -cmp;
  });
}

function nextSort(state: SortState, col: string): SortState {
  if (state.key !== col) return { key: col, dir: "desc" };
  const cycle: SortDir[] = ["desc", "asc", null];
  const next = cycle[(cycle.indexOf(state.dir) + 1) % cycle.length];
  return { key: col, dir: next };
}

function SortIcon({ col, s }: { col: string; s: SortState }) {
  if (s.key !== col)
    return <ChevronsUpDown className="w-3 h-3 opacity-30" />;
  return s.dir === "asc" ? (
    <ChevronUp className="w-3 h-3" />
  ) : s.dir === "desc" ? (
    <ChevronDown className="w-3 h-3" />
  ) : (
    <ChevronsUpDown className="w-3 h-3 opacity-30" />
  );
}

function Th({
  label,
  col,
  s,
  onSort,
}: {
  label: string;
  col: string;
  s: SortState;
  onSort: (col: string) => void;
}) {
  return (
    <th
      className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none whitespace-nowrap"
      onClick={() => onSort(col)}
    >
      <span className="flex items-center gap-1">
        {label}
        <SortIcon col={col} s={s} />
      </span>
    </th>
  );
}

// ── Tabs config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: "delivery", label: "Campaign Delivery", icon: TrendingUp },
  // { id: "source", label: "Source Category", icon: Layers }, // hidden
  { id: "target", label: "Target Achievement", icon: Target },
  { id: "type", label: "Type-wise Delivery", icon: BarChart2 },
] as const;
type TabId = (typeof TABS)[number]["id"];

function defaultMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function CampaignDeliveryPage() {
  const [tab, setTab] = useState<TabId>("delivery");
  const [month, setMonth] = useState(defaultMonth);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ApiData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [campaignFilter, setCampaignFilter] = useState("");

  // Sort states for each tab
  const [sDelivery, setSDelivery] = useState<SortState>({ key: "attempted", dir: "desc" });
  const [sSource, setSSource] = useState<SortState>({ key: "total", dir: "desc" });
  const [sTarget, setSTarget] = useState<SortState>({ key: "target", dir: "desc" });
  const [sType, setSType] = useState<SortState>({ key: "target", dir: "desc" });

  const loadData = async (m: string) => {
    setLoading(true);
    setError(null);
    try {
      const [yr, mo] = m.split("-").map(Number);
      const from = new Date(yr, mo - 1, 1).toISOString();
      const to = new Date(yr, mo, 1).toISOString();
      const res = await fetch(
        `/api/dashboards/campaign-delivery?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
      );
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
      }
      setData(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      void loadData(defaultMonth());
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Derived rows
  const deliveryRows = sortedData(
    data?.campaignTable ?? [],
    sDelivery
  ) as CampaignRow[];

  const sourceRows = sortedData(
    (data?.sourceCategoryTable ?? []).filter(
      (r) =>
        !campaignFilter ||
        r.campaign.toLowerCase().includes(campaignFilter.toLowerCase())
    ) as Record<string, unknown>[],
    sSource
  ) as SourceCatRow[];

  const targetRows = sortedData(
    data?.targetTable ?? [],
    sTarget
  ) as TargetRow[];

  const typeRows = sortedData(
    data?.typeWiseTable ?? [],
    sType
  ) as TypeWiseRow[];

  const cats = data?.sourceCategories ?? [];

  return (
    <div className="p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Campaign Delivery
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Delivery rates · source breakdown · target tracking · type-wise
            performance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => void loadData(month)}
            disabled={loading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-1 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 py-3 px-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                tab === id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* ══════════════════════════════════════════════════════════
          Tab 1 — Campaign Delivery
      ══════════════════════════════════════════════════════════ */}
      {tab === "delivery" && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-800">
                Campaign Delivery Rates
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Attempted = all leads in campaign. Delivered = success=true.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">
                {deliveryRows.length} campaigns
              </span>
              <button
                onClick={() =>
                  downloadExcel(
                    deliveryRows.map((r) => ({
                      Campaign: r.campaign,
                      Attempted: r.attempted,
                      Delivered: r.delivered,
                      "Delivery %": r.deliveryPct,
                    })),
                    `campaign-delivery-${month}.xlsx`,
                    { sheetName: "Campaign Delivery" }
                  )
                }
                disabled={deliveryRows.length === 0}
                className="flex items-center gap-1.5 border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40 px-3 py-1 rounded-lg text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export Excel
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <Th label="Campaign" col="campaign" s={sDelivery} onSort={(c) => setSDelivery(nextSort(sDelivery, c))} />
                  <Th label="Attempted" col="attempted" s={sDelivery} onSort={(c) => setSDelivery(nextSort(sDelivery, c))} />
                  <Th label="Delivered" col="delivered" s={sDelivery} onSort={(c) => setSDelivery(nextSort(sDelivery, c))} />
                  <Th label="Delivery %" col="deliveryPct" s={sDelivery} onSort={(c) => setSDelivery(nextSort(sDelivery, c))} />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {deliveryRows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-gray-400 text-sm">
                      {loading ? "Loading…" : "No data for the selected period"}
                    </td>
                  </tr>
                )}
                {deliveryRows.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-3 py-2.5 text-sm text-gray-800 max-w-xs">
                      <span className="block truncate" title={row.campaign}>
                        {row.campaign}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-sm text-gray-600">
                      {fmtNum(row.attempted)}
                    </td>
                    <td className="px-3 py-2.5 text-sm font-medium text-gray-900">
                      {fmtNum(row.delivered)}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-100 rounded-full h-1.5 flex-shrink-0">
                          <div
                            className={`h-1.5 rounded-full ${barClass(row.deliveryPct, 40, 70)}`}
                            style={{
                              width: `${Math.min(row.deliveryPct, 100)}%`,
                            }}
                          />
                        </div>
                        <PctBadge pct={row.deliveryPct} lo={40} hi={70} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          Tab 2 — Source Category (hidden)
      ══════════════════════════════════════════════════════════ */}
      {false && tab === "source" && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-gray-800">
                Source Category of All Campaign Leads
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                All leads for each campaign model, irrespective of delivery status. Count + % of total per campaign.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Filter by campaign…"
                value={campaignFilter}
                onChange={(e) => setCampaignFilter(e.target.value)}
                className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
              />
              <button
                onClick={() => {
                  const rows = sourceRows.map((r) => {
                    const base: Record<string, unknown> = { Campaign: r.campaign, "Total Leads": r.total };
                    cats.forEach((cat) => { base[cat] = (r[cat] as number) ?? 0; base[`${cat} %`] = (r[`${cat}Pct`] as number) ?? 0; });
                    return base;
                  });
                  downloadExcel(rows, `source-category-${month}.xlsx`, { sheetName: "Source Category" });
                }}
                disabled={sourceRows.length === 0}
                className="flex items-center gap-1.5 border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40 px-3 py-1 rounded-lg text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export Excel
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <Th label="Campaign" col="campaign" s={sSource} onSort={(c) => setSSource(nextSort(sSource, c))} />
                  <Th label="Total Leads" col="total" s={sSource} onSort={(c) => setSSource(nextSort(sSource, c))} />
                  {cats.map((cat) => (
                    <Th key={cat} label={cat} col={cat} s={sSource} onSort={(c) => setSSource(nextSort(sSource, c))} />
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sourceRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={cats.length + 2}
                      className="px-4 py-10 text-center text-gray-400 text-sm"
                    >
                      {loading ? "Loading…" : "No data for the selected period"}
                    </td>
                  </tr>
                )}
                {sourceRows.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-3 py-2.5 text-sm text-gray-800 max-w-xs">
                      <span
                        className="block truncate"
                        title={row.campaign}
                      >
                        {row.campaign}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-sm font-medium text-gray-900">
                      {fmtNum(row.total)}
                    </td>
                    {cats.map((cat) => (
                      <td key={cat} className="px-3 py-2.5 text-sm">
                        <span className="text-gray-800">
                          {fmtNum((row[cat] as number) ?? 0)}
                        </span>
                        <span className="text-xs text-gray-400 ml-1">
                          ({(row[`${cat}Pct`] as number) ?? 0}%)
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          Tab 3 — Target Achievement
      ══════════════════════════════════════════════════════════ */}
      {tab === "target" && (
        <div className="space-y-4">
          {/* Summary cards */}
          {data && (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                  Monthly Target
                </p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {fmtNum(data.targetTotals.target)}
                </p>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                  Total Delivered
                </p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {fmtNum(data.targetTotals.delivered)}
                </p>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                  Overall Achievement
                </p>
                <p className="text-2xl font-bold mt-1">
                  <PctBadge pct={data.targetTotals.achievedPct} />
                </p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-gray-800">
                  Model / Campaign Group Target Achievement
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Manage targets in{" "}
                  <a href="/admin/campaign-targets" className="underline hover:text-blue-500">Admin → Campaign Targets</a>.
                  {" "}Delivered = successful campaign leads matched by model slug.
                </p>
              </div>
              <button
                onClick={() =>
                  downloadExcel(
                    targetRows.map((r) => ({
                      "Model / Campaign": r.label,
                      "Vehicle Type": r.vehicleType,
                      Target: r.target,
                      Delivered: r.delivered,
                      "Achievement %": r.achievedPct,
                    })),
                    `target-achievement-${month}.xlsx`,
                    { sheetName: "Target Achievement" }
                  )
                }
                disabled={targetRows.length === 0}
                className="flex-shrink-0 flex items-center gap-1.5 border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40 px-3 py-1 rounded-lg text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export Excel
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <Th label="Model / Campaign" col="label" s={sTarget} onSort={(c) => setSTarget(nextSort(sTarget, c))} />
                    <Th label="Type" col="vehicleType" s={sTarget} onSort={(c) => setSTarget(nextSort(sTarget, c))} />
                    <Th label="Target" col="target" s={sTarget} onSort={(c) => setSTarget(nextSort(sTarget, c))} />
                    <Th label="Delivered" col="delivered" s={sTarget} onSort={(c) => setSTarget(nextSort(sTarget, c))} />
                    <Th label="Achievement %" col="achievedPct" s={sTarget} onSort={(c) => setSTarget(nextSort(sTarget, c))} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {targetRows.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-3 py-2.5 text-sm font-medium text-gray-800">
                        {row.label}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                          {row.vehicleType}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-sm text-gray-700">
                        {fmtNum(row.target)}
                      </td>
                      <td className="px-3 py-2.5 text-sm font-medium text-gray-900">
                        {fmtNum(row.delivered)}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-100 rounded-full h-1.5 flex-shrink-0">
                            <div
                              className={`h-1.5 rounded-full ${barClass(row.achievedPct)}`}
                              style={{
                                width: `${Math.min(row.achievedPct, 100)}%`,
                              }}
                            />
                          </div>
                          <PctBadge pct={row.achievedPct} />
                        </div>
                      </td>
                    </tr>
                  ))}
                  {/* Total row */}
                  {data && (
                    <tr className="bg-gray-50 border-t-2 border-gray-300 font-semibold">
                      <td className="px-3 py-2.5 text-sm text-gray-800" colSpan={2}>
                        Total
                      </td>
                      <td className="px-3 py-2.5 text-sm text-gray-700">
                        {fmtNum(data.targetTotals.target)}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-gray-900">
                        {fmtNum(data.targetTotals.delivered)}
                      </td>
                      <td className="px-3 py-2.5">
                        <PctBadge pct={data.targetTotals.achievedPct} />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          Tab 4 — Type-wise Delivery
      ══════════════════════════════════════════════════════════ */}
      {tab === "type" && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-start justify-between gap-2">
            <div>
              <h2 className="font-semibold text-gray-800">
                Type-wise Campaign Delivery
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Targets aggregated from config by vehicle type. Delivered counts
                are matched via{" "}
                <code className="font-mono">car_model_v24.type</code>.
              </p>
            </div>
            <button
              onClick={() =>
                downloadExcel(
                  typeRows.map((r) => ({
                    "Vehicle Type": r.type,
                    Target: r.target,
                    Delivered: r.delivered,
                    "Achievement %": r.achievedPct,
                  })),
                  `type-wise-delivery-${month}.xlsx`,
                  { sheetName: "Type-wise" }
                )
              }
              disabled={typeRows.length === 0}
              className="flex-shrink-0 flex items-center gap-1.5 border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40 px-3 py-1 rounded-lg text-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export Excel
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <Th label="Vehicle Type" col="type" s={sType} onSort={(c) => setSType(nextSort(sType, c))} />
                  <Th label="Target" col="target" s={sType} onSort={(c) => setSType(nextSort(sType, c))} />
                  <Th label="Delivered" col="delivered" s={sType} onSort={(c) => setSType(nextSort(sType, c))} />
                  <Th label="Achievement %" col="achievedPct" s={sType} onSort={(c) => setSType(nextSort(sType, c))} />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {typeRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-10 text-center text-gray-400 text-sm"
                    >
                      {loading ? "Loading…" : "No data"}
                    </td>
                  </tr>
                )}
                {typeRows.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-3 py-2.5 text-sm font-semibold text-gray-800">
                      {row.type}
                    </td>
                    <td className="px-3 py-2.5 text-sm text-gray-700">
                      {fmtNum(row.target)}
                    </td>
                    <td className="px-3 py-2.5 text-sm font-medium text-gray-900">
                      {fmtNum(row.delivered)}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-100 rounded-full h-1.5 flex-shrink-0">
                          <div
                            className={`h-1.5 rounded-full ${barClass(row.achievedPct)}`}
                            style={{
                              width: `${Math.min(row.achievedPct, 100)}%`,
                            }}
                          />
                        </div>
                        <PctBadge pct={row.achievedPct} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
