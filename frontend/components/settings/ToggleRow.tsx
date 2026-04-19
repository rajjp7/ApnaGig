"use client";

import { motion } from "framer-motion";

export type ToggleBadge = "live" | "coming_soon";

export interface ToggleRowProps {
  label: string;
  description: string;
  value: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
  badge?: ToggleBadge;
}

export default function ToggleRow({
  label,
  description,
  value,
  onChange,
  disabled = false,
  badge,
}: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0 pr-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-[#1A1A2E]">{label}</h3>
          {badge === "live" ? (
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-200/80">
              Active
            </span>
          ) : null}
          {badge === "coming_soon" ? (
            <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#6B7280] ring-1 ring-gray-200/80">
              Coming soon
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-disabled={disabled}
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          onChange(!value);
        }}
        className={`relative mt-0.5 h-6 w-12 shrink-0 rounded-full p-1 transition-colors ${
          disabled
            ? "cursor-not-allowed border border-gray-200 bg-gray-100 opacity-60"
            : value
              ? "bg-[#0D6E6E]"
              : "border border-gray-300 bg-gray-200"
        }`}
      >
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
          className={`h-4 w-4 rounded-full shadow-md ${
            disabled ? "bg-gray-300" : value ? "ml-auto bg-white" : "bg-gray-400"
          }`}
        />
      </button>
    </div>
  );
}
