"use client";
import { useState, useEffect, useRef } from "react";
import { Bot, FileJson, ArrowRight, ShieldCheck, RefreshCw, CheckCircle2, QrCode, TriangleAlert, Star, DollarSign, Scale, Clock, ChevronRight, X, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEnterpriseSession, type VerificationReceipt, type PredicateResult } from "@/hooks/useEnterpriseSession";
import { ConnectionTerminal } from "@/components/enterprise/ConnectionTerminal";

// ─── Phase type ───────────────────────────────────────────────────────────────
type Phase = "input" | "preview" | "qr" | "waiting" | "done";

// ─── Icons per credential type ────────────────────────────────────────────────
function CredentialIcon({ type }: { type: string }) {
  switch (type) {
    case "income": return <DollarSign className="w-4 h-4 text-emerald-600" />;
    case "platform_rating": return <Star className="w-4 h-4 text-amber-600" />;
    case "kyc": return <ShieldCheck className="w-4 h-4 text-[#0D6E6E]" />;
    case "court_records": return <Scale className="w-4 h-4 text-orange-600" />;
    default: return <FileJson className="w-4 h-4 text-blue-600" />;
  }
}

// ─── Task 4.2.2: Operator display helper ─────────────────────────────────────
function operatorLabel(op: string): string {
  switch (op) {
    case "gte": return "≥";
    case "gt": return ">";
    case "lte": return "≤";
    case "lt": return "<";
    case "eq": return "=";
    case "between": return "between";
    case "exists": return "exists";
    default: return op;
  }
}

// ─── Task 4.2.3: Format threshold for display (never raw value) ───────────────
function formatThreshold(threshold: number | boolean | null, credType: string): string {
  if (threshold === null || threshold === undefined) return "—";
  if (typeof threshold === "boolean") return threshold ? "Yes" : "No";
  if (credType === "income") return `₹${threshold.toLocaleString("en-IN")}`;
  return String(threshold);
}

// ─── Task 4.2.4: Format date for display ─────────────────────────────────────
function formatDate(isoStr: string): string {
  try {
    return new Date(isoStr).toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
  } catch { return isoStr; }
}

