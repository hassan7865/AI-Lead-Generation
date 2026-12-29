"use client";

import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { useLeadSearch } from "@/providers/lead-search-provider";
import { cn } from "@/lib/utils";

export function LeadSearchField({ className }: { className?: string }) {
  const { query, setQuery } = useLeadSearch();

  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 items-center rounded-sm border border-[#DDD8CE] bg-white px-3 py-2 transition-colors focus-within:border-[#D9381E] md:max-w-md",
        className
      )}
    >
      <Search className="mr-2 size-4 shrink-0 text-[#78716C]" aria-hidden />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search company, contact, industry, or signal…"
        aria-label="Search leads"
        className="h-auto border-0 bg-transparent p-0 text-sm text-[#141312] shadow-none ring-0 placeholder:text-[#78716C] focus-visible:ring-0"
      />
      {query ? (
        <button
          type="button"
          onClick={() => setQuery("")}
          className="ml-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#78716C] hover:text-[#141312]"
        >
          Clear
        </button>
      ) : null}
    </div>
  );
}
