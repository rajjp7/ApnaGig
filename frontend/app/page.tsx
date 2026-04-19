"use client";

import Link from "next/link";
import { 
  Shield, ChevronRight, Database, ShieldCheck, User, BadgeCheck, Lock, 
  Bike, Car, Wrench, Star, TrendingUp, Landmark, WifiOff, MessageSquare, 
  Smartphone, Zap, CheckCircle2 
} from "lucide-react";
import { ApnaGigLogo } from "@/components/ui/Logo";
import NewsSection from "@/app/components/NewsSection";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function LandingPage() {
  const containerRef = useRef<HTMLElement>(null);
  
  useEffect(() => {
    if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // Hero Animations
      gsap.fromTo(".fade-up", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: "power3.out" });
      
      // Scroll Animations
      gsap.utils.toArray<HTMLElement>(".scroll-up").forEach((el) => {
        gsap.fromTo(el, { y: 50, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.8, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" }
        });
      });

      // Floating cards
      gsap.to(".float-1", { y: "-15px", duration: 3.5, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.to(".float-2", { y: "20px", duration: 4.2, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 0.5 });
      gsap.to(".float-3", { y: "-22px", duration: 4.8, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.2 });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <main ref={containerRef} className="w-full flex flex-col font-inter overflow-x-hidden bg-[#FAFAF9] text-[#1A1A2E] bg-noise">
      
      {/* 1. HERO - Asymmetrical & Overflowing */}
      <section className="relative w-full max-w-[1440px] mx-auto min-h-[90vh] px-6 lg:px-12 pt-24 pb-32 flex flex-col lg:flex-row items-center border-b border-gray-200/60 mix-blend-multiply">
        <div className="absolute inset-0 z-0 dot-matrix opacity-[0.15]"></div>

        <div className="z-10 w-full lg:w-1/2 flex flex-col items-start pr-0 lg:pr-12 relative">
           <div className="fade-up inline-block px-3 py-1 bg-[#0D6E6E]/10 border border-[#0D6E6E]/20 text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase rounded-sm mb-8">For India&apos;s gig workers</div>
           <h1 className="fade-up text-[64px] md:text-[76px] lg:text-[88px] font-[800] leading-[1.05] tracking-[-0.04em] font-jakarta text-[#1A1A2E] mb-8">
             Identity for<br/>
             <span className="ml-0 md:ml-[48px] text-transparent bg-clip-text bg-gradient-to-r from-[#0D6E6E] to-[#F5A623]">gig workers.</span>
           </h1>
           <p className="fade-up text-xl text-[#6B7280] mb-12 max-w-lg leading-[1.6]">
             One place for your delivery runs, rides, and freelance work, so you can show banks and employers the reputation you already earned, without repeating your story everywhere.
           </p>
           <div className="fade-up flex flex-col sm:flex-row items-center gap-6 w-full">
             <Link href="/signup" className="w-full sm:w-auto px-10 py-5 bg-[#0D6E6E] text-white rounded-none hover:bg-[rgba(13,110,110,0.95)] shadow-card-hover transition-all duration-300 font-semibold text-lg flex items-center justify-center gap-3">
               <span>Initialize Vault</span>
               <ChevronRight className="w-5 h-5 opacity-70" />
             </Link>
             <Link href="/how-it-works" className="w-full sm:w-auto text-[#1A1A2E] font-medium text-lg link-underline inline-block pb-1">
               How it works
             </Link>
           </div>
           
           <div className="fade-up flex flex-wrap items-center gap-4 text-[11px] font-dm-mono text-[#6B7280] uppercase tracking-widest mt-12">
             <span className="flex items-center gap-2"><Bike className="w-3.5 h-3.5" /> Food</span>
             <span>•</span>
             <span className="flex items-center gap-2"><Car className="w-3.5 h-3.5" /> Ride</span>
             <span>•</span>
             <span className="flex items-center gap-2"><Wrench className="w-3.5 h-3.5" /> Services</span>
           </div>
        </div>

        {/* HERO MOCKUP: Decentralized Profile Card */}
        <div className="z-10 w-full lg:w-[60%] lg:absolute lg:right-[-10%] lg:top-[50%] lg:-translate-y-1/2 mt-16 lg:mt-0 relative fade-up">
           <div className="w-[120%] lg:w-[1000px] h-[550px] bg-white rounded-l-[24px] border border-gray-200 shadow-2xl p-6 md:p-10 relative overflow-hidden flex flex-col gap-8">
              
              {/* Profile Header */}
              <div className="w-full border-b border-gray-100 pb-6 flex items-center gap-6">
                 <div className="relative w-20 h-20 rounded-[16px] bg-[#FAFAF9] border border-gray-200 flex items-center justify-center">
                    <User className="w-8 h-8 text-[#0D6E6E]" />
                    <div className="absolute -bottom-2 -right-2 bg-[#F5A623] text-white p-1 rounded-full shadow-soft">
                      <BadgeCheck className="w-5 h-5" />
                    </div>
                 </div>
                 <div className="flex flex-col gap-1">
                    <span className="text-[#1A1A2E] font-bold font-dm-mono text-2xl tracking-tight">DID:6001...118</span>
                    <span className="text-[#6B7280] text-sm font-medium flex items-center gap-1.5 uppercase tracking-wider">
                      <Lock className="w-3.5 h-3.5" /> Immutable Profile
                    </span>
                 </div>
              </div>

              {/* Aggregated Stats Grid */}
              <div className="flex-1 w-full grid grid-cols-2 gap-4 lg:pr-[20%]">
                 {[
                   { icon: Bike, label: "Deliveries", val: "12.4k" },
                   { icon: Car, label: "Rides", val: "3,892" },
                   { icon: Wrench, label: "Tasks", val: "450+" },
                   { icon: Star, label: "Rating", val: "4.9", sub: "/5" }
                 ].map((stat, i) => (
                   <div key={i} className="flex flex-col bg-[#FAFAF9] p-5 rounded-[16px] border border-gray-100">
                     <div className="flex items-center gap-2 text-[#6B7280] text-xs uppercase tracking-widest mb-3">
                       <stat.icon className="w-4 h-4 text-[#0D6E6E]" /> {stat.label}
                     </div>
                     <div className="text-3xl font-bold font-jakarta text-[#1A1A2E]">
                       {stat.val}
                       {stat.sub && <span className="text-lg text-[#6B7280] font-normal">{stat.sub}</span>}
                     </div>
                   </div>
                 ))}
              </div>

              {/* Floating Interactive Glass Cards */}
              <div className="float-1 absolute top-12 -left-6 lg:-left-12 bg-white/80 border border-gray-200 p-5 rounded-[16px] shadow-card-hover min-w-[200px] backdrop-blur-xl">
                 <div className="flex items-center gap-2 mb-2">
                   <Shield className="w-4 h-4 text-[#22C55E]" />
                   <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">Trust Score Updated</span>
                 </div>
                 <span className="font-dm-mono text-4xl font-bold text-[#1A1A2E] flex items-center gap-2"><TrendingUp className="w-6 h-6 text-[#22C55E]" /> +45</span>
              </div>

              <div className="float-2 absolute bottom-20 lg:left-6 bg-white/80 border border-gray-200 p-5 rounded-[16px] shadow-card-hover min-w-[220px] backdrop-blur-xl flex flex-col">
                 <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">Connected Platforms</div>
                 <span className="font-dm-mono text-2xl font-bold text-[#1A1A2E] tracking-tighter">3 Verified Apps</span>
              </div>
              
              <div className="float-3 hidden lg:flex absolute top-32 right-[25%] bg-white/80 border border-[#0D6E6E]/30 bg-[#0D6E6E]/5 p-4 rounded-[12px] shadow-soft items-center gap-3 backdrop-blur-xl">
                 <div className="w-2 h-2 rounded-full bg-[#0D6E6E] animate-pulse"></div>
                 <span className="font-dm-mono text-sm font-semibold text-[#1A1A2E]">ZKP Synced</span>
              </div>
           </div>
        </div>
      </section>

      {/* 2. STATS STRIP - Full Bleed */}
      <section className="w-full bg-[#0D6E6E] text-white py-16 border-y border-[rgba(255,255,255,0.08)] bg-noise relative">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 grid grid-cols-2 lg:grid-cols-4 gap-y-12">
           {[
             { num: "11k+", label: "TRIPS & TASKS (DEMO PROFILE)" },
             { num: "₹2.2L+", label: "MONTHLY EARNINGS SHOWN (DEMO)" },
             { num: "4.7+", label: "TYPICAL RATING" },
             { num: "10+", label: "APP TYPES SUPPORTED" }
           ].map((stat, i) => (
             <div key={i} className={`flex flex-col items-start scroll-up ${i !== 0 ? 'lg:pl-12 lg:border-l lg:border-white/10' : ''}`}>
                <span className="font-dm-mono text-[56px] lg:text-[72px] font-bold tabular-nums leading-none tracking-tight">{stat.num}</span>
                <span className="font-sans text-[11px] tracking-[0.1em] text-white/70 uppercase mt-4">{stat.label}</span>
             </div>
           ))}
        </div>
      </section>

      {/* 3. INGESTION & FINANCE EDITORIAL LAYOUT */}
      <section className="w-full py-32 bg-[#FAFAF9]">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12 flex flex-col gap-32">
           
           {/* Data Ingestion */}
           <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24 scroll-up">
              <div className="w-full lg:w-1/2">
                 <div className="w-full h-[420px] bg-gray-100 rounded-[20px] shadow-inner relative overflow-hidden flex items-center justify-center border border-gray-200">
                    <Database className="w-32 h-32 text-gray-300 absolute" />
                    <div className="w-64 bg-white shadow-soft rounded-[16px] z-10 p-8 flex flex-col border border-gray-100 rotate-[-2deg] glow-hover">
                       <div className="flex items-center gap-3 mb-6">
                         <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
                           <Bike className="w-5 h-5 text-red-500" />
                         </div>
                         <h4 className="font-bold text-[#1A1A2E]">Connect Zomato</h4>
                       </div>
                       <div className="w-full h-10 bg-gray-50 border border-gray-200 rounded-md mb-3 flex items-center px-3">
                         <span className="text-xs font-dm-mono text-gray-400">partner_id / phone</span>
                       </div>
                       <div className="w-full h-10 bg-gray-50 border border-gray-200 rounded-md mb-6 flex items-center px-3">
                         <span className="text-xs font-dm-mono text-gray-400">••••••••</span>
                       </div>
                       <div className="w-full py-3 bg-[#1A1A2E] text-white text-sm font-bold rounded-md text-center">Authenticate</div>
                    </div>
                 </div>
              </div>
              <div className="w-full lg:w-1/2 flex flex-col items-start text-left">
                 <span className="inline-block text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase mb-4">Your apps, one profile</span>
                 <h2 className="text-[40px] md:text-[56px] font-[800] leading-[1.05] tracking-[-0.03em] font-jakarta text-[#1A1A2E] mb-6">
                    Connect. Verify. Done.
                 </h2>
                 <p className="text-xl text-[#6B7280] leading-[1.6]">
                    Link the platforms you already work on—food delivery, rides, freelancing, and more. We help you pull your work history into a single trusted profile you can share when it matters.
                 </p>
              </div>
           </div>

           {/* Financial Inclusion */}
           <div className="flex flex-col lg:flex-row-reverse items-center gap-16 lg:gap-24 scroll-up">
              <div className="w-full lg:w-1/2">
                 <div className="w-full h-[420px] bg-[#1A1A2E] rounded-[20px] shadow-2xl relative overflow-hidden flex items-center justify-center bg-noise">
                    <div className="w-full h-full absolute inset-0 mix-blend-overlay opacity-30" style={{ backgroundImage: "radial-gradient(circle at center, #0D6E6E 0%, transparent 60%)" }}></div>
                    <div className="w-[300px] bg-white/5 border border-white/10 rounded-[16px] backdrop-blur-md p-8 flex flex-col z-10 glow-hover">
                       <div className="flex items-center gap-4 border-b border-white/10 pb-6 mb-6">
                          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                            <Landmark className="w-5 h-5 text-black" />
                          </div>
                          <div className="flex flex-col">
                             <span className="text-white font-bold font-jakarta text-lg">HDFC Micro-Finance</span>
                             <span className="text-white/50 text-[10px] uppercase tracking-widest">Partner Integration</span>
                          </div>
                       </div>
                       <div className="mb-6">
                         <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Pre-Approved Credit</div>
                         <div className="text-4xl font-dm-mono text-[#F5A623] font-bold">₹50,000</div>
                       </div>
                       <div className="flex justify-between items-center py-3 border-t border-white/10">
                         <span className="text-sm text-gray-400">Interest Rate</span>
                         <span className="text-sm text-white font-medium">11.5% p.a.</span>
                       </div>
                       <div className="flex justify-between items-center py-3 border-t border-white/10">
                         <span className="text-sm text-gray-400">Eligibility</span>
                         <span className="text-sm text-[#22C55E] font-medium flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> ZKP Verified</span>
                       </div>
                    </div>
                 </div>
              </div>
              <div className="w-full lg:w-1/2 flex flex-col items-start text-left">
                 <span className="inline-block text-[#F5A623] font-bold text-[11px] tracking-widest uppercase mb-4">Financial Access</span>
                 <h2 className="text-[40px] md:text-[56px] font-[800] leading-[1.05] tracking-[-0.03em] font-jakarta text-[#1A1A2E] mb-6">
                    Turn reputation into capital.
                 </h2>
                 <p className="text-xl text-[#6B7280] leading-[1.6] mb-8">
                    Banks often ignore gig income because it does not sit on a salary slip. ApnaGig turns your real trips, ratings, and earnings into a clear trust signal—so you stand a fairer chance at credit and formal products.
                 </p>
                 <div className="flex items-center gap-4 text-sm font-medium text-[#1A1A2E]">
                   <span className="flex items-center gap-2 bg-gray-100 border border-gray-200 px-4 py-2 rounded-sm cursor-default"><CheckCircle2 className="w-4 h-4 text-[#0D6E6E]" /> Zero Collateral</span>
                   <span className="flex items-center gap-2 bg-gray-100 border border-gray-200 px-4 py-2 rounded-sm cursor-default"><CheckCircle2 className="w-4 h-4 text-[#0D6E6E]" /> Algorithmic Approval</span>
                 </div>
              </div>
           </div>

        </div>
      </section>

      {/* 4. ASYMMETRICAL PROTOCOL FLOW / CORE */}
      <section className="w-full py-32 bg-white border-y border-gray-200/60 overflow-hidden">
         <div className="max-w-[1200px] mx-auto px-6 lg:px-12 flex flex-col items-center">
            <span className="inline-block text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase mb-4 scroll-up">Why workers use ApnaGig</span>
            <h2 className="text-[40px] md:text-[56px] font-[800] leading-[1.05] tracking-[-0.03em] font-jakarta text-[#1A1A2E] text-center mb-24 scroll-up">
               Dignity, privacy,<br/>and a fair shot.
            </h2>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-8 lg:-gap-4">
               {/* Card 1 */}
               <div className="z-10 bg-[#FAFAF9] border border-gray-200 shadow-soft p-10 lg:p-12 w-full lg:w-[400px] rotate-[-2deg] glow-hover scroll-up lg:-mr-8">
                  <div className="w-12 h-12 bg-[#0D6E6E]/10 flex items-center justify-center rounded-sm mb-6">
                    <Lock className="w-6 h-6 text-[#0D6E6E]" />
                  </div>
                  <h4 className="text-xl font-bold font-jakarta text-[#1A1A2E] mb-3">You stay in control</h4>
                  <p className="font-ss01 text-lg text-[#6B7280] leading-[1.5]">
                     Share proof of your work when you choose—not your full private details every time someone asks.
                  </p>
               </div>

               {/* Card 2 */}
               <div className="z-20 bg-white border border-gray-200 border-l-[3px] border-l-[#F5A623] shadow-card-hover p-10 lg:p-12 w-full lg:w-[420px] rotate-[0deg] glow-hover scroll-up lg:-mt-12">
                  <div className="w-12 h-12 bg-[#F5A623]/10 flex items-center justify-center rounded-sm mb-6">
                    <WifiOff className="w-6 h-6 text-[#F5A623]" />
                  </div>
                  <h4 className="text-xl font-bold font-jakarta text-[#1A1A2E] mb-3">Works on patchy networks</h4>
                  <p className="font-ss01 text-lg text-[#6B7280] leading-[1.5]">
                     Built for real life—spotty data, long shifts, and tier-2 and tier-3 cities included.
                  </p>
               </div>

               {/* Card 3 */}
               <div className="z-10 bg-[#FAFAF9] border border-gray-200 shadow-soft p-10 lg:p-12 w-full lg:w-[400px] rotate-[1.5deg] glow-hover scroll-up lg:-ml-8">
                  <div className="w-12 h-12 bg-[#1A1A2E]/5 flex items-center justify-center rounded-sm mb-6">
                    <MessageSquare className="w-6 h-6 text-[#1A1A2E]" />
                  </div>
                  <h4 className="text-xl font-bold font-jakarta text-[#1A1A2E] mb-3">Sign up on Telegram too</h4>
                  <p className="font-ss01 text-lg text-[#6B7280] leading-[1.5]">
                     Prefer chat? Complete the same steps on Telegram if typing on a phone is easier than a long form.
                  </p>
               </div>
            </div>
         </div>
      </section>

      {/* News Section */}
      <NewsSection />

      {/* 5. GIGANTIC CTA */}
      <section className="relative w-full min-h-[500px] lg:min-h-[600px] flex items-center justify-center bg-[#FAFAF9] overflow-hidden border-b border-gray-200">
         <div className="max-w-[1000px] mx-auto text-center px-6 flex flex-col items-center relative z-10 scroll-up">
            <h2 className="text-[64px] md:text-[80px] lg:text-[104px] font-[800] leading-[1.0] tracking-[-0.05em] font-jakarta text-[#1A1A2E] mb-6">
               Scale the<br/>unorganized sector.
            </h2>
            <p className="text-xl text-[#6B7280] max-w-2xl mb-12">
              Create your profile in minutes. See your workspace, link your work, and be ready when a bank or recruiter asks for proof.
            </p>
            <div className="relative group">
               <div className="absolute -inset-4 bg-[#F5A623] opacity-[0.15] blur-[40px] group-hover:opacity-[0.25] transition-opacity duration-500 rounded-full"></div>
               <Link href="/signup" className="relative px-12 py-6 bg-[#1A1A2E] text-white border border-[#1A1A2E] rounded-none hover:bg-white hover:text-[#1A1A2E] transition-all duration-300 font-bold text-xl tracking-tight shadow-card-hover flex items-center gap-3">
                 Create your profile
                 <ChevronRight className="w-6 h-6" />
               </Link>
            </div>
            
            <div className="mt-16 flex flex-col md:flex-row items-center justify-center gap-4 text-xs font-dm-mono text-gray-500 uppercase tracking-widest">
              <span>Decentralized Infrastructure</span>
              <span className="hidden md:block text-gray-300">•</span>
              <div className="flex items-center gap-3 text-gray-400">
                <span className="hover:text-[#1A1A2E] transition-colors cursor-pointer">ISACA</span>
                <span className="text-gray-300">×</span>
                <span className="hover:text-[#1A1A2E] transition-colors cursor-pointer">ACM SIGAI</span>
                <span className="text-gray-300">×</span>
                <span className="hover:text-[#1A1A2E] transition-colors cursor-pointer">NSDC</span>
              </div>
            </div>
         </div>
      </section>

      {/* 6. FOOTER */}
      <footer className="w-full bg-[#1A1A2E] text-white pt-32 pb-12 px-6 flex flex-col items-center relative overflow-hidden bg-noise">
         
         <div className="absolute top-[-10px] left-0 w-full flex justify-center text-center opacity-[0.03] pointer-events-none select-none">
            <span className="font-jakarta font-[800] text-[18vw] leading-[0.8] tracking-tighter whitespace-nowrap">APNAGIG. ID</span>
         </div>

         <div className="max-w-[1440px] w-full grid grid-cols-2 md:grid-cols-5 gap-12 lg:gap-8 mb-20 relative z-10">
            <div className="col-span-2">
               <Link href="/" className="flex items-center gap-3 mb-6 opacity-90 hover:opacity-100 transition-opacity">
                  <div className="w-10 h-10 flex items-center justify-center bg-[#0D6E6E] rounded-sm">
                     <ApnaGigLogo size={28} className="text-white" />
                  </div>
                  <span className="font-[800] font-ss01 text-2xl tracking-tight text-white font-jakarta">ApnaGig</span>
               </Link>
               <p className="text-[#6B7280] max-w-xs text-[15px] leading-relaxed">
                  One trusted profile for your gig work—so you can borrow, get hired, and access schemes without losing your story in paperwork.
               </p>
            </div>

            <div className="flex flex-col gap-4">
               <h4 className="font-bold font-jakarta mb-4 tracking-widest text-[#0D6E6E] text-[11px] uppercase">Product</h4>
               <Link href="/how-it-works" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">How it works</Link>
               <Link href="/dashboard/profile" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">Vault & profile</Link>
            </div>

            <div className="flex flex-col gap-4">
               <h4 className="font-bold font-jakarta mb-4 tracking-widest text-[#0D6E6E] text-[11px] uppercase">Ecosystem</h4>
               <Link href="/banks" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">Bank underwriting</Link>
               <Link href="/features" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">Capabilities</Link>
            </div>

            <div className="flex flex-col gap-4">
               <h4 className="font-bold font-jakarta mb-4 tracking-widest text-[#0D6E6E] text-[11px] uppercase">Trust &amp; safety</h4>
               <Link href="/features" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">Privacy &amp; your data</Link>
               <Link href="/banks" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">For banks &amp; lenders</Link>
            </div>
         </div>

         <div className="max-w-[1440px] w-full pt-8 border-t border-[rgba(255,255,255,0.08)] flex justify-between gap-4 text-[13px] text-gray-500 relative z-10">
            <p>© {new Date().getFullYear()} ApnaGig. All rights reserved.</p>
         </div>
      </footer>
    </main>
  );
}