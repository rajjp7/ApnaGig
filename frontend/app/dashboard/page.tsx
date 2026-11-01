import Link from "next/link";
import {
  QrCode,
  Cpu,
  Building2,
  ShieldPlus,
  Landmark,
  ChevronRight,
  BadgeCheck,
  Globe,
} from "lucide-react";

const actions = [
  {
    title: "Wallet credentials & QR scan",
    description: "View aggregated platform history and connect with institutional verifiers via QR scanner.",
    href: "/dashboard/credentials",
    icon: Globe,
  },
  {
    title: "Share proof safely",
    description: "Let a bank or employer verify you without oversharing personal details.",
    href: "/dashboard/verify",
    icon: QrCode,
  },
  {
    title: "GigCred certificate",
    description: "Export a selective task credential with an off-chain Ethereum (EIP-712) signature.",
    href: "/dashboard/gigcred",
    icon: BadgeCheck,
  },
  {
    title: "Trust score",
    description: "Understand how strong your profile looks to lenders and recruiters.",
    href: "/dashboard/trust-score",
    icon: Cpu,
  },
  {
    title: "Income & bank check",
    description: "Add income details or a statement to strengthen your profile.",
    href: "/dashboard/bank-verification",
    icon: Landmark,
  },
  {
    title: "Job matches",
    description: "See roles that fit when you are open to work.",
    href: "/dashboard/matches",
    icon: Building2,
  },
  {
    title: "Government schemes",
    description: "Explore schemes and rights that may apply to you.",
    href: "/dashboard/eshram",
    icon: ShieldPlus,
  },
];

export default function DashboardWorkspace() {
  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <header className="mb-10">
        <h1 className="text-3xl tracking-tight font-[800] text-[#1A1A2E] font-jakarta">Workspace</h1>
        <p className="text-[#6B7280] mt-2 text-sm font-medium max-w-xl">
          Everything you need to prove your gig work with dignity—pick a task below.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {actions.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex flex-col p-6 bg-white border border-gray-200 rounded-[24px] shadow-sm hover:border-[#0D6E6E]/30 hover:shadow-md transition-all text-left"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="p-3 rounded-xl bg-[#0D6E6E]/10 text-[#0D6E6E]">
                <item.icon className="w-6 h-6" />
              </div>
              <ChevronRight className="w-5 h-5 text-[#6B7280] group-hover:text-[#0D6E6E] transition-colors shrink-0" />
            </div>
            <h2 className="text-lg font-bold text-[#1A1A2E] font-jakarta mb-1">{item.title}</h2>
            <p className="text-sm text-[#6B7280] leading-relaxed">{item.description}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
