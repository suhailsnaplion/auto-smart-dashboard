"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import type { ValueType } from "recharts/types/component/DefaultTooltipContent";

const fmtTooltip = (v: ValueType) =>
  typeof v === "number" ? v.toLocaleString() : String(v ?? "");

import {
  Plus, Trash2, RefreshCw, Edit2, Check, X,
  BarChart2, LineChart as LineIcon, PieChart as PieIcon,
  Table, Hash, Sparkles, Loader2, LayoutDashboard, ChevronRight,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type ChartType = "bar" | "line" | "pie" | "table" | "number";

interface Widget {
  _id: string;
  title: string;
  question: string;
  chartType: ChartType;
  collection: string;
  cachedData: Record<string, unknown>[];
  insight: string | Record<string, unknown>;
  updatedAt: string;
  position: number;
}

// ── Colours ───────────────────────────────────────────────────────────────────
const PALETTE = [
  "#6366f1","#22c55e","#f59e0b","#ec4899","#14b8a6",
  "#3b82f6","#a855f7","#ef4444","#84cc16","#f97316",
];

const CHART_ICONS: Record<ChartType, React.ReactNode> = {
  bar:    <BarChart2 className="w-3.5 h-3.5" />,
  line:   <LineIcon className="w-3.5 h-3.5" />,
  pie:    <PieIcon className="w-3.5 h-3.5" />,
  table:  <Table className="w-3.5 h-3.5" />,
  number: <Hash className="w-3.5 h-3.5" />,
};

// ── Normalise raw Mongo data into plottable rows ──────────────────────────────
function normaliseData(raw: Record<string, unknown>[]): Record<string, unknown>[] {
  return raw.map((r) => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(r)) {
      if (k === "_id" && v !== null && typeof v === "object") {
        // Flatten compound _id (e.g. {year:2026, month:5} → "May 2026")
        const id = v as Record<string, unknown>;
        if ("year" in id && "month" in id) {
          out["_id"] = new Date(
            Number(id.year), Number(id.month) - 1, 1
          ).toLocaleString("default", { month: "short", year: "numeric" });
        } else {
          out["_id"] = Object.values(id).join(" / ");
        }
      } else {
        out[k] = v;
      }
    }
    return out;
  });
}

function getChartKey(data: Record<string, unknown>[]): { nameKey: string; valueKeys: string[] } {
  if (!data.length) return { nameKey: "_id", valueKeys: [] };
  const keys = Object.keys(data[0]);
  const nameKey = keys.find(k => typeof data[0][k] === "string") ?? keys[0];
  const valueKeys = keys.filter(k => k !== nameKey && typeof data[0][k] === "number");
  return { nameKey, valueKeys };
}

