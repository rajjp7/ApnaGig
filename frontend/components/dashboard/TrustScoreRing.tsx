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
  high:   "text-green-400 border-green-400/30 bg-green-400/10",
  medium: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
  low:    "text-red-400 border-red-400/30 bg-red-400/10",
};

export default function TrustScoreRing({ score = 0, tier = "low", tier_label = "Low confidence", signals = [], loading = false }: Props) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  if (loading) return <div className="animate-pulse w-full h-64 bg-zinc-900 rounded-3xl" />;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center p-8 bg-[#FAFAF9] border border-gray-200 rounded-3xl relative overflow-hidden"
    >
      <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-zinc-500 to-transparent opacity-20" />
      
      <h2 className="text-[#6B7280] font-medium uppercase tracking-wider text-xs mb-8">Trust Designation</h2>
      
      <div className="relative flex items-center justify-center w-40 h-40">
        <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 140 140">
          <circle className="text-zinc-900 stroke-current" strokeWidth="4" cx="70" cy="70" r={radius} fill="transparent" />
          <motion.circle
            className="text-[#1A1A2E] stroke-current"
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
          <p className="text-5xl font-light text-[#1A1A2E] tracking-tighter">
            {score}
          </p>
        </div>
      </div>
      
      <div className="mt-8 flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-[#FAFAF9]/50 text-[#6B7280]">
        <ShieldCheck className="w-4 h-4" />
        <span className="text-xs font-medium">Cryptographic Proof</span>
      </div>
    </motion.div>
  );
}
