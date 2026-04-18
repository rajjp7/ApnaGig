"use client";

import { useIdentityData } from "@/lib/useIdentityData";
import { User, Phone, Database, CheckCircle2, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function ProfileSummary() {
  const { data } = useIdentityData();

  if (!data) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-[24px] p-6 lg:p-8 shadow-xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-green-500 opacity-[0.02] blur-[50px] rounded-full pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-6">
        <ShieldCheck className="w-6 h-6 text-green-400" />
        <h2 className="text-xl font-medium text-[#1A1A2E]">Local Identity Vault</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#FAFAF9]/50 border border-gray-200 rounded-2xl p-5 flex items-start gap-4">
          <div className="p-3 bg-[#FAFAF9] rounded-xl border border-gray-200">
             <User className="w-5 h-5 text-[#6B7280]" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] uppercase tracking-wider font-semibold mb-1">Worker Name</p>
            <p className="text-LG text-[#1A1A2E] font-medium">{data.name || "Self-Sovereign Identity"}</p>
          </div>
        </div>

        <div className="bg-[#FAFAF9]/50 border border-gray-200 rounded-2xl p-5 flex items-start gap-4">
          <div className="p-3 bg-[#FAFAF9] rounded-xl border border-gray-200">
             <Phone className="w-5 h-5 text-[#6B7280]" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] uppercase tracking-wider font-semibold mb-1">Mobile Contact</p>
            <p className="text-LG text-[#1A1A2E] font-medium">{data.settings?.phone || "Redacted"}</p>
          </div>
        </div>

        <div className="bg-[#FAFAF9]/50 border border-gray-200 rounded-2xl p-5 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-2">
            <Database className="w-4 h-4 text-green-400" />
            <p className="text-sm font-medium text-green-400">100% Device Storage</p>
          </div>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            All identity vectors, aggregated stats, and government bounds are verified and stored entirely within your browser's Local Storage APIs. Zero external persistence.
          </p>
        </div>
      </div>
      
      <div className="mt-6 pt-6 border-t border-gray-200/50 flex flex-wrap gap-2">
        <span className="text-xs text-[#6B7280] mr-2 flex items-center">Active Providers:</span>
        {Object.keys(data.platforms || {}).map((platform) => (
          <span key={platform} className="px-3 py-1 bg-[#FAFAF9] border border-gray-200 rounded-full text-xs font-semibold text-[#1A1A2E] uppercase tracking-wide flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-green-400" /> {platform}
          </span>
        ))}
        {Object.keys(data.platforms || {}).length === 0 && (
          <span className="text-xs text-[#6B7280] italic">No platforms bridged yet.</span>
        )}
      </div>
    </motion.div>
  );
}
