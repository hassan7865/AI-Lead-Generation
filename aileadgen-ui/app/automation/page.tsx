"use client";

import { useMemo, useState } from "react";
import {
  Briefcase,
  Check,
  Clock,
  Database,
  Info,
  Network,
  Plus,
  Rocket,
  Share2,
  Target,
  X,
} from "lucide-react";

import { ListLoader } from "@/components/shared/list-loader";
import { InlineError } from "@/components/shared/inline-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/ui/loading-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useAutomationConfig, useUpdateAutomationConfig } from "@/hooks/use-automation";
import { parseApiError } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import type { AutomationConfig } from "@/types/api";

type SourceKey = "linkedin" | "crunchbase" | "apollo" | "jobboard";

const SOURCE_ROWS: { key: SourceKey; label: string; desc: string; icon: React.ReactNode }[] = [
  { key: "linkedin", label: "LinkedIn", desc: "Role changes & hiring posts", icon: <Share2 className="size-4 text-[#57534E]" /> },
  { key: "crunchbase", label: "Crunchbase", desc: "Seed–Series D funding events", icon: <Database className="size-4 text-[#57534E]" /> },
  { key: "apollo", label: "Apollo", desc: "Verified work contacts & domains", icon: <Rocket className="size-4 text-[#57534E]" /> },
  { key: "jobboard", label: "Job Boards", desc: "Tech stack & growth surges", icon: <Briefcase className="size-4 text-[#57534E]" /> },
];

function CrmBadge({ id }: { id: string }) {
  if (id === "hubspot") {
    return (
      <div className="flex size-10 items-center justify-center rounded-sm bg-[#FF7A59] text-sm font-extrabold text-white">
        HS
      </div>
    );
  }
  if (id === "salesforce") {
    return (
      <div className="flex size-10 items-center justify-center rounded-sm bg-[#0F766E] text-sm font-extrabold text-white">
        SF
      </div>
    );
  }
  return (
    <div className="flex size-10 items-center justify-center rounded-sm bg-[#141312] text-sm font-extrabold text-white">
      PD
    </div>
  );
}

