"use client";

import Link from "next/link";
import { Shield, ChevronRight, Verified, Link as LinkIcon, BarChart3, Database, ShieldCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function LandingPage() {
  const containerRef = useRef<HTMLElement>(null);
  
  useEffect(() => {
    if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(".fade-up", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: "power3.out" });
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
        {/* Subtle dot matrix grid via a CSS class defined in globals.css */}
        <div className="absolute inset-0 z-0 dot-matrix opacity-[0.15]"></div>

        <div className="z-10 w-full lg:w-1/2 flex flex-col items-start pr-0 lg:pr-12 relative">
           <div className="fade-up inline-block px-3 py-1 bg-[#0D6E6E]/10 border border-[#0D6E6E]/20 text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase rounded-sm mb-8">For Gig Workers</div>
           <h1 className="fade-up text-[64px] md:text-[76px] lg:text-[88px] font-[800] leading-[1.05] tracking-[-0.04em] font-jakarta text-[#1A1A2E] mb-8">
             Your Work.<br/>
             <span className="ml-0 md:ml-[48px] text-transparent bg-clip-text bg-gradient-to-r from-[#0D6E6E] to-[#F5A623]">Your Future.</span>
           </h1>
           <p className="fade-up text-xl text-[#6B7280] mb-12 max-w-lg leading-[1.6]">
             Build a portable digital profile that banks, recruiters, and institutions verify instantly — powered entirely by your real gig work history.
           </p>
           <div className="fade-up flex flex-col sm:flex-row items-center gap-6 w-full">
             <Link href="/signup" className="w-full sm:w-auto px-10 py-5 bg-[#0D6E6E] text-white rounded-none hover:bg-[rgba(13,110,110,0.95)] shadow-card-hover transition-all duration-300 font-semibold text-lg flex items-center justify-center gap-3">
               <span>Start Building Free</span>
               <ChevronRight className="w-5 h-5 opacity-70" />
             </Link>
             <Link href="/how-it-works" className="w-full sm:w-auto text-[#1A1A2E] font-medium text-lg link-underline inline-block pb-1">
               Read how it works
             </Link>
           </div>
        </div>

        {/* HERO MOCKUP (Clipping Right Edge) */}
        <div className="z-10 w-full lg:w-[60%] lg:absolute lg:right-[-10%] lg:top-[50%] lg:-translate-y-1/2 mt-16 lg:mt-0 relative fade-up">
           <div className="w-[120%] lg:w-[1000px] h-[550px] bg-white rounded-l-[24px] border border-gray-200 shadow-2xl p-6 relative overflow-hidden flex flex-col gap-6">
              {/* Fake UI Header */}
              <div className="w-full border-b border-gray-100 pb-4 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-[12px]"></div>
                    <div className="flex flex-col gap-2">
                       <div className="w-32 h-4 bg-gray-200 rounded-sm"></div>
                       <div className="w-20 h-3 bg-gray-100 rounded-sm"></div>
                    </div>
                 </div>
              </div>
              <div className="w-full flex-1 flex gap-6">
                 <div className="flex-1 bg-gray-50 rounded-[16px] border border-gray-100"></div>
                 <div className="flex-1 bg-gray-50 rounded-[16px] border border-gray-100"></div>
                 <div className="flex-1 bg-gray-50 rounded-[16px] border border-gray-100"></div>
              </div>
              <div className="w-full h-32 bg-gray-50 rounded-[16px] border border-gray-100"></div>

              {/* Floating Interactive Glass Cards */}
              <div className="float-1 absolute top-20 -left-6 lg:-left-12 bg-glass border border-white/60 p-5 rounded-[16px] shadow-card-hover min-w-[200px] backdrop-blur-xl">
                 <div className="flex items-center gap-2 mb-2">
                   <Shield className="w-4 h-4 text-[#22C55E]" />
                   <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">Trust Score</span>
                 </div>
                 <span className="font-dm-mono text-4xl font-bold text-[#1A1A2E] tabular-nums tracking-tighter">845</span>
              </div>

              <div className="float-2 absolute bottom-24 lg:left-6 bg-glass border border-white/60 p-5 rounded-[16px] shadow-card-hover min-w-[220px] backdrop-blur-xl flex flex-col">
                 <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">Avg Income</div>
                 <span className="font-dm-mono text-2xl font-bold text-[#1A1A2E] tabular-nums tracking-tighter shimmer">₹42,000/mo</span>
              </div>
              
              <div className="float-3 hidden lg:flex absolute top-40 right-[25%] bg-glass border border-[#22C55E]/30 bg-[#22C55E]/5 p-4 rounded-[12px] shadow-soft items-center gap-3 backdrop-blur-xl">
                 <div className="w-2 h-2 rounded-full bg-[#22C55E]"></div>
                 <span className="font-dm-mono text-sm font-semibold text-[#1A1A2E]">Blockchain Verified</span>
              </div>
           </div>
        </div>
      </section>

      {/* 2. STATS STRIP - Full Bleed */}
      <section className="w-full bg-[#0D6E6E] text-white py-16 border-y border-[rgba(255,255,255,0.08)] bg-noise relative">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 grid grid-cols-2 lg:grid-cols-4 gap-y-12">
           {[
             { num: "3.2M", label: "VERIFIED GIGS" },
             { num: "₹180Cr", label: "INCOME PROVEN" },
             { num: "4.8", label: "AVG PLATFORM RATING" },
             { num: "12+", label: "PLATFORMS INTEGRATED" }
           ].map((stat, i) => (
             <div key={i} className={`flex flex-col items-start scroll-up ${i !== 0 ? 'lg:pl-12 lg:border-l lg:border-white/10' : ''}`}>
                <span className="font-dm-mono text-[56px] lg:text-[72px] font-bold tabular-nums leading-none tracking-tight">{stat.num}</span>
                <span className="font-sans text-[11px] tracking-[0.1em] text-white/70 uppercase mt-4">{stat.label}</span>
             </div>
           ))}
        </div>
      </section>

      {/* 3. PROBLEM / SOLUTION EDITORIAL LAYOUT */}
      <section className="w-full py-32 bg-[#FAFAF9]">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12 flex flex-col gap-32">
           
           <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24 scroll-up">
              <div className="w-full lg:w-1/2">
                 <div className="w-full h-[400px] bg-gray-100 rounded-[20px] shadow-inner relative overflow-hidden flex relative items-center justify-center border border-gray-200">
                    <Database className="w-32 h-32 text-gray-300 absolute" />
                    <div className="w-64 h-32 bg-white shadow-soft rounded-[12px] z-10 p-6 flex flex-col border border-gray-100 rotate-[-4deg] glow-hover">
                       <div className="w-1/2 h-3 bg-gray-100 rounded-sm mb-4"></div>
                       <div className="w-full h-8 bg-gray-50 rounded-sm"></div>
                    </div>
                    <div className="w-64 h-32 bg-white shadow-soft rounded-[12px] z-10 p-6 flex flex-col border border-gray-100 rotate-[6deg] glow-hover absolute top-20 right-10 flex flex-col gap-4">
                       <div className="w-1/3 h-3 bg-gray-100 rounded-sm"></div>
                       <div className="w-3/4 h-8 bg-gray-50 rounded-sm"></div>
                    </div>
                 </div>
              </div>
              <div className="w-full lg:w-1/2 flex flex-col items-start text-left">
                 <span className="inline-block text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase mb-4">The Fragmentation Problem</span>
                 <h2 className="text-[40px] md:text-[56px] font-[800] leading-[1.05] tracking-[-0.03em] font-jakarta text-[#1A1A2E] mb-6">
                    Your data is scattered everywhere.
                 </h2>
                 <p className="text-xl text-[#6B7280] leading-[1.6]">
                    You work on Uber, Swiggy, and Upwork. But each platform holds your history in an isolated silo. When you need proof of income, nobody connects the dots.
                 </p>
              </div>
           </div>

           <div className="flex flex-col lg:flex-row-reverse items-center gap-16 lg:gap-24 scroll-up">
              <div className="w-full lg:w-1/2">
                 <div className="w-full h-[400px] bg-[#1A1A2E] rounded-[20px] shadow-2xl relative overflow-hidden flex items-center justify-center bg-noise">
                    <div className="w-full h-full absolute inset-0 mix-blend-overlay opacity-30" style={{ backgroundImage: "radial-gradient(circle at center, #0D6E6E 0%, transparent 60%)" }}></div>
                    <div className="w-72 h-80 bg-white/5 border border-white/10 rounded-[16px] backdrop-blur-md p-8 flex flex-col gap-6 z-10 glow-hover">
                       <div className="flex items-center gap-4 border-b border-white/10 pb-6">
                          <ShieldCheck className="w-8 h-8 text-[#F5A623]" />
                          <div className="flex flex-col">
                             <span className="text-white font-bold font-jakarta text-xl">Identity Unified</span>
                             <span className="text-white/50 text-[11px] uppercase tracking-widest">Bank Verification</span>
                          </div>
                       </div>
                       <div className="flex-1 flex flex-col gap-4 justify-center">
                          <div className="w-full h-12 bg-white/5 rounded-sm flex items-center px-4">
                             <div className="w-4 h-4 rounded-full bg-[#22C55E] mr-3"></div>
                             <div className="w-1/2 h-2 bg-white/20 rounded-full"></div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
              <div className="w-full lg:w-1/2 flex flex-col items-start text-left">
                 <span className="inline-block text-[#F5A623] font-bold text-[11px] tracking-widest uppercase mb-4">The Solution</span>
                 <h2 className="text-[40px] md:text-[56px] font-[800] leading-[1.05] tracking-[-0.03em] font-jakarta text-[#1A1A2E] mb-6">
                    A single truth, owned completely by you.
                 </h2>
                 <p className="text-xl text-[#6B7280] leading-[1.6]">
                    ApnaGig aggregates your cross-platform presence into zero-knowledge verifiable credentials. Banks trust the math, you keep your raw data out of plain sight.
                 </p>
              </div>
           </div>

        </div>
      </section>

      {/* 4. ASYMMETRICAL TESTIMONIALS */}
      <section className="w-full py-32 bg-white border-y border-gray-200/60 overflow-hidden">
         <div className="max-w-[1200px] mx-auto px-6 lg:px-12 flex flex-col items-center">
            <span className="inline-block text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase mb-4 scroll-up">Social Proof</span>
            <h2 className="text-[40px] md:text-[56px] font-[800] leading-[1.05] tracking-[-0.03em] font-jakarta text-[#1A1A2E] text-center mb-24 scroll-up">
               Trusted by thousands.
            </h2>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-0 lg:-gap-8">
               <div className="z-10 bg-[#FAFAF9] border border-gray-200 shadow-soft p-10 lg:p-12 w-full lg:w-[450px] rotate-[-2deg] glow-hover scroll-up mb-8 lg:mb-0 lg:-mr-12">
                  <p className="font-ss01 text-xl lg:text-2xl text-[#1A1A2E] font-medium leading-[1.5] mb-8">
                     "Finally got my first big vehicle loan approved because I could seamlessly prove my 3-year Swiggy consistency direct to the bank."
                  </p>
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-gray-200 rounded-sm"></div>
                     <div className="flex flex-col">
                        <span className="font-bold text-[#1A1A2E]">Ravi S.</span>
                        <span className="text-[12px] text-[#6B7280]">Delivery Partner, Bangalore</span>
                     </div>
                  </div>
               </div>

               <div className="z-20 bg-white border border-gray-200 border-l-[3px] border-l-[#F5A623] shadow-card-hover p-10 lg:p-12 w-full lg:w-[480px] rotate-[0deg] glow-hover scroll-up mb-8 lg:mb-0 lg:-mt-12">
                  <p className="font-ss01 text-xl lg:text-2xl text-[#1A1A2E] font-medium leading-[1.5] mb-8">
                     "The ability to aggregate Upwork contracts and Fiverr income into one PDF that is cryptographically verified is an utter game changer for freelancers."
                  </p>
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-gray-200 rounded-sm"></div>
                     <div className="flex flex-col">
                        <span className="font-bold text-[#1A1A2E]">Anita W.</span>
                        <span className="text-[12px] text-[#6B7280]">Independent Developer</span>
                     </div>
                  </div>
               </div>

               <div className="z-10 bg-[#FAFAF9] border border-gray-200 shadow-soft p-10 lg:p-12 w-full lg:w-[450px] rotate-[1.5deg] glow-hover scroll-up lg:-ml-12">
                  <p className="font-ss01 text-xl lg:text-2xl text-[#1A1A2E] font-medium leading-[1.5] mb-8">
                     "I use the WhatsApp integration to securely share my trust score credential with private clients before signing big home repair contracts."
                  </p>
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-gray-200 rounded-sm"></div>
                     <div className="flex flex-col">
                        <span className="font-bold text-[#1A1A2E]">Suresh P.</span>
                        <span className="text-[12px] text-[#6B7280]">Urban Company Pro</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* 5. GIGANTIC CTA */}
      <section className="relative w-full min-h-[500px] lg:min-h-[600px] flex items-center justify-center bg-[#FAFAF9] overflow-hidden border-b border-gray-200">
         <div className="max-w-[1000px] mx-auto text-center px-6 flex flex-col items-center relative z-10 scroll-up">
            <h2 className="text-[64px] md:text-[80px] lg:text-[104px] font-[800] leading-[1.0] tracking-[-0.05em] font-jakarta text-[#1A1A2E] mb-12">
               Take back<br/>your power.
            </h2>
            <div className="relative group">
               <div className="absolute -inset-4 bg-[#F5A623] opacity-[0.15] blur-[40px] group-hover:opacity-[0.25] transition-opacity duration-500 rounded-full"></div>
               <Link href="/signup" className="relative px-12 py-6 bg-[#1A1A2E] text-white border border-[#1A1A2E] rounded-none hover:bg-white hover:text-[#1A1A2E] transition-all duration-300 font-bold text-xl tracking-tight shadow-card-hover inline-block">
                  Build Your Free Profile
               </Link>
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
                     <ShieldCheck className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-[800] font-ss01 text-2xl tracking-tight text-white font-jakarta">ApnaGig</span>
               </Link>
               <p className="text-[#6B7280] max-w-xs text-[15px] leading-relaxed">
                  The unified digital credentialing network unlocking independent work, automated verification, and micro-lender finance.
               </p>
            </div>

            <div className="flex flex-col gap-4">
               <h4 className="font-bold font-jakarta mb-4 text-[#FAFAF9] tracking-widest text-[#0D6E6E] text-[11px] uppercase">Product</h4>
               <Link href="/how-it-works" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">For Workers</Link>
               <Link href="/features" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">Trust Score</Link>
            </div>

            <div className="flex flex-col gap-4">
               <h4 className="font-bold font-jakarta mb-4 text-[#FAFAF9] tracking-widest text-[#0D6E6E] text-[11px] uppercase">Business</h4>
               <Link href="/banks" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">Bank Underwriting</Link>
               <Link href="/recruiters" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">Recruiter Match</Link>
            </div>

            <div className="flex flex-col gap-4">
               <h4 className="font-bold font-jakarta mb-4 text-[#FAFAF9] tracking-widest text-[#0D6E6E] text-[11px] uppercase">Legal</h4>
               <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">Privacy Terms</Link>
               <Link href="/terms" className="text-gray-400 hover:text-white transition-colors text-sm w-max link-underline pb-1">Service Terms</Link>
            </div>
         </div>

         <div className="max-w-[1440px] w-full pt-8 border-t border-[rgba(255,255,255,0.08)] flex justify-between gap-4 text-[13px] text-gray-500 relative z-10">
            <p>© {new Date().getFullYear()} ApnaGig Network Inc. All rights reversed.</p>
         </div>
      </footer>
    </main>
  );
}