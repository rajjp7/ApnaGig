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
    <main className="flex-1 flex items-center justify-center p-4">
      <form onSubmit={handleAuth} className="w-full max-w-md p-8 bg-[#0a0a0a] border border-zinc-800/80 rounded-[2rem] shadow-2xl relative overflow-hidden group hover:border-[#fef08a]/30 transition-colors duration-500">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.03] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.06] transition-opacity duration-700" />
        
        <h1 className="text-3xl font-medium tracking-tight text-white mb-2 relative z-10">Sign In</h1>
        <p className="text-zinc-500 text-sm mb-8 font-light relative z-10">Access your secured identity datastore.</p>
        
        <div className="space-y-4 relative z-10">
          <input type="email" placeholder="Email address" className="w-full p-4 bg-black/50 border border-zinc-800 rounded-xl text-white outline-none focus:border-[#fef08a]/50 focus:bg-[#fef08a]/5 transition-colors" required />
          <input type="password" placeholder="Password" className="w-full p-4 bg-black/50 border border-zinc-800 rounded-xl text-white outline-none focus:border-[#fef08a]/50 focus:bg-[#fef08a]/5 transition-colors" required />
          
          <button type="submit" className="block w-full py-4 mt-8 text-center bg-[#fef08a] text-black font-semibold rounded-xl hover:bg-white hover:shadow-[0_0_20px_rgba(254,240,138,0.2)] hover:-translate-y-0.5 transition-all">
            Authenticate Session
          </button>
        </div>
        
        <p className="mt-8 text-sm text-zinc-500 text-center font-medium relative z-10">
          First time? <Link href="/signup" className="text-[#fef08a] hover:underline">Create a vault</Link>
        </p>
      </form>
    </main>
  );
}
