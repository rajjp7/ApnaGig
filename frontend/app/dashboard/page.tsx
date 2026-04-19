import LowLiteracyToggle from "@/components/dashboard/LowLiteracyToggle";
import ActivityHeatmap from "@/components/dashboard/ActivityHeatmap";
import ProfileSummary from "@/components/dashboard/ProfileSummary";

export default function DashboardOverview() {
  /*
const features = [
    { name: "Aggregated Credentials", icon: Globe, href: "/dashboard/credentials", desc: "View multi-platform synced data streams and validated skills." },
    { name: "Verification Session", icon: QrCode, href: "/dashboard/verify", desc: "Issue zero-knowledge proofs securely." },
    { name: "AI Trust Engine", icon: Cpu, href: "/dashboard/trust-score", desc: "View your GenAI performance tiering." },
    { name: "RAG Assistant", icon: Sparkles, href: "/dashboard/assistant", desc: "Question your dataset interactively using NLP." },
    { name: "Bank Verification", icon: ShieldPlus, href: "/dashboard/bank-verification", desc: "Verify income via bank statement or manual entry to boost confidence score." }
  ];
  */
  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl tracking-tight font-[800] text-[#1A1A2E] font-jakarta">Workspace Overview</h1>
          <p className="text-[#6B7280] mt-2 text-sm font-medium">Your identity control center</p>
        </div>
        <div className="flex items-center gap-3">
          <LowLiteracyToggle />
        </div>
      </header>

      <section className="mb-8">
        <ProfileSummary />
      </section>

      <section className="mb-12">
        <h2 className="text-[11px] font-bold text-[#0D6E6E] mb-6 uppercase tracking-widest">Sync Activity</h2>
        <div className="bg-white border border-gray-200 rounded-[24px] p-6 lg:p-8 shadow-xl">
           <ActivityHeatmap />
        </div>
      </section>
    </main>
  );
}
