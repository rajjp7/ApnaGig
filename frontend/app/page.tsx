"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { 
  ArrowRight, Shield, Cpu, Smartphone, Database, Lock, WifiOff, MessageSquare, Zap,
  User, BadgeCheck, Bike, Car, Wrench, Star, Package, CheckCircle2, Loader2, TrendingUp, Landmark, Banknote
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function LandingPage() {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero Load Animation
      gsap.fromTo(
        ".hero-fade-up",
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.15, ease: "power3.out", delay: 0.1 }
      );

      // Scroll Animations for standard sections
      gsap.utils.toArray(".scroll-fade-up").forEach((element) => {
        gsap.fromTo(
          element,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: element,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      // Platform Connect UI Animation Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".connect-demo-container",
          start: "top 65%",
          toggleActions: "play none none reverse",
        }
      });

      // 1. Show Login State
      tl.fromTo(".demo-step-1", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 })
        // 2. Hide Login, Show Loading
        .to(".demo-step-1", { opacity: 0, display: "none", duration: 0.3, delay: 1.5 })
        .fromTo(".demo-step-2", { opacity: 0, display: "none" }, { opacity: 1, display: "flex", duration: 0.3 })
        // 3. Hide Loading, Show Expanded Success Dashboard
        .to(".demo-step-2", { opacity: 0, display: "none", duration: 0.3, delay: 2 })
        .fromTo(".demo-step-3", { opacity: 0, display: "none" }, { opacity: 1, display: "flex", duration: 0.5 })
        // 4. Stagger in the imported stats
        .fromTo(".demo-stat-box", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1 })
        .fromTo(".demo-result-box", { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.5)" });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={containerRef} className="w-full flex flex-col items-center bg-[#050505] overflow-x-hidden min-h-screen text-zinc-300 font-sans selection:bg-[#fef08a] selection:text-black">
      
      {/* Editorial Film Grain Noise Overlay */}
      <div 
        className="fixed inset-0 z-50 opacity-[0.04] pointer-events-none mix-blend-overlay"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} 
      />

      {/* Subtle Background Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#fef08a] opacity-[0.02] blur-[150px] pointer-events-none rounded-full" />

      {/* HERO SECTION */}
      <section className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center pt-32 pb-16 px-6">
        
        <div className="hero-fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#fef08a]/20 bg-[#fef08a]/5 text-xs font-mono tracking-widest text-[#fef08a] mb-10 uppercase shadow-[0_0_20px_rgba(254,240,138,0.05)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#fef08a] animate-pulse" /> 
          Syn3rgy 3.0 / Borderland
        </div>
        
        <h1 className="hero-fade-up text-5xl md:text-7xl lg:text-8xl font-medium tracking-tighter text-white mb-8 leading-[1.05]">
          Decentralized identity <br className="hidden md:block"/>
          for <span className="relative inline-block">
            <span className="relative z-10 text-[#fef08a] italic pr-2">gig workers.</span>
            <span className="absolute bottom-2 left-0 w-full h-3 bg-[#fef08a]/20 -rotate-1 z-0" />
          </span>
        </h1>
        
        <p className="hero-fade-up text-zinc-400 text-lg md:text-xl max-w-2xl mb-12 leading-relaxed font-light">
          Aggregate cross-platform ratings, verify credibility instantly with Zero-Knowledge Proofs, and unlock true financial independence without compromising privacy.
        </p>
        
        <div className="hero-fade-up flex flex-col sm:flex-row items-center gap-5 w-full sm:w-auto mb-16">
          <Link href="/signup" className="w-full sm:w-auto px-10 py-4 bg-[#fef08a] text-black font-semibold rounded-full hover:bg-white hover:shadow-[0_0_30px_rgba(254,240,138,0.3)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-3">
            Initialize Vault
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/login" className="w-full sm:w-auto px-10 py-4 bg-transparent border border-zinc-700 rounded-full text-white font-semibold hover:border-[#fef08a] hover:text-[#fef08a] transition-colors duration-300 flex items-center justify-center">
            Read Documentation
          </Link>
        </div>

        {/* Supported Gig Sectors Banner */}
        <div className="hero-fade-up flex flex-wrap justify-center items-center gap-3 md:gap-6 text-xs md:text-sm font-mono text-zinc-500 uppercase tracking-widest border-t border-zinc-900 pt-8 w-full max-w-3xl">
          <span className="flex items-center gap-2"><Bike className="w-4 h-4" /> Food Delivery</span>
          <span className="hidden md:block">•</span>
          <span className="flex items-center gap-2"><Car className="w-4 h-4" /> Ride Hailing</span>
          <span className="hidden md:block">•</span>
          <span className="flex items-center gap-2"><Wrench className="w-4 h-4" /> Urban Services</span>
          <span className="hidden md:block">•</span>
          <span className="flex items-center gap-2"><Package className="w-4 h-4" /> Logistics</span>
        </div>
      </section>

      {/* GIG WORKER IDENTITY VISUAL */}
      <section className="relative z-10 w-full flex justify-center px-6 mb-32">
        <div className="scroll-fade-up relative w-full max-w-3xl rounded-[2rem] bg-[#0a0a0a] border border-zinc-800/80 p-6 md:p-10 shadow-2xl flex flex-col md:flex-row items-center gap-8 overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#fef08a] opacity-[0.03] blur-[60px] rounded-full pointer-events-none group-hover:opacity-[0.06] transition-opacity duration-700" />

          {/* Profile Side */}
          <div className="flex flex-col items-center md:items-start gap-4 min-w-[200px]">
            <div className="relative w-20 h-20 rounded-full bg-zinc-900 border-2 border-zinc-800 flex items-center justify-center">
              <User className="w-8 h-8 text-zinc-500" />
              <div className="absolute -bottom-2 -right-2 bg-[#fef08a] text-black p-1 rounded-full shadow-lg">
                <BadgeCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-center md:text-left">
              <div className="text-white font-medium text-lg tracking-wide">DID:6001...118</div>
              <div className="text-[#fef08a] text-xs font-mono uppercase mt-1 flex items-center gap-1 justify-center md:justify-start">
                <Lock className="w-3 h-3" /> Immutable Profile
              </div>
            </div>
            <div className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-xs text-zinc-400 font-medium">
              3 Platforms Connected
            </div>
          </div>

          {/* Vertical/Horizontal Divider */}
          <div className="hidden md:block w-px h-32 bg-zinc-800/80" />
          <div className="block md:hidden w-full h-px bg-zinc-800/80" />

          {/* Aggregated Stats Grid */}
          <div className="flex-1 w-full grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex flex-col bg-black/50 p-4 rounded-2xl border border-zinc-800/50 hover:border-[#fef08a]/30 transition-colors">
              <div className="flex items-center gap-2 text-zinc-500 text-[10px] md:text-xs uppercase tracking-wider mb-2">
                <Bike className="w-3.5 h-3.5 text-[#fef08a]" /> Deliveries
              </div>
              <div className="text-2xl font-light text-white">12.4k</div>
            </div>
            
            <div className="flex flex-col bg-black/50 p-4 rounded-2xl border border-zinc-800/50 hover:border-[#fef08a]/30 transition-colors">
              <div className="flex items-center gap-2 text-zinc-500 text-[10px] md:text-xs uppercase tracking-wider mb-2">
                <Car className="w-3.5 h-3.5 text-[#fef08a]" /> Rides
              </div>
              <div className="text-2xl font-light text-white">3,892</div>
            </div>

            <div className="flex flex-col bg-black/50 p-4 rounded-2xl border border-zinc-800/50 hover:border-[#fef08a]/30 transition-colors">
              <div className="flex items-center gap-2 text-zinc-500 text-[10px] md:text-xs uppercase tracking-wider mb-2">
                <Wrench className="w-3.5 h-3.5 text-[#fef08a]" /> Tasks
              </div>
              <div className="text-2xl font-light text-white">450+</div>
            </div>

            <div className="flex flex-col bg-black/50 p-4 rounded-2xl border border-zinc-800/50 hover:border-[#fef08a]/30 transition-colors">
              <div className="flex items-center gap-2 text-zinc-500 text-[10px] md:text-xs uppercase tracking-wider mb-2">
                <Star className="w-3.5 h-3.5 text-[#fef08a]" /> Rating
              </div>
              <div className="text-2xl font-medium text-white">4.9<span className="text-sm text-zinc-500 font-light">/5</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* DIRECT PLATFORM INTEGRATION UI */}
      <section className="relative z-10 w-full flex flex-col items-center px-6 mb-32">
        <div className="scroll-fade-up text-center mb-12">
          <h2 className="text-sm font-mono text-[#fef08a] mb-4 uppercase tracking-widest">Data Ingestion</h2>
          <h3 className="text-3xl md:text-5xl font-medium tracking-tight text-white">
            Connect. Verify. Done.
          </h3>
          <p className="text-zinc-400 mt-6 max-w-xl mx-auto text-lg font-light leading-relaxed">
            Link your existing gig platform accounts directly. We extract your reputation data and generate a cryptographically secure proof without storing your login credentials.
          </p>
        </div>

        {/* Animated Connect Interface */}
        <div className="connect-demo-container w-full max-w-md bg-[#0a0a0a] border border-zinc-800 rounded-[2rem] shadow-2xl relative min-h-[420px] flex items-center justify-center overflow-hidden">
          
          {/* Step 1: Login Form */}
          <div className="demo-step-1 w-full flex flex-col items-center p-8">
            <div className="w-12 h-12 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center justify-center mb-6">
              <Bike className="w-6 h-6 text-red-500" />
            </div>
            <h4 className="text-xl font-medium text-white mb-2">Connect Zomato</h4>
            <p className="text-zinc-500 text-sm mb-6 text-center">Enter your partner credentials to link your rating data.</p>
            
            <div className="w-full space-y-3 mb-6">
              <div className="w-full h-10 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center px-4">
                <span className="text-zinc-600 text-sm font-mono">partner_id / phone</span>
              </div>
              <div className="w-full h-10 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center px-4">
                <span className="text-zinc-600 text-sm font-mono">••••••••</span>
              </div>
            </div>
            <div className="w-full py-3 bg-[#fef08a] text-black font-semibold rounded-lg text-center cursor-pointer hover:bg-white transition-colors">
              Authenticate
            </div>
          </div>

          {/* Step 2: Loading / ZKP Generation */}
          <div className="demo-step-2 absolute inset-0 w-full h-full bg-[#0a0a0a] flex-col items-center justify-center hidden">
            <Loader2 className="w-10 h-10 text-[#fef08a] animate-spin mb-4" />
            <h4 className="text-lg font-medium text-white mb-1">Authenticating...</h4>
            <p className="text-zinc-500 text-sm font-mono">Generating Zero-Knowledge Proof</p>
          </div>

          {/* Step 3: Expanded Success Dashboard */}
          <div className="demo-step-3 absolute inset-0 w-full h-full bg-[#0a0a0a] flex-col items-center justify-center hidden p-8">
            
            <div className="flex items-center gap-4 w-full mb-6 pb-6 border-b border-zinc-800/80">
              <div className="w-12 h-12 bg-[#fef08a]/10 border border-[#fef08a]/30 rounded-full flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-[#fef08a]" />
              </div>
              <div className="text-left flex-1">
                <h4 className="text-lg font-medium text-white">Zomato Synced</h4>
                <p className="text-xs text-zinc-500 font-mono">Cryptographic proof generated</p>
              </div>
            </div>

            {/* Imported Stats Grid */}
            <div className="grid grid-cols-2 gap-3 w-full mb-6">
              <div className="demo-stat-box bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/80">
                 <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Lifetime Rating</div>
                 <div className="text-xl text-white font-medium flex items-center gap-1.5"><Star className="w-4 h-4 fill-[#fef08a] text-[#fef08a]"/> 4.88</div>
              </div>
              <div className="demo-stat-box bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/80">
                 <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Deliveries</div>
                 <div className="text-xl text-white font-medium">2,143</div>
              </div>
              <div className="demo-stat-box bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/80">
                 <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">On-Time %</div>
                 <div className="text-xl text-white font-medium">98.2%</div>
              </div>
              <div className="demo-stat-box bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/80">
                 <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Est. Income</div>
                 <div className="text-xl text-white font-medium">₹1.4L</div>
              </div>
            </div>

            {/* Action Result Highlight */}
            <div className="demo-result-box w-full bg-[#fef08a] p-4 rounded-xl flex items-center justify-between shadow-[0_0_20px_rgba(254,240,138,0.2)]">
              <div className="text-sm font-bold text-black uppercase tracking-wide">Trust Score Updated</div>
              <div className="flex items-center gap-1 text-black font-black text-lg"><TrendingUp className="w-5 h-5"/> +45</div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW: FINANCIAL INCLUSION SECTION */}
      <section className="relative z-10 w-full border-t border-zinc-900/50 bg-[#080808] py-32 px-6">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-16">
          
          {/* Left Text */}
          <div className="flex-1 text-center lg:text-left">
            <div className="scroll-fade-up">
              <h2 className="text-sm font-mono text-[#fef08a] mb-4 uppercase tracking-widest flex items-center justify-center lg:justify-start gap-2">
                <Landmark className="w-4 h-4"/> Financial Access
              </h2>
              <h3 className="text-3xl md:text-5xl font-medium tracking-tight text-white mb-6 leading-tight">
                Turn reputation <br className="hidden lg:block"/> into capital.
              </h3>
              <p className="text-zinc-400 text-lg leading-relaxed font-light mb-8 max-w-xl mx-auto lg:mx-0">
                Gig workers are often invisible to traditional banks due to a lack of formal CIBIL scores. By aggregating and verifying your cross-platform work history, Syn3rgy generates a decentralized Trust Score that unlocks micro-loans, credit lines, and insurance instantly.
              </p>
              <div className="flex items-center justify-center lg:justify-start gap-4 text-sm font-medium text-white">
                <span className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-full"><CheckCircle2 className="w-4 h-4 text-[#fef08a]"/> Zero Collateral</span>
                <span className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-full"><CheckCircle2 className="w-4 h-4 text-[#fef08a]"/> Algorithmic Approval</span>
              </div>
            </div>
          </div>

          {/* Right Visual: Bank Approval Card */}
          <div className="scroll-fade-up flex-1 w-full max-w-md">
            <div className="bg-[#0a0a0a] border border-zinc-800 rounded-[2rem] p-8 relative overflow-hidden shadow-2xl">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#fef08a] opacity-[0.05] blur-[40px] rounded-full" />
              
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                  <Landmark className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h4 className="text-white font-medium">HDFC Micro-Finance</h4>
                  <p className="text-xs text-zinc-500 font-mono">Partner Bank Integration</p>
                </div>
              </div>

              <div className="mb-8">
                <div className="text-xs text-zinc-400 uppercase tracking-widest mb-2">Pre-Approved Credit Line</div>
                <div className="text-5xl font-light text-white flex items-center gap-2">
                  ₹50,000
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center py-3 border-t border-zinc-800/80">
                  <span className="text-sm text-zinc-400">Interest Rate</span>
                  <span className="text-sm text-white font-medium flex items-center gap-1">11.5% p.a.</span>
                </div>
                <div className="flex justify-between items-center py-3 border-t border-zinc-800/80">
                  <span className="text-sm text-zinc-400">Eligibility Basis</span>
                  <span className="text-sm text-[#fef08a] font-medium flex items-center gap-1"><Shield className="w-3 h-3"/> ZKP Verified Income</span>
                </div>
              </div>

              <div className="w-full mt-6 py-4 bg-white text-black font-semibold rounded-xl text-center cursor-pointer hover:bg-[#fef08a] transition-colors">
                Accept Offer
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE CAPABILITIES SECTION */}
      <section className="relative z-10 w-full bg-[#050505] py-32 px-6">
        <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
          
          <div className="scroll-fade-up mb-20">
            <h2 className="text-sm font-mono text-[#fef08a] mb-4 uppercase tracking-widest">Core Architecture</h2>
            <h3 className="text-3xl md:text-5xl font-medium tracking-tight text-white">
              Built for the borderland.
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            {[
              { title: "Privacy Tech", desc: "Federated Learning & ZKP ensures platforms authenticate data without seeing raw inputs.", icon: Lock },
              { title: "Offline Ready", desc: "Low-bandwidth syncing optimized for tier-2/3 city operations and poor network areas.", icon: WifiOff },
              { title: "Messaging API", desc: "Native WhatsApp bot integration allows workers to manage credentials seamlessly.", icon: MessageSquare },
              { title: "Inclusive UX", desc: "Voice-first, multilingual interfaces designed specifically for low-literacy users.", icon: Smartphone }
            ].map((f, i) => (
              <div key={i} className="scroll-fade-up flex flex-col items-center text-center p-8 bg-[#0a0a0a] rounded-[2rem] border border-zinc-900 hover:border-[#fef08a]/30 transition-all duration-500 group">
                <div className="w-14 h-14 rounded-full bg-black border border-zinc-800 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                  <f.icon className="w-6 h-6 text-[#fef08a]" />
                </div>
                <h4 className="text-xl font-medium text-white mb-3">{f.title}</h4>
                <p className="text-zinc-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROTOCOL FLOW SECTION (CONNECTED TIMELINE) */}
      <section className="relative z-10 w-full py-32 px-6 bg-[#080808] border-t border-zinc-900/50">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          
          <div className="scroll-fade-up mb-24">
            <h2 className="text-sm font-mono text-[#fef08a] mb-4 uppercase tracking-widest">Protocol Flow</h2>
            <h3 className="text-3xl md:text-5xl font-medium tracking-tight text-white">
              End-to-End Network.
            </h3>
          </div>

          <div className="relative flex flex-col gap-8 w-full">
            <div className="absolute left-[3.2rem] md:left-[4.5rem] top-10 bottom-10 w-[1px] bg-gradient-to-b from-transparent via-zinc-800 to-transparent hidden md:block" />

            {[
              { step: "01", title: "Identity Layer", desc: "Workers aggregate ratings across delivery platforms into a single, immutable profile.", icon: Database },
              { step: "02", title: "Verification", desc: "The protocol generates cryptographic attestations to prove income and reliability.", icon: Shield },
              { step: "03", title: "AI Evaluation", desc: "Rule-based models instantly assess credit-worthiness without human bias.", icon: Cpu },
              { step: "04", title: "Selective Access", desc: "Workers issue or revoke data access to financial institutions via their mobile device.", icon: Zap }
            ].map((item, i) => (
              <div key={i} className="scroll-fade-up relative flex flex-col md:flex-row items-center md:items-stretch gap-6 p-6 md:p-8 bg-[#0a0a0a] border border-zinc-800/50 rounded-3xl w-full z-10 hover:border-[#fef08a]/40 transition-colors duration-300">
                <div className="text-3xl md:text-4xl font-light text-[#fef08a]/40 w-16 text-center md:text-left flex items-center justify-center md:justify-start">
                  {item.step}
                </div>
                <div className="flex-1 flex flex-col md:flex-row items-center md:items-center text-center md:text-left gap-4 md:gap-8 w-full">
                  <div className="flex flex-col items-center md:items-start gap-2 min-w-[200px]">
                    <item.icon className="w-6 h-6 text-[#fef08a] mb-1" />
                    <h4 className="text-xl font-medium text-white">{item.title}</h4>
                  </div>
                  <p className="text-zinc-400 text-sm md:text-base leading-relaxed md:border-l md:border-zinc-800/50 md:pl-8">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* FOOTER CTA & COLLAB BAR */}
      <section className="relative z-10 w-full border-t border-zinc-900/50 bg-[#050505] pt-32 pb-16 px-6 text-center flex flex-col items-center">
        <div className="scroll-fade-up flex flex-col items-center mb-24">
          <h2 className="text-4xl md:text-6xl font-medium text-white mb-6 tracking-tight max-w-3xl leading-tight">
            Scale the <span className="text-[#fef08a] italic">unorganized</span> sector.
          </h2>
          <p className="text-zinc-400 mb-12 max-w-xl mx-auto text-lg font-light leading-relaxed">
            Interoperable, secure, and designed for national impact. Connect your ecosystem today.
          </p>
          <Link href="/demo" className="px-10 py-5 bg-[#fef08a] text-black rounded-full font-semibold hover:bg-white hover:scale-105 transition-all duration-300">
            Access Prototype
          </Link>
        </div>

        <div className="scroll-fade-up w-full max-w-4xl pt-8 border-t border-zinc-900 flex flex-col md:flex-row items-center justify-center gap-4 text-xs font-mono text-zinc-600 uppercase tracking-widest">
          <span>Developed for Syn3rgy 3.0</span>
          <span className="hidden md:block">•</span>
          <div className="flex items-center gap-3">
            <span>DJS ISACA</span>
            <span>×</span>
            <span>DJS ACM SIGAI</span>
            <span>×</span>
            <span>NSDC</span>
          </div>
        </div>
      </section>
    </main>
  );
}