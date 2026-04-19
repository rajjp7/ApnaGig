"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useState } from 'react';
import { Building2, UserCircle2 } from 'lucide-react';
import { cn } from "@/lib/utils";

export default function Login() {
  const router = useRouter();
  const [role, setRole] = useState<"worker" | "recruiter">("worker");

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "worker") {
      toast.success("Authentication Validated", { description: "ZKP Vault decrypted successfully. Initializing workspace..." });
      setTimeout(() => router.push('/dashboard/verify'), 1800);
    } else {
      toast.success("Institutional Access Granted", { description: "Enterprise Recruiter Node active." });
      setTimeout(() => router.push('/recruiter-dashboard'), 1800);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <form onSubmit={handleAuth} className="w-full max-w-md p-8 md:p-10 bg-white border border-gray-200 shadow-2xl relative overflow-hidden group transition-all duration-500 rounded-[24px]">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#F5A623] opacity-[0.05] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.1] transition-opacity duration-700" />
        
        <h1 className="text-3xl font-[800] tracking-tight text-[#1A1A2E] mb-2 relative z-10 font-jakarta">Sign In</h1>
        <p className="text-[#6B7280] text-sm mb-8 font-medium relative z-10 leading-relaxed">
           {role === "worker" ? "Access your secured identity datastore." : "Access the Institutional Blind Matches Portal."}
        </p>

        <div className="flex bg-[#FAFAF9] border border-gray-200 rounded-xl p-1 mb-6 relative z-10 shadow-inner">
           <button type="button" onClick={() => setRole("worker")} className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] text-sm font-bold transition-all", role === "worker" ? "bg-white text-[#1A1A2E] shadow-sm border border-gray-200" : "text-[#6B7280] hover:text-[#1A1A2E]")}>
             <UserCircle2 className="w-4 h-4" /> Gig Worker
           </button>
           <button type="button" onClick={() => setRole("recruiter")} className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] text-sm font-bold transition-all", role === "recruiter" ? "bg-[#F5A623] text-[#1A1A2E] shadow-soft" : "text-[#6B7280] hover:text-[#1A1A2E]")}>
             <Building2 className="w-4 h-4" /> Recruiter
           </button>
        </div>
        
        <div className="space-y-4 relative z-10">
          {role === "worker" ? (
            <input 
              type="password" 
              inputMode="numeric" 
              pattern="[0-9]*" 
              maxLength={6} 
              placeholder="Enter 6-digit PIN" 
              className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium text-center text-2xl tracking-[0.2em]" 
              required 
            />
          ) : (
            <>
              <input 
                type="text" 
                placeholder="Enterprise ID or Email" 
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium" 
                required 
              />
              <input 
                type="password" 
                placeholder="Password" 
                className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-[12px] text-[#1A1A2E] outline-none focus:border-[#0D6E6E]/50 focus:bg-white transition-colors placeholder:text-gray-400 font-medium" 
                required 
              />
            </>
          )}
          
          <button type="submit" className="block w-full py-4 mt-8 text-center bg-[#0D6E6E] text-white font-bold rounded-[12px] hover:bg-[#0a5252] shadow-card-hover transition-all tracking-wide">
             {role === "worker" ? "Verify PIN" : "Authenticate Session"}
          </button>
        </div>
        
        <p className="mt-8 text-sm text-[#6B7280] text-center font-medium relative z-10">
          First time? <Link href="/signup" className="text-[#0D6E6E] font-bold link-underline pb-0.5">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
