"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Activity, ArrowRight, CheckCircle2 } from "lucide-react";

import { apiClient } from "@/lib/api/client";
import { FieldErrorText, InlineError } from "@/components/shared/inline-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/ui/loading-button";
import { parseApiError } from "@/lib/api/error";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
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
      await apiClient.post("/auth/register", { name, email, password });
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
      <aside className="hidden flex-col justify-between bg-[#141312] p-10 text-[#F7F5F0] lg:col-span-6 lg:flex xl:p-14">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-sm bg-[#D9381E] text-white">
            <Activity className="size-4" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">LeadAgent</span>
        </div>

        <div className="max-w-lg space-y-6">
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white xl:text-5xl">
            Curate intelligence for modern B2B teams.
          </h1>
          <p className="text-base leading-relaxed text-[#A8A29E]">
            Launch automated prospecting rules, track buying intent, and sync qualified accounts into your CRM in minutes.
          </p>
          <ul className="space-y-3 border-t border-[#292524] pt-6">
            {[
              "Automated ICP alignment scoring (0–100)",
              "Real-time funding, hiring & leadership signals",
              "Direct CRM sync for HubSpot, Salesforce & Pipedrive",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-[#D6D3D1]">
                <CheckCircle2 className="size-4 shrink-0 text-[#0F766E]" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between border-t border-[#292524] pt-6 font-mono text-[11px] text-[#78716C]">
          <span>© 2026 LeadAgent</span>
          <div className="flex gap-4">
            <Link href="/docs" className="hover:text-[#F7F5F0]">Docs</Link>
            <Link href="/privacy" className="hover:text-[#F7F5F0]">Privacy</Link>
            <Link href="/support" className="hover:text-[#F7F5F0]">Support</Link>
          </div>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center px-6 py-12 lg:col-span-6">
        <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-sm bg-[#D9381E] text-white">
              <Activity className="size-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight">LeadAgent</span>
          </div>
          <Link href="/login" className="text-sm font-semibold text-[#D9381E]">Sign In</Link>
        </div>

        <div className="w-full max-w-md rounded-sm border border-[#DDD8CE] bg-white p-7 md:p-9">
          <div className="mb-6 border-b border-[#EFECE4] pb-5">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#141312]">
              Create Account
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Enter your details to open your LeadAgent workspace.
            </p>
          </div>

          <form className="space-y-5" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="name" className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Full Name
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Alex Rivera"
                className="h-10 rounded-sm border-[#DDD8CE] bg-[#FBF9F5]"
              />
              <FieldErrorText message={fieldErrors.name} />
            </div>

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
                placeholder="alex@company.com"
                className="h-10 rounded-sm border-[#DDD8CE] bg-[#FBF9F5]"
              />
              <FieldErrorText message={fieldErrors.email} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="h-10 rounded-sm border-[#DDD8CE] bg-[#FBF9F5]"
              />
              <FieldErrorText message={fieldErrors.password} />
            </div>

            <InlineError message={formError ?? undefined} />

            <LoadingButton
              type="submit"
              className="h-10 w-full gap-2 rounded-sm bg-[#D9381E] text-sm font-semibold text-white hover:bg-[#B82D16]"
              loading={loading}
            >
              {loading ? "Creating account..." : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </LoadingButton>
          </form>

          <p className="mt-6 border-t border-[#EFECE4] pt-5 text-center text-sm text-[#57534E]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#D9381E] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
