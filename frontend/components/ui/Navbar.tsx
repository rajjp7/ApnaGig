"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, Cpu, Globe, QrCode, Sparkles, Building2, ShieldPlus, ChevronDown, User, Sun, Moon } from "lucide-react";
import { ApnaGigLogo } from "./Logo";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";

export default function Navbar() {
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  if (pathname.startsWith('/recruiter-dashboard')) return null;

  const features = [
    { name: "Aggregated Credentials", icon: Globe, href: "/dashboard/credentials" },
    { name: "Verification Session", icon: QrCode, href: "/dashboard/verify" },
    { name: "AI Trust Engine", icon: Cpu, href: "/dashboard/trust-score" },
    { name: "RAG Assistant", icon: Sparkles, href: "/dashboard/assistant" },
    { name: "Gov Schemes & Rights", icon: ShieldPlus, href: "/dashboard/eshram" },
    { name: "Blind Matches", icon: Building2, href: "/dashboard/matches" },
  ];

  return (
    <nav className="w-full border-b border-gray-200/60 dark:border-zinc-800/60 bg-[#FAFAF9]/90 dark:bg-[#0a0a0a]/90 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
      <div className="container max-w-[1440px] mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 flex items-center justify-center bg-[#0D6E6E] dark:bg-[#0D6E6E] rounded-sm group-hover:scale-95 transition-transform shadow-md overflow-hidden">
            <ApnaGigLogo size={28} className="text-white" />
          </div>
          <span className="font-[800] tracking-tight text-[#1A1A2E] dark:text-white text-2xl hidden md:block">
            Apna<span className="text-[#F5A623]">Gig</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold relative">
          <Link
            href="/dashboard"
            className={cn("transition-colors link-underline pb-1", pathname === "/dashboard" ? "text-[#0D6E6E] dark:text-[#F5A623]" : "text-[#6B7280] dark:text-zinc-400 hover:text-[#1A1A2E] dark:hover:text-white")}
          >
            Workspace
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button className={cn("flex items-center gap-1 transition-colors link-underline pb-1", pathname !== "/dashboard" && pathname.includes("/dashboard") ? "text-[#0D6E6E] dark:text-[#F5A623]" : "text-[#6B7280] dark:text-zinc-400 hover:text-[#1A1A2E] dark:hover:text-white")}>
              Modules <ChevronDown className="w-4 h-4 opacity-50" />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-1/2 -translate-x-1/2 pt-4 w-72"
                >
                  <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-zinc-800 rounded-[16px] shadow-2xl overflow-hidden p-2 grid gap-1">
                    {features.map((f) => (
                      <Link
                        key={f.name}
                        href={f.href}
                        onClick={() => setDropdownOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-semibold",
                          pathname === f.href
                            ? "bg-gray-50 dark:bg-zinc-800/50 text-[#1A1A2E] dark:text-white"
                            : "text-[#6B7280] dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-800/50 hover:text-[#1A1A2E] dark:hover:text-white"
                        )}
                      >
                        <f.icon className={cn("w-4 h-4", pathname === f.href ? "text-[#0D6E6E]" : "text-[#6B7280] dark:text-zinc-500")} />
                        <span>{f.name}</span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/settings"
            className={cn("transition-colors link-underline pb-1", pathname === "/settings" ? "text-[#0D6E6E] dark:text-[#F5A623]" : "text-[#6B7280] dark:text-zinc-400 hover:text-[#1A1A2E] dark:hover:text-white")}
          >
            Settings
          </Link>
        </div>

        {/* Actions */}
        {!isAuthPage && (
          <div className="flex items-center gap-4 text-sm font-semibold">
            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2.5 rounded-full border border-gray-200 dark:border-zinc-700 text-[#6B7280] dark:text-zinc-400 hover:text-[#1A1A2E] dark:hover:text-white hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors duration-300 relative"
              aria-label="Toggle Theme"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute left-2.5 top-2.5 h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </button>

            {pathname.includes('/dashboard') ? (
              <Link href="/dashboard/profile" className="flex items-center gap-2 px-5 py-2.5 bg-[#1A1A2E] dark:bg-zinc-800 text-white rounded-[8px] hover:bg-black dark:hover:bg-zinc-700 transition-colors text-xs tracking-wide uppercase shadow-soft">
                <User className="w-4 h-4 text-[#F5A623]" /> Identity Vault
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-[#6B7280] dark:text-zinc-400 hover:text-[#1A1A2E] dark:hover:text-white transition-colors hidden md:flex items-center gap-2">
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
                <Link href="/signup" className="px-6 py-3 bg-[#0D6E6E] text-white rounded-[8px] hover:bg-[#0a5252] shadow-card-hover transition-all flex items-center gap-2">
                  Initialize Vault
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
