"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  LineChart,
  Plus,
  LogOut,
  Menu,
  Sparkles,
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

const navItems: { href: string; label: string; icon: React.ReactNode }[] = [
  { href: "/dashboard", label: "Pipeline", icon: <LayoutDashboard className="size-4" /> },
  { href: "/insights", label: "Insights", icon: <LineChart className="size-4" /> },
  { href: "/automation", label: "Automation", icon: <Sparkles className="size-4" /> },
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
      <div className="border-b border-[#D6D0C2] px-5 pb-5">
        <div className="flex items-center gap-2.5">
          <span className="inline-block size-2.5 bg-[#C24124]" aria-hidden />
          <h1 className="font-display text-lg font-extrabold tracking-tight text-[#181715]">LeadAgent</h1>
        </div>
        <p className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#57534E]">
          Pipeline Dossier
        </p>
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
                  ? "bg-[#C24124] font-semibold text-white"
                  : "text-[#44403C] hover:bg-[#E4DED0] hover:text-[#181715]"
              )}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {active && <span className="size-1.5 rounded-full bg-white/90" aria-hidden />}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-[#D6D0C2] px-3 pt-4">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex w-full items-center gap-3 rounded-sm border border-[#D6D0C2] bg-[#FAF8F4] p-2.5 text-left transition-colors outline-none",
                "text-[#181715] hover:bg-white",
                "focus-visible:ring-2 focus-visible:ring-[#C24124]",
                "data-[state=open]:bg-white"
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
                <p className="truncate text-xs font-semibold text-[#181715]">{displayName}</p>
                <p className="truncate font-mono text-[10px] uppercase tracking-wider text-[#57534E]">{roleLabel}</p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="right"
            sideOffset={10}
            alignOffset={0}
            collisionPadding={12}
            className="z-[200] w-[min(240px,calc(100vw-2rem))] rounded-sm border border-[#D6D0C2] bg-white p-2 text-[#181715] shadow-lg"
          >
            <DropdownMenuLabel className="px-2 py-2 text-[#181715]">
              <div className="space-y-0.5">
                <p className="truncate text-sm font-semibold">{displayName}</p>
                <p className="truncate text-xs font-normal text-[#57534E]">{me?.email ?? "—"}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-[#E5E0D3]" />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => void onLogout()}
              disabled={loggingOut}
              className="mt-0.5 cursor-pointer gap-2 rounded-sm px-2 py-2 text-sm font-medium"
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
    <div className="flex min-h-screen bg-[#F4F1EA] text-[#181715] antialiased">
      <aside className="fixed left-0 top-0 z-50 hidden h-screen w-[232px] flex-col border-r border-[#D6D0C2] bg-[#ECE7DC] py-5 text-sm antialiased md:flex">
        {SidebarContent}
      </aside>

      <main className="min-h-screen flex-1 bg-[#F4F1EA] md:ml-[232px]">
        <header className="sticky top-0 right-0 z-40 flex h-16 w-full items-center gap-3 border-b border-[#D6D0C2] bg-[#F4F1EA]/95 px-4 text-sm font-medium backdrop-blur-sm md:px-8">
          <div className="flex shrink-0 items-center md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-sm border border-[#D6D0C2] bg-white">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[260px] border-r border-[#D6D0C2] bg-[#ECE7DC] p-0 text-[#181715]">
                <div className="flex h-full flex-col py-5">{SidebarContent}</div>
              </SheetContent>
            </Sheet>
          </div>
          {onDashboard ? (
            <LeadSearchField className="min-w-0 flex-1 md:max-w-lg" />
          ) : (
            <div className="hidden min-h-10 flex-1 md:block" aria-hidden />
          )}
          <div className="ml-auto flex shrink-0 items-center">
            <AddLeadDialog>
              <Button className="flex items-center gap-2 rounded-sm bg-[#C24124] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#A8351B] active:scale-[0.98] sm:px-4 sm:text-sm">
                <Plus className="size-4" />
                <span className="hidden sm:inline">Add Lead</span>
              </Button>
            </AddLeadDialog>
          </div>
        </header>
        <div className="px-4 pt-4 md:px-8">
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
