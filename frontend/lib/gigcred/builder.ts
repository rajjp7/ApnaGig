import type {
  AggregateStats,
  DisclosurePolicy,
  GigCredCertificate,
  PlatformProfile,
  SourceTask,
  Task,
  WorkerIdentity,
} from "@/lib/gigcred/schema";
import { computePerTaskHash, computePayloadHash } from "@/lib/gigcred/hasher";
import { ethers } from "ethers";

export const GIGCRED_SPEC_VERSION = "1.0.0";

/** Demo / local task ledger used when no backend task API exists yet */
export const GIGCRED_SOURCE_TASKS: SourceTask[] = [
  {
    task_id: "TASK-001",
    title: "E-commerce Dashboard Redesign",
    category: "UI/UX Design",
    platform: "Upwork",
    status: "completed",
    start_date: "2025-06-01",
    end_date: "2025-06-28",
    duration_days: 27,
    deliverables: [
      "Figma prototype",
      "Responsive HTML/CSS implementation",
      "Design system documentation",
    ],
    rating: { score: 4.8, out_of: 5, rated_by: "client" },
    feedback: {
      visible: true,
      text: "Excellent communication and pixel-perfect execution.",
    },
    client: { visible: true, name: "RetailCo Ltd", industry: "Retail" },
    skills_used: ["Figma", "HTML", "CSS", "React"],
    earnings: 185000,
  },
  {
    task_id: "TASK-002",
    title: "Mobile App Logo Refresh",
    category: "Branding",
    platform: "Fiverr",
    status: "completed",
    start_date: "2025-04-02",
    end_date: "2025-04-12",
    duration_days: 10,
    deliverables: ["3 logo concepts", "SVG + PNG exports"],
    rating: { score: 3.2, out_of: 5, rated_by: "client" },
    feedback: { visible: true, text: "Good start but missed brand guidelines." },
    client: { visible: true, name: "StartupX", industry: "Technology" },
    skills_used: ["Illustrator", "Branding"],
    earnings: 12000,
  },
  {
    task_id: "TASK-003",
    title: "REST API Integration for FinTech App",
    category: "Backend Development",
    platform: "Freelancer.com",
    status: "completed",
    start_date: "2025-08-10",
    end_date: "2025-09-05",
    duration_days: 26,
    deliverables: [
      "Payment gateway integration",
      "API documentation",
      "Unit tests (92% coverage)",
    ],
    rating: { score: 5, out_of: 5, rated_by: "client" },
    feedback: {
      visible: true,
      text: "Exceptional work, delivered ahead of schedule.",
    },
    client: { visible: true, name: "FinApp Pvt Ltd", industry: "Financial Services" },
    skills_used: ["Node.js", "REST API", "PostgreSQL", "Jest"],
    earnings: 240000,
  },
  {
    task_id: "TASK-004",
    title: "Bulk Data Entry & Cleanup",
    category: "Operations",
    platform: "Direct Contract",
    status: "cancelled",
    start_date: "2025-07-01",
    end_date: "2025-07-05",
    duration_days: 4,
    deliverables: ["Spreadsheet cleanup"],
    rating: { score: 4, out_of: 5, rated_by: "client" },
    feedback: { visible: true, text: "Project cancelled by client." },
    client: { visible: true, name: "OpsVendor", industry: "Logistics" },
    skills_used: ["Excel"],
    earnings: 4000,
  },
  {
    task_id: "TASK-005",
    title: "WhatsApp Bot for Rural Microfinance Onboarding",
    category: "Chatbot / Automation",
    platform: "Direct Contract",
    status: "completed",
    start_date: "2025-10-01",
    end_date: "2025-11-20",
    duration_days: 50,
    deliverables: [
      "Twilio WhatsApp bot",
      "Offline fallback via SMS",
      "Multilingual support (Hindi, Marathi, English)",
    ],
    rating: { score: 4.9, out_of: 5, rated_by: "platform" },
    feedback: {
      visible: true,
      text: "Incredible accessibility focus. Worked perfectly for low-literacy users.",
    },
    client: { visible: true, name: "FinEase Microfinance", industry: "Microfinance / Rural Tech" },
    skills_used: ["Twilio", "WhatsApp API", "Node.js", "i18n"],
    earnings: 310000,
  },
];

