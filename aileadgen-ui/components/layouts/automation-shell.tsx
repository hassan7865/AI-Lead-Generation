"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Plus,
  SlidersHorizontal,
} from "lucide-react";

import { initialsFromName, stringToAvatarClass } from "@/lib/avatar-styles";
import { cn } from "@/lib/utils";
import { useAuthMe } from "@/hooks/use-auth";
import { AddLeadDialog } from "@/components/features/leads/add-lead-dialog";
import { InlineError } from "@/components/shared/inline-error";
import { LeadSearchField } from "@/components/layouts/lead-search-field";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiClient } from "@/lib/api/client";
import { parseApiError } from "@/lib/api/error";
import { LeadSearchProvider } from "@/providers/lead-search-provider";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navItems: { href: string; label: string; meta: string; icon: React.ReactNode }[] = [
  { href: "/dashboard", label: "Pipeline", meta: "Ledger", icon: <LayoutDashboard className="size-4" /> },
  { href: "/insights", label: "Insights", meta: "Signals", icon: <LineChart className="size-4" /> },
  { href: "/automation", label: "Automation", meta: "ICP", icon: <SlidersHorizontal className="size-4" /> },
];

function AutomationShellLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me, isError: meError, error: meErrObj } = useAuthMe();
  const [loggingOut, setLoggingOut] = useState(false);
  const onDashboard = pathname === "/dashboard";
  const displayName = me?.name?.trim() || me?.email || "Account";
  const avatarKey = me?.email ?? me?.name ?? "user";
  const avatarInitials = initialsFromName(me?.name?.trim() ? me.name : me?.email || "User");
  const roleLabel = me?.role === "admin" ? "Administrator" : "Member";

  const onLogout = async () => {
    setLoggingOut(true);
    try {
      await apiClient.post("/auth/logout");
    } finally {
      router.replace("/login");
      router.refresh();
      setLoggingOut(false);
    }
  };

  const SidebarContent = (
    <>
      <div className="border-b border-[#292524] px-5 pb-5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-sm bg-[#D9381E] text-white" aria-hidden>
            <Activity className="size-4" />
          </span>
          <div>
            <h1 className="font-display text-lg font-extrabold leading-none tracking-tight text-[#F7F5F0]">
              LeadAgent
            </h1>
            <p className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#A8A29E]">
              Signal Dossier
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-between rounded-sm px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#D9381E] font-semibold text-white"
                  : "text-[#D6D3D1] hover:bg-[#22201E] hover:text-white"
              )}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
              <span
                className={cn(
                  "font-mono text-[10px] uppercase tracking-wider",
                  active ? "text-white/85" : "text-[#78716C]"
                )}
              >
                {item.meta}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 border-t border-[#292524] px-3 pt-4">
        <div className="flex items-center justify-between rounded-sm border border-[#292524] bg-[#1C1A18] px-3 py-2">
          <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#A8A29E]">
            <span className="size-1.5 rounded-full bg-[#10B981]" aria-hidden />
            Engine Online
          </span>
          <span className="font-mono text-[10px] text-[#78716C]">LIVE</span>
        </div>

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex w-full items-center gap-3 rounded-sm border border-[#292524] bg-[#1C1A18] p-2.5 text-left transition-colors outline-none",
                "text-[#F7F5F0] hover:bg-[#262320]",
                "focus-visible:ring-2 focus-visible:ring-[#D9381E]",
                "data-[state=open]:bg-[#262320]"
              )}
            >
              <div
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-sm text-[11px] font-bold",
                  stringToAvatarClass(avatarKey)
                )}
                aria-hidden
              >
                {avatarInitials}
              </div>
              <div className="min-w-0 flex-1 overflow-hidden">
                <p className="truncate text-xs font-semibold text-[#F7F5F0]">{displayName}</p>
                <p className="truncate font-mono text-[10px] uppercase tracking-wider text-[#A8A29E]">
                  {roleLabel}
                </p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="right"
            sideOffset={10}
            alignOffset={0}
            collisionPadding={12}
            className="z-[200] w-[min(240px,calc(100vw-2rem))] rounded-sm border border-[#DDD8CE] bg-white p-2 text-[#141312] shadow-md"
          >
            <DropdownMenuLabel className="px-2 py-2 text-[#141312]">
              <div className="space-y-0.5">
                <p className="truncate text-sm font-semibold">{displayName}</p>
                <p className="truncate text-xs font-normal text-[#57534E]">{me?.email ?? "—"}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-[#EFECE4]" />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => void onLogout()}
              disabled={loggingOut}
              className="mt-0.5 cursor-pointer gap-2 rounded-sm px-2 py-2 text-sm font-medium text-[#B91C1C]"
            >
              <LogOut className="size-4 shrink-0" />
              {loggingOut ? "Logging out…" : "Log out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F5F0] text-[#141312] antialiased">
      <aside className="fixed left-0 top-0 z-50 hidden h-screen w-[240px] flex-col border-r border-[#292524] bg-[#141312] py-5 text-sm antialiased md:flex">
        {SidebarContent}
      </aside>

      <main className="min-h-screen flex-1 bg-[#F7F5F0] md:ml-[240px]">
        <header className="sticky top-0 right-0 z-40 flex h-16 w-full items-center gap-3 border-b border-[#DDD8CE] bg-[#F7F5F0] px-4 text-sm font-medium md:px-8">
          <div className="flex shrink-0 items-center md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-sm border border-[#DDD8CE] bg-white">
                  <Menu className="size-5 text-[#141312]" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[260px] border-r border-[#292524] bg-[#141312] p-0 text-[#F7F5F0]">
                <div className="flex h-full flex-col py-5">{SidebarContent}</div>
              </SheetContent>
            </Sheet>
          </div>
          {onDashboard ? (
            <LeadSearchField className="min-w-0 flex-1 md:max-w-lg" />
          ) : (
            <div className="hidden min-h-10 flex-1 items-center md:flex">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#78716C]">
                {pathname === "/insights" ? "Signal Intelligence" : "Automation Blueprint"}
              </span>
            </div>
          )}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <AddLeadDialog>
              <Button className="flex items-center gap-2 rounded-sm bg-[#D9381E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B82D16] active:scale-[0.98] sm:px-4 sm:text-sm">
                <Plus className="size-4" />
                <span className="hidden sm:inline">Add Lead</span>
              </Button>
            </AddLeadDialog>
          </div>
        </header>
        <div className="px-4 pt-4 empty:hidden md:px-8">
          <InlineError message={meError ? parseApiError(meErrObj).message : undefined} />
        </div>
        {children}
      </main>
    </div>
  );
}

export function AutomationShell({ children }: { children: React.ReactNode }) {
  return (
    <LeadSearchProvider>
      <AutomationShellLayout>{children}</AutomationShellLayout>
    </LeadSearchProvider>
  );
}
