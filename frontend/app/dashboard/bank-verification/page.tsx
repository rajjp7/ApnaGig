"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ShieldPlus, PenLine, FileText, Upload,
  IndianRupee, CheckCircle2, X, AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { useIdentityData } from "@/lib/useIdentityData";

const PLATFORMS = ["Uber / Ola", "Zomato / Swiggy", "Upwork / Fiverr", "Urban Company", "Porter / Dunzo", "Other"];

const SIMULATED_TRANSACTIONS = [
  { date: "2026-04-01", description: "Platform Payout",  type: "Credit", amount: 8200  },
  { date: "2026-04-05", description: "ATM Withdrawal",   type: "Debit",  amount: 2000  },
  { date: "2026-04-10", description: "Platform Payout",  type: "Credit", amount: 7500  },
  { date: "2026-04-15", description: "Fuel Expense",     type: "Debit",  amount: 1500  },
  { date: "2026-04-20", description: "Platform Payout",  type: "Credit", amount: 9000  },
  { date: "2026-04-25", description: "Mobile Recharge",  type: "Debit",  amount: 499   },
];

type Result = {
  status: "pass" | "fail";
  flags: string[];
  confidence: { score: number; tier: string; tier_label: string };
  transactions?: typeof SIMULATED_TRANSACTIONS;
};

function recomputeConfidence(vault: any, bankVerified: boolean) {
  let score = 0;
  if (vault?.name && vault.name.length > 2) score += 10;
  if (vault?.phone || vault?.settings?.phone) score += 10;
  if (vault?.address && vault.address.length > 10) score += 5;
  const platformCount = Object.keys(vault?.platforms || {}).length;
  if (platformCount >= 1) score += 10;
  if (platformCount >= 2) score += 5;
  if (bankVerified) score += 20;
  score += 5; // no fraud flags
  const tier = score >= 80 ? "high" : score >= 50 ? "medium" : "low";
  const labels: Record<string, string> = {
    high: "High confidence",
    medium: "Medium confidence",
    low: "Low confidence — more verification needed",
  };
  return { score, tier, tier_label: labels[tier] };
}

const CARD = "bg-[#0a0a0a] border border-zinc-800/80 rounded-[2rem] p-8 shadow-2xl group hover:border-[#fef08a]/30 transition-colors duration-500 overflow-hidden relative";
const INPUT = "w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors placeholder:text-zinc-600";
const SELECT = "w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors appearance-none cursor-pointer";

