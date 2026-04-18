import Link from "next/link";
import { ArrowRight, Shield, Globe, Cpu } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="flex-1 flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/50 text-xs font-semibold tracking-wider text-zinc-400 mb-8">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" /> Platform is Live
        </div>
        
        <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-white mb-6 max-w-4xl">
          Own your professional <br className="hidden md:block"/> reputation.
        </h1>
        
        <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mb-10 leading-relaxed">
          The minimal, privacy-preserving digital vault. Aggregate your datastreams, generate zero-knowledge proofs, and secure your credentials instantly.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link href="/signup" className="px-8 py-3.5 bg-white text-black font-medium rounded-xl hover:bg-zinc-200 transition-colors flex items-center gap-2">
            Create Free Vault <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/login" className="px-8 py-3.5 bg-black text-white font-medium rounded-xl border border-zinc-800 hover:bg-zinc-900 transition-colors">
            Sign In
          </Link>
        </div>
      </section>

      {/* Features Outline */}
      <section className="w-full border-t border-zinc-900 bg-zinc-950 py-24 px-6 relative">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-medium tracking-tight text-white mb-16 text-center">Engineered for control.</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Zero Data Leak", desc: "Share verifications cryptographically. Never transmit raw parameters.", icon: Shield },
              { title: "Universal Aggregation", desc: "Sync natively across platforms with secured tunnel fragments.", icon: Globe },
              { title: "Algorithmic Trust", desc: "GenAI scoring models assess reliability instantly without bias.", icon: Cpu }
            ].map((f, i) => (
              <div key={i} className="p-8 rounded-3xl bg-black border border-zinc-800 flex flex-col gap-4 group hover:border-zinc-700 transition-colors">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <f.icon className="w-6 h-6 text-black" />
                </div>
                <h3 className="text-xl font-medium text-white">{f.title}</h3>
                <p className="text-zinc-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
