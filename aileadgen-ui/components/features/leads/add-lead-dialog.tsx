"use client";

import { useState } from "react";

import { useCreateLead } from "@/hooks/use-leads";
import { FieldErrorText, InlineError } from "@/components/shared/inline-error";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/ui/loading-button";
import { Textarea } from "@/components/ui/textarea";
import { parseApiError } from "@/lib/api/error";

export function AddLeadDialog({ children }: { children: React.ReactNode }) {
  const createLead = useCreateLead();
  const [open, setOpen] = useState(false);
  const [leadForm, setLeadForm] = useState({
    company_name: "",
    contact_first_name: "",
    contact_last_name: "",
    contact_email: "",
    notes: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const onCreateLead = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    try {
      await createLead.mutateAsync({
        ...leadForm,
        contact_email: leadForm.contact_email || undefined,
        notes: leadForm.notes || undefined,
      });
      setOpen(false);
      setLeadForm({
        company_name: "",
        contact_first_name: "",
        contact_last_name: "",
        contact_email: "",
        notes: "",
      });
    } catch (error) {
      const parsed = parseApiError(error);
      setFormError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        className="max-w-xl gap-0 overflow-hidden rounded-sm border border-[#DDD8CE] bg-white p-0 ring-0"
        showCloseButton={true}
      >
        <DialogHeader className="border-b border-[#DDD8CE] bg-[#F7F5F0] px-6 py-4">
          <DialogTitle className="font-display text-lg font-bold tracking-tight text-[#141312]">
            Add Lead Dossier
          </DialogTitle>
          <DialogDescription className="text-xs text-[#57534E]">
            Manually register a new prospect record in your pipeline.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onCreateLead}>
          <div className="max-h-[62vh] space-y-4 overflow-y-auto px-6 py-5">
            <div className="space-y-1.5">
              <Label
                htmlFor="add_lead_company_name"
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]"
              >
                Company Name
              </Label>
              <Input
                id="add_lead_company_name"
                className="rounded-sm border-[#DDD8CE] bg-[#FBF9F5] focus-visible:ring-[#D9381E]/30"
                value={leadForm.company_name}
                onChange={(e) => setLeadForm((prev) => ({ ...prev, company_name: e.target.value }))}
                placeholder="Acme Systems Inc."
                required
              />
              <FieldErrorText message={fieldErrors.company_name} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="add_lead_contact_first_name"
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]"
                >
                  First Name
                </Label>
                <Input
                  id="add_lead_contact_first_name"
                  className="rounded-sm border-[#DDD8CE] bg-[#FBF9F5] focus-visible:ring-[#D9381E]/30"
                  value={leadForm.contact_first_name}
                  onChange={(e) => setLeadForm((prev) => ({ ...prev, contact_first_name: e.target.value }))}
                  placeholder="Jordan"
                  required
                />
                <FieldErrorText message={fieldErrors.contact_first_name} />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="add_lead_contact_last_name"
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]"
                >
                  Last Name
                </Label>
                <Input
                  id="add_lead_contact_last_name"
                  className="rounded-sm border-[#DDD8CE] bg-[#FBF9F5] focus-visible:ring-[#D9381E]/30"
                  value={leadForm.contact_last_name}
                  onChange={(e) => setLeadForm((prev) => ({ ...prev, contact_last_name: e.target.value }))}
                  placeholder="Ellis"
                  required
                />
                <FieldErrorText message={fieldErrors.contact_last_name} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="add_lead_contact_email"
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]"
              >
                Work Email
              </Label>
              <Input
                id="add_lead_contact_email"
                type="email"
                className="rounded-sm border-[#DDD8CE] bg-[#FBF9F5] focus-visible:ring-[#D9381E]/30"
                value={leadForm.contact_email}
                onChange={(e) => setLeadForm((prev) => ({ ...prev, contact_email: e.target.value }))}
                placeholder="jordan@acmesystems.com"
              />
              <FieldErrorText message={fieldErrors.contact_email} />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="add_lead_notes"
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]"
              >
                Research Notes
              </Label>
              <Textarea
                id="add_lead_notes"
                rows={3}
                className="rounded-sm border-[#DDD8CE] bg-[#FBF9F5] text-sm focus-visible:ring-[#D9381E]/30"
                value={leadForm.notes}
                onChange={(e) => setLeadForm((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="Context on buying intent, recent funding, or stakeholder notes…"
              />
              <FieldErrorText message={fieldErrors.notes} />
            </div>
            <InlineError message={formError ?? undefined} />
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-[#DDD8CE] bg-[#F7F5F0] px-6 py-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-sm border-[#DDD8CE] bg-white text-[#141312] hover:bg-[#EFECE4]"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <LoadingButton
              type="submit"
              className="rounded-sm bg-[#D9381E] font-semibold text-white hover:bg-[#B82D16]"
              loading={createLead.isPending}
            >
              Create Lead
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
