import Link from 'next/link';
import { Cpu, Globe, QrCode, Sparkles, Building2, ShieldPlus } from 'lucide-react';
import ConnectPlatformModal from "@/components/dashboard/ConnectPlatformModal";
import OpenToWorkToggle from "@/components/dashboard/OpenToWorkToggle";
import LowLiteracyToggle from "@/components/dashboard/LowLiteracyToggle";
import ActivityHeatmap from "@/components/dashboard/ActivityHeatmap";

export default function DashboardOverview() {
  const features = [
    { name: "Aggregated Credentials", icon: Globe, href: "/dashboard/credentials", desc: "View multi-platform synced data streams and validated skills." },
    { name: "Verification Session", icon: QrCode, href: "/dashboard/verify", desc: "Issue zero-knowledge proofs securely." },
    { name: "AI Trust Engine", icon: Cpu, href: "/dashboard/trust-score", desc: "View your GenAI performance tiering." },
    { name: "RAG Assistant", icon: Sparkles, href: "/dashboard/assistant", desc: "Question your dataset interactively using NLP." },
    { name: "Bank Verification", icon: ShieldPlus, href: "/dashboard/bank-verification", desc: "Verify income via bank statement or manual entry to boost confidence score." }
  ];

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-3xl tracking-tight font-medium text-white">Main Workspace</h1>
          <p className="text-zinc-500 mt-2 text-sm font-medium">Identity Control Center</p>
        </div>
        <div className="flex items-center gap-3">
          <LowLiteracyToggle />
          <ConnectPlatformModal />
        </div>
      </header>

      <section className="mb-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <OpenToWorkToggle />
        <ActivityHeatmap />
      </section>

      <section>
        <h2 className="text-xs font-semibold text-zinc-500 mb-6 uppercase tracking-wider">Available Modules</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(f => (
            <Link key={f.name} href={f.href} className="p-8 bg-[#0a0a0a] border border-zinc-800/80 rounded-[2rem] hover:border-[#fef08a]/30 shadow-xl transition-colors duration-500 group flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#fef08a] opacity-[0.02] blur-[30px] rounded-full pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-700" />
              <div className="w-12 h-12 rounded-full bg-[#fef08a]/5 border border-[#fef08a]/20 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform duration-500 relative z-10">
                <f.icon className="w-5 h-5 text-[#fef08a] group-hover:drop-shadow-[0_0_8px_rgba(254,240,138,0.5)] transition-all" />
              </div>
              <h3 className="text-lg font-medium text-white relative z-10">{f.name}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed relative z-10">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
