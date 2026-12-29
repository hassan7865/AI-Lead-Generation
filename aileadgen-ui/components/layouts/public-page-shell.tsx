import Link from "next/link";
import { Activity, ArrowLeft } from "lucide-react";

export function PublicPageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F0] text-[#141312]">
      <header className="border-b border-[#DDD8CE] bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-sm bg-[#D9381E] text-white">
              <Activity className="size-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight">LeadAgent</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#57534E] hover:text-[#D9381E]"
          >
            <ArrowLeft className="size-3.5" />
            Back to Sign In
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
        <div className="mb-8 border-b border-[#DDD8CE] pb-5">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#141312]">
            {title}
          </h1>
          {subtitle ? <p className="mt-2 text-sm text-[#57534E]">{subtitle}</p> : null}
        </div>
        <div className="rounded-sm border border-[#DDD8CE] bg-white p-6 md:p-8">
          {children}
        </div>
      </main>

      <footer className="border-t border-[#DDD8CE] bg-[#EFECE4]/50">
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-3 px-6 py-6 font-mono text-[11px] text-[#57534E] sm:flex-row sm:items-center">
          <span>© 2026 LeadAgent. All rights reserved.</span>
          <div className="flex flex-wrap gap-4">
            <Link href="/docs" className="hover:text-[#141312]">Docs</Link>
            <Link href="/support" className="hover:text-[#141312]">Support</Link>
            <Link href="/status" className="hover:text-[#141312]">Status</Link>
            <Link href="/privacy" className="hover:text-[#141312]">Privacy</Link>
            <Link href="/terms" className="hover:text-[#141312]">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
