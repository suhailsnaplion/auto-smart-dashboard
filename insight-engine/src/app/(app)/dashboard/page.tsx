"use client";

import { useEffect, useState, useCallback } from "react";
import { KpiCard } from "@/components/kpi-card";
import { ChartCard, SimpleBarChart, DonutChart } from "@/components/charts";
import { formatNumber } from "@/lib/utils";
import { Users, Megaphone, BarChart2, RefreshCw } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type NameValue = { name: string; value: number };
type SlugCount = { _id: string; count: number };

async function fetchWidget(slug: string) {
  const res = await fetch(`/api/dashboard/${slug}`);
  if (!res.ok) return null;
  const json = await res.json();
  return json.data;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [leadsMTD, setLeadsMTD] = useState(0);
  const [leadsGrowth, setLeadsGrowth] = useState(0);
  const [organicPaid, setOrganicPaid] = useState<NameValue[]>([]);
  const [topModels, setTopModels] = useState<NameValue[]>([]);
  const [topBrands, setTopBrands] = useState<NameValue[]>([]);
  const [leadsByType, setLeadsByType] = useState<NameValue[]>([]);
  const [activeCampaigns, setActiveCampaigns] = useState(0);
  const [campaignGrowth, setCampaignGrowth] = useState(0);
  const [deliveryRate, setDeliveryRate] = useState({ rate: 0, totalDelivered: 0, totalTarget: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    const [
      mtdData, growthData, organicPaidData,
      modelsData, brandsData, typeData,
      activeCampData, campGrowthData, deliveryData,
    ] = await Promise.all([
      fetchWidget("leads-mtd-unique"),
      fetchWidget("leads-mtd-growth"),
      fetchWidget("leads-organic-paid"),
      fetchWidget("leads-top-models-mtd"),
      fetchWidget("leads-top-brands-mtd"),
      fetchWidget("leads-by-type-mtd"),
      fetchWidget("campaigns-active-count"),
      fetchWidget("campaigns-growth"),
      fetchWidget("campaign-delivery-rate"),
    ]);

    setLeadsMTD(mtdData ?? 0);
    setLeadsGrowth(growthData?.growth ?? 0);
    setOrganicPaid(organicPaidData ?? []);
    setTopModels((modelsData as SlugCount[] ?? []).map((d) => ({ name: d._id ?? "Unknown", value: d.count })));
    setTopBrands((brandsData as SlugCount[] ?? []).map((d) => ({ name: d._id ?? "Unknown", value: d.count })));
    setLeadsByType((typeData as SlugCount[] ?? []).map((d) => ({ name: d._id ?? "Unknown", value: d.count })));
    setActiveCampaigns(activeCampData ?? 0);
    setCampaignGrowth(campGrowthData?.growth ?? 0);
    setDeliveryRate(deliveryData ?? { rate: 0, totalDelivered: 0, totalTarget: 0 });
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load, refreshKey]);


  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Business Dashboard — HT Auto</h1>
          <p className="text-slate-500 text-sm mt-1">Month-to-date performance overview</p>
        </div>
        <button
          onClick={() => setRefreshKey((k) => k + 1)}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 bg-white border border-slate-200 px-3 py-2 rounded-xl transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <KpiCard
          title="Leads (MTD)"
          value={formatNumber(leadsMTD)}
          icon={Users}
          color="indigo"
          loading={loading}
          trend={leadsGrowth}
          subtitle="Unique (user + model) · projected vs last month"
        />
        <KpiCard
          title="Active Campaigns"
          value={formatNumber(activeCampaigns)}
          icon={Megaphone}
          color="amber"
          loading={loading}
          trend={campaignGrowth}
          subtitle="Unique campaigns · HeroFincorp grouped as 1"
        />
        <KpiCard
          title="Campaign Delivery Rate"
          value={`${deliveryRate.rate}%`}
          icon={BarChart2}
          color="emerald"
          loading={loading}
          subtitle={`${formatNumber(deliveryRate.totalDelivered)} delivered / ${formatNumber(deliveryRate.totalTarget)} targeted`}
        />
      </div>

      {/* Charts Row 1 — Organic vs Paid & Lead Type Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Lead Distribution — Organic vs Paid" subtitle="MTD" loading={loading}>
          <DonutChart data={organicPaid} />
        </ChartCard>
        <ChartCard title="Lead Distribution by Type" subtitle="MTD" loading={loading}>
          <DonutChart data={leadsByType} />
        </ChartCard>
      </div>

      {/* Charts Row 2 — Top 10 Models */}
      <div className="mb-4">
        <ChartCard title="Top 10 Models — Leads (MTD)" loading={loading}>
          <SimpleBarChart data={topModels} color="#6366f1" valueLabel="Leads" />
        </ChartCard>
      </div>

      {/* Charts Row 3 — Top 10 Brands */}
      <div className="mb-4">
        <ChartCard title="Top 10 Brands — Leads (MTD)" loading={loading}>
          <SimpleBarChart data={topBrands} color="#f59e0b" valueLabel="Leads" />
        </ChartCard>
      </div>
    </div>
  );
}
