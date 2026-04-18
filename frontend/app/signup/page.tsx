import Link from 'next/link';

export default function Signup() {
  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 bg-black border border-zinc-800 rounded-3xl shadow-2xl">
        <h1 className="text-2xl font-semibold text-white mb-2">Create Vault</h1>
        <p className="text-zinc-500 text-sm mb-8">Initialize your zero-knowledge private datastore.</p>
        
        <div className="space-y-4">
          <input type="text" placeholder="Full Name" className="w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors" />
          <input type="email" placeholder="Email address" className="w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors" />
          <input type="password" placeholder="Secure Password" className="w-full p-4 bg-black border border-zinc-800 rounded-xl text-white outline-none focus:border-white transition-colors" />
          
          <Link href="/dashboard" className="block w-full py-4 mt-8 text-center bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-all font-medium">
            Generate Identity Key
          </Link>
        </div>
        
        <p className="mt-8 text-sm text-zinc-500 text-center font-medium">
          Already have a vault? <Link href="/login" className="text-white hover:underline">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
