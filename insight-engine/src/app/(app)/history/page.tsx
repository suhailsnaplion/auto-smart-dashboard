"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Database, Zap, ChevronRight } from "lucide-react";
import { formatNumber } from "@/lib/utils";

interface LogEntry {
  _id: string;
  question: string;
  collection: string;
  resultCount: number;
  durationMs: number;
  createdAt: string;
}

export default function HistoryPage() {
  const router = useRouter();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/history")
      .then((r) => r.json())
      .then((d) => { setLogs(d.logs ?? []); setLoading(false); });
  }, []);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Query History</h1>
        <p className="text-slate-500 text-sm mt-1">Your last 50 questions</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 h-16 animate-pulse" />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <Clock className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No queries yet. Go ask your first question!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <button
              key={log._id}
              onClick={() => router.push(`/query?q=${encodeURIComponent(log.question)}`)}
              className="w-full text-left bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/30 transition group"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate group-hover:text-indigo-700">
                    {log.question}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Database className="w-3 h-3" />
                      {log.collection}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Zap className="w-3 h-3" />
                      {formatNumber(log.resultCount)} records
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(log.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 flex-shrink-0 mt-0.5" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
