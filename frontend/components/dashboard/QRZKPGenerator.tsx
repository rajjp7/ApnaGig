"use client";
import { useState, useEffect, useRef } from "react";
import { Bot, FileJson, ArrowRight, ShieldCheck, RefreshCw, CheckCircle2, QrCode, TriangleAlert, Star, DollarSign, Scale, Clock, Send, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEnterpriseSession } from "@/hooks/useEnterpriseSession";
import { ConnectionTerminal } from "@/components/enterprise/ConnectionTerminal";

// ─── Phase type ───────────────────────────────────────────────────────────────
type Phase = "input" | "preview" | "qr" | "waiting" | "done";

// ─── Icons per credential type ────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CredentialIcon({ type }: { type: string }) {
  switch (type) {
    case "income":          return <DollarSign  className="w-4 h-4 text-emerald-400" />;
    case "platform_rating": return <Star        className="w-4 h-4 text-yellow-400"  />;
    case "kyc":             return <ShieldCheck className="w-4 h-4 text-purple-400"  />;
    case "court_records":   return <Scale       className="w-4 h-4 text-orange-400"  />;
    default:                return <FileJson    className="w-4 h-4 text-blue-400"    />;
  }
}

export default function QRZKPGenerator() {
  const [phase, setPhase]       = useState<Phase>("input");
  const [query, setQuery]       = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [nlpResult, setNlpResult] = useState<any | null>(null);
  const [vcJson, setVcJson]     = useState<string | null>(null);
  const confirmedPredicatesRef  = useRef<object[]>([]);
  const confirmedTtlRef         = useRef<number>(180);

  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

  const { sessionId, connectionState, walletResponse, startSession, sendRequest } =
    useEnterpriseSession();

  // ── Step 1: Analyze ──────────────────────────────────────────────────────────
  const handleAnalyze = async () => {
    if (!query.trim()) return;
    setIsAnalyzing(true);
    setNlpResult(null);
    try {
      // No session_id — this is a pure REST call, no WS involved yet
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
    // Store what we confirmed so we can relay it once the wallet connects
    confirmedPredicatesRef.current = nlpResult.predicates ?? [];
    confirmedTtlRef.current        = nlpResult.ttl_hours  ?? 180;
    setPhase("qr");
    await startSession(); // creates sessionId + opens WS
  };

  // ── Step 3: Auto-dispatch once wallet scans the QR ───────────────────────────
  useEffect(() => {
    if (connectionState === "connected" && phase === "qr") {
      sendRequest({
        type:       "CONFIRM_REQUEST",
        predicates: confirmedPredicatesRef.current,
        ttl_hours:  confirmedTtlRef.current,
      });
      setPhase("waiting");
    }
  }, [connectionState, phase, sendRequest]);

  // ── Step 4: Receive ZKP result ───────────────────────────────────────────────
  useEffect(() => {
    if (walletResponse) {
      setVcJson(JSON.stringify(walletResponse, null, 2));
      setPhase("done");
    }
  }, [walletResponse]);

  // ── Reset ────────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setPhase("input");
    setQuery("");
    setNlpResult(null);
    setVcJson(null);
  };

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
            <label className="text-[#fef08a] text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
              <Bot className="w-4 h-4" /> Bank Identification Request
            </label>
            <div className="flex items-center gap-3 bg-[#0a0a0a] border border-zinc-800 rounded-[1.25rem] p-2 pl-6 focus-within:border-[#fef08a]/50 transition-colors duration-300 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.02] blur-[40px] rounded-full pointer-events-none group-focus-within:opacity-[0.06] transition-opacity" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAnalyze()}
                placeholder="e.g. Income above ₹20,000 and rating above 4.5"
                className="flex-1 bg-transparent border-none text-white text-sm outline-none placeholder:text-zinc-600 relative z-10"
              />
              <button
                onClick={handleAnalyze}
                disabled={!query.trim() || isAnalyzing}
                className="px-5 py-2.5 rounded-xl bg-[#fef08a] text-black font-semibold text-sm hover:bg-white transition-colors disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed flex items-center gap-2 relative z-10"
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
            className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-6 flex flex-col gap-5 shadow-2xl"
          >
            {/* Edit query bar */}
            <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-xl p-3 pl-4">
              <span className="text-zinc-400 text-sm flex-1 truncate">{query}</span>
              <button onClick={handleReset} className="text-xs text-zinc-500 hover:text-white transition-colors flex items-center gap-1">
                Edit
              </button>
            </div>

            {nlpResult.ambiguous ? (
              <div className="flex items-start gap-3 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                <TriangleAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-amber-400 font-medium text-sm">Ambiguous Request</p>
                  <p className="text-zinc-400 text-sm mt-1">{nlpResult.plain_english_summary}</p>
                  <button onClick={handleReset} className="mt-3 text-xs text-amber-400 underline">
                    Rephrase query
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <h3 className="text-white font-medium flex items-center gap-2 mb-4 text-sm">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" /> Parsed Verification Rules
                    <span className="ml-auto text-xs font-mono bg-zinc-900 border border-zinc-700 text-zinc-400 px-2 py-1 rounded">
                      via {nlpResult.tier_used}
                    </span>
                  </h3>
                  <ul className="space-y-2">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {nlpResult.predicates?.map((p: any, i: number) => (
                      <li key={i} className="flex items-center gap-3 bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-3">
                        <div className="p-1.5 bg-zinc-800 rounded-lg border border-zinc-700">
                          <CredentialIcon type={p.credential_type} />
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">{p.credential_type.replace(/_/g, " ").toUpperCase()}</p>
                          <p className="text-zinc-400 text-xs">must be {p.operator} {p.value}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-500 bg-zinc-900/40 rounded-lg px-4 py-2.5 border border-zinc-800">
                  <Clock className="w-3.5 h-3.5" />
                  Valid for {nlpResult.ttl_hours} hours after signing
                </div>

                <button
                  onClick={handleConfirm}
                  className="w-full py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-[#fef08a] transition-all flex items-center justify-center gap-2 shadow-[0_4px_24px_rgba(255,255,255,0.08)] hover:shadow-[0_4px_24px_rgba(254,240,138,0.15)]"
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
            className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-8 flex flex-col items-center gap-6 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[#fef08a] opacity-[0.02] blur-[80px] rounded-full pointer-events-none" />
            <div className="flex items-center gap-2 w-full">
              <QrCode className="w-4 h-4 text-[#fef08a]" />
              <span className="text-white font-medium text-sm">Pending Wallet Handshake</span>
              <span className="ml-auto relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
            </div>
            <ConnectionTerminal sessionId={sessionId} />
            <p className="text-xs text-zinc-500 text-center font-light max-w-xs">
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
            className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-12 flex flex-col items-center gap-5 shadow-2xl text-center"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-[#fef08a]/20 blur-2xl rounded-full" />
              <RefreshCw className="w-12 h-12 text-[#fef08a] animate-spin relative z-10" />
            </div>
            <div>
              <h3 className="text-xl font-medium text-white">Awaiting ZKP Response</h3>
              <p className="text-sm text-zinc-400 mt-2">
                Verification request dispatched. Waiting for the worker&apos;s wallet to generate the proof.
              </p>
            </div>
            <div className="flex gap-1.5 mt-2">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#fef08a]/40 animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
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
            <div className="bg-[#0a0a0a] border border-emerald-500/30 rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none" />
              <div className="relative z-10 w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(34,197,94,0.2)]">
                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
              </div>
              <div className="relative z-10">
                <h2 className="text-3xl font-bold text-white uppercase tracking-widest">Accepted</h2>
                <p className="text-emerald-500/70 font-mono tracking-widest uppercase text-xs mt-1">ZKP Signature Verified</p>
              </div>
              <button onClick={handleReset} className="relative z-10 text-xs text-zinc-500 hover:text-white mt-2 transition-colors">
                Start a new verification →
              </button>
            </div>

            {/* Payload display */}
            {vcJson && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl p-5 shadow-xl">
                <div className="flex items-center gap-2 border-b border-zinc-800 pb-3 mb-3">
                  <FileJson className="w-4 h-4 text-[#fef08a]" />
                  <h3 className="text-white font-medium text-xs uppercase tracking-wide">Authorized Attestation Payload</h3>
                  <div className="ml-auto flex items-center gap-1.5 text-xs font-bold text-black bg-[#fef08a] px-3 py-1 rounded-full">
                    <ShieldCheck className="w-3 h-3" /> P2P Validated
                  </div>
                </div>
                <div className="bg-zinc-950 border border-zinc-900 rounded-xl max-h-72 overflow-y-auto p-4">
                  <pre className="text-[10px] text-[#fef08a] font-mono leading-relaxed whitespace-pre-wrap select-all">
                    {vcJson}
                  </pre>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Loading QR while session is being created ──────────────────────────── */}
      <AnimatePresence>
        {phase === "qr" && !sessionId && (
          <motion.div key="qr-loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex items-center justify-center gap-3 text-zinc-500 text-sm py-8">
            <RefreshCw className="w-4 h-4 animate-spin" /> Creating secure session...
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}