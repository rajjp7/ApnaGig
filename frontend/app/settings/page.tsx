"use client";

import { useEffect, useState } from "react";
import { Shield, ArrowLeft, Fingerprint, MessageCircle } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import SettingsPage from "@/components/settings/SettingsPage";
import { useIdentityData } from "@/lib/useIdentityData";

export default function SettingsRoute() {
  const { data, mutateVault } = useIdentityData();
  const [phone, setPhone] = useState("+91");

  useEffect(() => {
    if (data?.settings?.phone) setPhone(data.settings.phone);
  }, [data]);

  return (
    <main className="container mx-auto max-w-4xl flex-1 p-4 pb-24 md:p-12">
      <Link
        href="/dashboard"
        className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[#6B7280] transition-colors hover:text-[#1A1A2E]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Workspace
      </Link>

      <h1 className="mb-2 flex items-center gap-3 font-jakarta text-3xl font-[800] tracking-tight text-[#1A1A2E]">
        <Shield className="h-8 w-8 shrink-0 text-[#0D6E6E]" /> Privacy &amp; account
      </h1>
      <p className="mb-10 text-sm text-[#6B7280]">
        Control verification sharing, recovery options, and the phone number we use for alerts.
      </p>

      <SettingsPage />

      <section className="group relative mb-8 overflow-hidden rounded-[24px] border border-gray-200 bg-white p-8 shadow-xl transition-all duration-500">
        <h2 className="relative z-10 mb-2 flex items-center gap-2 font-bold text-[#1A1A2E]">
          <Fingerprint className="h-5 w-5 text-[#0D6E6E]" /> Account recovery
        </h2>
        <p className="relative z-10 mb-6 max-w-2xl text-sm leading-relaxed text-[#6B7280]">
          Extra-secure device login is on the roadmap. For now, use backup codes or support if you lose
          access—we will help you reconnect to your vault safely.
        </p>
        <button
          type="button"
          className="relative z-10 cursor-not-allowed rounded-[12px] bg-[#0D6E6E] px-6 py-3 text-sm font-bold text-white opacity-60 transition-all focus:ring-2 focus:ring-[#0D6E6E] hover:bg-[#0a5252]"
          disabled
        >
          Coming soon
        </button>
      </section>

      <section className="group relative overflow-hidden rounded-[24px] border border-gray-200 bg-white p-8 pb-24 shadow-xl transition-all duration-500">
        <h2 className="relative z-10 mb-2 flex items-center gap-2 font-bold text-[#1A1A2E]">
          <MessageCircle className="h-5 w-5 text-[#0D6E6E]" /> Mobile number
        </h2>
        <p className="relative z-10 mb-6 max-w-2xl text-sm leading-relaxed text-[#6B7280]">
          We use this for OTPs, reminders, and the GigID Telegram bot. Update it anytime so you do not
          miss important messages.
        </p>
        <div className="relative z-10 flex max-w-sm items-center gap-4">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="flex-1 rounded-xl border border-gray-200 bg-[#FAFAF9] px-4 py-3 text-[#1A1A2E] transition-colors focus:border-[#fef08a]/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              toast("Saving…", { description: "Updating your profile." });
              mutateVault((prev: { settings?: { phone?: string } }) => ({
                ...prev,
                settings: { ...prev?.settings, phone },
              }));
              setTimeout(
                () => toast.success("Saved", { description: "Your number is updated.", icon: "🟢" }),
                800
              );
            }}
            className="rounded-[12px] bg-[#0D6E6E] px-6 py-3 text-sm font-bold text-white shadow-card-hover transition-all hover:bg-[#0a5252]"
          >
            Save
          </button>
        </div>
      </section>
    </main>
  );
}
