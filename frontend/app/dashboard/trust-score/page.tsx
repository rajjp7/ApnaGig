"use client";
import Link from 'next/link';
import { ArrowLeft, Cpu } from 'lucide-react';
import TrustScoreRing from "@/components/dashboard/TrustScoreRing";
import { useIdentityData } from "@/lib/useIdentityData";

export default function TrustScorePage() {
  const { data, loading } = useIdentityData();
  const confidence = data?.confidence;

  const outputResult = !loading && confidence
    ? confidence.tier === "high"
      ? "Subject demonstrates exceptional cross-platform reliability. Top-tier trust profile confirmed."
      : confidence.tier === "medium"
      ? "Subject shows consistent platform engagement. Moderate trust profile established."
      : "Baseline identity signals verified. Financial verification pending for full trust activation."
    : "Computing...";

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-8 transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        <div>
          <header className="mb-8">
            <h1 className="text-3xl tracking-tight font-medium text-[#1A1A2E] flex items-center gap-3">
              <Cpu className="w-8 h-8 text-[#0D6E6E]" /> AI Trust Engine
            </h1>
            <p className="text-[#6B7280] mt-2 text-sm font-medium max-w-md">
              Our confidence engine assesses your linked data parameters to deliver an institutional-grade trust metric.
            </p>
          </header>

          <div className="p-8 bg-white border border-gray-200 rounded-[24px] w-full shadow-xl">
            <h3 className="text-[#0D6E6E] text-xs font-bold mb-4 uppercase tracking-widest">Analysis logs</h3>
            <p className="text-[#6B7280] text-sm leading-relaxed mb-4">
              &gt; Importing cross-platform history.<br />
              &gt; Evaluating standard deviations of delivery speed.<br />
              &gt; Constructing trust coefficient.<br /><br />
              <span className="text-[#1A1A2E] font-medium">Output result:</span> {outputResult}
            </p>
            {!loading && confidence && (
              <p className="text-[#6B7280] text-xs mt-4 border-t border-gray-200 pt-4">
                Score: {confidence.score} / {confidence.max_score} &nbsp;·&nbsp; Tier: {confidence.tier}
              </p>
            )}
          </div>
        </div>

        <TrustScoreRing
          score={confidence?.score ?? 0}
          tier={confidence?.tier ?? "low"}
          tier_label={confidence?.tier_label ?? "Low confidence"}
          signals={confidence?.signals ?? []}
          loading={loading}
        />
      </div>
    </main>
  );
}
