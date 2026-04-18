import Link from 'next/link';
import { ArrowLeft, Globe } from 'lucide-react';
import IdentityNode from "@/components/dashboard/IdentityNode";
import GraphAnalytics from "@/components/dashboard/GraphAnalytics";
import PlatformMetrics from "@/components/dashboard/PlatformMetrics";

export default function CredentialsPage() {
  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white mb-8 transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <header className="mb-10">
        <h1 className="text-3xl tracking-tight font-medium text-white flex items-center gap-3">
          <Globe className="w-8 h-8 text-zinc-400" /> Aggregated Credentials
        </h1>
        <p className="text-zinc-500 mt-2 text-sm font-medium">Live data synced from your linked institutional nodes.</p>
      </header>

      <IdentityNode />
      <PlatformMetrics />
      <GraphAnalytics />
    </main>
  );
}
