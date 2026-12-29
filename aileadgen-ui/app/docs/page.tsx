import { PublicPageShell } from "@/components/layouts/public-page-shell";

export default function DocsPage() {
  return (
    <PublicPageShell
      title="Documentation"
      subtitle="Quick reference for LeadAgent pipelines, scoring rules, and integrations."
    >
      <div className="space-y-6 text-sm leading-relaxed text-[#292524]">
        <section className="space-y-2 border-b border-[#EFECE4] pb-5">
          <h2 className="font-display text-lg font-bold text-[#141312]">Pipeline &amp; Lead Dossiers</h2>
          <p className="text-[#57534E]">
            Use the Pipeline Ledger to search, segment by ICP alignment score, inspect buying signals, and qualify or disqualify discovered accounts.
          </p>
        </section>
        <section className="space-y-2 border-b border-[#EFECE4] pb-5">
          <h2 className="font-display text-lg font-bold text-[#141312]">Growth Insights</h2>
          <p className="text-[#57534E]">
            Compare 7, 30, and 90-day lead velocity, review signal source attribution, and monitor your ICP segment match average.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#141312]">Automation Blueprint</h2>
          <p className="text-[#57534E]">
            Define target industries, headcount caps, geography, and tech stack signals. Enable discovery sources and connect HubSpot, Salesforce, or Pipedrive for automated syncing.
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
