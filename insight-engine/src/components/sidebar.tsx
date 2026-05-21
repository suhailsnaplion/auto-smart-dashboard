"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  BarChart3,
  LayoutDashboard,
  Users,
  LogOut,
  ChevronRight,
  ChevronDown,
  Sparkles,
  ScrollText,
  ShieldCheck,
  LineChart,
  PieChart,
  BarChart2,
  Target,
  AlertOctagon,
  MessageCircle,
  BrainCircuit,
  History,
  LayoutGrid,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const NAV = [
  { label: "Business Dashboard - HT Auto", href: "/dashboard", icon: LayoutDashboard },
  { label: "Talk to Your Data", href: "/query", icon: BrainCircuit },
  { label: "My Dashboard", href: "/my-dashboard", icon: LayoutGrid },
];

const DASHBOARDS_NAV = [
  { label: "Leads Growth", href: "/dashboards/leads-growth", icon: LineChart },
  { label: "Campaign Delivery", href: "/dashboards/campaign-delivery", icon: BarChart2 },
  { label: "Failure Analysis", href: "/dashboards/failure-analysis", icon: AlertOctagon },
  { label: "WhatsApp Performance", href: "/dashboards/whatsapp-performance", icon: MessageCircle },
];

const ADMIN_NAV = [
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Campaign Targets", href: "/admin/campaign-targets", icon: Target },
  { label: "Activity Logs", href: "/admin/logs", icon: ScrollText },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = (session?.user as { role?: string })?.role === "admin";
  const isDashboardActive = pathname.startsWith("/dashboards");
  const [dashboardsOpen, setDashboardsOpen] = useState(isDashboardActive);

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 flex flex-col z-40">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">Smart Insight Engine</p>
            <p className="text-slate-400 text-xs">Affiliate Analytics</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                active
                  ? "bg-white text-slate-900"
                  : "text-slate-400 hover:text-white hover:bg-white/10"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
              {active && <ChevronRight className="w-3 h-3 ml-auto opacity-50" />}
            </Link>
          );
        })}

        {/* Dashboards section */}
        <div>
          <button
            onClick={() => setDashboardsOpen((v) => !v)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
              isDashboardActive
                ? "text-white bg-white/10"
                : "text-slate-400 hover:text-white hover:bg-white/10"
            )}
          >
            <PieChart className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 text-left">Dashboards</span>
            {dashboardsOpen
              ? <ChevronDown className="w-3 h-3 opacity-50" />
              : <ChevronRight className="w-3 h-3 opacity-50" />}
          </button>
          {dashboardsOpen && (
            <div className="ml-4 mt-1 space-y-0.5 border-l border-white/10 pl-3">
              {DASHBOARDS_NAV.map(({ label, href, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                      active
                        ? "bg-white text-slate-900"
                        : "text-slate-400 hover:text-white hover:bg-white/10"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    {label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Admin section */}
        {isAdmin && (
          <>
            <div className="pt-4 pb-1 px-3 flex items-center gap-2">
              <ShieldCheck className="w-3 h-3 text-indigo-400" />
              <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Admin</p>
            </div>
            {ADMIN_NAV.map(({ label, href, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                    active
                      ? "bg-white text-slate-900"
                      : "text-slate-400 hover:text-white hover:bg-white/10"
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                  {active && <ChevronRight className="w-3 h-3 ml-auto opacity-50" />}
                </Link>
              );
            })}
          </>
        )}
      </nav>

      {/* Query History — bottom utility link */}
      <div className="px-3 pb-2">
        <Link
          href="/history"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all",
            pathname === "/history" || pathname.startsWith("/history/")
              ? "bg-white/10 text-white"
              : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
          )}
        >
          <History className="w-4 h-4 flex-shrink-0" />
          Query History
        </Link>
      </div>

      {/* User */}
      <div className="px-3 py-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {session?.user?.name?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{session?.user?.name ?? "User"}</p>
            <p className="text-slate-400 text-xs truncate">{session?.user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 px-3 py-2 w-full text-slate-400 hover:text-white hover:bg-white/10 rounded-xl text-sm transition"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
