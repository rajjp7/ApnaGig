import LowLiteracyToggle from "@/components/dashboard/LowLiteracyToggle";
import ActivityHeatmap from "@/components/dashboard/ActivityHeatmap";
import ProfileSummary from "@/components/dashboard/ProfileSummary";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function DashboardOverviewPage() {
  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-8 transition-colors text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to workspace
      </Link>

      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl tracking-tight font-[800] text-[#1A1A2E] font-jakarta">Overview</h1>
          <p className="text-[#6B7280] mt-2 text-sm font-medium">
            Your snapshot—name, phone, linked apps, and recent activity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <LowLiteracyToggle />
        </div>
      </header>

      <section className="mb-8">
        <ProfileSummary />
      </section>

      <section className="mb-12">
        <h2 className="text-[11px] font-bold text-[#0D6E6E] mb-6 uppercase tracking-widest">Sync activity</h2>
        <div className="bg-white border border-gray-200 rounded-[24px] p-6 lg:p-8 shadow-xl">
          <ActivityHeatmap />
        </div>
      </section>
    </main>
  );
}
