"use client";

import { useSearchParams } from "next/navigation";
import { useWalletSession } from "@/hooks/useWalletSession";
import { WalletVerificationApproval } from "@/components/wallet/WalletVerificationApproval";
import {
<<<<<<< HEAD
    CheckCircle2, XCircle, ShieldCheck, ShieldAlert,
    Wallet, WifiOff, Loader2, FileJson
=======
  CheckCircle2,
  X,
  ShieldCheck,
  ShieldAlert,
  Wallet,
  WifiOff,
  Loader2,
  Lock,
>>>>>>> 382f2b6 (merging rishi)
} from "lucide-react";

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

export default function WalletPage() {
  const params = useSearchParams();
  const sid = params.get("sid");

  const { connectionState, incomingRequest, sentReceipt, approvePendingVerification } =
    useWalletSession(sid);

  const isPending = connectionState === "connecting";
  const isConnected = connectionState === "connected";

  const showApproval =
    incomingRequest?.type === "VERIFICATION_REQUEST" && !sentReceipt;
  const waitingForRequest =
    isConnected && !incomingRequest && !sentReceipt;

<<<<<<< HEAD
    return (
        <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 gap-8">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#fef08a]/10 border border-[#fef08a]/30 flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-[#fef08a]" />
                </div>
                <div>
                    <h1 className="text-lg font-bold text-white">Gig Wallet — Worker Device</h1>
                    <p className="text-xs text-zinc-500">Zero-Knowledge Proof Engine</p>
                </div>
            </div>

            {/* No session */}
            {!sid && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-sm w-full text-center">
                    <p className="text-zinc-400 text-sm">
                        Open this page with a session ID:<br />
                        <span className="font-mono text-[#fef08a] text-xs">/test-ws?sid=&lt;session_id&gt;</span>
                    </p>
                    <p className="text-zinc-600 text-xs mt-3">
                        Copy the session ID shown in the enterprise QR panel.
                    </p>
                </div>
            )}

            {sid && (
                <div className="w-full max-w-md flex flex-col gap-4">
                    {/* Connection status */}
                    <div className={`flex items-center gap-3 rounded-xl px-4 py-3 border text-sm ${
                        isConnected ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                        : isPending  ? "border-amber-500/20 bg-amber-500/5 text-amber-400"
                        : "border-zinc-700 bg-zinc-900 text-zinc-500"
                    }`}>
                        {isPending
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : isConnected
                                ? <ShieldCheck className="w-4 h-4" />
                                : <WifiOff className="w-4 h-4" />
                        }
                        <span className="capitalize">{connectionState}</span>
                        <span className="ml-auto font-mono text-xs opacity-60">{sid.slice(0, 12)}…</span>
                    </div>

                    {/* Incoming VERIFICATION_REQUEST */}
                    {incomingRequest?.predicates && !sentReceipt && (
                        <div className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4">
                            <div className="flex items-center gap-2">
                                <FileJson className="w-4 h-4 text-[#fef08a]" />
                                <h2 className="text-white font-medium text-sm">Received Verification Request</h2>
                            </div>
                            <ul className="space-y-2">
                                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                {incomingRequest.predicates.map((p: any, i: number) => (
                                    <li key={i} className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm">
                                        <span className="text-zinc-300 font-medium flex-1">
                                            {p.credential_type.replace(/_/g, " ").toUpperCase()}
                                        </span>
                                        <span className="text-zinc-400 font-mono">{opLabel(p.operator)} {p.value}</span>
                                    </li>
                                ))}
                            </ul>
                            <div className="flex items-center gap-2 text-xs text-zinc-600 animate-pulse">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Evaluating against your credentials…
                            </div>
                        </div>
                    )}

                    {/* Sent receipt */}
                    {sentReceipt && (
                        <div className={`bg-[#0a0a0a] border rounded-2xl p-5 flex flex-col gap-4 ${
                            sentReceipt.overall_result
                                ? "border-emerald-500/30"
                                : "border-amber-500/30"
                        }`}>
                            <div className="flex items-center gap-3">
                                {sentReceipt.overall_result
                                    ? <ShieldCheck className="w-6 h-6 text-emerald-400" />
                                    : <ShieldAlert className="w-6 h-6 text-amber-400" />
                                }
                                <div>
                                    <p className={`font-bold text-sm ${sentReceipt.overall_result ? "text-emerald-400" : "text-amber-400"}`}>
                                        {sentReceipt.overall_result ? "Proof Sent — All Conditions Met" : "Proof Sent — Some Conditions Not Met"}
                                    </p>
                                    <p className="text-xs text-zinc-500">Result relayed to enterprise dashboard</p>
                                </div>
                            </div>

                            <ul className="space-y-2">
                                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                {sentReceipt.predicate_results.map((p: any, i: number) => (
                                    <li key={i} className={`flex items-center gap-3 rounded-xl p-3 border text-xs ${
                                        p.satisfied
                                            ? "bg-emerald-500/5 border-emerald-500/20"
                                            : "bg-amber-500/5 border-amber-500/20"
                                    }`}>
                                        <span className="text-zinc-300 flex-1 font-medium">
                                            {p.credential_type.replace(/_/g, " ").toUpperCase()}
                                        </span>
                                        <span className="text-zinc-500 font-mono">{opLabel(p.operator)} {p.threshold}</span>
                                        <span className={`flex items-center gap-1 font-semibold ${p.satisfied ? "text-emerald-400" : "text-amber-400"}`}>
                                            {p.satisfied
                                                ? <><CheckCircle2 className="w-3.5 h-3.5" /> PASS</>
                                                : <><XCircle className="w-3.5 h-3.5" /> FAIL</>
                                            }
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <p className="text-zinc-600 font-mono text-xs border-t border-zinc-800 pt-3">
                                Proof: {sentReceipt.proof_signature.slice(0, 24)}…
                            </p>
                        </div>
                    )}

                    {/* Waiting state when connected but no request yet */}
                    {isConnected && !incomingRequest && (
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center flex flex-col items-center gap-3">
                            <Loader2 className="w-6 h-6 text-zinc-500 animate-spin" />
                            <p className="text-zinc-400 text-sm">
                                Connected. Waiting for enterprise to confirm verification predicates…
                            </p>
                        </div>
                    )}
                </div>
            )}
=======
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-[#050505] p-6 text-white">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#fef08a]/30 bg-[#fef08a]/10">
          <Wallet className="h-5 w-5 text-[#fef08a]" />
>>>>>>> 382f2b6 (merging rishi)
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Gig Wallet — Worker Device</h1>
          <p className="text-xs text-zinc-500">Zero-Knowledge Proof Engine</p>
        </div>
      </div>

      {!sid && (
        <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
          <p className="text-sm text-zinc-400">
            Open this page with a session ID:
            <br />
            <span className="font-mono text-xs text-[#fef08a]">/test-ws?sid=&lt;session_id&gt;</span>
          </p>
          <p className="mt-3 text-xs text-zinc-600">
            Copy the session ID shown in the enterprise QR panel.
          </p>
        </div>
      )}

      {sid && (
        <div className="flex w-full max-w-md flex-col gap-4">
          <div
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
              isConnected
                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                : isPending
                  ? "border-amber-500/20 bg-amber-500/5 text-amber-400"
                  : "border-zinc-700 bg-zinc-900 text-zinc-500"
            }`}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isConnected ? (
              <ShieldCheck className="h-4 w-4" />
            ) : (
              <WifiOff className="h-4 w-4" />
            )}
            <span className="capitalize">{connectionState}</span>
            <span className="ml-auto font-mono text-xs opacity-60">{sid.slice(0, 12)}…</span>
          </div>

          {showApproval ? (
            <WalletVerificationApproval
              request={incomingRequest}
              connectionState={connectionState}
              onApprove={approvePendingVerification}
              variant="dark"
            />
          ) : null}

          {sentReceipt && (
            <div
              className={`flex flex-col gap-4 rounded-2xl border bg-[#0a0a0a] p-5 ${
                sentReceipt.overall_result ? "border-emerald-500/30" : "border-amber-500/30"
              }`}
            >
              <div className="flex items-center gap-3">
                {sentReceipt.overall_result ? (
                  <ShieldCheck className="h-6 w-6 text-emerald-400" />
                ) : (
                  <ShieldAlert className="h-6 w-6 text-amber-400" />
                )}
                <div>
                  <p
                    className={`text-sm font-bold ${
                      sentReceipt.overall_result ? "text-emerald-400" : "text-amber-400"
                    }`}
                  >
                    {sentReceipt.overall_result
                      ? "Proof sent — allowed conditions met"
                      : "Proof sent — some allowed conditions not met"}
                  </p>
                  <p className="text-xs text-zinc-500">Result relayed to enterprise dashboard</p>
                </div>
              </div>

              {Array.isArray(sentReceipt.restricted_predicates) &&
                sentReceipt.restricted_predicates.length > 0 && (
                  <div className="flex items-start gap-2 rounded-xl border border-zinc-700/80 bg-zinc-900/50 p-3 text-xs text-zinc-400">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                    <span>
                      Withheld by worker privacy:{" "}
                      <span className="font-mono text-zinc-300">
                        {sentReceipt.restricted_predicates.join(", ")}
                      </span>
                    </span>
                  </div>
                )}

              <ul className="space-y-2">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {sentReceipt.predicate_results.map((p: any, i: number) => (
                  <li
                    key={i}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-xs ${
                      p.satisfied
                        ? "border-emerald-500/20 bg-emerald-500/5"
                        : "border-amber-500/20 bg-amber-500/5"
                    }`}
                  >
                    <span className="flex-1 font-medium text-zinc-300">
                      {p.credential_type.replace(/_/g, " ").toUpperCase()}
                    </span>
                    <span className="font-mono text-zinc-500">
                      {opLabel(p.operator)} {Array.isArray(p.threshold) ? p.threshold.join("–") : p.threshold}
                    </span>
                    <span
                      className={`flex items-center gap-1 font-semibold ${
                        p.satisfied ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      {p.satisfied ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> PASS
                        </>
                      ) : (
                        <>
                          <X className="h-3.5 w-3.5" /> FAIL
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="border-t border-zinc-800 pt-3 font-mono text-xs text-zinc-600">
                Proof: {sentReceipt.proof_signature.slice(0, 24)}…
              </p>
            </div>
          )}

          {waitingForRequest && (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
              <p className="text-sm text-zinc-400">
                Connected. Waiting for enterprise to confirm verification predicates…
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
