"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useIdentityData } from '@/lib/useIdentityData';

export default function Signup() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { mutateVault } = useIdentityData();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !address) return;

    setLoading(true);
    try {
      // 1. Call backend to onboard and receive VC
      const payload = {
        phone_number: phone,
        full_name: fullName,
        address: address,
        platforms: ["zomato", "swiggy"]
      };

      // Change this to your production backend URL if deployed elsewhere
      const API_BASE = "http://localhost:8000";

      const res = await fetch(`${API_BASE}/workers/onboard`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to onboard on backend");

      const { verifiable_credential } = await res.json();

      // 2. Persist the full VC JSON to local device vault (SQLite/File equivalent)
      await mutateVault((prev: any) => ({
        ...prev,
        name: fullName,
        settings: { ...prev?.settings, phone, address },
        verifiable_credential: verifiable_credential // Store VC locally!
      }));

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (e) {
      console.error(e);
      alert("Error onboarding worker");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4 bg-[#F9F7F4] font-inter">
      <div className="w-full max-w-md p-10 bg-white border border-gray-200 rounded-[2rem] shadow-soft relative overflow-hidden group hover:border-gray-300 transition-colors duration-500">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#0D6E6E] opacity-[0.03] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.06] transition-opacity duration-700" />

        <h1 className="text-3xl font-bold tracking-tight text-[#1A1A2E] mb-2 font-jakarta relative z-10">Initialize Vault</h1>
        <p className="text-[#6B7280] text-sm mb-8 font-medium relative z-10">Create your portable ApnaGig identity.</p>

        <form className="space-y-5 relative z-10" onSubmit={handleSignup}>
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#0D6E6E] focus:bg-white transition-colors"
          />
          <input
            type="tel"
            placeholder="Phone Number (+91...)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#0D6E6E] focus:bg-white transition-colors"
          />
          <input
            type="text"
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#0D6E6E] focus:bg-white transition-colors"
          />

          <button
            type="submit"
            disabled={loading}
            className="block w-full py-4 mt-8 text-center bg-[#F5A623] text-[#1A1A2E] font-bold rounded-xl hover:bg-[#D4891A] transition-all hover:scale-[1.03] shadow-sm disabled:opacity-50"
          >
            {loading ? "Generating Identity Key..." : "Generate Identity Key"}
          </button>
        </form>

        <p className="mt-8 text-sm text-[#6B7280] text-center font-medium relative z-10">
          Already have a vault? <Link href="/login" className="text-[#0D6E6E] hover:underline font-bold">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
