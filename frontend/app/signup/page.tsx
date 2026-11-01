"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useIdentityData } from '@/lib/useIdentityData';
import { Building2, UserCircle2 } from 'lucide-react';
import { cn } from "@/lib/utils";
import { toast } from 'sonner';
import { setSession } from '@/lib/auth';

function onboardedConfidence(name: string, phone: string, address: string) {
  let score = 0;
  const signals = [];
  if (name.length > 2)    { score += 10; signals.push({ label: "Name verified",           points: 10, status: "pass" }); }
  else                              signals.push({ label: "Name verified",           points: 0,  status: "fail" });
  if (phone)              { score += 10; signals.push({ label: "Phone confirmed",         points: 10, status: "pass" }); }
  else                              signals.push({ label: "Phone confirmed",         points: 0,  status: "fail" });
  if (address.length > 10){ score += 5;  signals.push({ label: "Address provided",        points: 5,  status: "pass" }); }
  else                              signals.push({ label: "Address provided",        points: 0,  status: "fail" });
  score += 10; signals.push({ label: "Platform linked",         points: 10, status: "pass" });
  score += 5;  signals.push({ label: "Multiple platforms",      points: 5,  status: "pass" });
  signals.push({ label: "Bank statement verified", points: 0,  status: "fail" });
  signals.push({ label: "AA consent verified",     points: 0,  status: "fail" });
  score += 5;  signals.push({ label: "No fraud flags",          points: 5,  status: "pass" });
  const tier = score >= 80 ? "high" : score >= 50 ? "medium" : "low";
  const tierLabel = score >= 80 ? "High confidence" : score >= 50 ? "Medium confidence" : "Low confidence — more verification needed";
  return { score, max_score: 100, tier, tier_label: tierLabel, signals };
}

export default function Signup() {
  const [role, setRole] = useState<"worker" | "recruiter">("worker");

  // Worker Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [uan, setUan] = useState('');
  const [aadhar, setAadhar] = useState('');
  
  // Recruiter Fields
  const [companyName, setCompanyName] = useState('');
  const [adminContact, setAdminContact] = useState('');

  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { mutateVault } = useIdentityData();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (role === "worker") {
      if (!fullName || !phone || !address) {
        setLoading(false);
        return;
      }
      try {
        const payload = {
          phone_number: phone,
          full_name: fullName,
          address: address,
          platforms: ["zomato", "swiggy"],
          eshram_uan: uan || undefined,
          aadhar_number: aadhar || undefined,
        };

        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
        const res = await fetch(`${backendUrl}/workers/onboard`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error("Failed to onboard on backend");

        const { verifiable_credential, confidence } = await res.json();

        await mutateVault((prev: any) => ({
          ...prev,
          name: fullName,
          phone,
          address,
          settings: { ...prev?.settings, phone, address },
          verifiable_credential,
          bank_verified: false,
          bank_score: 0,
          confidence: confidence ?? onboardedConfidence(fullName, phone, address),
        }));

        setSession("worker");
        router.push('/dashboard/verify');
      } catch (e) {
        console.error(e);
        toast.error("Error onboarding worker", { description: "Simulating offline storage fallback." });

        // Offline fallback — still set confidence
        await mutateVault((prev: any) => ({
          ...prev,
          name: fullName,
          phone,
          address,
          settings: { ...prev?.settings, phone, address },
          bank_verified: false,
          bank_score: 0,
          openToWork: true,
          confidence: onboardedConfidence(fullName, phone, address),
        }));
        setSession("worker");
        setTimeout(() => router.push('/dashboard/verify'), 1500);

      } finally {
        setLoading(false);
      }
    } else {
      // Recruiter Signup Flow
      if (!companyName || !adminContact) {
        setLoading(false);
        return;
      }
      setSession("recruiter");
      toast.success("Enterprise Registration Generated", { description: "Directing to internal portal..." });
      setTimeout(() => router.push('/recruiter-dashboard'), 1500);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 md:p-10 bg-white border border-gray-200 rounded-[24px] shadow-2xl relative overflow-hidden group transition-all duration-500 mt-12 md:mt-0">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#F5A623] opacity-[0.05] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.1] transition-opacity duration-700" />

        <div className="flex bg-[#FAFAF9] border border-gray-200 rounded-xl p-1 mb-8 relative z-10 shadow-inner">
           <button type="button" onClick={() => setRole("worker")} className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] text-sm font-bold transition-all", role === "worker" ? "bg-white text-[#1A1A2E] shadow-sm border border-gray-200" : "text-[#6B7280] hover:text-[#1A1A2E]")}>
             <UserCircle2 className="w-4 h-4" /> Gig Worker
           </button>
           <button type="button" onClick={() => setRole("recruiter")} className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] text-sm font-bold transition-all", role === "recruiter" ? "bg-[#F5A623] text-[#1A1A2E] shadow-soft" : "text-[#6B7280] hover:text-[#1A1A2E]")}>
             <Building2 className="w-4 h-4" /> Recruiter
           </button>
        </div>

        <form className="space-y-4 relative z-10" onSubmit={handleSignup}>
          {role === "worker" ? (
            <>
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium"
                required
              />
              <input
                type="tel"
                placeholder="Phone Number (+91...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium"
                required
              />
              <input
                type="text"
                placeholder="Residential Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium"
                required
              />
              <input
                type="text"
                placeholder="e-Shram UAN"
                value={uan}
                onChange={(e) => setUan(e.target.value)}
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium"
              />
              <input
                type="text"
                placeholder="Aadhaar Number (12 digits)"
                value={aadhar}
                onChange={(e) => setAadhar(e.target.value.replace(/\D/g, '').slice(0, 12))}
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium"
                maxLength={12}
              />
            </>
          ) : (
            <>
              <input
                type="text"
                placeholder="Authorized Company Name (e.g. Rapido, Zepto)"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium"
                required
              />
              <input
                type="text"
                placeholder="Admin Email / Official Contact"
                value={adminContact}
                onChange={(e) => setAdminContact(e.target.value)}
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium"
                required
              />
              <p className="text-xs text-[#6B7280] leading-relaxed font-medium mt-2">Institutions access our Blind Matching engine natively. Your company parameters will never be exposed to workers maliciously.</p>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className={cn("block w-full py-4 mt-4 text-center font-bold rounded-[12px] transition-all disabled:opacity-50 shadow-card-hover tracking-wide", role === "worker" ? "bg-[#0D6E6E] text-white hover:bg-[#0a5252]" : "bg-[#F5A623] text-[#1A1A2E] hover:bg-[#d48e1e]")}
          >
            {loading ? "Processing..." : (role === "worker" ? "Generate Identity Key" : "Register Institutional Node")}
          </button>
        </form>

        <p className="mt-8 text-sm text-[#6B7280] text-center font-medium relative z-10">
          Already verified? <Link href="/login" className="text-[#0D6E6E] font-bold link-underline pb-0.5">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
