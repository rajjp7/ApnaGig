"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft, Globe, Scan, ShieldCheck, ShieldAlert, CheckCircle2,
    XCircle, Loader2, WifiOff, FileJson, Wallet
} from "lucide-react";
import IdentityNode from "@/components/dashboard/IdentityNode";
import GraphAnalytics from "@/components/dashboard/GraphAnalytics";
import PlatformMetrics from "@/components/dashboard/PlatformMetrics";
import { ScannerInterface } from "@/components/wallet/ScannerInterface";
import { useWalletSession } from "@/hooks/useWalletSession";
import { toast } from "sonner";

// ── Operator display ───────────────────────────────────────────────────────────
function opLabel(op: string) {
    switch (op) {
        case "gte": return "≥"; case "gt": return ">";
        case "lte": return "≤"; case "lt": return "<";
        case "eq":  return "="; case "exists": return "exists";
        default: return op;
    }
}

// ── Threshold formatting ───────────────────────────────────────────────────────
function fmtThreshold(threshold: number | boolean | null, credType: string): string {
    if (threshold === null || threshold === undefined) return "—";
    if (typeof threshold === "boolean") return threshold ? "Yes" : "No";
    if (credType === "income") return `₹${Number(threshold).toLocaleString("en-IN")}`;
    return String(threshold);
}

// ─────────────────────────────────────────────────────────────────────────────

