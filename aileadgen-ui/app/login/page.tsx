"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LockKeyhole, Workflow } from "lucide-react";

import { apiClient } from "@/lib/api/client";
import { InlineError, FieldErrorText } from "@/components/shared/inline-error";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    <div className="relative flex min-h-screen flex-col bg-[#F4F1EA] text-[#181715]">
      <nav className="fixed top-0 z-50 w-full border-b border-[#D6D0C2] bg-[#F4F1EA]/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-block size-2.5 bg-[#C24124]" aria-hidden />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#181715]">LeadAgent</span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Button type="button" variant="ghost" className="hidden h-auto px-2 font-normal text-[#57534E] md:inline-flex" asChild>
              <Link href="/support">Support</Link>
            </Button>
            <Link href="/register" className="font-semibold text-[#C24124] hover:underline">
              Sign Up
            </Link>
          </div>
        </div>
      </nav>
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 pb-12 pt-24 md:px-6">
        <div className="grid w-full max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <section className="hidden space-y-5 lg:block">
            <span className="inline-flex items-center gap-2 rounded-sm border border-[#D6D0C2] bg-[#ECE7DC] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#181715]">
              <Workflow className="size-3.5 text-[#C24124]" />
              Pipeline Intelligence
            </span>
            <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-[#181715]">
              Close more deals with live lead signals.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-[#57534E]">
              Track intent, automate scoring, and sync your pipeline from a single workspace built for growth teams.
            </p>
          </section>

          <Card className="mx-auto w-full max-w-md rounded-sm border border-[#D6D0C2] bg-white shadow-none">
            <CardHeader className="border-b border-[#E5E0D3] p-5 md:p-6">
              <CardTitle className="font-display text-xl font-bold tracking-tight text-[#181715]">Welcome back</CardTitle>
              <p className="text-sm text-[#57534E]">Sign in to continue to your lead workspace.</p>
            </CardHeader>
            <CardContent className="p-5 md:p-6">
              <form className="space-y-6" onSubmit={onSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[11px] font-semibold uppercase tracking-[0.05em] text-on-surface-variant">
                    Work Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@company.com"
                  />
                  <FieldErrorText message={fieldErrors.email} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-[11px] font-semibold uppercase tracking-[0.05em] text-on-surface-variant">
                      Password
                    </Label>
                    <Button variant="link" className="h-auto p-0 text-[13px]" asChild>
                      <Link href="/forgot-password">Forgot password?</Link>
                    </Button>
                  </div>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="pl-9"
                    />
                  </div>
                  <FieldErrorText message={fieldErrors.password} />
                </div>
                <InlineError message={formError ?? undefined} />
                <LoadingButton type="submit" className="h-10 w-full text-sm font-semibold" loading={loading}>
                  {loading ? "Signing in..." : "Sign In"}
                </LoadingButton>
              </form>
              <p className="mt-8 border-t border-outline-variant/10 pt-8 text-center text-sm text-on-surface-variant">
                Do not have an account?{" "}
                <Link href="/register" className="font-bold text-primary hover:underline">
                  Sign Up
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
