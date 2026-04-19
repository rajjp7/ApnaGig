"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import { useIdentityData } from "@/lib/useIdentityData";
import type { DisclosurePolicy } from "@/lib/gigcred/schema";
import { GIGCRED_SOURCE_TASKS } from "@/lib/gigcred/builder";
import { WalletConnect, useEthereumAddress } from "@/components/WorkerDashboard/WalletConnect";
import { DisclosurePanel } from "@/components/WorkerDashboard/DisclosurePanel";
import { TaskList } from "@/components/WorkerDashboard/TaskList";
import { ExportButton } from "@/components/WorkerDashboard/ExportButton";

const DEFAULT_DISCLOSURE: Omit<DisclosurePolicy, "task_ids_included"> = {
  show_full_name: true,
  show_ratings: true,
  show_feedback_text: false,
  show_client_names: false,
  show_earnings: false,
  show_platform_profiles: true,
};

export default function GigCredDashboardPage() {
  const { data, loading } = useIdentityData();
  const wallet = useEthereumAddress();
  const [connectBusy, setConnectBusy] = useState(false);
  const [connectErr, setConnectErr] = useState<string | null>(null);

  const [disclosure, setDisclosure] = useState(DEFAULT_DISCLOSURE);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(GIGCRED_SOURCE_TASKS.map((t) => t.task_id))
  );

  const vault = useMemo(() => (data && typeof data === "object" ? (data as Record<string, unknown>) : null), [data]);

  const onConnect = async () => {
    setConnectErr(null);
    setConnectBusy(true);
    try {
      await wallet.connect();
    } catch (e) {
      setConnectErr(e instanceof Error ? e.message : "Could not connect wallet");
    } finally {
      setConnectBusy(false);
    }
  };

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-8 transition-colors text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <header className="mb-10">
        <h1 className="text-3xl tracking-tight font-[800] text-[#1A1A2E] font-jakarta flex items-center gap-3">
          <BadgeCheck className="w-8 h-8 text-[#0D6E6E]" />
          GigCred export
        </h1>
        <p className="text-[#6B7280] mt-2 text-sm font-medium max-w-2xl leading-relaxed">
          Select tasks, tune disclosure, then sign a portable <span className="font-mono">.gigcred</span> credential
          with an off-chain EIP-712 attestation (no gas).
        </p>
        <div className="mt-4">
          <Link
            href="/gigcred/verify"
            className="text-sm font-semibold text-[#0D6E6E] hover:underline"
          >
            Open verifier portal →
          </Link>
        </div>
      </header>

      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-sm text-[#6B7280]">Loading vault…</div>
      ) : (
        <div className="space-y-6">
          <WalletConnect
            address={wallet.address}
            chainId={wallet.chainId}
            onConnect={onConnect}
            busy={connectBusy}
            error={connectErr}
          />

          <DisclosurePanel value={disclosure} onChange={setDisclosure} />

          <TaskList tasks={GIGCRED_SOURCE_TASKS} selectedIds={selectedIds} onChangeSelectedIds={setSelectedIds} />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div>
              <p className="text-sm font-bold text-[#1A1A2E] font-jakarta">Export</p>
              <p className="text-xs text-[#6B7280] mt-1">
                You will be prompted to sign typed data matching the GigCred domain.
              </p>
            </div>
            <ExportButton
              vault={vault}
              disclosure={disclosure}
              selectedIds={selectedIds}
              walletAddress={wallet.address}
            />
          </div>
        </div>
      )}
    </main>
  );
}
