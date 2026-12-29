"use client";

import { useMemo, useState } from "react";
import { Archive, CheckCircle, Eye } from "lucide-react";

import { LeadDetailDialog } from "@/components/features/leads/lead-detail-dialog";
import { InlineError } from "@/components/shared/inline-error";
import { ListLoader } from "@/components/shared/list-loader";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDisqualifyLead, useLeads, useQualifyLead } from "@/hooks/use-leads";
import { initialsFromName, stringToAvatarClass } from "@/lib/avatar-styles";
import { applyLeadSegment, type LeadSegmentFilter } from "@/lib/lead-segment";
import { parseApiError } from "@/lib/api/error";
import { useLeadSearch } from "@/providers/lead-search-provider";
import type { LeadListItem } from "@/types/api";
import { cn } from "@/lib/utils";

function leadMatchesQuery(lead: LeadListItem, q: string): boolean {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return (
    lead.company.toLowerCase().includes(s) ||
    lead.contact_name.toLowerCase().includes(s) ||
    lead.industry.toLowerCase().includes(s) ||
    lead.signal.toLowerCase().includes(s) ||
    lead.status.toLowerCase().includes(s) ||
    lead.source.toLowerCase().includes(s) ||
    String(lead.icp_score).includes(s)
  );
}

export type { LeadSegmentFilter };

type LeadsTableProps = {
  segment?: LeadSegmentFilter;
};

