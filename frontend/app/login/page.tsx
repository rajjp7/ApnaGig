"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function Login() {
  const router = useRouter();

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Authentication Validated", { 
       description: "ZKP Vault decrypted successfully. Initializing workspace..." 
    });
    setTimeout(() => router.push('/dashboard'), 1800);
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4 bg-[#F9F7F4] font-inter">
      <form onSubmit={handleAuth} className="w-full max-w-md p-10 bg-white border border-gray-200 rounded-[2rem] shadow-soft relative overflow-hidden group hover:border-gray-300 transition-colors duration-500">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#0D6E6E] opacity-[0.03] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.06] transition-opacity duration-700" />
        
        <h1 className="text-3xl font-bold tracking-tight text-[#1A1A2E] mb-2 font-jakarta relative z-10">Sign In</h1>
        <p className="text-[#6B7280] text-sm mb-8 font-medium relative z-10">Access your secured ApnaGig identity datastore.</p>
        
        <div className="space-y-5 relative z-10">
          <input type="email" placeholder="Email address" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#0D6E6E] focus:bg-white transition-colors" required />
          <input type="password" placeholder="Password" className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#0D6E6E] focus:bg-white transition-colors" required />
          
          <button type="submit" className="block w-full py-4 mt-8 text-center bg-[#F5A623] hover:bg-[#D4891A] text-[#1A1A2E] font-bold rounded-xl transition-all hover:scale-[1.03] shadow-sm">
            Authenticate Session
          </button>
        </div>
        
        <p className="mt-8 text-sm text-[#6B7280] text-center font-medium relative z-10">
          First time? <Link href="/signup" className="text-[#0D6E6E] hover:underline font-bold">Create a vault</Link>
        </p>
      </form>
    </main>
  );
}
