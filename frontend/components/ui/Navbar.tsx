"use client";
import Link from "next/link";
<<<<<<< HEAD
import { usePathname, useRouter } from "next/navigation";
import { LogIn, LogOut, User, ChevronDown, LayoutGrid, Globe } from "lucide-react";
=======
import { usePathname } from "next/navigation";
import { LogIn, User, ChevronDown, LayoutGrid, Globe, Newspaper } from "lucide-react";
>>>>>>> 90b110912d704b1b42b1bccc0dfe208d3c081e11
import { ApnaGigLogo } from "./Logo";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  if (pathname.startsWith("/recruiter-dashboard")) return null;

  const inWorkspace = pathname.startsWith("/dashboard");
  const inMyProfile =
    pathname.startsWith("/dashboard/overview") || pathname.startsWith("/dashboard/credentials");

  const myProfileLinks = [
    { name: "Overview", href: "/dashboard/overview", icon: LayoutGrid },
    { name: "Credentials", href: "/dashboard/credentials", icon: Globe },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/logout', { method: 'POST' });
    } catch { /* best-effort */ }
    window.dispatchEvent(new Event('vault_updated'));
    router.push("/login");
  };

  return (
    <nav className="w-full border-b border-gray-200/60 bg-[#FAFAF9]/90 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
      <div className="container max-w-[1440px] mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-12 h-12 flex items-center justify-center bg-transparent border-2 border-[#0D6E6E] rounded-xl group-hover:scale-95 transition-transform shadow-sm overflow-hidden">
            <ApnaGigLogo size={36} />
          </div>
          <span className="font-[800] tracking-tight text-[#1A1A2E] text-2xl hidden md:block">
            Apna<span className="text-[#F5A623]">Gig</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-semibold relative">
          <Link
            href="/dashboard/verify"
            className={cn(
              "transition-colors link-underline pb-1",
              inWorkspace ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
            )}
          >
            Workspace
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setProfileOpen(true)}
            onMouseLeave={() => setProfileOpen(false)}
          >
            <button
              type="button"
              className={cn(
                "flex items-center gap-1 transition-colors link-underline pb-1",
                inMyProfile ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
              )}
            >
              My profile <ChevronDown className="w-4 h-4 opacity-50" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-1/2 -translate-x-1/2 pt-4 w-72"
                >
                  <div className="bg-white border border-gray-200 rounded-[16px] shadow-2xl overflow-hidden p-2 grid gap-1">
                    {myProfileLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setProfileOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-semibold",
                          pathname === item.href || pathname.startsWith(item.href + "/")
                            ? "bg-gray-50 text-[#1A1A2E]"
                            : "text-[#6B7280] hover:bg-gray-50 hover:text-[#1A1A2E]"
                        )}
                      >
                        <item.icon
                          className={cn(
                            "w-4 h-4",
                            pathname === item.href || pathname.startsWith(item.href + "/")
                              ? "text-[#0D6E6E]"
                              : "text-[#6B7280]"
                          )}
                        />
                        <span>{item.name}</span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/how-it-works"
            className={cn(
              "transition-colors link-underline pb-1",
              pathname === "/how-it-works" ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
            )}
          >
            How it works
          </Link>

          <Link
            href="/news"
            className={cn(
              "transition-colors link-underline pb-1",
              pathname === "/news" ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
            )}
          >
            News
          </Link>

          <Link
            href="/settings"
            className={cn(
              "transition-colors link-underline pb-1",
              pathname === "/settings" ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
            )}
          >
            Settings
          </Link>
        </div>

        {!isAuthPage && (
          <div className="flex items-center gap-4 text-sm font-semibold">
            {inWorkspace ? (
              <>
                {/* Logged-in state: show Log Out instead of Sign In */}
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="text-[#6B7280] hover:text-red-500 transition-colors hidden md:flex items-center gap-2 disabled:opacity-50"
                >
                  <LogOut className="w-4 h-4" /> {loggingOut ? "Logging out..." : "Log Out"}
                </button>
                <Link
                  href="/dashboard/profile"
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#0D6E6E] text-white rounded-[8px] hover:bg-[#0a5252] transition-colors text-xs tracking-wide uppercase shadow-soft"
                >
                  <User className="w-4 h-4 text-white" /> Identity Vault
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-[#6B7280] hover:text-[#1A1A2E] transition-colors hidden md:flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
                <Link
                  href="/signup"
                  className="px-6 py-3 bg-[#0D6E6E] text-white rounded-[8px] hover:bg-[#0a5252] shadow-card-hover transition-all flex items-center gap-2"
                >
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