export function LeadsTable({ segment = "all" }: LeadsTableProps) {
  const { data = [], isLoading, isError, error } = useLeads();
  const { query } = useLeadSearch();
  const qualify = useQualifyLead();
  const disqualify = useDisqualifyLead();
  const [detailLead, setDetailLead] = useState<LeadListItem | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [rowActionError, setRowActionError] = useState<string | null>(null);

  const ordered = useMemo(() => applyLeadSegment(data, segment), [data, segment]);
  const filtered = useMemo(() => ordered.filter((lead) => leadMatchesQuery(lead, query)), [ordered, query]);

  const openDetail = (lead: LeadListItem) => {
    setDetailLead(lead);
    setDetailOpen(true);
  };

  const onQualifyRow = async (lead: LeadListItem) => {
    setRowActionError(null);
    try {
      await qualify.mutateAsync(lead.id);
    } catch (e) {
      setRowActionError(parseApiError(e).message);
    }
  };

  const onDisqualifyRow = async (lead: LeadListItem) => {
    setRowActionError(null);
    try {
      await disqualify.mutateAsync(lead.id);
    } catch (e) {
      setRowActionError(parseApiError(e).message);
    }
  };

  if (isLoading) {
    return <ListLoader rows={8} />;
  }

  return (
    <div className="overflow-hidden rounded-sm border border-[#DDD8CE] bg-white">
      <InlineError message={isError ? parseApiError(error).message : undefined} className="m-4 mb-0" />
      <InlineError message={rowActionError ?? undefined} className="m-4 mb-0 mt-2" />

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-[#DDD8CE] bg-[#EFECE4]/80 hover:bg-[#EFECE4]/80">
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Company
              </TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Contact
              </TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Industry
              </TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                ICP Alignment
              </TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Signal
              </TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Status
              </TableHead>
              <TableHead className="px-5 py-3.5 text-right font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Added / Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-[#EFECE4]">
            {filtered.map((lead) => {
              const rowBusy = qualify.isPending || disqualify.isPending;
              const scoreBarColor =
                lead.icp_score >= 80
                  ? "bg-[#0F766E]"
                  : lead.icp_score >= 60
                    ? "bg-[#B45309]"
                    : "bg-[#D9381E]";
              const scoreTextColor =
                lead.icp_score >= 80
                  ? "text-[#0F766E]"
                  : lead.icp_score >= 60
                    ? "text-[#B45309]"
                    : "text-[#B91C1C]";

              return (
                <TableRow
                  key={lead.id}
                  onClick={() => openDetail(lead)}
                  className="group table-row-hover cursor-pointer"
                >
                  <TableCell className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-sm text-[11px] font-bold",
                          stringToAvatarClass(lead.company)
                        )}
                      >
                        {initialsFromName(lead.company)}
                      </div>
                      <span className="text-sm font-semibold text-[#141312]">{lead.company}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-5 py-4 text-sm text-[#292524]">{lead.contact_name}</TableCell>
                  <TableCell className="px-5 py-4 text-sm text-[#57534E]">{lead.industry}</TableCell>
                  <TableCell className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-16 overflow-hidden bg-[#EFECE4]">
                        <div
                          className={cn("h-full", scoreBarColor)}
                          style={{ width: `${Math.min(100, Math.max(0, lead.icp_score))}%` }}
                        />
                      </div>
                      <span className={cn("font-mono text-xs font-bold tabular-nums", scoreTextColor)}>
                        {lead.icp_score}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <span className="inline-block rounded-sm border border-[#DDD8CE] bg-[#FBF9F5] px-2 py-0.5 font-mono text-[10px] font-medium text-[#44403C]">
                      {lead.signal}
                    </span>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <span
                      className={cn(
                        "inline-block rounded-sm px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider",
                        lead.status === "qualified"
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : lead.status === "new"
                            ? "bg-[#FEF3C7] text-[#92400E]"
                            : "bg-[#EFECE4] text-[#57534E]"
                      )}
                    >
                      {lead.status}
                    </span>
                  </TableCell>
                  <TableCell className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-3">
                      <span className="hidden font-mono text-xs text-[#78716C] tabular-nums lg:inline">
                        {new Date(lead.added_at).toLocaleDateString()}
                      </span>
                      <div className="row-actions flex items-center gap-1 opacity-100 transition-opacity md:opacity-40 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              className="rounded-sm border border-transparent text-[#57534E] hover:border-[#DDD8CE] hover:bg-white hover:text-[#141312]"
                              onClick={() => openDetail(lead)}
                              aria-label={`Inspect ${lead.company}`}
                            >
                              <Eye className="size-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">Open dossier</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              className="rounded-sm border border-transparent text-[#57534E] hover:border-[#BBF7D0] hover:bg-[#F0FDF4] hover:text-[#166534]"
                              disabled={rowBusy || lead.status === "qualified"}
                              onClick={() => void onQualifyRow(lead)}
                              aria-label={`Qualify ${lead.company}`}
                            >
                              <CheckCircle className="size-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">Mark qualified</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              className="rounded-sm border border-transparent text-[#57534E] hover:border-[#F5C2C7] hover:bg-[#FDF2F2] hover:text-[#B91C1C]"
                              disabled={rowBusy || lead.status === "disqualified"}
                              onClick={() => void onDisqualifyRow(lead)}
                              aria-label={`Disqualify ${lead.company}`}
                            >
                              <Archive className="size-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">Disqualify</TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && data.length > 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-sm text-[#57534E]">
                  No dossiers match your search. Try a different term or clear the search box.
                </TableCell>
              </TableRow>
            )}
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-sm text-[#57534E]">
                  No leads registered yet. Use <span className="font-semibold text-[#141312]">Add Lead</span> to create your first dossier.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between border-t border-[#DDD8CE] bg-[#FBF9F5] px-5 py-3">
        <p className="font-mono text-xs text-[#57534E] tabular-nums">
          {query.trim() ? (
            <>
              Showing <span className="font-bold text-[#141312]">{filtered.length}</span> of {data.length} dossiers
            </>
          ) : (
            <>
              <span className="font-bold text-[#141312]">{data.length}</span> dossier{data.length === 1 ? "" : "s"} in ledger
            </>
          )}
        </p>
        <span className="hidden font-mono text-[10px] uppercase tracking-widest text-[#78716C] sm:inline">
          Click any row to inspect
        </span>
      </div>

      <LeadDetailDialog
        lead={detailLead}
        open={detailOpen}
        onOpenChange={(open) => {
          setDetailOpen(open);
          if (!open) setDetailLead(null);
        }}
      />
    </div>
  );
}