function inferWorkerId(vault: { phone?: string } | null | undefined): string {
  const digits = String(vault?.phone ?? "").replace(/\D/g, "");
  if (digits.length >= 4) return `GW-${digits.slice(-5)}`;
  return "GW-00421";
}

function earliestDate(dates: string[]): string {
  if (dates.length === 0) return new Date().toISOString().slice(0, 10);
  return dates.sort()[0];
}

function memberSinceFromVault(vault: Record<string, unknown> | null | undefined): string {
  const p = vault?.platforms;
  if (!p || typeof p !== "object") return "2024-01-15";
  const dates: string[] = [];
  for (const v of Object.values(p as Record<string, { onboarding?: string }>)) {
    if (v?.onboarding) dates.push(v.onboarding);
  }
  return dates.length ? earliestDate(dates) : "2024-01-15";
}

function computeAggregateStats(all: SourceTask[], disclosed: Task[]): AggregateStats {
  const rated = all.filter((t) => t.rating?.score != null);
  const avgAll =
    rated.length === 0
      ? 0
      : Math.round(
          (rated.reduce((s, t) => s + t.rating.score, 0) / rated.length) * 100
        ) / 100;
  const ratedDisclosed = disclosed.filter((t) => t.rating?.score != null);
  const avgDisc =
    ratedDisclosed.length === 0
      ? 0
      : Math.round(
          (ratedDisclosed.reduce((s, t) => s + t.rating.score, 0) / ratedDisclosed.length) *
            100
        ) / 100;
  const platforms = new Set(all.map((t) => t.platform));
  const skillCounts = new Map<string, number>();
  for (const t of all) {
    for (const sk of t.skills_used) {
      skillCounts.set(sk, (skillCounts.get(sk) ?? 0) + 1);
    }
  }
  const top_skills = [...skillCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k]) => k);
  const completed = all.filter((t) => t.status === "completed").length;
  const completion_rate_percent =
    all.length === 0 ? 0 : Math.round((completed / all.length) * 1000) / 10;

  return {
    total_tasks_on_record: all.length,
    tasks_disclosed_in_this_cert: disclosed.length,
    average_rating_all_tasks: avgAll,
    average_rating_disclosed: avgDisc,
    total_platforms: platforms.size,
    earliest_task_date: earliestDate(all.map((t) => t.start_date)),
    top_skills,
    completion_rate_percent,
  };
}

function vaultToPlatformProfiles(
  vault: Record<string, unknown> | null | undefined,
  show: boolean
): PlatformProfile[] | undefined {
  if (!show || !vault?.platforms || typeof vault.platforms !== "object") return undefined;
  const platforms = vault.platforms as Record<string, { status?: string }>;
  const profiles: PlatformProfile[] = [];
  const label: Record<string, string> = {
    uber: "Uber",
    ola: "Ola",
    zomato: "Zomato",
    swiggy: "Swiggy",
    upwork: "Upwork",
    fiverr: "Fiverr",
    urban_company: "Urban Company",
    porter: "Porter",
    dunzo: "Dunzo",
    other: "Other",
  };
  for (const key of Object.keys(platforms)) {
    profiles.push({
      platform: label[key] ?? key,
      profile_url: `https://apnagig.app/platform/${key}`,
      verified: platforms[key]?.status === "Active",
    });
  }
  return profiles.length ? profiles : undefined;
}

