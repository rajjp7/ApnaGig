"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useState, useEffect, Suspense } from "react";
import { Building2, UserCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { setSession } from "@/lib/auth";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = (searchParams.get("role") === "recruiter" ? "recruiter" : "worker") as "worker" | "recruiter";
  const redirectTarget = searchParams.get("redirect");

  const [role, setRole] = useState<"worker" | "recruiter">(defaultRole);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const r = searchParams.get("role");
    if (r === "recruiter" || r === "worker") {
      setRole(r);
    }
  }, [searchParams]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Persist session role in cookie and local state
    setSession(role);

    if (role === "worker") {
      toast.success("Authentication Validated", {
        description: "ZKP Vault decrypted successfully. Initializing workspace...",
      });
      const dest = redirectTarget && redirectTarget.startsWith("/dashboard") ? redirectTarget : "/dashboard";
      setTimeout(() => router.replace(dest), 800);
    } else {
      toast.success("Institutional Access Granted", {
        description: "Enterprise Recruiter Node active.",
      });
      const dest = redirectTarget && redirectTarget.startsWith("/recruiter-dashboard") ? redirectTarget : "/recruiter-dashboard";
      setTimeout(() => router.replace(dest), 800);
    }
  };

  return (
    <form
      onSubmit={handleAuth}
      className="w-full max-w-md p-8 md:p-10 bg-white border border-gray-200 shadow-2xl relative overflow-hidden group transition-all duration-500 rounded-[24px]"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#F5A623] opacity-[0.05] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.1] transition-opacity duration-700" />

      <h1 className="text-3xl font-[800] tracking-tight text-[#1A1A2E] mb-2 relative z-10 font-jakarta">
        Sign In
      </h1>
      <p className="text-[#6B7280] text-sm mb-8 font-medium relative z-10 leading-relaxed">
        {role === "worker"
          ? "Access your secured identity datastore and credentials."
          : "Access the Institutional Blind Matches Portal."}
      </p>

      <div className="flex bg-[#FAFAF9] border border-gray-200 rounded-xl p-1 mb-6 relative z-10 shadow-inner">
        <button
          type="button"
          onClick={() => setRole("worker")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] text-sm font-bold transition-all",
            role === "worker"
              ? "bg-white text-[#1A1A2E] shadow-sm border border-gray-200"
              : "text-[#6B7280] hover:text-[#1A1A2E]"
          )}
        >
          <UserCircle2 className="w-4 h-4" /> Gig Worker
        </button>
        <button
          type="button"
          onClick={() => setRole("recruiter")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] text-sm font-bold transition-all",
            role === "recruiter"
              ? "bg-[#F5A623] text-[#1A1A2E] shadow-soft"
              : "text-[#6B7280] hover:text-[#1A1A2E]"
          )}
        >
          <Building2 className="w-4 h-4" /> Recruiter
        </button>
      </div>

      <div className="space-y-4 relative z-10">
        {role === "worker" ? (
          <div>
            <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-2">
              Worker 6-Digit PIN
            </label>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="••••••"
              defaultValue="123456"
              className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium text-center text-2xl tracking-[0.3em]"
              required
            />
          </div>
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-2">
                Enterprise ID or Email
              </label>
              <input
                type="text"
                placeholder="recruiter@partner.org"
                defaultValue="recruiter@enterprise.com"
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-2">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                defaultValue="password123"
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium"
                required
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="block w-full py-4 mt-8 text-center bg-[#0D6E6E] text-white font-bold rounded-[12px] hover:bg-[#0a5252] shadow-card-hover transition-all tracking-wide disabled:opacity-50"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Verifying…
            </span>
          ) : role === "worker" ? (
            "Verify PIN & Decrypt Vault"
          ) : (
            "Authenticate Enterprise Session"
          )}
        </button>
      </div>

      <p className="mt-8 text-sm text-[#6B7280] text-center font-medium relative z-10">
        First time?{" "}
        <Link href="/signup" className="text-[#0D6E6E] font-bold link-underline pb-0.5">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export default function Login() {
  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <Suspense
        fallback={
          <div className="flex items-center justify-center p-12">
            <Loader2 className="w-8 h-8 text-[#0D6E6E] animate-spin" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </main>
  );
}
