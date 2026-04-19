import { ethers } from "ethers";
import { stableStringify } from "@/lib/utils/canonical";
import type { DisclosurePolicy, Task } from "@/lib/gigcred/schema";

/** Fields that participate in the signed payload digest (per GigCred v1 spec). */
export function taskPayloadSlice(task: Task) {
  return {
    task_id: task.task_id,
    title: task.title,
    start_date: task.start_date,
    end_date: task.end_date ?? "",
    rating: task.rating,
    hash: task.hash,
  };
}

export function computePayloadCanonical(
  disclosure_policy: DisclosurePolicy,
  tasks: Task[]
): string {
  const body = {
    disclosure_policy,
    tasks: tasks.map(taskPayloadSlice),
  };
  return stableStringify(body);
}

export function computePayloadHash(
  disclosure_policy: DisclosurePolicy,
  tasks: Task[]
): string {
  const canonical = computePayloadCanonical(disclosure_policy, tasks);
  return ethers.utils.keccak256(ethers.utils.toUtf8Bytes(canonical));
}

/** SHA-256 of canonical task JSON excluding the `hash` field. Prefix with `sha256:` */
export async function computePerTaskHash(task: Omit<Task, "hash"> | Task): Promise<string> {
  const { hash: _ignored, ...rest } = task as Task;
  void _ignored;
  const canonical = stableStringify(rest);
  const bytes = new TextEncoder().encode(canonical);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `sha256:${hex}`;
}
