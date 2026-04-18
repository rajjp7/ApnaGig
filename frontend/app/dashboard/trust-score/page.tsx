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
              <Cpu className="w-8 h-8 text-[#6B7280]" /> AI Trust Engine
            </h1>
            <p className="text-zinc-500 mt-2 text-sm font-medium max-w-md">
              Our confidence engine assesses your linked data parameters to deliver an institutional-grade trust metric.
            </p>
          </header>

          <div className="p-8 bg-zinc-900 border border-zinc-800 rounded-3xl w-full">
            <h3 className="text-white text-sm font-medium mb-4 uppercase tracking-wider">Analysis Logs</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-4">
              &gt; Importing cross-platform history.<br />
              &gt; Evaluating standard deviations of delivery speed.<br />
              &gt; Constructing trust coefficient.<br /><br />
              <span className="text-white">Output Result:</span> {outputResult}
            </p>
            {!loading && confidence && (
              <p className="text-zinc-600 text-xs mt-4 border-t border-zinc-800 pt-4">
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
