import { PublicPageShell } from "@/components/layouts/public-page-shell";

export default function TermsPage() {
  return (
    <PublicPageShell title="Terms of Service" subtitle="Effective April 1, 2026">
      <div className="space-y-4 text-sm leading-relaxed text-[#57534E]">
        <p>
          By accessing LeadAgent, you agree to use discovered contact and company data in compliance with applicable privacy and outreach regulations.
        </p>
        <p>
          Workspace administrators are responsible for managing user access, API credentials, and connected CRM integrations.
        </p>
      </div>
    </PublicPageShell>
  );
}
