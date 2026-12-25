"use client";

import Link from "next/link";
import { useState } from "react";

import { AppShell } from "@/components/layouts/app-shell";
import { LeadsTable } from "@/components/features/leads/leads-table";
import { InlineError } from "@/components/shared/inline-error";
import { Button } from "@/components/ui/button";
import { ListLoader } from "@/components/shared/list-loader";
import { useAutomationRuns } from "@/hooks/use-automation";
import { useInsightsSummary } from "@/hooks/use-insights";
import type { LeadSegmentFilter } from "@/lib/lead-segment";
import { parseApiError } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Bot } from "lucide-react";

const SEGMENTS: { id: LeadSegmentFilter; label: string; className?: string }[] = [
  { id: "all", label: "All Leads" },
  { id: "by_score", label: "By Score" },
  { id: "recent", label: "Recently Added", className: "hidden sm:inline-flex" },
];

export default function DashboardPage() {
  const [segment, setSegment] = useState<LeadSegmentFilter>("all");
  const { data: summary, isLoading: loadingSummary, isError: summaryError, error: summaryErrObj } = useInsightsSummary();
  const { data: runs, isLoading: loadingRuns, isError: runsError, error: runsErrObj } = useAutomationRuns();
  const queryError = summaryError
    ? parseApiError(summaryErrObj).message
    : runsError
      ? parseApiError(runsErrObj).message
      : null;

  if (loadingSummary || loadingRuns) {
    return (
      <AppShell>
        <ListLoader rows={8} />
      </AppShell>
    );
  }

  const totalLeads = summary?.total_leads ?? 0;
  const qualified = summary?.qualified_count ?? 0;
  const alignment = totalLeads > 0 ? Math.round((qualified / totalLeads) * 100) : 0;
  const latestRun = runs?.[runs.length - 1];
  const signalsWeek = summary?.signals_last_7_days ?? 0;

  return (
    <AppShell>
      <div className="space-y-6 p-4 md:p-8">
        <InlineError message={queryError ?? undefined} />
        <div className="flex flex-col gap-4 border-b border-[#D6D0C2] pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#181715] md:text-3xl">
              Leads Pipeline
            </h1>
            <p className="mt-1 text-sm text-[#57534E]">
              Manage and monitor your high-intent potential customers.
            </p>
          </div>
          <div className="flex w-full gap-1 rounded-sm border border-[#D6D0C2] bg-[#ECE7DC] p-1 md:w-auto">
            {SEGMENTS.map((s) => (
              <Button
                key={s.id}
                type="button"
                size="sm"
                variant="ghost"
                className={cn(
                  "rounded-sm px-3 text-xs",
                  segment === s.id
                    ? "bg-white font-semibold text-[#C24124] shadow-xs"
                    : "font-medium text-[#57534E] hover:text-[#181715]",
                  s.className
                )}
                onClick={() => setSegment(s.id)}
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>

        <LeadsTable segment={segment} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-sm border border-[#D6D0C2] bg-white p-6 lg:col-span-8">
            <div className="mb-5 flex items-center justify-between border-b border-[#E5E0D3] pb-3">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                Pipeline Intelligence
              </h3>
              <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
                {qualified} / {totalLeads} QUALIFIED
              </span>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div className="space-y-1.5">
                <p className="font-display text-3xl font-extrabold text-[#181715] tabular-nums">{alignment}%</p>
                <p className="text-xs font-medium text-[#57534E]">Avg. ICP Alignment</p>
                <div className="mt-2 h-1.5 w-full bg-[#ECE7DC]">
                  <div className="h-full bg-[#15803D]" style={{ width: `${alignment}%` }} />
                </div>
              </div>
              <div className="space-y-1.5 sm:border-l sm:border-[#E5E0D3] sm:pl-6">
                <p className="font-display text-3xl font-extrabold text-[#181715] tabular-nums">{signalsWeek}</p>
                <p className="text-xs font-medium text-[#57534E]">Signals (last 7 days)</p>
                <Link
                  href="/insights#recent-signals"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#C24124] underline-offset-4 hover:underline"
                >
                  View signal feed
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
              <div className="space-y-1.5 sm:border-l sm:border-[#E5E0D3] sm:pl-6">
                <p className="font-display text-3xl font-extrabold text-[#181715] tabular-nums">{totalLeads}</p>
                <p className="text-xs font-medium text-[#57534E]">Addressable TAM</p>
                <p className="mt-2 text-xs text-[#78716C]">Leads in your workspace</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-sm border border-[#1C1917] bg-[#1C1917] p-6 text-[#FAF8F4] lg:col-span-4">
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div className="rounded-sm border border-white/15 bg-white/5 p-2 text-[#F5B7A7]">
                  <Bot className="size-4" />
                </div>
                <span className="rounded-sm border border-[#C24124] bg-[#C24124]/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#F5B7A7]">
                  Active Agent
                </span>
              </div>
              <h4 className="font-display text-lg font-bold leading-snug text-white">
                Automated Prospecting Status
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-[#D6D0C2]">
                Latest run: <span className="font-mono text-white">{latestRun?.status ?? "not_started"}</span>. Qualified leads:{" "}
                <span className="font-mono text-white tabular-nums">{qualified}</span>.
              </p>
            </div>
            <Button
              className="mt-6 w-full rounded-sm bg-[#C24124] py-2.5 text-xs font-semibold text-white hover:bg-[#A8351B]"
              asChild
            >
              <Link href="/insights">View recommendations</Link>
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
