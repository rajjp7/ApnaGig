"use client";

import type { DisclosurePolicy } from "@/lib/gigcred/schema";
import { cn } from "@/lib/utils";

type ToggleKey = Exclude<keyof DisclosurePolicy, "task_ids_included">;

const LABELS: Record<ToggleKey, { title: string; hint: string }> = {
  show_full_name: { title: "Show full name", hint: "When off, exports use a generic display label." },
  show_ratings: { title: "Show ratings", hint: "Hide numeric ratings in the exported file." },
  show_feedback_text: { title: "Show feedback text", hint: "Redacts written client feedback." },
  show_client_names: { title: "Show client names", hint: "Keeps industry visible even when off." },
  show_earnings: { title: "Show earnings", hint: "Removes per-task earnings from the export." },
  show_platform_profiles: { title: "Show platform profiles", hint: "Includes linked platform rows from your vault." },
};

type Props = {
  value: Omit<DisclosurePolicy, "task_ids_included">;
  onChange: (next: Omit<DisclosurePolicy, "task_ids_included">) => void;
  className?: string;
};

export function DisclosurePanel({ value, onChange, className }: Props) {
  const toggle = (key: ToggleKey) => {
    onChange({ ...value, [key]: !value[key] });
  };

  return (
    <div className={cn("rounded-2xl border border-gray-200 bg-white p-6 shadow-sm", className)}>
      <h3 className="text-sm font-bold text-[#1A1A2E] font-jakarta mb-1">Field visibility</h3>
      <p className="text-xs text-[#6B7280] mb-5">
        These toggles control what appears inside the exported <span className="font-mono">.gigcred</span> file.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(Object.keys(LABELS) as ToggleKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => toggle(key)}
            className={cn(
              "text-left rounded-xl border p-4 transition-all",
              value[key]
                ? "border-[#0D6E6E]/25 bg-[#0D6E6E]/5"
                : "border-gray-200 bg-gray-50/60 hover:border-gray-300"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#1A1A2E]">{LABELS[key].title}</p>
                <p className="text-[11px] text-[#6B7280] mt-1 leading-relaxed">{LABELS[key].hint}</p>
              </div>
              <span
                className={cn(
                  "shrink-0 mt-0.5 h-6 min-w-[44px] rounded-full border px-2 flex items-center justify-center text-[11px] font-bold",
                  value[key]
                    ? "border-[#0D6E6E]/30 text-[#0D6E6E] bg-white"
                    : "border-gray-200 text-[#6B7280] bg-white"
                )}
              >
                {value[key] ? "On" : "Off"}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
