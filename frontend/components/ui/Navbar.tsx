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
} from "lucide-react";
import { ApnaGigLogo } from "./Logo";
import { cn } from "@/lib/utils";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [gigCredOpen, setGigCredOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  /** `true` when `mock-worker-data.json` exists (see `/api/vault/session`). */
  const [vaultPersisted, setVaultPersisted] = useState<boolean | null>(null);
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  const refreshVaultSession = useCallback(() => {
    fetch("/api/vault/session")
      .then((r) => r.json())
      .then((j: { persisted?: boolean }) => setVaultPersisted(Boolean(j.persisted)))
      .catch(() => setVaultPersisted(false));
  }, []);

  useEffect(() => {
    refreshVaultSession();
    window.addEventListener("vault_updated", refreshVaultSession);
    window.addEventListener("vault_session_changed", refreshVaultSession);
    return () => {
      window.removeEventListener("vault_updated", refreshVaultSession);
      window.removeEventListener("vault_session_changed", refreshVaultSession);
    };
  }, [refreshVaultSession]);

  const showSignIn = vaultPersisted !== true;

  if (pathname.startsWith("/recruiter-dashboard")) return null;

  const inWorkspace = pathname.startsWith("/dashboard");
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
    { name: "Export .gigcred", href: "/dashboard/gigcred", icon: BadgeCheck, description: "Select tasks & sign" },
    { name: "Verifier portal", href: "/gigcred/verify", icon: ShieldCheck, description: "Upload a credential file" },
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
                {showSignIn ? (
                <Link
                  href="/login"
                  className="text-[#6B7280] hover:text-[#1A1A2E] transition-colors hidden md:flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
                ) : null}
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

        {/* Mobile / small tablet: quick links (main center nav is md+ only) */}
        {!isAuthPage && (
        <div className="md:hidden w-full -mx-2 px-2 pb-3 border-t border-gray-200/80 flex items-center gap-2 overflow-x-auto scrollbar-hide text-xs font-semibold">
          <Link
            href="/dashboard/verify"
            className={cn(
              "whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0",
              inWorkspace ? "bg-[#0D6E6E]/10 text-[#0D6E6E]" : "text-[#6B7280]"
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
            href="/gigcred/verify"
            className={cn(
              "whitespace-nowrap px-3 py-1.5 rounded-lg shrink-0",
              pathname.startsWith("/gigcred")
                ? "bg-[#0D6E6E]/10 text-[#0D6E6E]"
                : "text-[#6B7280]"
            )}
          >
            Verify file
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
        </div>
        )}
      </div>
    </nav>
  );
}
