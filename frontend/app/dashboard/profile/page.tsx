"use client";

import { useIdentityData } from "@/lib/useIdentityData";
import { User, LogOut, ShieldAlert, Key } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ProfilePage() {
  const { data } = useIdentityData();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      // Reset the server-side vault (mock-worker-data.json) to a clean state
      await fetch('/api/logout', { method: 'POST' });
    } catch { /* best-effort */ }
    // Notify all useIdentityData hooks to refetch with the wiped vault
    window.dispatchEvent(new Event('vault_updated'));
    router.push("/login");
  };

  if (!data) {
    return <div className="flex-1 flex justify-center items-center h-64"><div className="animate-spin w-8 h-8 border-4 border-[#fef08a] border-t-transparent rounded-full" /></div>;
  }

  const identity = data?.verifiable_credential?.credentialSubject?.personal_identity;

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-4xl">
      <header className="mb-12">
        <h1 className="text-3xl tracking-tight font-medium text-[#1A1A2E] flex items-center gap-3">
          <User className="w-8 h-8 text-[#0D6E6E]" /> Vault &amp; Identity Settings
        </h1>
        <p className="text-[#6B7280] mt-2 text-sm font-medium">Manage your local decentralized identity</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white border border-gray-200 p-8 rounded-3xl shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500 opacity-[0.03] blur-[40px] rounded-full pointer-events-none" />
           <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-[#FAFAF9] border border-gray-200 rounded-full flex justify-center items-center">
                 <User className="w-8 h-8 text-[#6B7280]" />
              </div>
              <div>
                 <h2 className="text-2xl text-[#1A1A2E] font-medium">{identity?.full_name || "Platform Worker"}</h2>
                 <p className="text-[#6B7280] text-sm font-mono mt-1">{identity?.phone_number}</p>
              </div>
           </div>

           <div className="bg-[#FAFAF9]/50 border border-gray-100 p-4 rounded-xl flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                 <Key className="w-5 h-5 text-green-400" />
                 <div>
                    <h3 className="text-[#1A1A2E] text-sm font-medium">Ed25519 Signatures</h3>
                    <p className="text-[#6B7280] text-xs">Cryptographically secured on device</p>
                 </div>
              </div>
              <span className="px-3 py-1 bg-green-500/10 text-green-400 text-xs font-bold rounded-full uppercase tracking-widest border border-green-500/20">Active</span>
           </div>
        </div>

        <div className="bg-white border border-red-500/20 p-8 rounded-3xl shadow-xl border-t-red-500/50 flex flex-col justify-center">
           <h3 className="text-red-400 font-medium text-xl mb-4 flex items-center gap-2"><ShieldAlert className="w-5 h-5" /> Danger Zone</h3>
           <p className="text-[#6B7280] text-sm mb-8 leading-relaxed">
             Logging out will permanently wipe your vault containing your aggregated Trust Scores and Platform Credentials. You will need to go through verification again after logging back in.
           </p>

           <button
             onClick={handleLogout}
             disabled={loggingOut}
             className="w-full flex justify-center items-center gap-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold py-4 rounded-xl border border-red-500/20 transition-colors disabled:opacity-50"
           >
             <LogOut className="w-5 h-5" /> {loggingOut ? "Wiping Vault..." : "Wipe Vault & Log Out"}
           </button>
        </div>
      </div>
    </main>
  );
}
