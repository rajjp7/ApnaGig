"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu, QrCode, Building2, ShieldPlus, BadgeCheck, Landmark, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DashboardNav() {
  const pathname = usePathname();

  const tabs = [
    { name: "Credentials (Scanner)", href: "/dashboard/credentials",       icon: Globe      },
    { name: "Institutional Verify", href: "/dashboard/verify",            icon: QrCode     },
    { name: "GigCred",              href: "/dashboard/gigcred",           icon: BadgeCheck },
    { name: "Trust Score",          href: "/dashboard/trust-score",       icon: Cpu        },
    { name: "Bank Verification",    href: "/dashboard/bank-verification", icon: Landmark   },
    { name: "Matches",              href: "/dashboard/matches",           icon: Building2  },
    { name: "Schemes",              href: "/dashboard/eshram",            icon: ShieldPlus },
  ];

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
        </div>
      </div>
    </div>
  );
}