export default function CredentialsPage() {
    const [sessionId, setSessionId]     = useState<string | null>(null);
    const [showScanner, setShowScanner] = useState(false);

    const { connectionState, incomingRequest, sentReceipt } = useWalletSession(sessionId);

    const handleScanSuccess = (sid: string) => {
        setSessionId(sid);
        setShowScanner(false);
        toast.success("Wallet connected", { description: "Waiting for enterprise to dispatch verification request." });
    };

    const isPending    = connectionState === "connecting";
    const isConnected  = connectionState === "connected";
    const isDisconnected = connectionState === "disconnected";

    return (
        <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
            <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-8 transition-colors text-sm font-medium"
            >
                <ArrowLeft className="w-4 h-4" /> Back to workspace
            </Link>

            <header className="mb-10 flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                <div>
                    <h1 className="text-3xl tracking-tight font-medium text-[#1A1A2E] flex items-center gap-3">
                        <Globe className="w-8 h-8 text-[#6B7280]" /> Credentials
                    </h1>
                    <p className="text-[#6B7280] mt-2 text-sm font-medium">
                        Live data from your linked apps — ratings, trips, and earnings in one view.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowScanner(!showScanner)}
                    className="px-4 py-2 bg-[#FAFAF9] border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center gap-2 text-sm font-semibold transition-colors text-[#1A1A2E]"
                >
                    <Scan className="w-4 h-4" /> {showScanner ? "Close scanner" : "Connect with QR"}
                </button>
            </header>

            {/* ── QR Scanner ────────────────────────────────────────────────────── */}
            {showScanner && (
                <div className="mb-10 p-6 bg-[#FAFAF9] border border-gray-200 rounded-3xl max-w-sm mx-auto shadow-xl">
                    <div className="flex items-center gap-2 mb-4">
                        <Wallet className="w-4 h-4 text-[#0D6E6E]" />
                        <h2 className="text-[#1A1A2E] font-semibold text-sm">Scan Enterprise QR Code</h2>
                    </div>
                    <ScannerInterface onScanSuccess={handleScanSuccess} />
                    <p className="mt-4 text-center text-xs text-[#6B7280] font-medium">
                        Point your camera at the QR code displayed on the enterprise dashboard.
                    </p>
                </div>
            )}

            {/* ── Wallet Session Panel ──────────────────────────────────────────── */}
            {sessionId && (
                <div className="mb-10 flex flex-col gap-4">

                    {/* Connection status bar */}
                    <div className={`flex items-center gap-3 rounded-2xl px-5 py-3.5 border text-sm font-medium ${
                        isConnected    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : isPending    ? "border-amber-200 bg-amber-50 text-amber-700"
                        : "border-red-200 bg-red-50 text-red-600"
                    }`}>
                        {isPending
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : isConnected
                                ? <ShieldCheck className="w-4 h-4" />
                                : <WifiOff className="w-4 h-4" />
                        }
                        <span className="capitalize">{connectionState}</span>
                        <span className="ml-auto font-mono text-xs opacity-60">{sessionId.slice(0, 12)}…</span>
                    </div>

                    {/* Incoming request — show predicates while evaluating */}
                    {incomingRequest?.predicates && !sentReceipt && (
                        <div className="bg-[#FAFAF9] border border-gray-200 rounded-2xl p-5 flex flex-col gap-4 shadow-sm">
                            <div className="flex items-center gap-2">
                                <FileJson className="w-4 h-4 text-[#0D6E6E]" />
                                <h2 className="text-[#1A1A2E] font-semibold text-sm">Received Verification Request</h2>
                            </div>
                            <ul className="space-y-2">
                                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                {incomingRequest.predicates.map((p: any, i: number) => (
                                    <li key={i} className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-3 text-sm">
                                        <span className="text-[#1A1A2E] font-medium flex-1">
                                            {p.credential_type.replace(/_/g, " ").toUpperCase()}
                                        </span>
                                        <span className="text-[#6B7280] font-mono">{opLabel(p.operator)} {p.value}</span>
                                    </li>
                                ))}
                            </ul>
                            <div className="flex items-center gap-2 text-xs text-[#6B7280] animate-pulse">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Evaluating against your credentials…
                            </div>
                        </div>
                    )}

                    {/* Sent receipt — result banner */}
                    {sentReceipt && (
                        <div className={`border rounded-2xl p-6 flex flex-col gap-4 shadow-sm ${
                            sentReceipt.overall_result
                                ? "bg-emerald-50 border-emerald-200"
                                : "bg-amber-50 border-amber-200"
                        }`}>
                            {/* Header */}
                            <div className="flex items-center gap-3">
                                {sentReceipt.overall_result
                                    ? <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                                    : <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0" />
                                }
                                <div>
                                    <p className={`font-bold text-sm ${sentReceipt.overall_result ? "text-emerald-800" : "text-amber-800"}`}>
                                        {sentReceipt.overall_result
                                            ? "Proof Sent — All Conditions Met"
                                            : "Proof Sent — Conditions Not Met"
                                        }
                                    </p>
                                    <p className="text-xs text-[#6B7280] mt-0.5">
                                        Result has been relayed to the enterprise dashboard
                                    </p>
                                </div>
                            </div>

                            {/* Per-predicate breakdown */}
                            <ul className="space-y-2">
                                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                {sentReceipt.predicate_results.map((p: any, i: number) => (
                                    <li key={i} className={`flex items-center gap-3 rounded-xl p-3 border text-xs ${
                                        p.satisfied
                                            ? "bg-white border-emerald-200"
                                            : "bg-white border-amber-200"
                                    }`}>
                                        <span className="text-[#1A1A2E] flex-1 font-medium">
                                            {p.credential_type.replace(/_/g, " ").toUpperCase()}
                                        </span>
                                        <span className="text-[#6B7280] font-mono">
                                            {opLabel(p.operator)} {fmtThreshold(p.threshold, p.credential_type)}
                                        </span>
                                        <span className={`flex items-center gap-1 font-semibold ${p.satisfied ? "text-emerald-600" : "text-amber-600"}`}>
                                            {p.satisfied
                                                ? <><CheckCircle2 className="w-3.5 h-3.5" /> PASS</>
                                                : <><XCircle className="w-3.5 h-3.5" /> FAIL</>
                                            }
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            {/* Proof hash footer */}
                            <p className={`font-mono text-xs pt-3 border-t ${
                                sentReceipt.overall_result ? "border-emerald-200 text-emerald-700" : "border-amber-200 text-amber-700"
                            }`}>
                                Proof: {sentReceipt.proof_signature.slice(0, 24)}…
                            </p>
                        </div>
                    )}

                    {/* Waiting state: connected but no request yet */}
                    {isConnected && !incomingRequest && !sentReceipt && (
                        <div className="bg-[#FAFAF9] border border-gray-200 rounded-2xl p-6 text-center flex flex-col items-center gap-3 shadow-sm">
                            <Loader2 className="w-6 h-6 text-[#0D6E6E] animate-spin" />
                            <p className="text-[#6B7280] text-sm font-medium">
                                Connected. Waiting for the enterprise to confirm the verification request…
                            </p>
                        </div>
                    )}

                    {/* Disconnected state */}
                    {isDisconnected && (
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center">
                            <p className="text-red-600 text-sm font-medium">Session disconnected.</p>
                            <button
                                onClick={() => { setSessionId(null); setShowScanner(true); }}
                                className="mt-2 text-xs text-[#0D6E6E] underline font-medium"
                            >
                                Scan a new code
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* ── Credential Panels ─────────────────────────────────────────────── */}
            <IdentityNode />
            <PlatformMetrics />
            <GraphAnalytics />
        </main>
    );
}
