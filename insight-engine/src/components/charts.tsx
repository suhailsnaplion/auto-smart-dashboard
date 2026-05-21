"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const PALETTE = [
  "#6366f1", "#10b981", "#f59e0b", "#3b82f6",
  "#ec4899", "#14b8a6", "#f97316", "#8b5cf6",
];

interface ChartCardProps {
  title: string;
  subtitle?: string;
  loading?: boolean;
  children: React.ReactNode;
}

export function ChartCard({ title, subtitle, loading, children }: ChartCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {loading ? (
        <div className="h-48 bg-slate-50 rounded-xl animate-pulse" />
      ) : (
        children
      )}
    </div>
  );
}

// ─── Bar Chart ────────────────────────────────────────────────────────────────
interface SimpleBarChartProps {
  data: { name: string; value: number }[];
  color?: string;
  valueLabel?: string;
}

export function SimpleBarChart({ data, color = PALETTE[0], valueLabel = "Count" }: SimpleBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
          cursor={{ fill: "#f8fafc" }}
        />
        <Bar dataKey="value" name={valueLabel} fill={color} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Line Chart ───────────────────────────────────────────────────────────────
interface SimpleLineChartProps {
  data: { name: string; value: number }[];
  color?: string;
}

export function SimpleLineChart({ data, color = PALETTE[0] }: SimpleLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ─── Donut / Pie Chart ────────────────────────────────────────────────────────
interface DonutChartProps {
  data: { name: string; value: number }[];
}

export function DonutChart({ data }: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0);

  const pctData = data.map((d) => ({
    ...d,
    pct: total > 0 ? +((d.value / total) * 100).toFixed(1) : 0,
  }));

  const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, pct }: {
    cx: number; cy: number; midAngle: number;
    innerRadius: number; outerRadius: number; pct: number;
  }) => {
    const RADIAN = Math.PI / 180;
    const r = innerRadius + (outerRadius - innerRadius) * 0.55;
    const x = cx + r * Math.cos(-midAngle * RADIAN);
    const y = cy + r * Math.sin(-midAngle * RADIAN);
    if (pct < 4) return null;
    return (
      <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
        {pct}%
      </text>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={pctData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          labelLine={false}
          label={renderLabel as (props: unknown) => React.ReactElement | null}
        >
          {pctData.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Pie>
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }}
          formatter={(value, entry) => {
            const d = (entry as { payload?: { pct?: number } }).payload;
            return `${value} (${d?.pct ?? 0}%)`;
          }}
        />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
          formatter={(value: number, name: string) => {
            const pct = total > 0 ? ((value / total) * 100).toFixed(1) : "0";
            return [`${value.toLocaleString()} (${pct}%)`, name];
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