// ─── Task 4.2.5: Download receipt as plain text (PDF-like) ───────────────────
function downloadReceipt(receipt: VerificationReceipt) {
  const lines = [
    "═══════════════════════════════════════════",
    "         SYNERGY VERIFICATION RECEIPT      ",
    "═══════════════════════════════════════════",
    "",
    `Session ID    : ${receipt.session_id}`,
    `Verified At   : ${formatDate(receipt.verified_at)}`,
    `Valid Until   : ${formatDate(receipt.proof_expires_at)}`,
    `Proof Hash    : ${receipt.proof_signature.slice(0, 12)}...`,
    `Overall Result: ${receipt.overall_result ? "✓ ACCEPTED" : "✗ CONDITIONS NOT MET"}`,
    "",
    "─── Predicate Results ─────────────────────",
    ...receipt.predicate_results.map((p, i) =>
      `  ${i + 1}. ${p.credential_type.replace(/_/g, " ").toUpperCase().padEnd(20)} ${operatorLabel(p.operator)} ${formatThreshold(p.threshold, p.credential_type).padEnd(12)} ${p.satisfied ? "✓ PASS" : "✗ FAIL"}`
    ),
    "",
    "─── Signature ─────────────────────────────",
    receipt.proof_signature,
    "",
    "═══════════════════════════════════════════",
    "No raw personal data is included in this",
    "receipt. Predicate thresholds and outcomes",
    "only. Powered by Synergy ZKP Engine.",
    "═══════════════════════════════════════════",
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `synergy-receipt-${receipt.session_id.slice(0, 8)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function QRZKPGenerator() {
  const [phase, setPhase] = useState<Phase>("input");
  const [query, setQuery] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [nlpResult, setNlpResult] = useState<any | null>(null);
  const [vcJson, setVcJson] = useState<string | null>(null);
  const confirmedPredicatesRef = useRef<object[]>([]);
  const confirmedTtlRef = useRef<number>(180);

  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

  const {
    sessionId, connectionState, walletResponse,
    startSession, sendRequest, resetSession,
    verificationReceipt, proofExpiry,  // Task 4.1.2-3
  } = useEnterpriseSession();

  // ── Step 1: Analyze ──────────────────────────────────────────────────────────
  const handleAnalyze = async () => {
    if (!query.trim()) return;
    setIsAnalyzing(true);
    setNlpResult(null);
    try {
      const res = await fetch(`${BACKEND}/api/nlp/parse`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setNlpResult(data);
      setPhase("preview");
    } catch (err) {
      console.error("NLP analyze failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ── Step 2: Confirm ──────────────────────────────────────────────────────────
  const handleConfirm = async () => {
    if (!nlpResult) return;
    confirmedPredicatesRef.current = nlpResult.predicates ?? [];
    confirmedTtlRef.current = nlpResult.ttl_hours ?? 180;
    setPhase("qr");
    await startSession();
  };

  // ── Step 3: Auto-dispatch once wallet scans the QR ───────────────────────────
  useEffect(() => {
    if (connectionState === "connected" && phase === "qr") {
      sendRequest({
        type: "CONFIRM_REQUEST",
        predicates: confirmedPredicatesRef.current,
        ttl_hours: confirmedTtlRef.current,
      });
      setPhase("waiting");
    }
  }, [connectionState, phase, sendRequest]);

  // ── Step 4: Receive ZKP result (VERIFICATION_COMPLETE) ───────────────────────
  useEffect(() => {
    // Task 4.1.1 — verificationReceipt is set by the hook on VERIFICATION_COMPLETE
    if (verificationReceipt) {
      setVcJson(JSON.stringify(verificationReceipt, null, 2));
      setPhase("done");
    }
  }, [verificationReceipt]);

  // Fallback: use walletResponse if receipt not yet parsed (backward compat)
  useEffect(() => {
    if (walletResponse && !verificationReceipt && phase === "waiting") {
      setVcJson(JSON.stringify(walletResponse, null, 2));
      setPhase("done");
    }
  }, [walletResponse, verificationReceipt, phase]);

  // ── Reset ────────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setPhase("input");
    setQuery("");
    setNlpResult(null);
    setVcJson(null);
    resetSession();
  };

  // ── Safe counts for partial-failure display ───────────────────────────────────
  const failingCount = verificationReceipt?.predicate_results.filter(p => !p.satisfied).length ?? 0;
  const totalCount = verificationReceipt?.predicate_results.length ?? 0;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">

      {/* ── PHASE 1: INPUT ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "input" && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col gap-3"
          >
            <label className="text-[#0D6E6E] text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <Bot className="w-4 h-4" /> Bank identification request
            </label>
            <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-[1.25rem] p-2 pl-6 focus-within:border-[#0D6E6E]/40 focus-within:ring-2 focus-within:ring-[#0D6E6E]/10 transition-colors duration-300 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#0D6E6E] opacity-[0.06] blur-[40px] rounded-full pointer-events-none group-focus-within:opacity-[0.1] transition-opacity" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAnalyze()}
                placeholder="e.g. Income above ₹20,000 and rating above 4.5"
                className="flex-1 bg-transparent border-none text-[#1A1A2E] text-sm outline-none placeholder:text-[#6B7280] relative z-10"
              />
              <button
                onClick={handleAnalyze}
                disabled={!query.trim() || isAnalyzing}
                className="px-5 py-2.5 rounded-xl bg-[#0D6E6E] text-white font-semibold text-sm hover:bg-[#0a5a5a] transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center gap-2 relative z-10"
              >
                {isAnalyzing
                  ? <><RefreshCw className="w-4 h-4 animate-spin" /> Analyzing...</>
                  : <>Analyze <ArrowRight className="w-4 h-4" /></>}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── PHASE 2: PREVIEW ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "preview" && nlpResult && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="bg-white border border-gray-200 rounded-[24px] p-6 flex flex-col gap-5 shadow-xl"
          >
            {/* Edit query bar */}
            <div className="flex items-center gap-3 bg-[#FAFAF9] border border-gray-200 rounded-xl p-3 pl-4">
              <span className="text-[#6B7280] text-sm flex-1 truncate">{query}</span>
              <button onClick={handleReset} className="text-xs text-[#0D6E6E] hover:text-[#1A1A2E] font-medium transition-colors flex items-center gap-1">
                Edit
              </button>
            </div>

            {nlpResult.ambiguous ? (
              <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <TriangleAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-amber-900 font-medium text-sm">Ambiguous request</p>
                  <p className="text-[#6B7280] text-sm mt-1">{nlpResult.plain_english_summary}</p>
                  <button onClick={handleReset} className="mt-3 text-xs text-[#0D6E6E] underline font-medium">
                    Rephrase query
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <h3 className="text-[#1A1A2E] font-medium flex items-center gap-2 mb-4 text-sm">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Parsed verification rules
                  </h3>
                  <ul className="space-y-2">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {nlpResult.predicates?.map((p: any, i: number) => (
                      <li key={i} className="flex items-center gap-3 bg-[#FAFAF9]/80 border border-gray-200 rounded-xl p-3">
                        <div className="p-1.5 bg-white rounded-lg border border-gray-200">
                          <CredentialIcon type={p.credential_type} />
                        </div>
                        <div>
                          <p className="text-[#1A1A2E] text-sm font-medium">{p.credential_type.replace(/_/g, " ").toUpperCase()}</p>
                          <p className="text-[#6B7280] text-xs">must be {p.operator} {p.value}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#6B7280] bg-[#FAFAF9] rounded-lg px-4 py-2.5 border border-gray-200">
                  <Clock className="w-3.5 h-3.5 text-[#0D6E6E]" />
                  Valid for {nlpResult.ttl_hours} hours after signing
                </div>

                <button
                  onClick={handleConfirm}
                  className="w-full py-3 rounded-xl bg-[#0D6E6E] text-white font-semibold text-sm hover:bg-[#0a5a5a] transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  Confirm & Generate Session <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── PHASE 3: QR CODE ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "qr" && sessionId && (
          <motion.div
            key="qr"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="bg-white border border-gray-200 rounded-[24px] p-8 flex flex-col items-center gap-6 shadow-xl relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[#0D6E6E] opacity-[0.04] blur-[80px] rounded-full pointer-events-none" />
            <div className="flex items-center gap-2 w-full">
              <QrCode className="w-4 h-4 text-[#0D6E6E]" />
              <span className="text-[#1A1A2E] font-medium text-sm">Pending wallet handshake</span>
              <span className="ml-auto relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0D6E6E] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0D6E6E]" />
              </span>
            </div>
            <ConnectionTerminal sessionId={sessionId} />
            <p className="text-xs text-[#6B7280] text-center font-medium max-w-xs">
              Present this code to the worker&apos;s mobile Gig Wallet. The verification request will dispatch automatically on connection.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── PHASE 4: WAITING ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "waiting" && (
          <motion.div
            key="waiting"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white border border-gray-200 rounded-[24px] p-12 flex flex-col items-center gap-5 shadow-xl text-center"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-[#0D6E6E]/15 blur-2xl rounded-full" />
              <RefreshCw className="w-12 h-12 text-[#0D6E6E] animate-spin relative z-10" />
            </div>
            <div>
              <h3 className="text-xl font-medium text-[#1A1A2E]">Awaiting ZKP response</h3>
              <p className="text-sm text-[#6B7280] mt-2">
                Verification request dispatched. Waiting for the worker&apos;s wallet to generate the proof.
              </p>
            </div>
            <div className="flex gap-1.5 mt-2">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#0D6E6E]/35 animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── PHASE 5: DONE ─────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === "done" && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-5"
          >
            {/* Success banner */}
            <div className="bg-white border border-gray-200 rounded-[24px] p-8 flex flex-col items-center gap-4 shadow-xl text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-emerald-500/[0.06] pointer-events-none" />
              <div className="relative z-10 w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center shadow-[0_0_40px_rgba(34,197,94,0.2)]">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>
              <div className="relative z-10">
                <h2 className="text-3xl font-bold text-[#1A1A2E] uppercase tracking-widest">Accepted</h2>
                <p className="text-emerald-700 font-mono tracking-widest uppercase text-xs mt-1">ZKP signature verified</p>
              </div>
              <button onClick={handleReset} className="relative z-10 text-xs text-[#0D6E6E] hover:text-[#1A1A2E] font-medium mt-2 transition-colors">
                Start a new verification →
              </button>
            </div>

            {/* ── Task 4.2.1: Green shield / Task 4.2.2: Amber warning ── */}
            {verificationReceipt ? (
              verificationReceipt.overall_result ? (
                /* ──── GREEN SHIELD: all conditions met ──── */
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "spring", bounce: 0.35 }}
                  className="bg-[#0a0a0a] border border-emerald-500/30 rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl text-center relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none" />
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1, type: "spring", bounce: 0.5 }}
                    className="relative z-10 w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(34,197,94,0.2)]"
                  >
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  </motion.div>
                  <div className="relative z-10">
                    <h2 className="text-3xl font-bold text-white uppercase tracking-widest">Accepted</h2>
                    <p className="text-emerald-500/70 font-mono tracking-widest uppercase text-xs mt-1">ZKP Signature Verified</p>
                    {proofExpiry && (
                      <p className="text-zinc-500 text-xs mt-2">
                        Verified until {proofExpiry.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    )}
                  </div>
                  <button onClick={handleReset} className="relative z-10 text-xs text-zinc-500 hover:text-white mt-1 transition-colors">
                    Start a new verification →
                  </button>
                </motion.div>
              ) : (
                /* ──── AMBER WARNING: one or more conditions not met ──── */
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "spring", bounce: 0.3 }}
                  className="bg-[#0a0a0a] border border-amber-500/30 rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl text-center relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-amber-500/5 pointer-events-none" />
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1, type: "spring", bounce: 0.4 }}
                    className="relative z-10 w-20 h-20 rounded-full bg-amber-500/10 border-2 border-amber-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.2)]"
                  >
                    <TriangleAlert className="w-10 h-10 text-amber-400" />
                  </motion.div>
                  <div className="relative z-10">
                    <h2 className="text-3xl font-bold text-white uppercase tracking-widest">Conditions Not Met</h2>
                    {/* Task 4.2.2 — shows count of failing conditions, never which value failed */}
                    <p className="text-amber-500/70 font-mono tracking-widest uppercase text-xs mt-1">
                      {failingCount} of {totalCount} condition{failingCount !== 1 ? "s" : ""} not satisfied
                    </p>
                    <p className="text-zinc-500 text-xs mt-2 max-w-xs">
                      The worker&apos;s credentials did not meet all requested thresholds. No raw data has been disclosed.
                    </p>
                  </div>
                  <button onClick={handleReset} className="relative z-10 text-xs text-zinc-500 hover:text-white mt-1 transition-colors">
                    Start a new verification →
                  </button>
                </motion.div>
              )
            ) : (
              /* Fallback banner if receipt not yet available */
              <div className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                <h2 className="text-2xl font-bold text-white">Verification Complete</h2>
                <button onClick={handleReset} className="text-xs text-zinc-500 hover:text-white transition-colors">
                  Start a new verification →
                </button>
              </div>
            )}

            {/* ── Task 4.2.3: Per-predicate checkmarks ─────────────────────── */}
            {verificationReceipt && verificationReceipt.predicate_results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-5 shadow-xl"
              >
                <h3 className="text-white font-medium text-xs uppercase tracking-wide mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" /> Verification Breakdown
                </h3>
                <ul className="space-y-2">
                  {verificationReceipt.predicate_results.map((p: PredicateResult, i: number) => (
                    <li
                      key={i}
                      className={`flex items-center gap-3 rounded-xl p-3 border ${p.satisfied
                        ? "bg-emerald-500/[0.05] border-emerald-500/20"
                        : "bg-amber-500/[0.05] border-amber-500/20"
                        }`}
                    >
                      <div className={`p-1.5 rounded-lg border ${p.satisfied ? "bg-emerald-500/10 border-emerald-500/30" : "bg-amber-500/10 border-amber-500/30"
                        }`}>
                        <CredentialIcon type={p.credential_type} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium">
                          {p.credential_type.replace(/_/g, " ").toUpperCase()}
                        </p>
                        {/* Shows threshold but never raw value — Task 4.2.3 */}
                        <p className="text-zinc-400 text-xs">
                          {operatorLabel(p.operator)} {formatThreshold(p.threshold, p.credential_type)}
                        </p>
                      </div>
                      <div className={`flex items-center gap-1 text-xs font-semibold ${p.satisfied ? "text-emerald-400" : "text-amber-400"
                        }`}>
                        {p.satisfied
                          ? <><CheckCircle2 className="w-4 h-4" /> PASS</>
                          : <><X className="w-4 h-4" /> FAIL</>
                        }
                      </div>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* ── Task 4.2.4: Proof metadata footer ────────────────────────── */}
            {verificationReceipt && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-5 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <FileJson className="w-4 h-4 text-[#fef08a]" />
                    <h3 className="text-white font-medium text-xs uppercase tracking-wide">Proof Metadata</h3>
                  </div>
                  <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${verificationReceipt.overall_result
                    ? "text-black bg-[#fef08a]"
                    : "text-white bg-amber-600"
                    }`}>
                    <ShieldCheck className="w-3 h-3" />
                    {verificationReceipt.overall_result ? "P2P Validated" : "Not Validated"}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
                  <div>
                    <p className="text-zinc-600 uppercase tracking-wider mb-1">Proof Hash</p>
                    <p className="text-zinc-300 font-mono">{verificationReceipt.proof_signature.slice(0, 12)}…</p>
                  </div>
                  <div>
                    <p className="text-zinc-600 uppercase tracking-wider mb-1">Session</p>
                    <p className="text-zinc-300 font-mono truncate">{verificationReceipt.session_id.slice(0, 12)}…</p>
                  </div>
                  <div>
                    <p className="text-zinc-600 uppercase tracking-wider mb-1">Verified At</p>
                    <p className="text-zinc-300">{formatDate(verificationReceipt.verified_at)}</p>
                  </div>
                  <div>
                    <p className="text-zinc-600 uppercase tracking-wider mb-1">Valid Until</p>
                    <p className="text-zinc-300">{formatDate(verificationReceipt.proof_expires_at)}</p>
                  </div>
                </div>

                {/* ── Task 4.2.5: Download Receipt button ──── */}
                <button
                  onClick={() => downloadReceipt(verificationReceipt)}
                  className="mt-5 w-full py-2.5 rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 text-sm font-medium hover:bg-zinc-800 hover:text-white hover:border-zinc-600 transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download Receipt
                </button>
              </motion.div>
            )}

            {/* Raw payload (debug view — hidden when verificationReceipt is typed) */}
            {vcJson && !verificationReceipt && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-white border border-gray-200 rounded-[24px] p-5 shadow-xl">
                <div className="flex items-center gap-2 border-b border-gray-200 pb-3 mb-3">
                  <FileJson className="w-4 h-4 text-[#0D6E6E]" />
                  <h3 className="text-[#1A1A2E] font-medium text-xs uppercase tracking-wide">Authorized attestation payload</h3>
                  <div className="ml-auto flex items-center gap-1.5 text-xs font-bold text-white bg-[#0D6E6E] px-3 py-1 rounded-full">
                    <ShieldCheck className="w-3 h-3" /> P2P validated
                  </div>
                </div>
                <div className="bg-[#FAFAF9] border border-gray-200 rounded-xl max-h-72 overflow-y-auto p-4">
                  <pre className="text-[10px] text-[#1A1A2E] font-mono leading-relaxed whitespace-pre-wrap select-all">
                    {vcJson}
                  </pre>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Loading QR while session is being created ────────────────────────── */}
      <AnimatePresence>
        {phase === "qr" && !sessionId && (
          <motion.div key="qr-loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex items-center justify-center gap-3 text-[#6B7280] text-sm py-8">
            <RefreshCw className="w-4 h-4 animate-spin text-[#0D6E6E]" /> Creating secure session...
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}