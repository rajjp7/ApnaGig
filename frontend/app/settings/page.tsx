"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Lock, Eye, EyeOff, Shield, ArrowLeft, Fingerprint, MessageCircle } from "lucide-react";
import Link from 'next/link';
import { toast } from "sonner";

import { useIdentityData } from "@/lib/useIdentityData";

export default function ConsentVault() {
  const { data, mutateVault } = useIdentityData();
  const [permissions, setPermissions] = useState({ income: true, location: false, ratings: true, trips: true });
  const [phone, setPhone] = useState("+91");

  useEffect(() => {
    if (data?.settings?.phone) setPhone(data.settings.phone);
  }, [data]);

  const togglePermission = (key: keyof typeof permissions) => setPermissions(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-4xl pb-24">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white mb-8 transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Workspace
      </Link>
      
      <h1 className="text-3xl font-medium text-white mb-2 flex items-center gap-3 tracking-tight">
        <Shield className="w-8 h-8 flex-shrink-0 text-zinc-300" /> Identity Configurations
      </h1>
      <p className="text-zinc-500 mb-10 text-sm">Manage Zero-Knowledge visibility, biometric recovery, and API scalene vectors.</p>

      <section className="bg-[#0a0a0a] rounded-[2rem] p-8 border border-zinc-800/80 shadow-2xl mb-8 group hover:border-[#fef08a]/30 transition-colors duration-500 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.02] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-700" />
        <h2 className="text-white font-medium mb-6 flex items-center gap-2 relative z-10"><Eye className="w-4 h-4 text-[#fef08a]" /> Visibility Matrix</h2>
        <div className="space-y-6 relative z-10">
          {Object.entries(permissions).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between border-b border-zinc-900 pb-6 last:border-0 last:pb-0">
              <div>
                <h3 className="text-sm font-medium capitalize text-zinc-300 flex items-center gap-2">
                  {key} Layer
                  {value ? <Eye className="w-4 h-4 text-[#fef08a]" /> : <EyeOff className="w-4 h-4 text-zinc-600" />}
                </h3>
              </div>
              <button
                onClick={() => togglePermission(key as keyof typeof permissions)}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${value ? 'bg-[#fef08a] shadow-[0_0_10px_rgba(254,240,138,0.2)]' : 'bg-zinc-900 border border-zinc-800'}`}
              >
                <motion.div layout className={`w-4 h-4 rounded-full shadow-md ${value ? 'bg-black ml-auto' : 'bg-zinc-600'}`} />
              </button>
            </div>
          ))}
        </div>
      </section>
      
      <section className="bg-[#0a0a0a] rounded-[2rem] p-8 border border-zinc-800/80 shadow-2xl mb-8 group hover:border-[#fef08a]/30 transition-colors duration-500 overflow-hidden relative">
         <h2 className="text-white font-medium mb-2 flex items-center gap-2 relative z-10">
            <Fingerprint className="w-5 h-5 text-[#fef08a]" /> Device Recovery (WebAuthn)
         </h2>
         <p className="text-zinc-500 text-sm mb-6 leading-relaxed max-w-2xl relative z-10">
            If you lose access to your application, configuring native biometric passkeys (FaceID / Fingerprint) enables hardware-level structural recovery for your vault.
         </p>
         <button className="px-6 py-3 bg-zinc-900 text-white border border-zinc-800 rounded-full font-medium text-sm hover:bg-zinc-800 transition-all focus:ring-2 focus:ring-[#fef08a] relative z-10">
            Register Native Biometrics
         </button>
      </section>

      <section className="bg-[#0a0a0a] rounded-[2rem] p-8 border border-zinc-800/80 shadow-2xl group hover:border-[#fef08a]/30 transition-colors duration-500 overflow-hidden relative pb-24">
         <h2 className="text-white font-medium mb-2 flex items-center gap-2 relative z-10">
            <MessageCircle className="w-5 h-5 text-[#fef08a]" /> Messaging Logistics (WhatsApp)
         </h2>
         <p className="text-zinc-500 text-sm mb-6 max-w-2xl leading-relaxed relative z-10">
            API integrated webhook scaling. Provision your mobile number to receive encrypted Twilio WhatsApp alerts automatically when institutions process your ZKP.
         </p>
         <div className="flex items-center gap-4 max-w-sm relative z-10">
            <input 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#fef08a]/50 transition-colors"
            />
            <button 
              onClick={() => {
                toast("Registering Hook...", { description: `Establishing encrypted handshake.` });
                mutateVault(prev => ({ ...prev, settings: { ...prev.settings, phone } }));
                setTimeout(() => toast.success("WhatsApp Comm Scaled", { description: "You will now receive TWILIO boundary alerts automatically.", icon: '🟢' }), 1200);
              }}
              className="px-6 py-3 bg-[#fef08a] text-black font-semibold rounded-xl hover:bg-white hover:shadow-[0_0_20px_rgba(254,240,138,0.2)] hover:-translate-y-0.5 transition-all text-sm"
            >
              Save
            </button>
         </div>
      </section>
    </main>
  );
}