// ── Chart renderer ────────────────────────────────────────────────────────────
function WidgetChart({ widget }: { widget: Widget }) {
  const raw = normaliseData(widget.cachedData ?? []);

  if (!raw.length) {
    return (
      <div className="flex items-center justify-center h-32 text-slate-400 text-sm">
        No data
      </div>
    );
  }

  // NUMBER widget
  if (widget.chartType === "number") {
    const first = raw[0];
    const val = Object.values(first).find(v => typeof v === "number") ?? Object.values(first)[0];
    const label = Object.values(first).find(v => typeof v === "string");
    return (
      <div className="flex flex-col items-center justify-center h-32 gap-1">
        <span className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
          {typeof val === "number" ? val.toLocaleString() : String(val)}
        </span>
        {label && <span className="text-sm text-slate-400">{String(label)}</span>}
      </div>
    );
  }

  // TABLE widget
  if (widget.chartType === "table") {
    const headers = Object.keys(raw[0]);
    return (
      <div className="overflow-x-auto max-h-52">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              {headers.map(h => (
                <th key={h} className="text-left px-2 py-1.5 font-semibold text-slate-500 dark:text-slate-400 capitalize">
                  {h.replace(/_/g, " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {raw.slice(0, 20).map((row, i) => (
              <tr key={i} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                {headers.map(h => (
                  <td key={h} className="px-2 py-1.5 text-slate-700 dark:text-slate-300">
                    {typeof row[h] === "number" ? (row[h] as number).toLocaleString() : String(row[h] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const { nameKey, valueKeys } = getChartKey(raw);
  if (!valueKeys.length) {
    // fallback to table
    return <WidgetChart widget={{ ...widget, chartType: "table" }} />;
  }

  // PIE widget
  if (widget.chartType === "pie") {
    const vk = valueKeys[0];
    return (
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={raw} dataKey={vk} nameKey={nameKey} cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${String(name).slice(0,12)} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
            {raw.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
          </Pie>
          <Tooltip formatter={fmtTooltip} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  // LINE widget
  if (widget.chartType === "line") {
    return (
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={raw} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey={nameKey} tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(1)}K` : v} />
          <Tooltip formatter={fmtTooltip} />
          {valueKeys.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
          {valueKeys.map((vk, i) => (
            <Line key={vk} type="monotone" dataKey={vk} stroke={PALETTE[i % PALETTE.length]} strokeWidth={2} dot={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // BAR widget (default)
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={raw} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey={nameKey} tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(1)}K` : v} />
        <Tooltip formatter={fmtTooltip} />
        {valueKeys.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
        {valueKeys.map((vk, i) => (
          <Bar key={vk} dataKey={vk} fill={PALETTE[i % PALETTE.length]} radius={[3,3,0,0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Widget card ───────────────────────────────────────────────────────────────
function WidgetCard({
  widget,
  onDelete,
  onRefresh,
  onRename,
  onChartTypeChange,
}: {
  widget: Widget;
  onDelete: (id: string) => void;
  onRefresh: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onChartTypeChange: (id: string, type: ChartType) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(widget.title);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await onRefresh(widget._id);
    setRefreshing(false);
  }

  async function handleDelete() {
    setDeleting(true);
    await onDelete(widget._id);
  }

  function saveTitle() {
    if (title.trim()) onRename(widget._id, title.trim());
    setEditing(false);
  }

  const CHART_TYPES: ChartType[] = ["bar", "line", "pie", "table", "number"];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm flex flex-col overflow-hidden">
      {/* Card header */}
      <div className="flex items-start gap-2 px-4 pt-4 pb-2">
        <div className="flex-1 min-w-0">
          {editing ? (
            <div className="flex items-center gap-1">
              <input
                autoFocus
                value={title}
                onChange={e => setTitle(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") saveTitle(); if (e.key === "Escape") setEditing(false); }}
                className="flex-1 text-sm font-semibold border border-indigo-400 rounded px-2 py-0.5 focus:outline-none dark:bg-slate-700 dark:text-white"
              />
              <button onClick={saveTitle} className="text-green-500 hover:text-green-600"><Check className="w-4 h-4" /></button>
              <button onClick={() => setEditing(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 group">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-white truncate">{widget.title}</h3>
              <button
                onClick={() => { setTitle(widget.title); setEditing(true); }}
                className="opacity-0 group-hover:opacity-100 transition text-slate-400 hover:text-slate-600"
              >
                <Edit2 className="w-3 h-3" />
              </button>
            </div>
          )}
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate" title={widget.question}>
            {widget.question}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition"
            title="Refresh data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
            title="Remove widget"
          >
            <Trash2 className={`w-3.5 h-3.5 ${deleting ? "opacity-50" : ""}`} />
          </button>
        </div>
      </div>

      {/* Chart type switcher */}
      <div className="flex items-center gap-0.5 px-4 pb-2">
        {CHART_TYPES.map(ct => (
          <button
            key={ct}
            onClick={() => onChartTypeChange(widget._id, ct)}
            title={ct}
            className={`p-1.5 rounded-md transition ${
              widget.chartType === ct
                ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400"
                : "text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            {CHART_ICONS[ct]}
          </button>
        ))}
        <span className="ml-auto text-xs text-slate-300 dark:text-slate-600">
          {new Date(widget.updatedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
        </span>
      </div>

      {/* Chart */}
      <div className="px-4 pb-3">
        <WidgetChart widget={widget} />
      </div>

      {/* Insight footer */}
      {widget.insight && (() => {
        const insightText = typeof widget.insight === "string"
          ? widget.insight
          : (widget.insight as Record<string, unknown>).summary as string ?? "";
        return insightText ? (
          <div className="border-t border-slate-100 dark:border-slate-700 px-4 py-2.5 bg-slate-50 dark:bg-slate-900/40">
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{insightText}</p>
          </div>
        ) : null;
      })()}
    </div>
  );
}

// ── Add widget modal ──────────────────────────────────────────────────────────
function AddWidgetModal({ onClose, onAdd }: { onClose: () => void; onAdd: (w: Widget) => void }) {
  const [question, setQuestion] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { textareaRef.current?.focus(); }, []);

  const EXAMPLE_QUERIES = [
    "Total leads generated this month",
    "Top 10 models by lead volume last 6 months",
    "WhatsApp leads month on month",
    "Leads by city top 10",
    "Campaign delivery success vs failure this month",
    "Daily leads trend last 30 days",
  ];

  async function handleSubmit() {
    if (!question.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/my-dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim(), title: title.trim() || undefined }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error ?? "Failed"); return; }
      onAdd(json.widget as Widget);
      onClose();
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200 dark:border-slate-700">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-700">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-800 dark:text-white">Add a Widget</h2>
            <p className="text-xs text-slate-400">Ask a question — AI will build the chart</p>
          </div>
          <button onClick={onClose} className="ml-auto text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {/* Question input */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              What do you want to see? <span className="text-red-400">*</span>
            </label>
            <textarea
              ref={textareaRef}
              rows={3}
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && e.metaKey) handleSubmit(); }}
              placeholder="e.g. Show top 10 models by WhatsApp leads last 6 months"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400"
            />
          </div>

          {/* Title input */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Widget title <span className="text-slate-400 font-normal">(optional — auto-generated if blank)</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Top WhatsApp Models"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400"
            />
          </div>

          {/* Examples */}
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Quick examples:</p>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_QUERIES.map(q => (
                <button
                  key={q}
                  onClick={() => setQuestion(q)}
                  className="text-xs bg-slate-100 dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-400 rounded-full px-3 py-1 transition border border-slate-200 dark:border-slate-600 hover:border-indigo-300"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !question.trim()}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Building chart…</>
            ) : (
              <><Sparkles className="w-4 h-4" />Build Widget</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center mb-5">
        <LayoutDashboard className="w-8 h-8 text-indigo-400" />
      </div>
      <h2 className="text-xl font-bold text-slate-700 dark:text-white mb-2">Your dashboard is empty</h2>
      <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mb-6">
        Add widgets by asking any question about your data — AI will automatically build charts for you.
      </p>
      <button
        onClick={onAdd}
        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition shadow-sm"
      >
        <Sparkles className="w-4 h-4" />
        Add your first widget
      </button>
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl text-left">
        {[
          { icon: "📊", text: "\"Top 10 models by leads this month\"" },
          { icon: "📈", text: "\"WhatsApp leads month on month\"" },
          { icon: "🔢", text: "\"Total successful campaigns today\"" },
        ].map(ex => (
          <div key={ex.text} className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3 flex items-start gap-2">
            <span className="text-lg">{ex.icon}</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">{ex.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function MyDashboardPage() {
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/my-dashboard");
      const json = await res.json();
      setWidgets(json.widgets ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function handleAdd(w: Widget) {
    setWidgets(prev => [...prev, w]);
  }

  async function handleDelete(id: string) {
    await fetch(`/api/my-dashboard?id=${id}`, { method: "DELETE" });
    setWidgets(prev => prev.filter(w => w._id !== id));
  }

  async function handleRefresh(id: string) {
    const res = await fetch(`/api/my-dashboard/refresh/${id}`, { method: "POST" });
    const json = await res.json();
    if (json.cachedData) {
      setWidgets(prev => prev.map(w => w._id === id ? { ...w, cachedData: json.cachedData, insight: json.insight, updatedAt: new Date().toISOString() } : w));
    }
  }

  async function handleRename(id: string, title: string) {
    await fetch(`/api/my-dashboard?id=${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    setWidgets(prev => prev.map(w => w._id === id ? { ...w, title } : w));
  }

  async function handleChartTypeChange(id: string, chartType: ChartType) {
    await fetch(`/api/my-dashboard?id=${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chartType }),
    });
    setWidgets(prev => prev.map(w => w._id === id ? { ...w, chartType } : w));
  }

  return (
    <div className="flex flex-col gap-6 p-6 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">My Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Personal widgets — only visible to you
          </p>
        </div>
        {!loading && widgets.length > 0 && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Widget
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
        </div>
      ) : widgets.length === 0 ? (
        <EmptyState onAdd={() => setShowModal(true)} />
      ) : (
        <>
          {/* Info banner */}
          <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700 rounded-xl px-4 py-2.5 text-xs text-indigo-700 dark:text-indigo-300">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{widgets.length} widget{widgets.length !== 1 ? "s" : ""} on your personal dashboard.</span>
            <span className="ml-1 text-indigo-400">Click any chart icon to switch chart type. Click <RefreshCw className="w-3 h-3 inline" /> to refresh data.</span>
            <ChevronRight className="w-3.5 h-3.5 ml-auto" />
          </div>

          {/* Widget grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {widgets.map(w => (
              <WidgetCard
                key={w._id}
                widget={w}
                onDelete={handleDelete}
                onRefresh={handleRefresh}
                onRename={handleRename}
                onChartTypeChange={handleChartTypeChange}
              />
            ))}
          </div>
        </>
      )}

      {/* Add widget modal */}
      {showModal && (
        <AddWidgetModal
          onClose={() => setShowModal(false)}
          onAdd={handleAdd}
        />
      )}
    </div>
  );
}
