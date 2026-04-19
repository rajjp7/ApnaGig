"use client";
import { motion } from "framer-motion";
import { ShieldCheck, CheckCircle2, XCircle, MinusCircle } from "lucide-react";

type Signal = { label: string; points: number; status: string };

interface Props {
  score?: number;
  tier?: string;
  tier_label?: string;
  signals?: Signal[];
  loading?: boolean;
}

const TIER_STYLES: Record<string, string> = {
  high:   "text-green-700 border-green-200 bg-green-50",
  medium: "text-amber-800 border-amber-200 bg-amber-50",
  low:    "text-red-700 border-red-200 bg-red-50",
};

export default function TrustScoreRing({ score = 0, tier = "low", tier_label = "Low confidence", signals = [], loading = false }: Props) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  if (loading) return <div className="animate-pulse w-full h-64 bg-[#FAFAF9] border border-gray-200 rounded-[24px]" />;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center p-8 bg-white border border-gray-200 rounded-[24px] shadow-xl relative overflow-hidden gap-6"
    >
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#0D6E6E] opacity-[0.04] blur-[48px] rounded-full pointer-events-none" />

      <h2 className="text-[#6B7280] font-semibold uppercase tracking-wider text-xs self-start">Trust designation</h2>

      <div className="relative flex items-center justify-center w-40 h-40">
        <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 140 140">
          <circle className="text-gray-200 stroke-current" strokeWidth="4" cx="70" cy="70" r={radius} fill="transparent" />
          <motion.circle
            className="text-[#0D6E6E] stroke-current"
            strokeWidth="4"
            strokeLinecap="round"
            cx="70" cy="70" r={radius}
            fill="transparent"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <p className="text-5xl font-light text-[#1A1A2E] tracking-tighter">{score}</p>
          <p className="text-[#6B7280] text-xs mt-1">/ 100</p>
        </div>
      </div>

      <div className={`px-4 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-wider ${TIER_STYLES[tier] ?? TIER_STYLES.low}`}>
        {tier_label}
      </div>

      {signals.length > 0 && (
        <div className="w-full space-y-2.5 border-t border-gray-200 pt-6">
          {signals.map((s) => (
            <div key={s.label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-[#6B7280]">
                {s.status === "pass" ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                ) : s.status === "skip" ? (
                  <MinusCircle className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                )}
                {s.label}
              </div>
              <span className={s.status === "pass" ? "text-[#1A1A2E] font-medium" : "text-[#6B7280]"}>
                {s.status === "pass" ? `+${s.points}` : s.status === "skip" ? "—" : "+0"}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-[#FAFAF9] text-[#6B7280]">
        <ShieldCheck className="w-4 h-4 text-[#0D6E6E]" />
        <span className="text-xs font-medium">Cryptographic proof</span>
      </div>
    </motion.div>
  );
}
