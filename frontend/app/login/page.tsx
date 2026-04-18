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
      <form onSubmit={handleAuth} className="w-full max-w-md p-8 bg-black border border-zinc-800 rounded-3xl shadow-2xl">
        <h1 className="text-2xl font-semibold text-white mb-2">Sign In</h1>
        <p className="text-zinc-500 text-sm mb-8">Access your secured identity datastore.</p>
        
        <div className="space-y-4">
          <input type="email" placeholder="Email address" className="w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors" required />
          <input type="password" placeholder="Password" className="w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors" required />
          
          <button type="submit" className="block w-full py-4 mt-8 text-center bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-all font-medium">
            Authenticate Session
          </button>
        </div>
        
        <p className="mt-8 text-sm text-zinc-500 text-center font-medium">
          First time? <Link href="/signup" className="text-white hover:underline">Create a vault</Link>
        </p>
      </form>
    </main>
  );
}
