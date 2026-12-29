import { AlertCircle } from "lucide-react";

import { cn } from "@/lib/utils";

export function InlineError({ message, className }: { message?: string; className?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2 rounded-sm border border-[#F5C2C7] bg-[#FDF2F2] px-3 py-2.5 text-sm text-[#991B1B]",
        className
      )}
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#B91C1C]" />
      <span>{message}</span>
    </div>
  );
}

export function FieldErrorText({ message, className }: { message?: string; className?: string }) {
  if (!message) return null;
  return <p className={cn("font-mono text-[11px] font-medium text-[#B91C1B]", className)}>{message}</p>;
}
