import { cn } from "@/lib/utils";

/** Deterministic warm editorial palette for small avatars. */
const AVATAR_PALETTE = [
  "bg-[#1C1917] text-[#F7F5F0]",
  "bg-[#C24124] text-white",
  "bg-[#9A3412] text-white",
  "bg-[#0F766E] text-white",
  "bg-[#166534] text-white",
  "bg-[#B45309] text-white",
  "bg-[#44403C] text-[#F7F5F0]",
  "bg-[#7C2D12] text-white",
  "bg-[#115E59] text-white",
  "bg-[#57534E] text-white",
] as const;

function fnv1aHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Deterministic editorial color from a string (same input → same classes). */
export function stringToAvatarClass(key: string): string {
  if (!key.trim()) return cn("bg-[#57534E] text-white");
  const idx = fnv1aHash(key.toLowerCase()) % AVATAR_PALETTE.length;
  return AVATAR_PALETTE[idx];
}

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
