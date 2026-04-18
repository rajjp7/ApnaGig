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
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 bg-black border border-zinc-800 rounded-3xl shadow-2xl">
        <h1 className="text-2xl font-semibold text-white mb-2">Create Vault</h1>
        <p className="text-zinc-500 text-sm mb-8">Initialize your zero-knowledge private datastore.</p>
        
        <form className="space-y-4" onSubmit={handleSignup}>
          <input 
            type="text" 
            placeholder="Full Name" 
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors" 
          />
          <input 
            type="tel" 
            placeholder="Phone Number (+91...)" 
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors" 
          />
          <input 
            type="text" 
            placeholder="Address" 
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors" 
          />
          
          <button 
            type="submit"
            disabled={loading}
            className="block w-full py-4 mt-8 text-center bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-all disabled:opacity-50"
          >
            {loading ? "Generating Identity Key..." : "Generate Identity Key"}
          </button>
        </form>
        
        <p className="mt-8 text-sm text-zinc-500 text-center font-medium">
          Already have a vault? <Link href="/login" className="text-white hover:underline">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
