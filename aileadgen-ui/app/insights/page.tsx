"use client";

import Link from "next/link";
import { useState } from "react";

import { AppShell } from "@/components/layouts/app-shell";
import { InlineError } from "@/components/shared/inline-error";
import { ListLoader } from "@/components/shared/list-loader";
import { Button } from "@/components/ui/button";
import {
  useIcpHealth,
  useInsightsSummary,
  useLeadQuality,
  useSignalEvents,
  useSignalSources,
} from "@/hooks/use-insights";
import { Briefcase, Filter, Network, TrendingUp, UserRoundSearch, UsersRound } from "lucide-react";
import { parseApiError } from "@/lib/api/error";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { cn } from "@/lib/utils";

const PIE_COLORS = ["#D9381E", "#0F766E", "#B45309", "#141312", "#57534E", "#78716C", "#A8A29E", "#D6D3D1"];

const RANGE_OPTIONS = [7, 30, 90] as const;

function fmtPct(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return "—";
  const rounded = Math.round(v * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

function formatRelative(iso: string): string {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "JUST NOW";
  if (mins < 60) return `${mins} MIN${mins === 1 ? "" : "S"} AGO`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} HOUR${hrs === 1 ? "" : "S"} AGO`;
  const days = Math.floor(hrs / 24);
  return `${days} DAY${days === 1 ? "" : "S"} AGO`;
}

function heatStyles(heat: string): { tag: string; tagClass: string } {
  const h = heat.toUpperCase();
  if (h === "HOT") return { tag: "HOT", tagClass: "bg-[#FEE2E2] text-[#991B1B]" };
  if (h === "WARM") return { tag: "WARM", tagClass: "bg-[#FEF3C7] text-[#92400E]" };
  return { tag: "COLD", tagClass: "bg-[#EFECE4] text-[#57534E]" };
}

function iconForSignalType(st: string) {
  if (st === "funding_round") return <TrendingUp className="size-4 text-[#D9381E]" />;
  if (st === "hiring_surge") return <Briefcase className="size-4 text-[#0F766E]" />;
  if (st === "leadership_change") return <UserRoundSearch className="size-4 text-[#B45309]" />;
  return <Network className="size-4 text-[#57534E]" />;
}

export default function InsightsPage() {
  const [rangeDays, setRangeDays] = useState<(typeof RANGE_OPTIONS)[number]>(30);
  const { data: summary, isLoading: loadingSummary, isError: summaryError, error: summaryErrObj } = useInsightsSummary();
  const { data: quality, isLoading: loadingQuality, isError: qualityError, error: qualityErrObj } = useLeadQuality(rangeDays);
  const { data: sources, isLoading: loadingSources, isError: sourcesError, error: sourcesErrObj } = useSignalSources();
  const { data: icp, isLoading: loadingIcp, isError: icpError, error: icpErrObj } = useIcpHealth();
  const {
    data: signalEvents = [],
    isLoading: loadingEvents,
    isError: eventsError,
    error: eventsErrObj,
  } = useSignalEvents(20);

  if (loadingSummary || loadingSources || loadingIcp || loadingEvents) {
    return (
      <AppShell>
        <div className="p-4 md:p-8">
          <ListLoader rows={10} />
        </div>
      </AppShell>
    );
  }
  const queryError = summaryError
    ? parseApiError(summaryErrObj).message
    : qualityError
      ? parseApiError(qualityErrObj).message
      : sourcesError
        ? parseApiError(sourcesErrObj).message
        : icpError
          ? parseApiError(icpErrObj).message
          : eventsError
            ? parseApiError(eventsErrObj).message
            : null;

  const sourceEntries = Object.entries(sources ?? {});
  const segmentEntries = Object.entries(icp?.segments ?? {});
  const matchAvgPct = icp?.match_avg_pct ?? 0;
  const pieData = segmentEntries.map(([name, value]) => ({ name, value }));

  const totalLeads = summary?.total_leads ?? 0;
  const qualified = summary?.qualified_count ?? 0;
  const avgScore = summary?.avg_score ?? 0;
  const pipeline = summary?.pipeline_value ?? 0;
  const avgLabel = summary?.avg_score_label ?? null;
  const chartData = quality ?? [];

  return (
    <AppShell>
      <div className="space-y-8 p-4 md:p-8">
        <InlineError message={queryError ?? undefined} />

        <div className="flex flex-col gap-3 border-b border-[#DDD8CE] pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#141312]">
              Growth Insights
            </h1>
            <p className="mt-1 text-sm text-[#57534E]">
              Track lead velocity, buying-signal attribution, and ICP segment concentration.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-sm border border-[#DDD8CE] bg-[#EFECE4] p-1">
            {RANGE_OPTIONS.map((d) => (
              <Button
                key={d}
                type="button"
                size="sm"
                variant="ghost"
                className={cn(
                  "rounded-sm px-3 py-1.5 text-xs font-semibold",
                  rangeDays === d ? "bg-white text-[#D9381E]" : "text-[#57534E] hover:text-[#141312]"
                )}
                onClick={() => setRangeDays(d)}
              >
                Last {d} days
              </Button>
            ))}
          </div>
        </div>

        {/* Hairline KPI Strip */}
        <div className="grid grid-cols-1 divide-y divide-[#DDD8CE] overflow-hidden rounded-sm border border-[#DDD8CE] bg-white sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          <div className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-sm border border-[#DDD8CE] bg-[#F7F5F0] p-1.5 text-[#141312]">
                <UsersRound className="size-4" />
              </span>
              <span className="rounded-sm bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#166534] tabular-nums">
                {fmtPct(summary?.total_leads_change_pct)}
              </span>
            </div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">Total Leads</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-[#141312] tabular-nums">
              {totalLeads.toLocaleString()}
            </h3>
            <p className="mt-1 font-mono text-[10px] text-[#78716C]">VS PREVIOUS WEEK</p>
          </div>

          <div className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-sm border border-[#99F6E4] bg-[#F0FDFA] p-1.5 text-[#0F766E]">
                <UsersRound className="size-4" />
              </span>
              <span className="rounded-sm bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#166534] tabular-nums">
                {fmtPct(summary?.qualified_change_pct)}
              </span>
            </div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">Qualified</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-[#141312] tabular-nums">{qualified}</h3>
            <p className="mt-1 font-mono text-[10px] text-[#78716C]">VS PREVIOUS WEEK</p>
          </div>

          <div className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-sm border border-[#FDE68A] bg-[#FEF3C7] p-1.5 text-[#B45309]">
                <Filter className="size-4" />
              </span>
              <span
                className={cn(
                  "rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold",
                  avgLabel === "OPTIMAL" ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#EFECE4] text-[#57534E]"
                )}
              >
                {avgLabel ?? "—"}
              </span>
            </div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">Avg ICP Score</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-[#141312] tabular-nums">
              {Math.round(avgScore)}
            </h3>
            <p className="mt-1 font-mono text-[10px] text-[#78716C]">TARGET &gt; 70</p>
          </div>

          <div className="bg-[#141312] p-6 text-[#F7F5F0]">
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-sm bg-[#D9381E] p-1.5 text-white">
                <TrendingUp className="size-4" />
              </span>
              <span className="rounded-sm bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#99F6E4] tabular-nums">
                {fmtPct(summary?.pipeline_change_pct)}
              </span>
            </div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E]">
              Pipeline Value
            </p>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-white tabular-nums">
              ${(pipeline / 1_000_000).toFixed(1)}M
            </h3>
            <p className="mt-1 font-mono text-[10px] text-[#78716C]">QUALIFIED × EST. DEAL</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Velocity Area Chart */}
          <div className="col-span-12 rounded-sm border border-[#DDD8CE] bg-white p-6 md:p-8">
            <div className="mb-6 flex flex-col gap-3 border-b border-[#EFECE4] pb-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold tracking-tight text-[#141312]">
                  Lead Quality Over Time
                </h2>
                <p className="text-xs text-[#57534E]">
                  Daily discovered leads vs. qualified dossiers — last {rangeDays} days
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-sm bg-[#D9381E]" />
                  <span className="font-mono text-[11px] font-semibold text-[#141312]">Total Leads</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-sm bg-[#0F766E]" />
                  <span className="font-mono text-[11px] font-semibold text-[#57534E]">Qualified</span>
                </div>
              </div>
            </div>
            <div className="relative h-[280px] w-full">
              {loadingQuality && quality === undefined ? (
                <div className="flex h-full items-center justify-center">
                  <ListLoader rows={6} />
                </div>
              ) : chartData.length === 0 ? (
                <p className="flex h-full items-center justify-center text-sm text-[#57534E]">
                  No lead data recorded in this range.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="leadTotalFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#D9381E" stopOpacity={0.18} />
                        <stop offset="100%" stopColor="#D9381E" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="leadQualFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0F766E" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#0F766E" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#57534E" }} axisLine={{ stroke: "#DDD8CE" }} tickLine={false} interval="preserveStartEnd" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#57534E" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#141312",
                        border: "1px solid #292524",
                        borderRadius: "2px",
                        color: "#F7F5F0",
                        fontSize: "12px",
                      }}
                    />
                    <Area type="monotone" dataKey="total" name="Total Leads" stroke="#D9381E" strokeWidth={2} fill="url(#leadTotalFill)" />
                    <Area type="monotone" dataKey="qualified" name="Qualified" stroke="#0F766E" strokeWidth={2} fill="url(#leadQualFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Signal Sources */}
          <div className="rounded-sm border border-[#DDD8CE] bg-white p-6 xl:col-span-7 xl:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h2 className="font-display text-lg font-bold tracking-tight text-[#141312]">
                Top Signal Sources
              </h2>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#57534E]">
                Share (%)
              </span>
            </div>
            <div className="space-y-5">
              {sourceEntries.length === 0 ? (
                <p className="text-sm text-[#57534E]">No signals recorded yet.</p>
              ) : (
                sourceEntries.map(([name, value], idx) => (
                  <div key={name} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[#292524]">
                        {name.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                      </span>
                      <span className="font-mono text-[#141312] tabular-nums">{value}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden bg-[#EFECE4]">
                      <div
                        className={cn(
                          "h-full",
                          idx === 0
                            ? "bg-[#D9381E]"
                            : idx === 1
                              ? "bg-[#0F766E]"
                              : idx === 2
                                ? "bg-[#B45309]"
                                : "bg-[#57534E]"
                        )}
                        style={{ width: `${Math.min(100, value)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ICP Segment Ring */}
          <div className="rounded-sm border border-[#DDD8CE] bg-white p-6 xl:col-span-5 xl:p-8">
            <h2 className="mb-6 border-b border-[#EFECE4] pb-3 font-display text-lg font-bold tracking-tight text-[#141312]">
              ICP Segment Health
            </h2>
            <div className="flex flex-col items-center">
              <div className="relative mb-6 h-52 w-full min-h-[208px]">
                {pieData.length === 0 ? (
                  <p className="flex h-full items-center justify-center text-sm text-[#57534E]">
                    No segment data yet.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={76}
                        paddingAngle={2}
                      >
                        {pieData.map((_, i) => (
                          <Cell key={pieData[i].name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => `${v ?? ""}%`} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
                {pieData.length > 0 && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-2xl font-extrabold text-[#141312] tabular-nums">
                      {matchAvgPct}%
                    </span>
                    <span className="font-mono text-[9px] font-semibold uppercase tracking-widest text-[#57534E]">
                      Match Avg
                    </span>
                  </div>
                )}
              </div>
              <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-x-6">
                {segmentEntries.map(([name, value], idx) => (
                  <div key={name} className="flex items-center gap-2 border-b border-[#EFECE4] pb-1.5">
                    <span
                      className="size-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="truncate font-mono text-[11px] font-semibold uppercase text-[#292524]">
                      {name}
                    </span>
                    <span className="ml-auto font-mono text-[11px] font-bold text-[#57534E] tabular-nums">
                      {value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Signal Feed */}
        <section id="recent-signals" className="scroll-mt-24">
          <div className="mb-4 flex flex-col gap-2 border-b border-[#DDD8CE] pb-3 md:flex-row md:items-end md:justify-between">
            <h2 className="font-display text-lg font-extrabold tracking-tight text-[#141312]">
              Recent Signal Events
            </h2>
            <span className="font-mono text-xs text-[#57534E] tabular-nums">
              {summary?.signals_last_7_days ?? 0} signals in the last 7 days
            </span>
          </div>
          <div className="divide-y divide-[#EFECE4] overflow-hidden rounded-sm border border-[#DDD8CE] bg-white">
            {signalEvents.length === 0 ? (
              <p className="p-6 text-sm text-[#57534E]">No signal events recorded yet.</p>
            ) : (
              signalEvents.map((ev) => {
                const { tag, tagClass } = heatStyles(ev.heat);
                return (
                  <div
                    key={ev.id}
                    className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-[#FBF9F5] sm:flex-row sm:items-center sm:gap-5"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-[#DDD8CE] bg-[#F7F5F0]">
                      {iconForSignalType(ev.signal_type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#141312]">{ev.headline}</p>
                      <p className="mt-0.5 text-xs text-[#57534E]">
                        {ev.subtitle ?? ev.signal_type.replace("_", " ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                      <span className={cn("rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider", tagClass)}>
                        {tag}
                      </span>
                      <span className="font-mono text-[10px] text-[#78716C]">
                        {formatRelative(ev.detected_at)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <footer className="flex flex-col items-start gap-3 border-t border-[#DDD8CE] pt-6 font-mono text-[11px] text-[#78716C] md:flex-row md:items-center md:justify-between">
          <p>© 2026 LeadAgent. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-[#141312] hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#141312] hover:underline">Terms of Service</Link>
            <Link href="/status" className="hover:text-[#141312] hover:underline">System Status</Link>
          </div>
        </footer>
      </div>
    </AppShell>
  );
}
