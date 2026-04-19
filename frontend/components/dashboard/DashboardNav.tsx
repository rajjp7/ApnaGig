"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Cpu, QrCode, Building2, ShieldPlus, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { toast } from "sonner";

export default function DashboardNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const tabs = [
    { name: "Verify",      href: "/dashboard/verify",      icon: QrCode    },
    { name: "Trust Score", href: "/dashboard/trust-score", icon: Cpu       },
    { name: "Matches",     href: "/dashboard/matches",     icon: Building2 },
    { name: "Schemes",     href: "/dashboard/eshram",      icon: ShieldPlus },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/logout', { method: 'POST' });
      window.dispatchEvent(new Event('vault_updated'));
      toast.success("Logged out", { description: "All credentials cleared." });
      router.push('/');
    } catch {
      toast.error("Logout failed");
      setLoggingOut(false);
    }
  };

  return (
    <div className="w-full bg-white border-b border-gray-200 sticky top-20 z-40">
      <div className="container mx-auto px-4 md:px-12">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-3 mask-edge">
          {tabs.map((tab) => {
            const isActive = pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.name}
                href={tab.href}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 group",
                  isActive
                    ? "bg-[#0D6E6E]/10 text-[#0D6E6E] border border-[#0D6E6E]/20 font-bold"
                    : "text-[#6B7280] hover:bg-gray-50 border border-transparent hover:text-[#1A1A2E]"
                )}
              >
                <tab.icon className={cn("w-4 h-4", isActive ? "text-[#0D6E6E]" : "text-[#6B7280] group-hover:text-[#1A1A2E]")} />
                {tab.name}
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 text-red-400 hover:bg-red-50 hover:text-red-600 border border-transparent hover:border-red-100 disabled:opacity-50"
          >
            <LogOut className="w-4 h-4" />
            {loggingOut ? "Clearing..." : "Logout"}
          </button>
        </div>
      </div>
    </div>
  );
}
