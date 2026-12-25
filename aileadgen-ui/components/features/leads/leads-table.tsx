"use client";

import { useMemo, useState } from "react";
import { Archive, CheckCircle, Eye } from "lucide-react";

import { LeadDetailDialog } from "@/components/features/leads/lead-detail-dialog";
import { InlineError } from "@/components/shared/inline-error";
import { ListLoader } from "@/components/shared/list-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDisqualifyLead, useLeads, useQualifyLead } from "@/hooks/use-leads";
import { stringToAvatarClass } from "@/lib/avatar-styles";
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
    <div className="overflow-hidden rounded-sm border border-[#D6D0C2] bg-white">
      <InlineError message={isError ? parseApiError(error).message : undefined} className="m-4 mb-0" />
      <InlineError message={rowActionError ?? undefined} className="m-4 mb-0 mt-2" />

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-[#D6D0C2] bg-[#ECE7DC]/70 hover:bg-[#ECE7DC]/70">
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#57534E]">Company</TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#57534E]">Contact Name</TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#57534E]">Industry</TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#57534E]">ICP Score</TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#57534E]">Signal</TableHead>
              <TableHead className="px-5 py-3.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#57534E]">Status</TableHead>
              <TableHead className="px-5 py-3.5 text-right font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#57534E]">Added</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-[#E5E0D3]">
            {filtered.map((lead) => {
              const rowBusy = qualify.isPending || disqualify.isPending;
              return (
                <TableRow key={lead.id} className="group table-row-hover">
                  <TableCell className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-sm text-xs font-bold",
                          stringToAvatarClass(lead.company)
                        )}
                      >
                        {lead.company.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-semibold text-[#181715]">{lead.company}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-5 py-4 text-sm text-[#181715]">{lead.contact_name}</TableCell>
                  <TableCell className="px-5 py-4 text-sm text-[#57534E]">{lead.industry}</TableCell>
                  <TableCell className="px-5 py-4">
                    <Badge
                      className={cn(
                        "rounded-sm font-mono text-[11px] font-bold tabular-nums",
                        lead.icp_score >= 80
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : lead.icp_score >= 60
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : "bg-[#FEE2E2] text-[#B91C1C]"
                      )}
                      variant="secondary"
                    >
                      {lead.icp_score}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <span className="rounded-sm border border-[#D6D0C2] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[10px] font-medium text-[#44403C]">{lead.signal}</span>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <span
                      className={cn(
                        "rounded-sm px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider",
                        lead.status === "qualified"
                          ? "bg-[#FDE2DB] text-[#9A3119]"
                          : lead.status === "new"
                            ? "bg-[#DBEAFE] text-[#1E40AF]"
                            : "bg-[#ECE7DC] text-[#57534E]"
                      )}
                    >
                      {lead.status}
                    </span>
                  </TableCell>
                  <TableCell className="relative px-5 py-4 text-right">
                    <span className="font-mono text-xs text-[#78716C] tabular-nums group-hover:hidden">
                      {new Date(lead.added_at).toLocaleDateString()}
                    </span>
                    <div className="row-actions absolute right-6 top-1/2 flex -translate-y-1/2 items-center gap-1 opacity-0">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            className="rounded-lg text-slate-500 shadow-sm hover:bg-white hover:text-primary"
                            onClick={() => openDetail(lead)}
                          >
                            <Eye className="size-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">View details</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            className="rounded-lg text-slate-500 shadow-sm hover:bg-white hover:text-primary"
                            disabled={rowBusy || lead.status === "qualified"}
                            onClick={() => void onQualifyRow(lead)}
                          >
                            <CheckCircle className="size-4" />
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
                            className="rounded-lg text-slate-500 shadow-sm hover:bg-white hover:text-red-600"
                            disabled={rowBusy || lead.status === "disqualified"}
                            onClick={() => void onDisqualifyRow(lead)}
                          >
                            <Archive className="size-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">Disqualify</TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && data.length > 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-sm text-slate-500">
                  No leads match your search. Try a different term or clear the search box.
                </TableCell>
              </TableRow>
            )}
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-sm text-slate-500">
                  No leads found yet. Use Add Lead to create your first record.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between border-t border-[#E5E0D3] bg-[#FAF8F4] px-5 py-3.5">
        <p className="font-mono text-xs text-[#57534E] tabular-nums">
          {query.trim() ? (
            <>
              Showing <span className="font-bold text-on-surface">{filtered.length}</span> of {data.length} leads
              {filtered.length !== data.length ? " (search)" : ""}
            </>
          ) : (
            <>
              <span className="font-bold text-on-surface">{data.length}</span> lead{data.length === 1 ? "" : "s"} total
            </>
          )}
        </p>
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
