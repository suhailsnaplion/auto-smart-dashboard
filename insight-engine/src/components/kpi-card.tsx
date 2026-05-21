"use client";

import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, LucideIcon } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number; // positive = good, negative = bad
  icon?: LucideIcon;
  loading?: boolean;
  color?: "default" | "indigo" | "emerald" | "amber" | "rose";
}

const COLORS = {
  default: "bg-slate-100 text-slate-700",
  indigo: "bg-indigo-100 text-indigo-700",
  emerald: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
  rose: "bg-rose-100 text-rose-700",
};

export function KpiCard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  loading,
  color = "default",
}: KpiCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        {Icon && (
          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", COLORS[color])}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          <div className="h-8 bg-slate-100 rounded animate-pulse w-2/3" />
          <div className="h-4 bg-slate-100 rounded animate-pulse w-1/3" />
        </div>
      ) : (
        <>
          <p className="text-3xl font-bold text-slate-900 tabular-nums">{value}</p>
          <div className="flex items-center gap-2 mt-1">
            {trend !== undefined && (
              <span
                className={cn(
                  "flex items-center gap-0.5 text-xs font-medium",
                  trend > 0 ? "text-emerald-600" : trend < 0 ? "text-rose-600" : "text-slate-400"
                )}
              >
                {trend > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : trend < 0 ? (
                  <TrendingDown className="w-3 h-3" />
                ) : (
                  <Minus className="w-3 h-3" />
                )}
                {Math.abs(trend)}%
              </span>
            )}
            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
          </div>
        </>
      )}
    </div>
  );
}
