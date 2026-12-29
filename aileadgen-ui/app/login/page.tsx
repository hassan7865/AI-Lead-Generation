"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Activity, ArrowRight, LockKeyhole, TrendingUp } from "lucide-react";

import { apiClient } from "@/lib/api/client";
import { InlineError, FieldErrorText } from "@/components/shared/inline-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/ui/loading-button";
import { parseApiError } from "@/lib/api/error";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setLoading(true);
    try {
      await apiClient.post("/auth/login", { email, password });
      router.push("/dashboard");
    } catch (error) {
      const parsed = parseApiError(error);
      setFormError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F7F5F0] text-[#141312] lg:grid-cols-12">
      {/* Left obsidian signal showcase */}
      <aside className="hidden flex-col justify-between bg-[#141312] p-10 text-[#F7F5F0] lg:col-span-6 lg:flex xl:p-14">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-sm bg-[#D9381E] text-white">
            <Activity className="size-4" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">LeadAgent</span>
        </div>

        <div className="max-w-lg space-y-8">
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white xl:text-5xl">
            Every buying signal, scored in one ledger.
          </h1>
          <p className="text-base leading-relaxed text-[#A8A29E]">
            Stop chasing cold spreadsheets. LeadAgent watches funding rounds, hiring surges, and tech-stack shifts to surface accounts ready to buy.
          </p>

          <div className="divide-y divide-[#292524] overflow-hidden rounded-sm border border-[#292524] bg-[#1C1A18]">
            {[
              { company: "Northstar Logistics", signal: "Series B Funding", score: 94, tag: "HOT" },
              { company: "Meridian Cloud", signal: "Hiring 12 SDRs", score: 87, tag: "WARM" },
              { company: "Cobalt Systems", signal: "New VP RevOps", score: 82, tag: "WARM" },
            ].map((row) => (
              <div key={row.company} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <TrendingUp className="size-4 text-[#D9381E]" />
                  <div>
                    <p className="text-sm font-semibold text-white">{row.company}</p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#A8A29E]">{row.signal}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-[#99F6E4] tabular-nums">{row.score}</span>
                  <span className="rounded-sm bg-[#D9381E]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#FCA5A5]">
                    {row.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#292524] pt-6 font-mono text-[11px] text-[#78716C]">
          <span>© 2026 LeadAgent</span>
          <div className="flex gap-4">
            <Link href="/docs" className="hover:text-[#F7F5F0]">Docs</Link>
            <Link href="/status" className="hover:text-[#F7F5F0]">Status</Link>
            <Link href="/support" className="hover:text-[#F7F5F0]">Support</Link>
          </div>
        </div>
      </aside>

      {/* Right form */}
      <main className="flex flex-col items-center justify-center px-6 py-12 lg:col-span-6">
        <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-sm bg-[#D9381E] text-white">
              <Activity className="size-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight">LeadAgent</span>
          </div>
          <Link href="/register" className="text-sm font-semibold text-[#D9381E]">Sign Up</Link>
        </div>

        <div className="w-full max-w-md rounded-sm border border-[#DDD8CE] bg-white p-7 md:p-9">
          <div className="mb-6 border-b border-[#EFECE4] pb-5">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#141312]">
              Sign in to workspace
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Enter your work credentials to access your lead pipeline.
            </p>
          </div>

          <form className="space-y-5" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Work Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@company.com"
                className="h-10 rounded-sm border-[#DDD8CE] bg-[#FBF9F5]"
              />
              <FieldErrorText message={fieldErrors.email} />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                  Password
                </Label>
                <Button variant="link" className="h-auto p-0 text-xs font-semibold text-[#D9381E]" asChild>
                  <Link href="/forgot-password">Forgot password?</Link>
                </Button>
              </div>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#78716C]" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="h-10 rounded-sm border-[#DDD8CE] bg-[#FBF9F5] pl-9"
                />
              </div>
              <FieldErrorText message={fieldErrors.password} />
            </div>

            <InlineError message={formError ?? undefined} />

            <LoadingButton
              type="submit"
              className="h-10 w-full gap-2 rounded-sm bg-[#D9381E] text-sm font-semibold text-white hover:bg-[#B82D16]"
              loading={loading}
            >
              {loading ? "Signing in..." : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </LoadingButton>
          </form>

          <p className="mt-6 border-t border-[#EFECE4] pt-5 text-center text-sm text-[#57534E]">
            New to LeadAgent?{" "}
            <Link href="/register" className="font-semibold text-[#D9381E] hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
