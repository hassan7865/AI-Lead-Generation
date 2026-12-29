"use client";

import { useState } from "react";
import { BadgeCheck, Ban, Loader2, Trash2 } from "lucide-react";

import { InlineError } from "@/components/shared/inline-error";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LoadingButton } from "@/components/ui/loading-button";
import {
  useDeleteLead,
  useDisqualifyLead,
  useLead,
  useQualifyLead,
} from "@/hooks/use-leads";
import { parseApiError } from "@/lib/api/error";
import { initialsFromName, stringToAvatarClass } from "@/lib/avatar-styles";
import type { LeadListItem } from "@/types/api";
import { cn } from "@/lib/utils";

type LeadDetailDialogProps = {
  lead: LeadListItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function LeadDetailDialog({ lead, open, onOpenChange }: LeadDetailDialogProps) {
  const leadId = open && lead ? lead.id : null;
  const { data: detail, isLoading: detailLoading, isError, error } = useLead(leadId);
  const qualify = useQualifyLead();
  const disqualify = useDisqualifyLead();
  const remove = useDeleteLead();
  const [actionError, setActionError] = useState<string | null>(null);

  const status = detail?.status ?? lead?.status ?? "new";
  const busy = qualify.isPending || disqualify.isPending || remove.isPending;

  const onQualify = async () => {
    if (!lead) return;
    setActionError(null);
    try {
      await qualify.mutateAsync(lead.id);
      onOpenChange(false);
    } catch (e) {
      setActionError(parseApiError(e).message);
    }
  };

  const onDisqualify = async () => {
    if (!lead) return;
    setActionError(null);
    try {
      await disqualify.mutateAsync(lead.id);
      onOpenChange(false);
    } catch (e) {
      setActionError(parseApiError(e).message);
    }
  };

  const onDelete = async () => {
    if (!lead) return;
    setActionError(null);
    try {
      await remove.mutateAsync(lead.id);
      onOpenChange(false);
    } catch (e) {
      setActionError(parseApiError(e).message);
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) setActionError(null);
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-sm border border-[#DDD8CE] bg-white p-0 ring-0">
        {!lead ? null : (
          <>
            <DialogHeader className="border-b border-[#DDD8CE] bg-[#F7F5F0] px-6 py-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-sm text-xs font-bold",
                    stringToAvatarClass(lead.company)
                  )}
                >
                  {initialsFromName(lead.company)}
                </div>
                <div className="min-w-0">
                  <DialogTitle className="truncate font-display text-lg font-bold tracking-tight text-[#141312]">
                    {lead.company}
                  </DialogTitle>
                  <DialogDescription className="truncate text-left text-xs text-[#57534E]">
                    {lead.contact_name} · {lead.industry}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4 px-6 py-5 text-sm">
              <div className="flex items-center justify-between rounded-sm border border-[#E5E0D3] bg-[#FBF9F5] p-3.5">
                <div>
                  <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                    ICP Alignment Score
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#141312] tabular-nums">
                    {lead.icp_score}
                    <span className="ml-1 font-mono text-xs font-medium text-[#78716C]">/ 100</span>
                  </span>
                </div>
                <span
                  className={cn(
                    "rounded-sm px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider",
                    status === "qualified"
                      ? "bg-[#DCFCE7] text-[#166534]"
                      : status === "disqualified"
                        ? "bg-[#ECE7DC] text-[#57534E]"
                        : "bg-[#FEF3C7] text-[#92400E]"
                  )}
                >
                  {status}
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden bg-[#ECE7DC]">
                <div
                  className={cn(
                    "h-full transition-all",
                    lead.icp_score >= 80
                      ? "bg-[#0F766E]"
                      : lead.icp_score >= 60
                        ? "bg-[#B45309]"
                        : "bg-[#D9381E]"
                  )}
                  style={{ width: `${Math.min(100, Math.max(0, lead.icp_score))}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-sm border border-[#E5E0D3] bg-white p-3">
                  <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                    Signal
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-[#141312]">{lead.signal}</span>
                </div>
                <div className="rounded-sm border border-[#E5E0D3] bg-white p-3">
                  <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                    Source
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-[#141312]">{lead.source}</span>
                </div>
              </div>

              {detailLoading && (
                <div className="flex items-center gap-2 font-mono text-xs text-[#57534E]">
                  <Loader2 className="size-3.5 animate-spin text-[#D9381E]" />
                  Loading dossier details…
                </div>
              )}
              {isError && <InlineError message={parseApiError(error).message} />}
              {detail?.notes ? (
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                    Research Notes
                  </p>
                  <p className="mt-1.5 rounded-sm border border-[#E5E0D3] bg-[#FBF9F5] p-3 text-sm leading-relaxed text-[#292524]">
                    {detail.notes}
                  </p>
                </div>
              ) : null}
              {!detailLoading && detail && !detail.notes ? (
                <p className="font-mono text-xs text-[#78716C]">No notes recorded for this dossier.</p>
              ) : null}

              <InlineError message={actionError ?? undefined} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DDD8CE] bg-[#F7F5F0] px-6 py-4">
              <LoadingButton
                type="button"
                variant="outline"
                size="sm"
                className="rounded-sm border-[#F5C2C7] bg-white text-[#B91C1C] hover:bg-[#FDF2F2]"
                disabled={busy}
                loading={remove.isPending}
                onClick={() => void onDelete()}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Trash2 className="size-3.5" />
                  Delete
                </span>
              </LoadingButton>
              <div className="flex items-center gap-2">
                <LoadingButton
                  type="button"
                  size="sm"
                  variant="outline"
                  className="gap-1.5 rounded-sm border-[#DDD8CE] bg-white text-[#141312] hover:bg-[#EFECE4]"
                  loading={disqualify.isPending}
                  disabled={busy || status === "disqualified"}
                  onClick={() => void onDisqualify()}
                >
                  <Ban className="size-3.5" />
                  Disqualify
                </LoadingButton>
                <LoadingButton
                  type="button"
                  size="sm"
                  className="gap-1.5 rounded-sm bg-[#D9381E] font-semibold text-white hover:bg-[#B82D16]"
                  loading={qualify.isPending}
                  disabled={busy || status === "qualified"}
                  onClick={() => void onQualify()}
                >
                  <BadgeCheck className="size-3.5" />
                  Qualify
                </LoadingButton>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
