"use client";

import { cn } from "@/lib/utils";

export function SkillBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border border-[#0D6E6E]/15 bg-[#0D6E6E]/5",
        "px-2 py-0.5 text-[11px] font-semibold text-[#0D6E6E]",
        className
      )}
    >
      {label}
    </span>
  );
}
