import { PublicPageShell } from "@/components/layouts/public-page-shell";

export default function PrivacyPage() {
  return (
    <PublicPageShell title="Privacy Policy" subtitle="Effective April 1, 2026">
      <div className="space-y-4 text-sm leading-relaxed text-[#57534E]">
        <p>
          LeadAgent processes account credentials and workspace lead dossiers strictly to deliver prospecting, ICP scoring, and analytics features within your organization.
        </p>
        <p>
          Authentication uses HTTP-only session cookies. You can request export or deletion of workspace records through your workspace administrator.
        </p>
      </div>
    </PublicPageShell>
  );
}
