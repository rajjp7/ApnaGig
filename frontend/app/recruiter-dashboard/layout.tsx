import Link from "next/link";
import { Building2, LogOut } from "lucide-react";
import { ApnaGigLogo } from "@/components/ui/Logo";

export default function RecruiterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAF9] w-full relative">
      <nav className="w-full border-b border-gray-200/60 bg-[#FAFAF9]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="container max-w-[1440px] mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center bg-[#0D6E6E] rounded-sm overflow-hidden">
              <ApnaGigLogo size={28} className="text-white" />
            </div>
            <span className="font-[800] tracking-tight text-[#1A1A2E] text-xl">Apna<span className="text-[#F5A623]">Gig</span> <span className="text-[#6B7280] font-medium text-base">ENTERPRISE</span></span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-[#FAFAF9] border border-gray-200 px-3 py-1.5 rounded-full">
              <Building2 className="w-4 h-4 text-[#6B7280]" />
              <span className="text-xs font-semibold text-[#1A1A2E]">Recruiter Session</span>
            </div>
            <Link href="/" className="text-[#6B7280] hover:text-[#1A1A2E] transition-colors flex items-center gap-2 text-sm font-medium">
              <LogOut className="w-4 h-4" /> End Session
            </Link>
          </div>
        </div>
      </nav>
      {children}
    </div>
  );
}