export default function AutomationPage() {
  const { data: config, isLoading, isError: configError, error: configErrObj } = useAutomationConfig();
  const updateConfig = useUpdateAutomationConfig();

  const [form, setForm] = useState<AutomationConfig | null>(null);
  const [newIndustry, setNewIndustry] = useState("");
  const [techInput, setTechInput] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const currentForm = form ?? config ?? null;

  const updateForm = (updater: (prev: AutomationConfig) => AutomationConfig) => {
    setForm((prev) => {
      const base = prev ?? config;
      if (!base) return prev;
      return updater(base);
    });
  };

  const sizeLabel = useMemo(() => {
    const max = currentForm?.company_size_max ?? 500;
    if (max < 50) return "1 – 50";
    if (max <= 500) return "50 – 500+";
    return "500 – 1000+";
  }, [currentForm?.company_size_max]);

  const onSave = async () => {
    if (!currentForm) return;
    setSaveError(null);
    try {
      await updateConfig.mutateAsync({
        ...currentForm,
        target_industries: currentForm.target_industries.map((v) => v.trim()).filter(Boolean),
        tech_stack: currentForm.tech_stack.map((v) => v.trim()).filter(Boolean),
      });
    } catch (error) {
      setSaveError(parseApiError(error).message);
    }
  };

  const updateIndustry = (index: number, value: string) => {
    updateForm((prev) => {
      const next = [...prev.target_industries];
      next[index] = value;
      return { ...prev, target_industries: next };
    });
  };

  const removeIndustry = (index: number) => {
    updateForm((prev) => ({ ...prev, target_industries: prev.target_industries.filter((_, i) => i !== index) }));
  };

  const addIndustry = () => {
    const value = newIndustry.trim();
    if (!value) return;
    updateForm((prev) => ({ ...prev, target_industries: [...prev.target_industries, value] }));
    setNewIndustry("");
  };

  const addTech = () => {
    const value = techInput.trim();
    if (!value) return;
    updateForm((prev) => ({ ...prev, tech_stack: [...prev.tech_stack, value] }));
    setTechInput("");
  };

  const removeTech = (index: number) => {
    updateForm((prev) => ({ ...prev, tech_stack: prev.tech_stack.filter((_, i) => i !== index) }));
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-8 p-4 md:p-8">
        <ListLoader rows={10} />
      </div>
    );
  }

  if (!currentForm) {
    return (
      <div className="mx-auto max-w-6xl space-y-8 p-4 md:p-8">
        <InlineError message={configError ? parseApiError(configErrObj).message : "Automation config unavailable."} />
        <ListLoader rows={10} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 md:p-8">
      <InlineError message={configError ? parseApiError(configErrObj).message : undefined} />
      <header className="border-b border-[#DDD8CE] pb-5">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#141312]">
          Automation Blueprint
        </h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Configure Ideal Customer Profile rules, discovery sources, and CRM sync scheduling.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-sm border border-[#DDD8CE] bg-white p-6 md:p-8">
            <div className="mb-6 flex items-center gap-3 border-b border-[#EFECE4] pb-4">
              <div className="rounded-sm bg-[#FEE2E2] p-2 text-[#D9381E]">
                <Target className="size-4" aria-hidden />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#141312]">ICP Definition</h2>
                <p className="text-xs text-[#57534E]">Rules applied to score every incoming prospect dossier.</p>
              </div>
            </div>

            <div className="space-y-8">
              <div className="space-y-3">
                <Label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                  Target Industries
                </Label>
                <div className="rounded-sm border border-[#DDD8CE] bg-[#FBF9F5] p-3">
                  <div className="flex flex-wrap gap-2">
                    {currentForm.target_industries.map((tag, idx) => (
                      <span
                        key={`${idx}-${tag}`}
                        className="flex h-8 items-center gap-1.5 rounded-sm border border-[#FCA5A5] bg-[#FEF2F2] pl-2.5 pr-1"
                      >
                        <Input
                          value={tag}
                          onChange={(e) => updateIndustry(idx, e.target.value)}
                          className="h-6 min-w-[72px] max-w-[160px] !rounded-none !border-0 !bg-transparent p-0 text-xs font-semibold text-[#991B1B] !shadow-none focus-visible:ring-0"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          className="size-5 shrink-0 rounded-sm text-[#991B1B]/70 hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                          onClick={() => removeIndustry(idx)}
                          aria-label={`Remove ${tag}`}
                        >
                          <X className="size-3" />
                        </Button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-2 rounded-sm border border-dashed border-[#C7C1B5] bg-white px-3 py-1.5">
                    <Plus className="size-3.5 text-[#78716C]" />
                    <Input
                      value={newIndustry}
                      onChange={(e) => setNewIndustry(e.target.value)}
                      placeholder="Add target industry (e.g. FinTech, DevTools)…"
                      className="h-7 w-full !rounded-none !border-0 !bg-transparent p-0 text-xs font-medium text-[#141312] !shadow-none focus-visible:ring-0"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addIndustry();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      size="xs"
                      className="shrink-0 rounded-sm bg-[#141312] px-3 text-[11px] font-semibold text-white hover:bg-[#292524]"
                      onClick={addIndustry}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-end justify-between">
                  <Label
                    htmlFor="company-size-slider"
                    className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]"
                  >
                    Company Size Cap (Employees)
                  </Label>
                  <span className="font-mono text-xs font-bold text-[#D9381E] tabular-nums">{sizeLabel}</span>
                </div>
                <div className="pt-1">
                  <Slider
                    id="company-size-slider"
                    min={1}
                    max={1000}
                    step={1}
                    value={[currentForm.company_size_max]}
                    onValueChange={(v) => {
                      const next = v[0];
                      if (typeof next === "number") {
                        updateForm((prev) => ({ ...prev, company_size_max: next }));
                      }
                    }}
                    className="w-full cursor-pointer"
                  />
                  <div className="mt-2 flex justify-between font-mono text-[10px] text-[#78716C] tabular-nums">
                    <span>1</span>
                    <span>100</span>
                    <span>500</span>
                    <span>1000+</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-3">
                  <Label
                    htmlFor="automation-geography"
                    className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]"
                  >
                    Primary Geography
                  </Label>
                  <Select
                    value={currentForm.geography}
                    onValueChange={(value) => updateForm((prev) => ({ ...prev, geography: value }))}
                  >
                    <SelectTrigger
                      id="automation-geography"
                      className="h-10 w-full rounded-sm border border-[#DDD8CE] bg-[#FBF9F5] px-3 text-sm font-medium text-[#141312] shadow-none"
                    >
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent className="rounded-sm border-[#DDD8CE]">
                      <SelectItem value="na">North America</SelectItem>
                      <SelectItem value="eu">Europe</SelectItem>
                      <SelectItem value="apac">Asia Pacific</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                    Detected Tech Stack
                  </Label>
                  <div className="rounded-sm border border-[#DDD8CE] bg-[#FBF9F5] p-3">
                    <div className="flex flex-wrap gap-1.5">
                      {currentForm.tech_stack.map((t, idx) => (
                        <span
                          key={`${idx}-${t}`}
                          className="inline-flex h-7 items-center gap-1 rounded-sm border border-[#DDD8CE] bg-white px-2 font-mono text-[11px] font-medium text-[#292524]"
                        >
                          {t}
                          <button
                            type="button"
                            className="ml-0.5 text-[#78716C] hover:text-[#B91C1C]"
                            onClick={() => removeTech(idx)}
                            aria-label={`Remove ${t}`}
                          >
                            <X className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="mt-2.5 flex items-center gap-2 rounded-sm border border-dashed border-[#C7C1B5] bg-white px-2.5 py-1">
                      <Plus className="size-3.5 text-[#78716C]" />
                      <Input
                        className="h-6 !rounded-none !border-0 !bg-transparent p-0 text-xs text-[#141312] !shadow-none focus-visible:ring-0"
                        value={techInput}
                        onChange={(e) => setTechInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addTech();
                          }
                        }}
                        placeholder="Add technology…"
                      />
                      <Button
                        type="button"
                        size="xs"
                        className="shrink-0 rounded-sm bg-[#141312] px-2.5 text-[11px] font-semibold text-white hover:bg-[#292524]"
                        onClick={addTech}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-sm border border-[#DDD8CE] bg-white p-6 md:p-8">
            <div className="mb-6 flex items-center gap-3 border-b border-[#EFECE4] pb-4">
              <div className="rounded-sm bg-[#FEE2E2] p-2 text-[#D9381E]">
                <Network className="size-4" aria-hidden />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#141312]">CRM Connections</h2>
                <p className="text-xs text-[#57534E]">Sync qualified dossiers directly to your revenue system.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { key: "hubspot", name: "HubSpot", desc: "Contacts & Deals" },
                { key: "salesforce", name: "Salesforce", desc: "Leads & Accounts" },
                { key: "pipedrive", name: "Pipedrive", desc: "Pipeline Stages" },
              ].map((crm) => {
                const connected = Boolean(currentForm.crm_connections[crm.key]);
                return (
                  <button
                    key={crm.key}
                    type="button"
                    onClick={() =>
                      updateForm((prev) => ({
                        ...prev,
                        crm_connections: {
                          ...prev.crm_connections,
                          [crm.key]: !connected,
                        },
                      }))
                    }
                    className={cn(
                      "flex flex-col items-start gap-3 rounded-sm border p-5 text-left transition-colors",
                      connected
                        ? "border-[#0F766E] bg-[#F0FDFA]"
                        : "border-[#DDD8CE] bg-[#FBF9F5] hover:border-[#D9381E]"
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <CrmBadge id={crm.key} />
                      {connected ? (
                        <span className="inline-flex items-center gap-1 rounded-sm bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#166534]">
                          <Check className="size-3" />
                          ON
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] uppercase text-[#78716C]">OFF</span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#141312]">{crm.name}</p>
                      <p className="text-xs text-[#57534E]">{crm.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <section className="rounded-sm border border-[#DDD8CE] bg-white p-6">
            <div className="mb-5 flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h2 className="font-display text-sm font-bold text-[#141312]">Data Sources</h2>
              <Info className="size-4 text-[#78716C]" aria-hidden />
            </div>
            <div className="divide-y divide-[#EFECE4]">
              {SOURCE_ROWS.map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <span className="rounded-sm border border-[#DDD8CE] bg-[#F7F5F0] p-1.5">
                      {row.icon}
                    </span>
                    <div>
                      <span className="block text-sm font-semibold text-[#141312]">{row.label}</span>
                      <span className="block text-[11px] text-[#78716C]">{row.desc}</span>
                    </div>
                  </div>
                  <Switch
                    id={`source-${row.key}`}
                    checked={Boolean(currentForm.sources[row.key])}
                    onCheckedChange={(next) =>
                      updateForm((prev) => ({ ...prev, sources: { ...prev.sources, [row.key]: next } }))
                    }
                    aria-label={`${row.label} data source`}
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-sm border border-[#DDD8CE] bg-white p-6">
            <div className="mb-5 border-b border-[#EFECE4] pb-3">
              <h2 className="font-display text-sm font-bold text-[#141312]">Sync Schedule</h2>
            </div>
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="daily-refresh"
                  className="cursor-pointer font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534E]"
                >
                  Daily Refresh
                </Label>
                <Switch
                  id="daily-refresh"
                  checked={currentForm.daily_refresh}
                  onCheckedChange={(next) => updateForm((prev) => ({ ...prev, daily_refresh: next }))}
                  aria-label="Daily refresh"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="refresh-time"
                  className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534E]"
                >
                  Refresh Time (UTC)
                </Label>
                <div className="relative">
                  <Input
                    id="refresh-time"
                    className="w-full rounded-sm border border-[#DDD8CE] bg-[#FBF9F5] px-3 py-2.5 font-mono text-sm font-semibold text-[#141312]"
                    value={currentForm.refresh_time}
                    onChange={(e) => updateForm((prev) => ({ ...prev, refresh_time: e.target.value }))}
                  />
                  <Clock className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#78716C]" aria-hidden />
                </div>
              </div>

              <div className="rounded-sm border border-[#FCA5A5] bg-[#FEF2F2] p-3.5">
                <p className="text-xs leading-relaxed text-[#991B1B]">
                  Discovery agents scan enabled sources and refresh ICP alignment scores daily at the scheduled hour.
                </p>
              </div>
            </div>
          </section>

          <div>
            <InlineError message={saveError ?? undefined} className="mb-3" />
            <LoadingButton
              type="button"
              className="w-full rounded-sm bg-[#D9381E] py-3 text-sm font-semibold text-white hover:bg-[#B82D16] active:scale-[0.99]"
              loading={updateConfig.isPending}
              onClick={() => void onSave()}
            >
              Save Automation Blueprint
            </LoadingButton>
            <p className="mt-2.5 text-center font-mono text-[10px] text-[#78716C]">
              Applies on the next scheduled sync cycle.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
