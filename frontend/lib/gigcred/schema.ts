export interface GigCredCertificate {
  spec_version: string;
  file_format: "gigcred";
  issued_at: string;
  expires_at?: string;
  certificate_id: string;
  worker: WorkerIdentity;
  disclosure_policy: DisclosurePolicy;
  tasks: Task[];
  aggregate_stats: AggregateStats;
  attestation: Attestation;
}

export interface PlatformProfile {
  platform: string;
  profile_url: string;
  verified: boolean;
}

export interface WorkerIdentity {
  id: string;
  display_name: string;
  ethereum_address: string;
  platform_profiles?: PlatformProfile[];
  skills_summary: string[];
  member_since: string;
}

export interface DisclosurePolicy {
  show_full_name: boolean;
  show_ratings: boolean;
  show_feedback_text: boolean;
  show_client_names: boolean;
  show_earnings: boolean;
  show_platform_profiles: boolean;
  task_ids_included: string[];
}

export interface Task {
  task_id: string;
  title: string;
  category: string;
  platform: string;
  status: "completed" | "ongoing" | "cancelled";
  start_date: string;
  end_date?: string;
  duration_days: number;
  deliverables: string[];
  rating: { score: number; out_of: number; rated_by: string };
  feedback: { visible: boolean; text: string };
  client: { visible: boolean; name: string; industry: string };
  skills_used: string[];
  /** Optional earnings line item when disclosure allows */
  earnings?: number;
  hash: string;
}

export interface AggregateStats {
  total_tasks_on_record: number;
  tasks_disclosed_in_this_cert: number;
  average_rating_all_tasks: number;
  average_rating_disclosed: number;
  total_platforms: number;
  earliest_task_date: string;
  top_skills: string[];
  completion_rate_percent: number;
}

export interface Attestation {
  type: "EIP-712";
  chain_id: number;
  domain: EIP712Domain;
  types: Record<string, EIP712TypeEntry[]>;
  message: Record<string, string>;
  payload_hash: string;
  signature: string;
  signer_address: string;
}

export interface EIP712Domain {
  name: string;
  version: string;
  chainId: number;
  verifyingContract: string;
}

export interface EIP712TypeEntry {
  name: string;
  type: string;
}

/** Full task before export-time redaction / hashing */
export type SourceTask = Omit<Task, "hash">;
