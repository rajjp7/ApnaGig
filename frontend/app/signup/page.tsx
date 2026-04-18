import Link from 'next/link';

export default function Signup() {
  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 bg-[#0a0a0a] border border-zinc-800/80 rounded-[2rem] shadow-2xl relative overflow-hidden group hover:border-[#fef08a]/30 transition-colors duration-500">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.03] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.06] transition-opacity duration-700" />
        
        <h1 className="text-3xl font-medium tracking-tight text-white mb-2 relative z-10">Create Vault</h1>
        <p className="text-zinc-500 text-sm mb-8 font-light relative z-10">Initialize your zero-knowledge private datastore.</p>
        
        <div className="space-y-4 relative z-10">
          <input type="text" placeholder="Full Name" className="w-full p-4 bg-black/50 border border-zinc-800 rounded-xl text-white outline-none focus:border-[#fef08a]/50 focus:bg-[#fef08a]/5 transition-colors" />
          <input type="email" placeholder="Email address" className="w-full p-4 bg-black/50 border border-zinc-800 rounded-xl text-white outline-none focus:border-[#fef08a]/50 focus:bg-[#fef08a]/5 transition-colors" />
          <input type="password" placeholder="Secure Password" className="w-full p-4 bg-black/50 border border-zinc-800 rounded-xl text-white outline-none focus:border-[#fef08a]/50 focus:bg-[#fef08a]/5 transition-colors" />
          
          <Link href="/dashboard" className="block w-full py-4 mt-8 text-center bg-[#fef08a] text-black font-semibold rounded-xl hover:bg-white hover:shadow-[0_0_20px_rgba(254,240,138,0.2)] hover:-translate-y-0.5 transition-all">
            Generate Identity Key
          </Link>
        </div>
        
        <p className="mt-8 text-sm text-zinc-500 text-center font-medium relative z-10">
          Already have a vault? <Link href="/login" className="text-[#fef08a] hover:underline">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