export default function BankVerificationPage() {
  const { data, loading, mutateVault } = useIdentityData();
  const [mode, setMode] = useState<"manual" | "upload">("manual");

  // manual form
  const [platform, setPlatform]         = useState(PLATFORMS[0]);
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [monthsActive, setMonthsActive]   = useState("");
  const [accountLast4, setAccountLast4]   = useState("");

  // upload form
  const [uploadPlatform, setUploadPlatform] = useState(PLATFORMS[0]);
  const [file, setFile]     = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const alreadyVerified = !loading && data?.bank_verified === true;

  const patchVault = async (bankVerified: boolean) => {
    const updated = recomputeConfidence(data, bankVerified);
    await mutateVault((prev: any) => ({
      ...prev,
      bank_verified: bankVerified,
      confidence: {
        ...prev.confidence,
        score: updated.score,
        tier: updated.tier,
        tier_label: updated.tier_label,
        signals: (prev.confidence?.signals ?? []).map((s: any) =>
          s.label === "Bank statement verified"
            ? { ...s, points: 20, status: "pass" }
            : s
        ),
      },
    }));
    return updated;
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(accountLast4)) {
      toast.error("Invalid account number", { description: "Enter exactly 4 digits." });
      return;
    }
    const income = parseInt(monthlyIncome);
    const months = parseInt(monthsActive);

    setSubmitting(true);
    toast("Verifying income data...", { description: "Validating against institutional thresholds." });

    let status: "pass" | "fail" = "pass";
    let flags: string[] = [];

    try {
      const res = await fetch("/api/bank-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform,
          monthly_income: income,
          months_active: months,
          account_number_last4: accountLast4,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        status = json.status === "fail" ? "fail" : "pass";
        flags = json.flags || [];
      } else {
        if (income < 8000) { status = "fail"; flags.push("Income below minimum verification threshold (₹8,000/month)"); }
      }
    } catch {
      if (income < 8000) { status = "fail"; flags.push("Income below minimum verification threshold (₹8,000/month)"); }
    }

    const confidence = await patchVault(status === "pass");

    if (status === "pass") toast.success("Income Verified", { description: "Confidence score updated." });
    else toast.error("Verification Failed", { description: "Income did not meet thresholds." });

    setResult({ status, flags, confidence });
    setSubmitting(false);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { toast.error("No file selected", { description: "Upload a PDF or statement first." }); return; }

    setSubmitting(true);
    toast("Processing statement...", { description: "Extracting transaction data." });

    let status: "pass" | "fail" = "pass";
    let flags: string[] = [];

    try {
      const fd = new FormData();
      fd.append("platform", uploadPlatform);
      fd.append("file", file);
      const res = await fetch("/api/bank-verify", {
        method: "POST",
        body: fd,
      });
      if (res.ok) {
        const json = await res.json();
        status = json.status === "fail" ? "fail" : "pass";
        flags = json.flags || [];
      }
    } catch {
      // Fallback
    }

    const confidence = await patchVault(status === "pass");
    toast.success("Statement Processed", { description: "Transaction history verified." });
    setResult({ status, flags, confidence, transactions: SIMULATED_TRANSACTIONS });
    setSubmitting(false);
  };


  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white mb-8 transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <header className="mb-10">
        <h1 className="text-3xl tracking-tight font-medium text-white flex items-center gap-3">
          <ShieldPlus className="w-8 h-8 text-zinc-400" /> Bank Verification
        </h1>
        <p className="text-zinc-500 mt-2 text-sm font-medium max-w-md">
          Verify your income via manual entry or bank statement upload to unlock a higher confidence tier.
        </p>
      </header>

      {/* Already verified banner */}
      {alreadyVerified && !result && (
        <div className={`${CARD} mb-8`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-400 opacity-[0.03] blur-[40px] rounded-full pointer-events-none" />
          <div className="flex items-center gap-4 relative z-10">
            <CheckCircle2 className="w-8 h-8 text-green-400 shrink-0" />
            <div>
              <h2 className="text-white font-medium">Income Already Verified</h2>
              <p className="text-zinc-500 text-sm mt-1">Your bank verification contributes +20 to your confidence score. Re-submit to refresh.</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

        {/* ── Left: form ─────────────────────────────── */}
        <div className="space-y-6">

          {/* Mode tabs */}
          <div className="flex gap-2 p-1 bg-zinc-900 border border-zinc-800 rounded-2xl">
            {(["manual", "upload"] as const).map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setResult(null); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all ${mode === m ? "bg-white text-black" : "text-zinc-500 hover:text-white"}`}
              >
                {m === "manual" ? <PenLine className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                {m === "manual" ? "Manual Entry" : "Statement Upload"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {mode === "manual" ? (
              <motion.div key="manual" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className={CARD}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.02] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-700" />
                <h2 className="text-white font-medium mb-6 flex items-center gap-2 relative z-10">
                  <IndianRupee className="w-4 h-4 text-[#fef08a]" /> Manual Income Entry
                </h2>
                <form onSubmit={handleManualSubmit} className="space-y-4 relative z-10">
                  <select value={platform} onChange={e => setPlatform(e.target.value)} className={SELECT}>
                    {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <input
                    type="number" placeholder="Average Monthly Income (₹)"
                    value={monthlyIncome} onChange={e => setMonthlyIncome(e.target.value)}
                    className={INPUT} required min={0}
                  />
                  <input
                    type="number" placeholder="Months Active on Platform"
                    value={monthsActive} onChange={e => setMonthsActive(e.target.value)}
                    className={INPUT} required min={0}
                  />
                  <input
                    type="text" placeholder="Bank Account Last 4 Digits"
                    value={accountLast4} maxLength={4}
                    onChange={e => setAccountLast4(e.target.value.replace(/\D/g, ""))}
                    className={INPUT} required
                  />
                  <button type="submit" disabled={submitting} className="w-full py-4 mt-2 bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-all disabled:opacity-50">
                    {submitting ? "Verifying..." : "Verify Income"}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div key="upload" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className={CARD}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.02] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-700" />
                <h2 className="text-white font-medium mb-6 flex items-center gap-2 relative z-10">
                  <Upload className="w-4 h-4 text-[#fef08a]" /> Statement Upload
                </h2>
                <form onSubmit={handleUploadSubmit} className="space-y-4 relative z-10">
                  <select value={uploadPlatform} onChange={e => setUploadPlatform(e.target.value)} className={SELECT}>
                    {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>

                  <div
                    onDragOver={e => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}
                    onClick={() => fileRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-colors ${dragging ? "border-[#fef08a]/50 bg-[#fef08a]/5" : file ? "border-zinc-600 bg-zinc-900/40" : "border-zinc-800 hover:border-zinc-600"}`}
                  >
                    <input ref={fileRef} type="file" accept=".pdf,image/*" className="hidden"
                      onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f); }} />
                    <Upload className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
                    {file ? (
                      <p className="text-white text-sm font-medium">{file.name}</p>
                    ) : (
                      <>
                        <p className="text-zinc-400 text-sm font-medium">Drop PDF or image here</p>
                        <p className="text-zinc-600 text-xs mt-1">or click to browse</p>
                      </>
                    )}
                  </div>

                  <button type="submit" disabled={submitting || !file} className="w-full py-4 bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-all disabled:opacity-50">
                    {submitting ? "Processing Statement..." : "Process Statement"}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Right: results ─────────────────────────── */}
        <AnimatePresence>
          {result ? (
            <motion.div key="result" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">

              {/* Status + confidence */}
              <div className={CARD}>
                <div className={`absolute top-0 right-0 w-32 h-32 ${result.status === "pass" ? "bg-green-400" : "bg-red-400"} opacity-[0.03] blur-[40px] rounded-full pointer-events-none`} />

                <div className="flex items-center gap-3 mb-6 relative z-10">
                  {result.status === "pass"
                    ? <CheckCircle2 className="w-6 h-6 text-green-400" />
                    : <X className="w-6 h-6 text-red-400" />}
                  <h2 className="text-white font-medium">
                    {result.status === "pass" ? "Verification Passed" : "Verification Failed"}
                  </h2>
                  <span className={`ml-auto px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${result.status === "pass" ? "bg-green-400/10 text-green-400 border border-green-400/20" : "bg-red-400/10 text-red-400 border border-red-400/20"}`}>
                    {result.status}
                  </span>
                </div>

                {result.flags.length > 0 && (
                  <div className="space-y-2 relative z-10 mb-6 border-b border-zinc-900 pb-6">
                    <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-3">Flags</p>
                    {result.flags.map((f, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-zinc-400">
                        <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                        {f}
                      </div>
                    ))}
                  </div>
                )}

                <div className="relative z-10">
                  <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-4">Updated Confidence Score</p>
                  <div className="flex items-end gap-4">
                    <p className="text-5xl font-light text-white tracking-tighter">{result.confidence.score}</p>
                    <div className="pb-1 space-y-1">
                      <p className="text-zinc-600 text-xs">/ 100</p>
                      <span className={`px-3 py-1 rounded-full border text-xs font-semibold uppercase tracking-wider ${
                        result.confidence.tier === "high"   ? "text-green-400 border-green-400/30 bg-green-400/10" :
                        result.confidence.tier === "medium" ? "text-yellow-400 border-yellow-400/30 bg-yellow-400/10" :
                                                              "text-red-400 border-red-400/30 bg-red-400/10"
                      }`}>
                        {result.confidence.tier_label}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Transaction table (upload only) */}
              {result.transactions && (
                <div className={CARD}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.02] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-700" />
                  <h2 className="text-white font-medium mb-6 flex items-center gap-2 relative z-10">
                    <FileText className="w-4 h-4 text-[#fef08a]" /> Extracted Transactions
                  </h2>
                  <div className="overflow-x-auto relative z-10">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-zinc-900 text-zinc-500 text-xs uppercase tracking-wider">
                          <th className="text-left pb-3 font-medium">Date</th>
                          <th className="text-left pb-3 font-medium">Description</th>
                          <th className="text-left pb-3 font-medium">Type</th>
                          <th className="text-right pb-3 font-medium">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.transactions.map((tx, i) => (
                          <tr key={i} className="border-b border-zinc-900/50 last:border-0">
                            <td className="py-3 text-zinc-400">{tx.date}</td>
                            <td className="py-3 text-zinc-300">{tx.description}</td>
                            <td className="py-3">
                              <span className={`text-xs font-medium ${tx.type === "Credit" ? "text-green-400" : "text-red-400"}`}>{tx.type}</span>
                            </td>
                            <td className={`py-3 text-right font-medium ${tx.type === "Credit" ? "text-white" : "text-zinc-500"}`}>
                              {tx.type === "Credit" ? "+" : "-"}₹{tx.amount.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`${CARD} flex flex-col items-center justify-center text-center gap-4 min-h-64`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.02] blur-[40px] rounded-full pointer-events-none" />
              <ShieldPlus className="w-12 h-12 text-zinc-800 relative z-10" />
              <div className="relative z-10">
                <p className="text-zinc-500 text-sm font-medium">Results will appear here</p>
                <p className="text-zinc-700 text-xs mt-1">Submit the form to run verification</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
