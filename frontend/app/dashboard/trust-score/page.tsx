import Link from 'next/link';
import { ArrowLeft, Cpu } from 'lucide-react';
import TrustScoreRing from "@/components/dashboard/TrustScoreRing";

export default function TrustScorePage() {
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
            <p className="text-[#6B7280] mt-2 text-sm font-medium max-w-md">Our Gemini LLM assesses your linked data parameters safely without bias to deliver an institutional-grade trust metric.</p>
          </header>

          <div className="p-8 bg-[#FAFAF9] border border-gray-200 rounded-3xl w-full">
            <h3 className="text-[#1A1A2E] text-sm font-medium mb-4 uppercase tracking-wider">Analysis Logs</h3>
            <p className="text-[#6B7280] text-sm leading-relaxed mb-4">
              &gt; Importing cross-platform history.<br/>
              &gt; Evaluating standard deviations of delivery speed.<br/>
              &gt; Constructing trust coefficient.<br/><br/>
              <span className="text-[#1A1A2E]">Output Result:</span> Based on historical nodes across platforms, the subject demonstrates top-tier delivery behaviors. Favorable risk profile calculated.
            </p>
          </div>
        </div>

        <TrustScoreRing score={88} />
      </div>
    </main>
  );
}
