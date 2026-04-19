"use client";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Landmark, PenLine, FileText, Upload, IndianRupee,
  CheckCircle2, XCircle, AlertTriangle, RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { useIdentityData } from "@/lib/useIdentityData";

const PLATFORMS = ["Uber / Ola", "Zomato / Swiggy", "Upwork / Fiverr", "Urban Company", "Porter / Dunzo", "Other"];

const INPUT  = "w-full p-3.5 bg-white border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#0D6E6E] transition-colors placeholder:text-[#6B7280] text-sm";
const SELECT = "w-full p-3.5 bg-white border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#0D6E6E] transition-colors appearance-none cursor-pointer text-sm";

function recomputeConfidence(vault: any, bankScore: number) {
  let score = 0;
  if (vault?.name && vault.name.length > 2) score += 10;
  if (vault?.phone || vault?.settings?.phone) score += 10;
  if (vault?.address && vault.address.length > 10) score += 5;
  const platformCount = Object.keys(vault?.platforms || {}).length;
  if (platformCount >= 1) score += 10;
  if (platformCount >= 2) score += 5;
  score += bankScore;
  score += 5;
  const tier = score >= 80 ? "high" : score >= 50 ? "medium" : "low";
  const labels: Record<string, string> = {
    high: "High confidence",
    medium: "Medium confidence",
    low: "Low confidence — more verification needed",
  };
  return { score, tier, tier_label: labels[tier] };
}

