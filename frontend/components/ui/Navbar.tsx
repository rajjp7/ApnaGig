"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LogIn,
  LogOut,
  User,
  ChevronDown,
  LayoutGrid,
  Globe,
  BadgeCheck,
  ShieldCheck,
  Landmark,
  Building2,
  Sparkles,
} from "lucide-react";
import { ApnaGigLogo } from "./Logo";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthSession, clearSession } from "@/lib/auth";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isWorker, isRecruiter, isAuthenticated } = useAuthSession();

  const [profileOpen, setProfileOpen] = useState(false);
  const [gigCredOpen, setGigCredOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isAuthPage = pathname === "/login" || pathname === "/signup";

  if (pathname.startsWith("/recruiter-dashboard")) return null;

  const inWorkspace = pathname.startsWith("/dashboard");
  const inCredentials = pathname.startsWith("/dashboard/credentials");
  const inMyProfile =
    pathname.startsWith("/dashboard/overview") || pathname.startsWith("/dashboard/credentials");
  const inGigCred =
    pathname.startsWith("/dashboard/gigcred") || pathname.startsWith("/gigcred");
  const inBankVerification = pathname.startsWith("/dashboard/bank-verification");

  const myProfileLinks = [
    { name: "Overview", href: "/dashboard/overview", icon: LayoutGrid },
    { name: "Credentials", href: "/dashboard/credentials", icon: Globe },
  ];

  const gigCredLinks = [
    { name: "Wallet Credentials & QR Scan", href: "/dashboard/credentials", icon: Globe, description: "Connect wallet & scan verification QR" },
    { name: "Export .gigcred", href: "/dashboard/gigcred", icon: BadgeCheck, description: "Select tasks & sign" },
    { name: "Verifier portal", href: "/gigcred/verify", icon: ShieldCheck, description: "Upload a credential file" },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    clearSession();
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch {
      /* best-effort */
    }
    setLoggingOut(false);
    router.replace("/login");
  };

  return (
    <nav className="w-full border-b border-gray-200/60 bg-[#FAFAF9]/90 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
      <div className="container max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col">
        <div className="h-20 flex items-center justify-between gap-4 w-full">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 flex items-center justify-center bg-transparent border-2 border-[#0D6E6E] rounded-xl group-hover:scale-95 transition-transform shadow-sm overflow-hidden">
              <ApnaGigLogo size={36} />
            </div>
            <span className="font-[800] tracking-tight text-[#1A1A2E] text-2xl hidden md:block">
              Apna<span className="text-[#F5A623]">Gig</span>
            </span>
          </Link>

          {/* DESKTOP NAV LINKS */}
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold relative">
            {isWorker ? (
              <>
                <Link
                  href="/dashboard/verify"
                  className={cn(
                    "transition-colors link-underline pb-1",
                    inWorkspace && !inBankVerification && !inMyProfile && !inGigCred
                      ? "text-[#0D6E6E]"
                      : "text-[#6B7280] hover:text-[#1A1A2E]"
                  )}
                >
                  Workspace
                </Link>

                <Link
                  href="/dashboard/credentials"
                  className={cn(
                    "transition-colors link-underline pb-1 inline-flex items-center gap-1.5",
                    inCredentials ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
                  )}
                >
                  <Globe className="w-3.5 h-3.5 opacity-70" />
                  Credentials
                </Link>

                {/* GigCred Dropdown */}
                <div
                  className="relative"
                  onMouseEnter={() => setGigCredOpen(true)}
                  onMouseLeave={() => setGigCredOpen(false)}
                >
                  <button
                    type="button"
                    className={cn(
                      "flex items-center gap-1 transition-colors link-underline pb-1",
                      inGigCred ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
                    )}
                  >
                    GigCred <ChevronDown className="w-4 h-4 opacity-50" />
                  </button>

                  <AnimatePresence>
                    {gigCredOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-1/2 -translate-x-1/2 pt-4 w-80"
                      >
                        <div className="bg-white border border-gray-200 rounded-[16px] shadow-2xl overflow-hidden p-2 grid gap-1">
                          {gigCredLinks.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setGigCredOpen(false)}
                              className={cn(
                                "flex items-start gap-3 px-4 py-3 rounded-xl transition-colors font-semibold",
                                pathname === item.href || pathname.startsWith(item.href + "/")
                                  ? "bg-gray-50 text-[#1A1A2E]"
                                  : "text-[#6B7280] hover:bg-gray-50 hover:text-[#1A1A2E]"
                              )}
                            >
                              <item.icon
                                className={cn(
                                  "w-4 h-4 mt-0.5 shrink-0",
                                  pathname === item.href || pathname.startsWith(item.href + "/")
                                    ? "text-[#0D6E6E]"
                                    : "text-[#6B7280]"
                                )}
                              />
                              <span>
                                <span className="block">{item.name}</span>
                                <span className="block text-xs font-normal text-[#6B7280] mt-0.5">
                                  {item.description}
                                </span>
                              </span>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link
                  href="/dashboard/bank-verification"
                  className={cn(
                    "transition-colors link-underline pb-1 inline-flex items-center gap-1.5",
                    inBankVerification ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
                  )}
                >
                  <Landmark className="w-3.5 h-3.5 opacity-70" />
                  Bank verify
                </Link>

                {/* Profile Dropdown */}
                <div
                  className="relative"
                  onMouseEnter={() => setProfileOpen(true)}
                  onMouseLeave={() => setProfileOpen(false)}
                >
                  <button
                    type="button"
                    className={cn(
                      "flex items-center gap-1 transition-colors link-underline pb-1",
                      inMyProfile && !inCredentials ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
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
              </>
            ) : isRecruiter ? (
              <>
                <Link
                  href="/recruiter-dashboard"
                  className="text-[#0D6E6E] font-semibold flex items-center gap-2"
                >
                  <Building2 className="w-4 h-4" /> Recruiter Portal
                </Link>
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
              </>
            ) : (
              /* PUBLIC UNAUTHENTICATED NAV LINKS */
              <>
                <Link
                  href="/features"
                  className={cn(
                    "transition-colors link-underline pb-1",
                    pathname === "/features" ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
                  )}
                >
                  Features
                </Link>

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
                  href="/banks"
                  className={cn(
                    "transition-colors link-underline pb-1",
                    pathname === "/banks" ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
                  )}
                >
                  For Banks
                </Link>

                <Link
                  href="/recruiters"
                  className={cn(
                    "transition-colors link-underline pb-1",
                    pathname === "/recruiters" ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
                  )}
                >
                  For Recruiters
                </Link>

                <Link
                  href="/gigcred/verify"
                  className={cn(
                    "transition-colors link-underline pb-1 inline-flex items-center gap-1",
                    pathname === "/gigcred/verify" ? "text-[#0D6E6E]" : "text-[#6B7280] hover:text-[#1A1A2E]"
                  )}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0D6E6E]" />
                  Verify File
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
              </>
            )}
          </div>

          {/* RIGHT ACTION BUTTONS */}
          {!isAuthPage && (
            <div className="flex items-center gap-4 text-sm font-semibold">
              {isAuthenticated ? (
                <>
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="text-[#6B7280] hover:text-red-500 transition-colors hidden md:flex items-center gap-2 disabled:opacity-50"
                  >
                    <LogOut className="w-4 h-4" /> {loggingOut ? "Logging out..." : "Log Out"}
                  </button>

                  {isWorker && (
                    <Link
                      href="/dashboard/profile"
                      className="flex items-center gap-2 px-5 py-2.5 bg-[#0D6E6E] text-white rounded-[8px] hover:bg-[#0a5252] transition-colors text-xs tracking-wide uppercase shadow-soft"
                    >
                      <User className="w-4 h-4 text-white" /> Identity Vault
                    </Link>
                  )}

                  {isRecruiter && (
                    <Link
                      href="/recruiter-dashboard"
                      className="flex items-center gap-2 px-5 py-2.5 bg-[#F5A623] text-[#1A1A2E] rounded-[8px] hover:bg-[#d48e1e] transition-colors text-xs tracking-wide uppercase font-bold shadow-soft"
                    >
                      <Building2 className="w-4 h-4" /> Recruiter Node
                    </Link>
                  )}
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
                    className="px-6 py-2.5 bg-[#0D6E6E] text-white rounded-[8px] hover:bg-[#0a5252] shadow-card-hover transition-all flex items-center gap-2 text-sm font-bold"
                  >
                    <Sparkles className="w-4 h-4" /> Get Started
                  </Link>
                </>
              )}
            </div>
          )}
        </div>

        {/* MOBILE SUB-BAR */}
        {!isAuthPage && (
          <div className="md:hidden w-full -mx-2 px-2 pb-3 border-t border-gray-200/80 flex items-center gap-2 overflow-x-auto scrollbar-hide text-xs font-semibold">
            {isWorker ? (
              <>
                <Link
                  href="/dashboard/credentials"
                  className={cn(
                    "whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0",
                    pathname.startsWith("/dashboard/credentials")
                      ? "bg-[#0D6E6E]/10 text-[#0D6E6E]"
                      : "text-[#6B7280]"
                  )}
                >
                  Credentials
                </Link>
                <Link
                  href="/dashboard/verify"
                  className={cn(
                    "whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0",
                    inWorkspace && !inCredentials ? "bg-[#0D6E6E]/10 text-[#0D6E6E]" : "text-[#6B7280]"
                  )}
                >
                  Workspace
                </Link>
                <Link
                  href="/dashboard/gigcred"
                  className={cn(
                    "whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0",
                    pathname.startsWith("/dashboard/gigcred")
                      ? "bg-[#0D6E6E]/10 text-[#0D6E6E]"
                      : "text-[#6B7280]"
                  )}
                >
                  GigCred
                </Link>
                <Link
                  href="/dashboard/bank-verification"
                  className={cn(
                    "whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0",
                    inBankVerification ? "bg-[#0D6E6E]/10 text-[#0D6E6E]" : "text-[#6B7280]"
                  )}
                >
                  Bank verify
                </Link>
                <button
                  onClick={handleLogout}
                  className="whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0 text-red-600"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/features" className="whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0 text-[#6B7280]">
                  Features
                </Link>
                <Link href="/how-it-works" className="whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0 text-[#6B7280]">
                  How it works
                </Link>
                <Link href="/banks" className="whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0 text-[#6B7280]">
                  Banks
                </Link>
                <Link href="/recruiters" className="whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0 text-[#6B7280]">
                  Recruiters
                </Link>
                <Link href="/login" className="whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0 text-[#0D6E6E]">
                  Sign In
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
