"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { apiClient } from "@/lib/api/client";
import { FieldErrorText, InlineError } from "@/components/shared/inline-error";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    <div className="relative flex min-h-screen flex-col bg-[#F4F1EA] text-[#181715]">
      <nav className="fixed left-0 right-0 top-0 z-50 border-b border-[#D6D0C2] bg-[#F4F1EA]/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-block size-2.5 bg-[#C24124]" aria-hidden />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#181715]">LeadAgent</span>
          </div>
          <div className="flex items-center gap-8">
            <div className="hidden items-center gap-2 md:flex">
              <Button variant="link" className="h-auto px-2 text-sm font-normal text-[#57534E]" asChild>
                <Link href="/support">Support</Link>
              </Button>
              <Button variant="link" className="h-auto px-2 text-sm font-normal text-[#57534E]" asChild>
                <Link href="/docs">Documentation</Link>
              </Button>
            </div>
            <Link href="/login" className="text-sm font-semibold text-[#C24124] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </nav>
      <main className="flex flex-grow items-center justify-center px-4 pb-12 pt-24 md:px-6">
        <div className="grid w-full max-w-5xl items-center gap-12 md:grid-cols-2">
          <div className="hidden space-y-8 md:flex md:flex-col">
            <div className="space-y-4">
              <h1 className="font-display text-[2.75rem] font-extrabold leading-[1.08] tracking-tight text-[#181715]">Curating <span className="text-[#C24124]">Intelligence</span> for the modern B2B ecosystem.</h1>
              <p className="max-w-md text-base leading-relaxed text-[#57534E]">Join LeadAgent to access premium lead enrichment and intent-based sorting. Our command center is designed for precision, not noise.</p>
            </div>
          </div>
          <Card className="rounded-sm border border-[#D6D0C2] bg-white shadow-none">
            <CardHeader className="border-b border-[#E5E0D3] p-5 md:p-6">
              <CardTitle className="font-display text-2xl font-bold tracking-tight text-[#181715]">Create Account</CardTitle>
              <p className="text-sm text-[#57534E]">Enter your professional details to begin curation.</p>
            </CardHeader>
            <CardContent className="p-5 md:p-6">
              <form className="space-y-6" onSubmit={onSubmit}>
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-[11px] font-bold uppercase tracking-[0.05em] text-on-surface-variant">Full Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Alex Rivera" />
                  <FieldErrorText message={fieldErrors.name} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-[11px] font-bold uppercase tracking-[0.05em] text-on-surface-variant">Work Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="alex@company.com" />
                  <FieldErrorText message={fieldErrors.email} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-[11px] font-bold uppercase tracking-[0.05em] text-on-surface-variant">Password</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
                  <FieldErrorText message={fieldErrors.password} />
                </div>
                <InlineError message={formError ?? undefined} />
                <LoadingButton type="submit" className="w-full py-4" loading={loading}>
                  {loading ? "Creating account..." : "Create Account"}
                </LoadingButton>
              </form>
              <p className="mt-8 border-t border-outline-variant/10 pt-8 text-center text-sm text-on-surface-variant">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-primary hover:underline">Sign In</Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
