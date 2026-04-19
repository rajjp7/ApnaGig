"use client";

import type { SourceTask } from "@/lib/gigcred/schema";
import { cn } from "@/lib/utils";
import { RatingStars } from "@/components/shared/RatingStars";

type Props = {
  task: SourceTask;
  selected: boolean;
  onToggleSelected: (taskId: string, next: boolean) => void;
};

export function TaskCard({ task, selected, onToggleSelected }: Props) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4 transition-all",
        selected ? "border-[#0D6E6E]/30 bg-[#0D6E6E]/5" : "border-gray-200 bg-white hover:border-gray-300"
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          aria-pressed={selected}
          onClick={() => onToggleSelected(task.task_id, !selected)}
          className={cn(
            "mt-0.5 h-6 w-6 rounded-lg border flex items-center justify-center text-xs font-bold transition-colors",
            selected
              ? "border-[#0D6E6E] bg-[#0D6E6E] text-white"
              : "border-gray-300 bg-white text-transparent"
          )}
        >
          ✓
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-mono text-[#6B7280]">{task.task_id}</p>
              <p className="text-sm font-bold text-[#1A1A2E] font-jakarta leading-snug">{task.title}</p>
              <p className="text-xs text-[#6B7280] mt-1">
                {task.platform} · {task.category} · {task.status}
              </p>
            </div>
            <div className="shrink-0">
              <RatingStars score={task.rating.score} outOf={task.rating.out_of} />
            </div>
          </div>
          <p className="text-[11px] text-[#6B7280] mt-2">
            {task.start_date}
            {task.end_date ? ` → ${task.end_date}` : ""} · {task.duration_days} days
          </p>
        </div>
      </div>
    </div>
  );
}
