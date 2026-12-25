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
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { cn } from "@/lib/utils";

const PIE_COLORS = ["#C24124", "#1D4ED8", "#15803D", "#B45309", "#57534E", "#78716C", "#A8A29E", "#D6D0C2"];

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
  if (h === "HOT") return { tag: "HOT", tagClass: "bg-green-500/15 text-green-700" };
  if (h === "WARM") return { tag: "WARM", tagClass: "bg-blue-500/15 text-blue-700" };
  return { tag: "COLD", tagClass: "bg-slate-100 text-slate-600" };
}

function iconForSignalType(st: string) {
  if (st === "funding_round") return <TrendingUp className="text-xl text-primary" />;
  if (st === "hiring_surge") return <Briefcase className="text-xl text-slate-400" />;
  if (st === "leadership_change") return <UserRoundSearch className="text-xl text-slate-400" />;
  return <Network className="text-xl text-slate-400" />;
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
        <div className="p-8">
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
        <div className="flex flex-col gap-3 border-b border-[#D6D0C2] pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">Intelligence Center</span>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#181715]">Growth Insights</h2>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-sm border border-[#D6D0C2] bg-[#ECE7DC] p-1">
            {RANGE_OPTIONS.map((d) => (
              <Button
                key={d}
                type="button"
                size="sm"
                variant="ghost"
                className={cn(
                  "rounded-sm px-3 py-1.5 text-xs font-semibold",
                  rangeDays === d ? "bg-white text-[#C24124] shadow-xs" : "text-[#57534E] hover:text-[#181715]"
                )}
                onClick={() => setRangeDays(d)}
              >
                Last {d} days
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
          <div className="rounded-sm border border-[#D6D0C2] bg-white p-6">
            <div className="mb-4 flex items-start justify-between">
              <span className="rounded-sm border border-[#F5B7A7] bg-[#FDE2DB] p-2 text-[#C24124]">
                <UsersRound className="size-4" />
              </span>
              <span className="flex items-center gap-1 rounded-sm bg-[#DCFCE7] px-2 py-0.5 font-mono text-[11px] font-bold text-[#15803D] tabular-nums">
                <TrendingUp className="size-3.5" />
                {fmtPct(summary?.total_leads_change_pct)}
              </span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">Total Leads</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-[#181715] tabular-nums">{totalLeads.toLocaleString()}</h3>
            <p className="mt-2 font-mono text-[10px] font-medium text-[#78716C]">VS PREVIOUS WEEK</p>
          </div>

          <div className="rounded-sm border border-[#D6D0C2] bg-white p-6">
            <div className="mb-4 flex items-start justify-between">
              <span className="rounded-sm border border-[#BFDBFE] bg-[#DBEAFE] p-2 text-[#1D4ED8]">
                <UsersRound className="size-4" />
              </span>
              <span className="flex items-center gap-1 rounded-sm bg-[#DCFCE7] px-2 py-0.5 font-mono text-[11px] font-bold text-[#15803D] tabular-nums">
                <TrendingUp className="size-3.5" />
                {fmtPct(summary?.qualified_change_pct)}
              </span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">Qualified</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-[#181715] tabular-nums">{qualified}</h3>
            <p className="mt-2 font-mono text-[10px] font-medium text-[#78716C]">VS PREVIOUS WEEK</p>
          </div>

          <div className="rounded-sm border border-[#D6D0C2] bg-white p-6">
            <div className="mb-4 flex items-start justify-between">
              <span className="rounded-sm border border-[#FDE68A] bg-[#FEF3C7] p-2 text-[#B45309]">
                <Filter className="size-4" />
              </span>
              <span
                className={`rounded-sm px-2 py-0.5 font-mono text-[11px] font-bold ${
                  avgLabel === "OPTIMAL" ? "bg-[#FEF3C7] text-[#B45309]" : "bg-[#ECE7DC] text-[#57534E]"
                }`}
              >
                {avgLabel ?? "—"}
              </span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">Avg ICP Score</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-[#181715] tabular-nums">{Math.round(avgScore)}</h3>
            <p className="mt-2 font-mono text-[10px] font-medium text-[#78716C]">TARGET &gt; 70</p>
          </div>

          <div className="rounded-sm border border-[#C24124] bg-[#FFF5F2] p-6">
            <div className="mb-4 flex items-start justify-between">
              <span className="rounded-sm bg-[#C24124] p-2 text-white">
                <TrendingUp className="size-4" />
              </span>
              <span className="flex items-center gap-1 rounded-sm bg-[#DCFCE7] px-2 py-0.5 font-mono text-[11px] font-bold text-[#15803D] tabular-nums">
                <TrendingUp className="size-3.5" />
                {fmtPct(summary?.pipeline_change_pct)}
              </span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A3119]">Pipeline Value</p>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-[#181715] tabular-nums">${(pipeline / 1_000_000).toFixed(1)}M</h3>
            <p className="mt-2 font-mono text-[10px] font-medium text-[#78716C]">QUALIFIED × EST. DEAL</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="col-span-12 rounded-sm border border-[#D6D0C2] bg-white p-6 md:p-8">
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h4 className="font-display text-lg font-bold tracking-tight text-[#181715]">Lead Quality Over Time</h4>
                <p className="text-sm text-[#57534E]">Daily leads and qualified — last {rangeDays} days (from your database)</p>
              </div>
              <div className="flex flex-wrap items-center gap-4 md:gap-6">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm bg-[#C24124]" />
                  <span className="text-xs font-semibold text-[#181715]">Total Leads</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm bg-[#1D4ED8]" />
                  <span className="text-xs font-semibold text-[#57534E]">Qualified</span>
                </div>
              </div>
            </div>
            <div className="relative mt-4 h-[280px] w-full">
              {loadingQuality && quality === undefined ? (
                <div className="flex h-full items-center justify-center">
                  <ListLoader rows={6} />
                </div>
              ) : chartData.length === 0 ? (
                <p className="flex h-full items-center justify-center text-sm text-[#57534E]">No lead data in this range.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D3" />
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#57534E" }} interval="preserveStartEnd" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#57534E" }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="total" name="Total" stroke="#C24124" strokeWidth={2.25} dot={false} />
                    <Line type="monotone" dataKey="qualified" name="Qualified" stroke="#1D4ED8" strokeWidth={2.25} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="rounded-sm border border-[#D6D0C2] bg-white p-6 xl:col-span-7 xl:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-[#E5E0D3] pb-3">
              <h4 className="font-display text-lg font-bold tracking-tight text-[#181715]">Top Signal Sources</h4>
              <span className="font-mono text-xs font-semibold text-[#57534E]">SHARE (%)</span>
            </div>
            <div className="space-y-5">
              {sourceEntries.length === 0 ? (
                <p className="text-sm text-[#57534E]">No signals recorded yet.</p>
              ) : (
                sourceEntries.map(([name, value], idx) => (
                  <div key={name} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[#44403C]">
                        {name.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                      </span>
                      <span className="font-mono text-[#181715] tabular-nums">{value}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-sm bg-[#ECE7DC]">
                      <div
                        className={`h-full ${
                          idx === 0
                            ? "bg-[#C24124]"
                            : idx === 1
                              ? "bg-[#1D4ED8]"
                              : idx === 2
                                ? "bg-[#15803D]"
                                : "bg-[#78716C]"
                        }`}
                        style={{ width: `${Math.min(100, value)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-sm border border-[#D6D0C2] bg-white p-6 xl:col-span-5 xl:p-8">
            <h4 className="mb-6 border-b border-[#E5E0D3] pb-3 font-display text-lg font-bold tracking-tight text-[#181715]">ICP Segment Health</h4>
            <div className="flex flex-col items-center">
              <div className="relative mb-8 h-52 w-full min-h-[208px]">
                {pieData.length === 0 ? (
                  <p className="flex h-full items-center justify-center text-sm text-secondary">No segment data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={72}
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
                    <span className="text-2xl font-black text-on-surface">{matchAvgPct}%</span>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-secondary">Match Avg</span>
                  </div>
                )}
              </div>
              <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-4">
                {segmentEntries.map(([name, value], idx) => (
                  <div key={name} className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="text-xs font-semibold">{name.toUpperCase()}</span>
                    <span className="ml-auto text-xs font-bold text-slate-400">{value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <section id="recent-signals" className="mt-8 scroll-mt-24">
          <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <h4 className="text-lg font-extrabold tracking-tight">Recent Signal Events</h4>
            <span className="text-sm text-secondary">
              {summary?.signals_last_7_days ?? 0} signals in the last 7 days
            </span>
          </div>
          <div className="relative space-y-3">
            {signalEvents.length === 0 ? (
              <p className="text-sm text-secondary">No signal events yet.</p>
            ) : (
              <>
                <div className="absolute bottom-4 left-[23px] top-4 w-0.5 bg-surface-container-high" />
                {signalEvents.map((ev) => {
                  const { tag, tagClass } = heatStyles(ev.heat);
                  return (
                    <div
                      key={ev.id}
                      className="relative flex flex-col gap-3 rounded-sm border border-[#D6D0C2] bg-white p-4 transition-colors hover:border-[#C24124]/50 sm:flex-row sm:items-center sm:gap-6"
                    >
                      <div className="z-10 flex h-11 w-11 items-center justify-center rounded-sm border border-[#D6D0C2] bg-[#FAF8F4]">
                        {iconForSignalType(ev.signal_type)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold">{ev.headline}</p>
                        <p className="mt-0.5 text-xs text-secondary">{ev.subtitle ?? ev.signal_type.replace("_", " ")}</p>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="block text-[10px] font-bold text-secondary">{formatRelative(ev.detected_at)}</span>
                        <span className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-bold ${tagClass}`}>{tag}</span>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </section>

        <footer className="mt-auto flex flex-col items-start gap-3 border-t border-outline-variant/10 p-6 text-[11px] font-medium text-slate-400 md:flex-row md:items-center md:justify-between md:p-8">
          <p>© 2026 LeadAgent AI Platform. All rights reserved.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="link" className="h-auto px-2 text-[11px] font-medium text-slate-400" asChild>
              <Link href="/privacy">Privacy Policy</Link>
            </Button>
            <Button variant="link" className="h-auto px-2 text-[11px] font-medium text-slate-400" asChild>
              <Link href="/terms">Terms of Service</Link>
            </Button>
            <Button variant="link" className="h-auto px-2 text-[11px] font-medium text-slate-400" asChild>
              <Link href="/status">System Status</Link>
            </Button>
          </div>
        </footer>
      </div>
    </AppShell>
  );
}