export default function BankCredentialCard() {
  const { data, loading, mutateVault } = useIdentityData();
  const [mode, setMode]       = useState<"manual" | "upload">("manual");
  const [expanded, setExpanded] = useState(false);

  // manual
  const [platform, setPlatform]           = useState(PLATFORMS[0]);
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [monthsActive, setMonthsActive]   = useState("");
  const [accountLast4, setAccountLast4]   = useState("");

  // upload
  const [uploadPlatform, setUploadPlatform] = useState(PLATFORMS[0]);
  const [file, setFile]     = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [submitting, setSubmitting] = useState(false);
  const [justVerified, setJustVerified] = useState(false);

  if (loading || !data) return null;

  const verified     = data?.bank_verified === true || justVerified;
  const bankScore    = data?.bank_score ?? 0;
  const bankIncome   = data?.bank_monthly_income ?? 0;
  const bankCV       = data?.bank_income_cv ?? null;
  const bankMonths   = data?.bank_months_analyzed ?? null;

  const patchVault = async (bankScore: number, bankIncome: number, verified: boolean, cv?: number | null, months?: number | null) => {
    const updated = recomputeConfidence(data, bankScore);
    await mutateVault((prev: any) => ({
      ...prev,
      bank_verified: verified,
      bank_score: bankScore,
      bank_monthly_income: bankIncome,
      bank_income_cv: cv ?? prev.bank_income_cv,
      bank_months_analyzed: months ?? prev.bank_months_analyzed,
      confidence: {
        ...prev.confidence,
        score: updated.score,
        tier: updated.tier,
        tier_label: updated.tier_label,
        signals: (prev.confidence?.signals ?? []).map((s: any) =>
          s.label === "Bank statement verified"
            ? { ...s, points: bankScore, status: verified ? "pass" : "fail" }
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
    setSubmitting(true);
    toast("Verifying income data...", { description: "Validating against institutional thresholds." });
    try {
      const res = await fetch('/api/bank-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, monthly_income: monthlyIncome, months_active: monthsActive, account_number_last4: accountLast4 }),
      });
      const api = await res.json();
      await patchVault(api.bank_score, api.monthly_income_extracted, api.status === "pass", null, null);

      if (api.status === "pass") {
        toast.success("Bank Credential Issued", { description: `₹${api.monthly_income_extracted.toLocaleString()}/month verified.` });
        setJustVerified(true);
        setExpanded(false);
      } else {
        toast.error("Verification Failed", { description: api.flags?.[0] ?? "Income did not meet thresholds." });
      }
    } catch {
      toast.error("Request failed");
    }
    setSubmitting(false);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { toast.error("No file selected"); return; }
    setSubmitting(true);
    toast("Processing statement...", { description: "Extracting transaction data." });
    try {
      const form = new FormData();
      form.append('platform', uploadPlatform);
      form.append('file', file);
      const res = await fetch('/api/bank-verify', { method: 'POST', body: form });
      const api = await res.json();
      await patchVault(api.bank_score, api.monthly_income_extracted, true, api.income_variability_cv, api.months_analyzed);
      toast.success("Bank Credential Issued", { description: `₹${api.monthly_income_extracted.toLocaleString()}/month extracted across ${api.months_analyzed} months.` });
      setJustVerified(true);
      setExpanded(false);
      setFile(null);
    } catch {
      toast.error("Request failed");
    }
    setSubmitting(false);
  };

  // ── Verified state ────────────────────────────────────────────
  if (verified && !expanded) {
    return (
      <div className="mt-8 bg-[#FAFAF9] border border-gray-200 rounded-3xl p-8 shadow-xl hover:border-gray-300 transition-colors">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xl tracking-tight font-medium text-[#1A1A2E] flex items-center gap-2">
            <Landmark className="w-5 h-5 text-[#6B7280]" /> Bank Credential
          </h3>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-green-50 text-green-600 border border-green-200 flex items-center gap-1.5 uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
            <button
              onClick={() => setExpanded(true)}
              className="p-2 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors text-[#6B7280]"
              title="Re-verify"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between border-b border-gray-100 pb-4">
            <span className="text-[#6B7280] text-sm flex items-center gap-2 font-medium">
              <IndianRupee className="w-4 h-4" /> Avg Monthly Income
            </span>
            <span className="text-[#1A1A2E] text-sm font-semibold">₹{bankIncome.toLocaleString()}</span>
          </div>
          {bankMonths && (
            <div className="flex justify-between border-b border-gray-100 pb-4">
              <span className="text-[#6B7280] text-sm font-medium">Months Analyzed</span>
              <span className="text-[#1A1A2E] text-sm font-medium">{bankMonths}</span>
            </div>
          )}
          {bankCV !== null && (
            <div className="flex justify-between border-b border-gray-100 pb-4">
              <span className="text-[#6B7280] text-sm font-medium">Income Variability (CV)</span>
              <span className={`text-sm font-medium ${bankCV < 0.05 || bankCV > 0.6 ? "text-amber-500" : "text-green-600"}`}>
                {(bankCV * 100).toFixed(1)}% {bankCV < 0.05 || bankCV > 0.6 ? "⚠" : "✓"}
              </span>
            </div>
          )}
          <div className="flex justify-between border-b border-gray-100 pb-4">
            <span className="text-[#6B7280] text-sm font-medium">Trust Score Contribution</span>
            <span className="text-[#0D6E6E] text-sm font-semibold">+{bankScore} pts</span>
          </div>
          <div className="flex justify-between pb-2">
            <span className="text-[#6B7280] text-sm font-medium">Confidence Tier</span>
            <span className={`text-sm font-semibold ${
              bankScore >= 20 ? "text-green-600" : bankScore >= 15 ? "text-yellow-600" : "text-red-500"
            }`}>
              {bankScore >= 20 ? "High" : bankScore >= 15 ? "Medium" : "Low"}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ── Unverified / form state ───────────────────────────────────
  return (
    <div className="mt-8 bg-[#FAFAF9] border border-dashed border-gray-300 rounded-3xl p-8 shadow-sm">
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
            <Landmark className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h3 className="text-[#1A1A2E] font-medium text-base">Bank Credential</h3>
            <p className="text-[#6B7280] text-xs mt-0.5">Not verified — add details to generate credential</p>
          </div>
        </div>
        <span className="px-3 py-1 text-xs font-bold rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex items-center gap-1.5 uppercase tracking-wider">
          <XCircle className="w-3 h-3" /> Missing
        </span>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-2 p-1 bg-white border border-gray-200 rounded-2xl mb-6">
        {(["manual", "upload"] as const).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
              mode === m
                ? "bg-[#1A1A2E] text-white"
                : "text-[#6B7280] hover:text-[#1A1A2E]"
            }`}
          >
            {m === "manual" ? <PenLine className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
            {m === "manual" ? "Manual Entry" : "Upload Statement"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {mode === "manual" ? (
          <motion.form
            key="manual"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            onSubmit={handleManualSubmit}
            className="space-y-3"
          >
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
            <div className="pt-1 text-xs text-[#6B7280] flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
              Income under ₹8,000/month will not pass verification.
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 mt-1 bg-[#1A1A2E] text-white font-semibold rounded-xl hover:bg-[#0D6E6E] transition-colors disabled:opacity-50 text-sm"
            >
              {submitting ? "Verifying..." : "Generate Bank Credential"}
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="upload"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            onSubmit={handleUploadSubmit}
            className="space-y-3"
          >
            <select value={uploadPlatform} onChange={e => setUploadPlatform(e.target.value)} className={SELECT}>
              {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>

            <div
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
                dragging
                  ? "border-[#0D6E6E] bg-[#0D6E6E]/5"
                  : file
                  ? "border-gray-300 bg-white"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input ref={fileRef} type="file" accept=".pdf,image/*" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f); }} />
              <Upload className="w-6 h-6 text-[#6B7280] mx-auto mb-2" />
              {file ? (
                <p className="text-[#1A1A2E] text-sm font-medium">{file.name}</p>
              ) : (
                <>
                  <p className="text-[#6B7280] text-sm font-medium">Drop PDF or image here</p>
                  <p className="text-[#9CA3AF] text-xs mt-1">or click to browse</p>
                </>
              )}
            </div>

            <div className="text-xs text-[#6B7280] flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
              Missing months will be filled with estimated averages.
            </div>

            <button
              type="submit"
              disabled={submitting || !file}
              className="w-full py-3 bg-[#1A1A2E] text-white font-semibold rounded-xl hover:bg-[#0D6E6E] transition-colors disabled:opacity-50 text-sm"
            >
              {submitting ? "Processing Statement..." : "Generate Bank Credential"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {verified && (
        <button
          onClick={() => setExpanded(false)}
          className="mt-3 w-full py-2 text-sm text-[#6B7280] hover:text-[#1A1A2E] transition-colors"
        >
          Cancel
        </button>
      )}
    </div>
  );
}