function applyDisclosureToTask(base: SourceTask, policy: DisclosurePolicy): Task {
  const redactedFeedback =
    policy.show_feedback_text
      ? { visible: true, text: base.feedback.text }
      : { visible: false, text: "[REDACTED BY WORKER]" };

  const redactedClient =
    policy.show_client_names
      ? { visible: true, name: base.client.name, industry: base.client.industry }
      : {
          visible: false,
          name: "[REDACTED BY WORKER]",
          industry: base.client.industry,
        };

  const rating = policy.show_ratings
    ? base.rating
    : { score: 0, out_of: base.rating.out_of, rated_by: "redacted" };

  const task: Task = {
    ...base,
    rating,
    feedback: redactedFeedback,
    client: redactedClient,
    earnings: policy.show_earnings ? base.earnings : undefined,
    hash: "",
  };
  return task;
}

export type BuildCertificateInput = {
  vault: Record<string, unknown> | null | undefined;
  ethereumAddress: string;
  /** Subset of task IDs to embed */
  selectedTaskIds: string[];
  disclosure: Omit<DisclosurePolicy, "task_ids_included">;
  /** Unix ms for certificate id; default now */
  issuedAtMs?: number;
  chainId: number;
};

export async function buildUnsignedCertificate(
  input: BuildCertificateInput
): Promise<GigCredCertificate> {
  const issuedAtMs = input.issuedAtMs ?? Date.now();
  const issued_at = new Date(issuedAtMs).toISOString().replace(/\.\d{3}Z$/, "Z");
  const expires_at = new Date(issuedAtMs + 365 * 86400000)
    .toISOString()
    .replace(/\.\d{3}Z$/, "Z");

  const workerId = inferWorkerId(input.vault as { phone?: string });
  const certificate_id = `CERT-${workerId.replace(/-/g, "")}-${Math.floor(issuedAtMs / 1000)}`;

  const display_name = (input.vault?.name as string) || "Gig Worker";
  const member_since = memberSinceFromVault(input.vault);

  const disclosure_policy: DisclosurePolicy = {
    ...input.disclosure,
    task_ids_included: [...input.selectedTaskIds],
  };

  const selected = GIGCRED_SOURCE_TASKS.filter((t) =>
    input.selectedTaskIds.includes(t.task_id)
  );

  const tasksPartial: Task[] = selected.map((t) =>
    applyDisclosureToTask(t, disclosure_policy)
  );

  const tasks: Task[] = [];
  for (const t of tasksPartial) {
    const { hash: _h, ...withoutHash } = t;
    void _h;
    const h = await computePerTaskHash(withoutHash);
    tasks.push({ ...t, hash: h });
  }

  const aggregate_stats = computeAggregateStats(GIGCRED_SOURCE_TASKS, tasks);

  const worker: WorkerIdentity = {
    id: workerId,
    display_name: disclosure_policy.show_full_name ? display_name : "Worker (name withheld)",
    ethereum_address: ethers.utils.getAddress(input.ethereumAddress),
    platform_profiles: vaultToPlatformProfiles(input.vault, disclosure_policy.show_platform_profiles),
    skills_summary: aggregate_stats.top_skills.slice(0, 5),
    member_since,
  };

  const payload_hash = computePayloadHash(disclosure_policy, tasks);

  const domain = {
    name: "GigCred",
    version: "1",
    chainId: input.chainId,
    verifyingContract: ethers.constants.AddressZero,
  };

  const types = {
    GigCredCertificate: [
      { name: "certificate_id", type: "string" },
      { name: "worker_id", type: "string" },
      { name: "issued_at", type: "string" },
      { name: "payload_hash", type: "bytes32" },
    ],
  };

  const message = {
    certificate_id,
    worker_id: workerId,
    issued_at,
    payload_hash,
  };

  const attestation: GigCredCertificate["attestation"] = {
    type: "EIP-712",
    chain_id: input.chainId,
    domain,
    types,
    message,
    payload_hash,
    signature: "",
    signer_address: ethers.constants.AddressZero,
  };

  return {
    spec_version: GIGCRED_SPEC_VERSION,
    file_format: "gigcred",
    issued_at,
    expires_at,
    certificate_id,
    worker,
    disclosure_policy,
    tasks,
    aggregate_stats,
    attestation,
  };
}
