"use client";

import type { SourceTask } from "@/lib/gigcred/schema";
import { TaskCard } from "@/components/WorkerDashboard/TaskCard";

type Props = {
  tasks: SourceTask[];
  selectedIds: Set<string>;
  onChangeSelectedIds: (next: Set<string>) => void;
};

export function TaskList({ tasks, selectedIds, onChangeSelectedIds }: Props) {
  const toggle = (taskId: string, next: boolean) => {
    const copy = new Set(selectedIds);
    if (next) copy.add(taskId);
    else copy.delete(taskId);
    onChangeSelectedIds(copy);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-sm font-bold text-[#1A1A2E] font-jakarta">Tasks on record</h3>
          <p className="text-xs text-[#6B7280] mt-1">
            Select the tasks you want to include. Everything else stays out of the file entirely.
          </p>
        </div>
        <button
          type="button"
          className="text-xs font-semibold text-[#0D6E6E] hover:underline"
          onClick={() => {
            if (selectedIds.size === tasks.length) onChangeSelectedIds(new Set());
            else onChangeSelectedIds(new Set(tasks.map((t) => t.task_id)));
          }}
        >
          {selectedIds.size === tasks.length ? "Clear all" : "Select all"}
        </button>
      </div>

      <div className="space-y-3">
        {tasks.map((t) => (
          <TaskCard
            key={t.task_id}
            task={t}
            selected={selectedIds.has(t.task_id)}
            onToggleSelected={toggle}
          />
        ))}
      </div>
    </div>
  );
}
