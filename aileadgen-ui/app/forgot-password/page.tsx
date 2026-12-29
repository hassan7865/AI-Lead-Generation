import Link from "next/link";
import { PublicPageShell } from "@/components/layouts/public-page-shell";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  return (
    <PublicPageShell
      title="Password Reset"
      subtitle="Workspace access recovery and administrator support."
    >
      <div className="space-y-4 text-sm leading-relaxed text-[#292524]">
        <p>
          Self-service email password reset is disabled in this environment. Please contact your workspace administrator or sign in via your organization&apos;s SSO provider to regain access.
        </p>
        <div className="pt-2">
          <Button asChild className="rounded-sm bg-[#D9381E] text-white hover:bg-[#B82D16]">
            <Link href="/login">Return to Sign In</Link>
          </Button>
        </div>
      </div>
    </PublicPageShell>
  );
}
