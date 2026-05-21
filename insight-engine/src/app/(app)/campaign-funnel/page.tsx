"use client";

import { useState, useCallback } from "react";
import { Loader2, Download, Search, TrendingUp } from "lucide-react";

interface FunnelRow {
  modelName: string;
  modelSlugName: string;
  uniqueLeads: number;
  deliveredLeads: number;
  deliveredPct: string;
}

interface FunnelResponse {
  rows: FunnelRow[];
  totals: { uniqueLeads: number; deliveredLeads: number; deliveredPct: string };
  meta: { rowCount: number };
  error?: string;
}

export default function CampaignFunnelPage() {
  const [startDate, setStartDate] = useState("2026-05-01");
  const [endDate, setEndDate] = useState("2026-06-01");
  const [campaign, setCampaign] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<FunnelResponse | null>(null);
  const [search, setSearch] = useState("");

  const fetchFunnel = useCallback(async () => {
    setLoading(true);
    setData(null);
    try {
      const res = await fetch("/api/campaign-funnel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startDate: startDate ? new Date(startDate).toISOString() : undefined,
          endDate: endDate ? new Date(endDate).toISOString() : undefined,
          campaign: campaign.trim() || undefined,
        }),
      });
      const json: FunnelResponse = await res.json();
      if (!res.ok && !json.error) {
        setData({ rows: [], totals: { uniqueLeads: 0, deliveredLeads: 0, deliveredPct: "0.0%" }, meta: { rowCount: 0 }, error: `Server error ${res.status}. Please try again.` });
      } else {
        setData(json);
      }
    } catch {
      setData({ rows: [], totals: { uniqueLeads: 0, deliveredLeads: 0, deliveredPct: "0.0%" }, meta: { rowCount: 0 }, error: "Network error. Please check your connection and try again." });
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, campaign]);

  const handleExport = () => {
    if (!data?.rows.length) return;
    const headers = ["Model Name", "Model Slug", "Unique Leads", "Delivered Leads", "Delivered %"];
    const rows = data.rows.map((r) => [
      r.modelName,
      r.modelSlugName,
      r.uniqueLeads,
      r.deliveredLeads,
      r.deliveredPct,
    ]);
    const escape = (v: string | number) => {
      const s = String(v ?? "");
      return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `campaign-funnel-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredRows =
    data?.rows?.filter(
      (r) =>
        !search ||
        r.modelName.toLowerCase().includes(search.toLowerCase()) ||
        r.modelSlugName.toLowerCase().includes(search.toLowerCase())
    ) ?? [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-500" />
            Campaign Funnel
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Unique leads received vs. successfully delivered — grouped by model
          </p>
        </div>
        {data && (
          <button
            onClick={handleExport}
            className="flex items-center gap-2 border border-slate-200 text-slate-600 px-3 py-2 rounded-xl text-sm hover:bg-slate-50 transition"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Campaign Filter (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. TVS IQube"
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={fetchFunnel}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? "Loading…" : "Run Analysis"}
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {data?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm">
          {data.error}
        </div>
      )}

      {/* Results */}
      {data && !data.error && (
        <div className="space-y-4">
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Total Unique Leads", value: data.totals.uniqueLeads.toLocaleString("en-US"), className: "text-indigo-600" },
              { label: "Total Delivered", value: data.totals.deliveredLeads.toLocaleString("en-US"), className: "text-emerald-600" },
              { label: "Overall Delivery Rate", value: data.totals.deliveredPct, className: "text-purple-600" },
            ].map((card) => (
              <div key={card.label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{card.label}</p>
                <p className={`text-3xl font-bold mt-1 ${card.className}`}>{card.value}</p>
              </div>
            ))}
          </div>

          {/* Search + table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Search bar */}
            <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Filter by model name…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 text-sm focus:outline-none text-slate-700 placeholder-slate-400"
              />
              <span className="text-xs text-slate-400">{filteredRows.length} models</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {["Model Name", "Unique Leads", "Delivered Leads", "Delivery %", "Funnel"].map((h, i) => (
                      <th
                        key={h}
                        className={`px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide whitespace-nowrap ${
                          i === 0 ? "text-left" : "text-right"
                        } ${i === 4 ? "w-40" : ""}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                  {/* Totals row */}
                  <tr className="bg-indigo-50 border-b-2 border-indigo-200">
                    <td className="px-4 py-2.5 font-bold text-indigo-700 text-sm">Total</td>
                    <td className="px-4 py-2.5 font-bold text-indigo-700 text-sm text-right tabular-nums">
                      {data.totals.uniqueLeads.toLocaleString("en-US")}
                    </td>
                    <td className="px-4 py-2.5 font-bold text-indigo-700 text-sm text-right tabular-nums">
                      {data.totals.deliveredLeads.toLocaleString("en-US")}
                    </td>
                    <td className="px-4 py-2.5 font-bold text-indigo-700 text-sm text-right">
                      {data.totals.deliveredPct}
                    </td>
                    <td className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row, ri) => {
                    const pct = parseFloat(row.deliveredPct);
                    const barColor =
                      pct >= 70 ? "bg-emerald-500" : pct >= 40 ? "bg-amber-400" : "bg-red-400";
                    return (
                      <tr
                        key={row.modelSlugName}
                        className={`border-b border-slate-100 hover:bg-slate-50 transition ${
                          ri === 0 ? "font-medium" : ""
                        }`}
                      >
                        <td className="px-4 py-3 text-slate-700 max-w-xs truncate">{row.modelName || row.modelSlugName}</td>
                        <td className="px-4 py-3 text-slate-700 text-right tabular-nums">
                          {row.uniqueLeads.toLocaleString("en-US")}
                        </td>
                        <td className="px-4 py-3 text-slate-700 text-right tabular-nums">
                          {row.deliveredLeads.toLocaleString("en-US")}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums font-semibold text-slate-700">
                          {row.deliveredPct}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${barColor} rounded-full transition-all`}
                                style={{ width: `${Math.min(pct, 100)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
