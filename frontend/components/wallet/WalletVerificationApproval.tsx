"use client";

import Link from "next/link";
import { useState } from "react";
import { FileJson, Loader2, Lock, ShieldCheck } from "lucide-react";

import type { PendingVerificationRequest } from "@/hooks/useWalletSession";
import type { Predicate } from "@/lib/PrivacySettingsStore";

function opLabel(op: string) {
  switch (op) {
    case "gte":
      return "≥";
    case "gt":
      return ">";
    case "lte":
      return "≤";
    case "lt":
      return "<";
    case "eq":
      return "=";
    case "exists":
      return "exists";
    default:
      return op;
  }
}

function formatPredicateLabel(credentialType: string) {
  return credentialType.replace(/_/g, " ").toUpperCase();
}

export type WalletVerificationApprovalVariant = "dark" | "light";

export interface WalletVerificationApprovalProps {
  request: PendingVerificationRequest | null;
  connectionState: string;
  onApprove: () => void | Promise<void>;
  variant?: WalletVerificationApprovalVariant;
  /** When true, shows a spinner on the approve control */
  isApproving?: boolean;
}

export function WalletVerificationApproval({
  request,
  connectionState,
  onApprove,
  variant = "dark",
  isApproving = false,
}: WalletVerificationApprovalProps) {
  const [busy, setBusy] = useState(false);

  if (!request || request.type !== "VERIFICATION_REQUEST") return null;

  const allowed = request.allowed_predicates ?? [];
  const restricted = request.restricted_predicates ?? [];
  const canApprove = connectionState === "connected" && allowed.length > 0;
  const restrictedCount = restricted.length;
  const showPartialWarning = restrictedCount > 0 && allowed.length > 0;

  const runApprove = async () => {
    if (!canApprove || busy || isApproving) return;
    setBusy(true);
    try {
      await onApprove();
    } finally {
      setBusy(false);
    }
  };

  const isDark = variant === "dark";

  const card = isDark
    ? "bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4"
    : "bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-4 shadow-sm";

  const headingIcon = isDark ? "text-[#fef08a]" : "text-[#0D6E6E]";
  const titleClass = isDark ? "text-white font-medium text-sm" : "text-[#1A1A2E] font-semibold text-sm";
  const itemAllowed = isDark
    ? "flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm"
    : "flex items-center gap-3 bg-[#FAFAF9] border border-gray-200 rounded-xl p-3 text-sm";
  const labelMuted = isDark ? "text-zinc-300 font-medium flex-1" : "text-[#1A1A2E] font-medium flex-1";
  const opMuted = isDark ? "text-zinc-400 font-mono" : "text-[#6B7280] font-mono text-xs";
  const restrictedCard = isDark
    ? "flex w-full items-center gap-3 rounded-xl border border-zinc-700/80 bg-zinc-900/40 p-3 text-left text-sm text-zinc-500"
    : "flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-left text-sm text-[#6B7280]";
  const sectionLabel = isDark ? "text-xs font-semibold uppercase tracking-wide text-zinc-500" : "text-xs font-semibold uppercase tracking-wide text-[#6B7280]";
  const warnBox = isDark
    ? "rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-200/90"
    : "rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900";
  const blockBox = isDark
    ? "rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs text-red-300"
    : "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800";
  const btnPrimary = isDark
    ? "w-full rounded-xl bg-[#fef08a] py-3 text-sm font-bold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
    : "w-full rounded-xl bg-[#0D6E6E] py-3 text-sm font-bold text-white transition-colors hover:bg-[#0a5252] disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className={card}>
      <div className="flex items-center gap-2">
        <FileJson className={`h-4 w-4 ${headingIcon}`} />
        <h2 className={titleClass}>Verification request</h2>
      </div>

      <p className={sectionLabel}>Included in proof</p>
      <ul className="space-y-2">
        {allowed.map((p: Predicate, i: number) => (
          <li key={`a-${p.credential_type}-${i}`} className={itemAllowed}>
            <ShieldCheck className={`h-4 w-4 shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
            <span className={labelMuted}>{formatPredicateLabel(p.credential_type)}</span>
            <span className={opMuted}>
              {opLabel(p.operator ?? "")} {String(p.value ?? "")}
            </span>
          </li>
        ))}
      </ul>

      {restrictedCount > 0 ? (
        <>
          <p className={`${sectionLabel} pt-2`}>Not shared (privacy)</p>
          <ul className="space-y-2">
            {restricted.map((p: Predicate, i: number) => (
              <li key={`r-${p.credential_type}-${i}`}>
                <Link href="/settings" className={restrictedCard}>
                  <Lock className="h-4 w-4 shrink-0 opacity-70" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-current">{formatPredicateLabel(p.credential_type)}</span>
                    <span className="mt-0.5 block text-xs opacity-90">
                      Sharing disabled in your privacy settings
                    </span>
                  </span>
                  <span className={`shrink-0 text-[10px] font-bold uppercase ${isDark ? "text-zinc-600" : "text-gray-400"}`}>
                    Settings
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {allowed.length === 0 ? (
        <div className={blockBox}>
          All requested credentials are restricted. Update your privacy settings to proceed.
        </div>
      ) : null}

      {showPartialWarning ? (
        <div className={warnBox}>
          Partial proof — {restrictedCount} credential{restrictedCount === 1 ? "" : "s"} restricted
        </div>
      ) : null}

      <button
        type="button"
        disabled={!canApprove || busy || isApproving}
        onClick={() => void runApprove()}
        className={btnPrimary}
      >
        {busy || isApproving ? (
          <span className="inline-flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending proof…
          </span>
        ) : (
          "Approve & send proof"
        )}
      </button>
    </div>
  );
}
