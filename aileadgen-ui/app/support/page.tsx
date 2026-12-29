import { PublicPageShell } from "@/components/layouts/public-page-shell";

export default function SupportPage() {
  return (
    <PublicPageShell
      title="Support"
      subtitle="Get help with your LeadAgent workspace, API, or CRM integrations."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-sm border border-[#DDD8CE] bg-[#FBF9F5] p-5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
            General &amp; Account Help
          </p>
          <p className="mt-2 text-sm font-semibold text-[#141312]">support@leadagent.local</p>
          <p className="mt-1 text-xs text-[#57534E]">Workspace access, billing, and onboarding questions.</p>
        </div>
        <div className="rounded-sm border border-[#DDD8CE] bg-[#FBF9F5] p-5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
            Technical &amp; Integrations
          </p>
          <p className="mt-2 text-sm font-semibold text-[#141312]">api@leadagent.local</p>
          <p className="mt-1 text-xs text-[#57534E]">Webhook events, CRM sync rules, and API tokens.</p>
        </div>
      </div>
    </PublicPageShell>
  );
}
