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

      <section className="bg-black rounded-3xl p-8 border border-zinc-800 shadow-2xl mb-8">
        <h2 className="text-white font-medium mb-6 flex items-center gap-2">Visibility Matrix</h2>
        <div className="space-y-6">
          {Object.entries(permissions).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between border-b border-zinc-900 pb-6 last:border-0 last:pb-0">
              <div>
                <h3 className="text-sm font-medium capitalize text-zinc-300 flex items-center gap-2">
                  {key} Layer
                  {value ? <Eye className="w-4 h-4 text-zinc-500" /> : <EyeOff className="w-4 h-4 text-zinc-600" />}
                </h3>
              </div>
              <button
                onClick={() => togglePermission(key as keyof typeof permissions)}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${value ? 'bg-white' : 'bg-zinc-900 border border-zinc-800'}`}
              >
                <motion.div layout className={`w-4 h-4 rounded-full shadow-md ${value ? 'bg-black ml-auto' : 'bg-zinc-600'}`} />
              </button>
            </div>
          ))}
        </div>
      </section>
      
      <section className="bg-black rounded-3xl p-8 border border-zinc-800 shadow-2xl mb-8">
         <h2 className="text-white font-medium mb-2 flex items-center gap-2">
            <Fingerprint className="w-5 h-5" /> Device Recovery (WebAuthn)
         </h2>
         <p className="text-zinc-500 text-sm mb-6 leading-relaxed max-w-2xl">
            If you lose access to your application, configuring native biometric passkeys (FaceID / Fingerprint) enables hardware-level structural recovery for your vault.
         </p>
         <button className="px-6 py-3 bg-zinc-900 text-white border border-zinc-800 rounded-full font-medium text-sm hover:bg-zinc-800 transition-all focus:ring-2 focus:ring-white">
            Register Native Biometrics
         </button>
      </section>

      <section className="bg-black rounded-3xl p-8 border border-zinc-800 shadow-2xl">
         <h2 className="text-white font-medium mb-2 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-green-500" /> Messaging Logistics (WhatsApp)
         </h2>
         <p className="text-zinc-500 text-sm mb-6 max-w-2xl leading-relaxed">
            API integrated webhook scaling. Provision your mobile number to receive encrypted Twilio WhatsApp alerts automatically when institutions process your ZKP.
         </p>
         <div className="flex items-center gap-4 max-w-sm">
            <input 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-zinc-500 transition-colors"
            />
            <button 
              onClick={() => {
                toast("Registering Hook...", { description: `Establishing encrypted handshake.` });
                mutateVault(prev => ({ ...prev, settings: { ...prev.settings, phone } }));
                setTimeout(() => toast.success("WhatsApp Comm Scaled", { description: "You will now receive TWILIO boundary alerts automatically.", icon: '🟢' }), 1200);
              }}
              className="px-6 py-3 bg-white text-black font-semibold rounded-xl text-sm transition-all hover:bg-zinc-200 active:scale-95"
            >
              Save
            </button>
         </div>
      </section>
    </main>
  );
}
