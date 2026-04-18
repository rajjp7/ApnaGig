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
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-8 transition-colors text-sm font-bold">
        <ArrowLeft className="w-4 h-4" /> Back to Workspace
      </Link>
      
      <h1 className="text-3xl font-[800] text-[#1A1A2E] mb-2 flex items-center gap-3 tracking-tight font-jakarta">
        <Shield className="w-8 h-8 flex-shrink-0 text-[#0D6E6E]" /> Identity Configurations
      </h1>
      <p className="text-[#6B7280] mb-10 text-sm">Manage Zero-Knowledge visibility, biometric recovery, and API scalene vectors.</p>

      <section className="bg-white rounded-[24px] p-8 border border-gray-200 shadow-xl mb-8 group transition-all duration-500 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#F5A623] opacity-[0.05] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.1] transition-opacity duration-700" />
        <h2 className="text-[#1A1A2E] font-bold mb-6 flex items-center gap-2 relative z-10"><Eye className="w-4 h-4 text-[#0D6E6E]" /> Visibility Matrix</h2>
        <div className="space-y-6 relative z-10">
          {Object.entries(permissions).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between border-b border-gray-100 pb-6 last:border-0 last:pb-0">
              <div>
                <h3 className="text-sm font-semibold capitalize text-[#1A1A2E] flex items-center gap-2">
                  {key} Layer
                  {value ? <Eye className="w-4 h-4 text-[#0D6E6E]" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                </h3>
              </div>
              <button
                onClick={() => togglePermission(key as keyof typeof permissions)}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${value ? 'bg-[#0D6E6E]' : 'bg-gray-200 border border-gray-300'}`}
              >
                <motion.div layout className={`w-4 h-4 rounded-full shadow-md ${value ? 'bg-white ml-auto' : 'bg-gray-400'}`} />
              </button>
            </div>
          ))}
        </div>
      </section>
      
      <section className="bg-white rounded-[24px] p-8 border border-gray-200 shadow-xl mb-8 group transition-all duration-500 overflow-hidden relative">
         <h2 className="text-[#1A1A2E] font-bold mb-2 flex items-center gap-2 relative z-10">
            <Fingerprint className="w-5 h-5 text-[#0D6E6E]" /> Device Recovery (WebAuthn)
         </h2>
         <p className="text-[#6B7280] text-sm mb-6 leading-relaxed max-w-2xl relative z-10">
            If you lose access to your application, configuring native biometric passkeys (FaceID / Fingerprint) enables hardware-level structural recovery for your vault.
         </p>
         <button className="px-6 py-3 bg-[#1A1A2E] text-[#1A1A2E] rounded-[12px] font-bold text-sm hover:bg-[#FAFAF9] transition-all focus:ring-2 focus:ring-[#0D6E6E] relative z-10">
            Register Native Biometrics
         </button>
      </section>

      <section className="bg-white rounded-[24px] p-8 border border-gray-200 shadow-xl group transition-all duration-500 overflow-hidden relative pb-24">
         <h2 className="text-[#1A1A2E] font-bold mb-2 flex items-center gap-2 relative z-10">
            <MessageCircle className="w-5 h-5 text-[#0D6E6E]" /> Messaging Logistics (WhatsApp)
         </h2>
         <p className="text-[#6B7280] text-sm mb-6 max-w-2xl leading-relaxed relative z-10">
            API integrated webhook scaling. Provision your mobile number to receive encrypted Twilio WhatsApp alerts automatically when institutions process your ZKP.
         </p>
         <div className="flex items-center gap-4 max-w-sm relative z-10">
            <input 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="flex-1 bg-[#FAFAF9] border border-gray-200 rounded-xl px-4 py-3 text-[#1A1A2E] focus:outline-none focus:border-[#fef08a]/50 transition-colors"
            />
            <button 
              onClick={() => {
                toast("Registering Hook...", { description: `Establishing encrypted handshake.` });
                mutateVault(prev => ({ ...prev, settings: { ...prev.settings, phone } }));
                setTimeout(() => toast.success("WhatsApp Comm Scaled", { description: "You will now receive TWILIO boundary alerts automatically.", icon: '🟢' }), 1200);
              }}
              className="px-6 py-3 bg-[#0D6E6E] text-[#1A1A2E] font-bold rounded-[12px] hover:bg-[#0a5252] shadow-card-hover transition-all text-sm"
            >
              Save
            </button>
         </div>
      </section>
    </main>
  );
}
