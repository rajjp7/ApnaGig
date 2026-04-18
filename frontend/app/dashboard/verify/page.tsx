import Link from 'next/link';
import { ArrowLeft, QrCode } from 'lucide-react';
import QRZKPGenerator from "@/components/dashboard/QRZKPGenerator";

export default function VerifyPage() {
  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white mb-8 transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        <div>
          <header className="mb-8">
            <h1 className="text-3xl tracking-tight font-medium text-white flex items-center gap-3">
              <QrCode className="w-8 h-8 text-zinc-400" /> Institutional Verification
            </h1>
            <p className="text-zinc-500 mt-4 text-sm font-medium leading-relaxed max-w-md">
              Generate a single-use token that external parties can scan. A decentralized proof algorithm validates your thresholds without exposing your raw data metrics.
            </p>
          </header>

          <ul className="space-y-4 mt-8">
            <li className="flex items-center gap-3 text-sm text-zinc-400">
              <div className="w-2 h-2 rounded-full bg-white" /> Zero PII Transmitted
            </li>
            <li className="flex items-center gap-3 text-sm text-zinc-400">
              <div className="w-2 h-2 rounded-full bg-white" /> 10-minute expiry
            </li>
            <li className="flex items-center gap-3 text-sm text-zinc-400">
              <div className="w-2 h-2 rounded-full bg-white" /> Follows settings visibility bounds
            </li>
          </ul>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl">
          <QRZKPGenerator />
        </div>
      </div>
    </main>
  );
}
