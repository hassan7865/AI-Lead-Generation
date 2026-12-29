"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Bot } from "lucide-react";

import { AppShell } from "@/components/layouts/app-shell";
import { LeadsTable } from "@/components/features/leads/leads-table";
import { InlineError } from "@/components/shared/inline-error";
import { ListLoader } from "@/components/shared/list-loader";
import { Button } from "@/components/ui/button";
import { useAutomationRuns } from "@/hooks/use-automation";
import { useInsightsSummary } from "@/hooks/use-insights";
import type { LeadSegmentFilter } from "@/lib/lead-segment";
import { parseApiError } from "@/lib/api/error";
import { cn } from "@/lib/utils";

const SEGMENTS: { id: LeadSegmentFilter; label: string; className?: string }[] = [
  { id: "all", label: "All Dossiers" },
  { id: "by_score", label: "By ICP Score" },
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
        <div className="p-4 md:p-8">
          <ListLoader rows={8} />
        </div>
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

        {/* Page header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#141312]">
              Leads Pipeline
            </h1>
            <p className="mt-1 text-sm text-[#57534E]">
              Triage discovered B2B dossiers, monitor buying intent, and qualify high-fit accounts.
            </p>
          </div>
          <div className="flex w-full gap-1 rounded-sm border border-[#DDD8CE] bg-[#EFECE4] p-1 md:w-auto">
            {SEGMENTS.map((s) => (
              <Button
                key={s.id}
                type="button"
                size="sm"
                variant="ghost"
                className={cn(
                  "rounded-sm px-3 text-xs transition-colors",
                  segment === s.id
                    ? "bg-white font-semibold text-[#D9381E]"
                    : "font-medium text-[#57534E] hover:text-[#141312]",
                  s.className
                )}
                onClick={() => setSegment(s.id)}
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Hairline-ruled Executive Signal Strip */}
        <div className="grid grid-cols-1 divide-y divide-[#DDD8CE] overflow-hidden rounded-sm border border-[#DDD8CE] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          <div className="p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
              Total Pipeline
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#141312] tabular-nums">
              {totalLeads.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#78716C]">Accounts in active workspace</p>
          </div>

          <div className="p-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Qualified Rate
              </p>
              <span className="font-mono text-[10px] font-semibold text-[#0F766E] tabular-nums">
                {qualified} QUALIFIED
              </span>
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#141312] tabular-nums">
              {alignment}%
            </p>
            <div className="mt-2.5 h-1.5 w-full bg-[#EFECE4]">
              <div className="h-full bg-[#0F766E]" style={{ width: `${alignment}%` }} />
            </div>
          </div>

          <div className="p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
              Signals (7 Days)
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#141312] tabular-nums">
              {signalsWeek}
            </p>
            <Link
              href="/insights#recent-signals"
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#D9381E] underline-offset-4 hover:underline"
            >
              Open signal feed
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="flex flex-col justify-between bg-[#141312] p-5 text-[#F7F5F0]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E]">
                <Bot className="size-3.5 text-[#D9381E]" />
                Agent Status
              </span>
              <span className="rounded-sm bg-[#D9381E]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#FCA5A5]">
                {latestRun?.status ?? "idle"}
              </span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-2">
              <p className="text-xs leading-snug text-[#D6D3D1]">
                Automated discovery &amp; ICP scoring active.
              </p>
              <Link
                href="/automation"
                className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F7F5F0] underline decoration-[#D9381E] underline-offset-4 hover:text-[#FCA5A5]"
              >
                Tune →
              </Link>
            </div>
          </div>
        </div>

        {/* Main Lead Ledger */}
        <LeadsTable segment={segment} />
      </div>
    </AppShell>
  );
}
