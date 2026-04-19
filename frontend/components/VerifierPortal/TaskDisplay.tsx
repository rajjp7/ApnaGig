"use client";

import type { Task } from "@/lib/gigcred/schema";
import { SkillBadge } from "@/components/shared/SkillBadge";
import { RatingStars } from "@/components/shared/RatingStars";

function isRatingHidden(task: Task) {
  return task.rating.rated_by === "redacted" || (task.rating.score === 0 && task.rating.out_of > 0);
}

export function TaskDisplay({ task }: { task: Task }) {
  const hideRating = isRatingHidden(task);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-mono text-[#6B7280]">{task.task_id}</p>
          <h4 className="text-base font-bold text-[#1A1A2E] font-jakarta leading-snug">{task.title}</h4>
          <p className="text-xs text-[#6B7280] mt-1">
            {task.platform} · {task.category} · {task.status}
          </p>
        </div>
        <div className="shrink-0">
          <RatingStars score={task.rating.score} outOf={task.rating.out_of} hidden={hideRating} />
        </div>
      </div>

      <p className="text-xs text-[#6B7280] mt-3">
        {task.start_date}
        {task.end_date ? ` → ${task.end_date}` : ""} · {task.duration_days} days
      </p>

      {typeof task.earnings === "number" && (
        <p className="text-xs font-semibold text-[#1A1A2E] mt-2">Earnings: ₹{task.earnings.toLocaleString("en-IN")}</p>
      )}

      <div className="mt-4">
        <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-2">Deliverables</p>
        <ul className="text-sm text-[#1A1A2E] space-y-1 list-disc pl-5">
          {task.deliverables.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </div>

      {task.feedback.visible && (
        <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Feedback</p>
          <p className="text-sm text-[#1A1A2E] leading-relaxed">{task.feedback.text}</p>
        </div>
      )}

      <div className="mt-4">
        <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-2">Client</p>
        <p className="text-sm text-[#1A1A2E]">
          {task.client.visible ? (
            <>
              <span className="font-semibold">{task.client.name}</span>
              <span className="text-[#6B7280]"> · {task.client.industry}</span>
            </>
          ) : (
            <>
              <span className="text-[#6B7280]">Name withheld</span>
              <span className="text-[#6B7280]"> · {task.client.industry}</span>
            </>
          )}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {task.skills_used.map((s) => (
          <SkillBadge key={s} label={s} />
        ))}
      </div>

      <p className="text-[11px] text-[#6B7280] font-mono mt-4 break-all">Integrity: {task.hash}</p>
    </div>
  );
}
