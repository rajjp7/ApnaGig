"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useWalletSession } from "@/hooks/useWalletSession";
import { ConnectionTerminal as Terminal } from "@/components/enterprise/ConnectionTerminal";
import {
    CheckCircle2, XCircle, ShieldCheck, ShieldAlert,
    Wallet, WifiOff, Loader2, FileJson
} from "lucide-react";

// ── Operator display ────────────────────────────────────────────────────────
function opLabel(op: string) {
    switch(op) {
        case "gte": return "≥";  case "gt":  return ">";
        case "lte": return "≤";  case "lt":  return "<";
        case "eq":  return "=";  case "exists": return "exists";
        default:    return op;
    }
}

// ── Main wallet page ─────────────────────────────────────────────────────────
export default function WalletPage() {
    const params    = useSearchParams();
    const [sid, setSid] = useState<string | null>(null);

    // Read session ID from query string: /test-ws?sid=<session_id>
    useEffect(() => {
        setSid(params.get("sid"));
    }, [params]);

    const { connectionState, incomingRequest, sentReceipt } = useWalletSession(sid);

    const isPending = connectionState === "connecting";
    const isConnected = connectionState === "connected";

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
        </div>
    );
}
