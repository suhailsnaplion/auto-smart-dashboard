"use client";

import { useEffect, useState, useCallback } from "react";
import { LogIn, MessageSquareText, Download, LayoutDashboard, RefreshCw } from "lucide-react";

interface LogEntry {
  _id: string;
  userEmail: string;
  userName?: string;
  event: string;
  detail?: string;
  meta?: Record<string, unknown>;
  timestamp: string;
}

const EVENT_ICONS: Record<string, React.ReactNode> = {
  login: <LogIn className="w-3.5 h-3.5 text-emerald-500" />,
  query: <MessageSquareText className="w-3.5 h-3.5 text-indigo-500" />,
  export: <Download className="w-3.5 h-3.5 text-amber-500" />,
  dashboard_view: <LayoutDashboard className="w-3.5 h-3.5 text-slate-400" />,
};

const EVENT_LABELS: Record<string, string> = {
  login: "Login",
  query: "Query",
  export: "Export",
  dashboard_view: "Dashboard",
};

const EVENT_PILL: Record<string, string> = {
  login: "bg-emerald-100 text-emerald-700",
  query: "bg-indigo-100 text-indigo-700",
  export: "bg-amber-100 text-amber-700",
  dashboard_view: "bg-slate-100 text-slate-600",
};

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [eventFilter, setEventFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [page, setPage] = useState(1);
  const limit = 50;

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      limit: String(limit),
      page: String(page),
    });
    if (eventFilter) params.set("event", eventFilter);
    if (emailFilter) params.set("email", emailFilter);
    const res = await fetch(`/api/admin/logs?${params}`);
    if (res.ok) {
      const data = await res.json();
      setLogs(data.logs);
      setTotal(data.total);
    }
    setLoading(false);
  }, [eventFilter, emailFilter, page]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  function formatTs(ts: string) {
    return new Date(ts).toLocaleString("en-GB", {
      day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Activity Logs</h1>
          <p className="text-slate-500 text-sm mt-1">
            {total.toLocaleString()} events tracked — logins, queries, exports.
          </p>
        </div>
        <button
          onClick={fetchLogs}
          className="flex items-center gap-2 border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={eventFilter}
          onChange={(e) => { setEventFilter(e.target.value); setPage(1); }}
          className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        >
          <option value="">All Events</option>
          <option value="login">Login</option>
          <option value="query">Query</option>
          <option value="export">Export</option>
          <option value="dashboard_view">Dashboard View</option>
        </select>
        <input
          type="email"
          value={emailFilter}
          onChange={(e) => { setEmailFilter(e.target.value); setPage(1); }}
          placeholder="Filter by email…"
          className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-60"
        />
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-400 text-sm animate-pulse">Loading logs…</div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">No events found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Timestamp</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Event</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Detail</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="px-5 py-3 text-slate-500 text-xs whitespace-nowrap font-mono">
                      {formatTs(log.timestamp)}
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-slate-800 font-medium text-xs">{log.userName ?? log.userEmail}</p>
                      <p className="text-slate-400 text-xs">{log.userEmail}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                          EVENT_PILL[log.event] ?? "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {EVENT_ICONS[log.event]}
                        {EVENT_LABELS[log.event] ?? log.event}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600 text-xs max-w-sm truncate">
                      {log.detail ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-slate-500">
            Page {page} of {totalPages} ({total.toLocaleString()} total)
          </p>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              Previous
            </button>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
