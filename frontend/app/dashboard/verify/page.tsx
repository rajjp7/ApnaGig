import Link from 'next/link';
import { ArrowLeft, QrCode } from 'lucide-react';
import QRZKPGenerator from "@/components/dashboard/QRZKPGenerator";

export default function VerifyPage() {
  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-8 transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="flex flex-col items-center gap-12">
        <div className="text-center max-w-2xl">
          <header className="mb-8">
            <h1 className="text-3xl tracking-tight font-medium text-[#1A1A2E] flex items-center justify-center gap-3">
              <QrCode className="w-8 h-8 text-[#0D6E6E]" /> Institutional Verification
            </h1>
          </header>
        </div>
        <QRZKPGenerator />
      </div>
    </main>
  );
}
