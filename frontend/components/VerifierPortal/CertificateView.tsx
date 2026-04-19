"use client";

import type { GigCredCertificate } from "@/lib/gigcred/schema";
import type { VerifyCertificateResult } from "@/lib/gigcred/verifier";
import { VerificationBadge } from "@/components/VerifierPortal/VerificationBadge";
import { TaskDisplay } from "@/components/VerifierPortal/TaskDisplay";
import { AttestationDetails } from "@/components/VerifierPortal/AttestationDetails";
import { SkillBadge } from "@/components/shared/SkillBadge";

type Props = {
  cert: GigCredCertificate;
  verify: VerifyCertificateResult;
};

export function CertificateView({ cert, verify }: Props) {
  const stats = cert.aggregate_stats;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono text-[#6B7280]">{cert.certificate_id}</p>
          <h2 className="text-2xl font-[800] text-[#1A1A2E] font-jakarta tracking-tight mt-1">GigCred certificate</h2>
          <p className="text-xs text-[#6B7280] mt-2">
            Issued <span className="font-semibold text-[#1A1A2E]">{cert.issued_at}</span>
            {cert.expires_at ? (
              <>
                {" "}
                · Expires <span className="font-semibold text-[#1A1A2E]">{cert.expires_at}</span>
              </>
            ) : null}
          </p>
        </div>
        <VerificationBadge result={verify} />
      </div>

      {!verify.valid && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <span className="font-bold">Verifier note:</span> {verify.reason}
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#1A1A2E] font-jakarta mb-4">Worker</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Worker ID</p>
            <p className="font-mono font-semibold text-[#1A1A2E] mt-1">{cert.worker.id}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Display name</p>
            <p className="font-semibold text-[#1A1A2E] mt-1">{cert.worker.display_name}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Ethereum address</p>
            <p className="font-mono text-xs text-[#1A1A2E] mt-1 break-all">{cert.worker.ethereum_address}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Skills summary</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {cert.worker.skills_summary.map((s) => (
                <SkillBadge key={s} label={s} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#1A1A2E] font-jakarta mb-2">Disclosure</h3>
        <p className="text-sm text-[#1A1A2E]">
          <span className="font-bold">{stats.tasks_disclosed_in_this_cert}</span> of{" "}
          <span className="font-bold">{stats.total_tasks_on_record}</span> total tasks on record are included in this
          file.
        </p>
        <p className="text-xs text-[#6B7280] mt-2 leading-relaxed">
          Field-level redaction is applied inside the JSON export. This portal renders the file as-is.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#1A1A2E] font-jakarta mb-4">Aggregate stats</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <Stat label="Avg rating (all tasks)" value={stats.average_rating_all_tasks.toFixed(2)} />
          <Stat label="Avg rating (disclosed)" value={stats.average_rating_disclosed.toFixed(2)} />
          <Stat label="Platforms" value={String(stats.total_platforms)} />
          <Stat label="Earliest task" value={stats.earliest_task_date} />
          <Stat label="Completion rate" value={`${stats.completion_rate_percent}%`} />
        </div>
        <div className="mt-4">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-2">Top skills (all tasks)</p>
          <div className="flex flex-wrap gap-2">
            {stats.top_skills.map((s) => (
              <SkillBadge key={s} label={s} />
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-[#1A1A2E] font-jakarta">Disclosed tasks</h3>
        {cert.tasks.map((t) => (
          <TaskDisplay key={t.task_id} task={t} />
        ))}
      </div>

      <AttestationDetails cert={cert} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-3">
      <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">{label}</p>
      <p className="text-sm font-bold text-[#1A1A2E] mt-1">{value}</p>
    </div>
  );
}
