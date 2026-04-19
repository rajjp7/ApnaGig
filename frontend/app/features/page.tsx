"use client";
import { Shield, Banknote, Lock, MessageSquare, Briefcase } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

export default function Features() {
   const containerRef = useRef<HTMLElement>(null);
   useEffect(() => {
      if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
         gsap.utils.toArray<HTMLElement>(".scroll-fade-up").forEach((element) => {
            gsap.fromTo(element, { y: 40, opacity: 0 }, {
               y: 0, opacity: 1, duration: 0.8, ease: "power2.out",
               scrollTrigger: { trigger: element, start: "top 85%", toggleActions: "play none none reverse" }
            });
         });
      }, containerRef);
      return () => ctx.revert();
   }, []);

   return (
      <main ref={containerRef} className="relative w-full flex justify-center flex-col bg-[#111927] font-inter overflow-x-hidden pt-24 min-h-screen bg-noise">
         
         <div className="absolute inset-0 z-0 pointer-events-none opacity-50 mix-blend-screen" style={{ background: "radial-gradient(circle at 50% 30%, rgba(13,110,110,0.2) 0%, transparent 60%)" }}></div>

         <section className="w-full px-6 flex justify-center text-white py-24 relative z-10">
            <div className="max-w-[1200px] w-full">
               <div className="text-left mb-20 scroll-fade-up">
                  <span className="inline-block text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase mb-4">Capabilities</span>
                  <h1 className="text-[56px] lg:text-[76px] font-[800] font-jakarta text-white leading-[1.05] tracking-[-0.03em] mb-6">
                     Powering true <br/>
                     <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D6E6E] to-[#F5A623]">flexibility.</span>
                  </h1>
                  <p className="text-gray-400 text-xl max-w-xl leading-[1.6]">What ApnaGig helps you carry every day: a fair trust score, proof of income, and control over who sees what.</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* BENTO GRID: Trust Score Span-2 Card */}
                  <div className="md:col-span-2 scroll-fade-up bg-white/5 border border-white/10 hover:border-white/20 p-10 rounded-[20px] flex flex-col md:flex-row gap-8 group glow-hover relative overflow-hidden backdrop-blur-md">
                     <div className="absolute right-[-10%] top-[-20%] w-[60%] h-[140%] bg-gradient-to-br from-[#0D6E6E]/20 to-transparent blur-[60px] pointer-events-none rounded-full transition-opacity opacity-50 group-hover:opacity-100"></div>
                     <div className="flex-1 z-10 flex flex-col justify-center">
                        <div className="w-14 h-14 bg-white/10 rounded-[12px] flex items-center justify-center mb-6">
                           <Shield className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-3xl font-bold font-jakarta text-white mb-4 tracking-tight">Trust score that grows with you</h3>
                        <p className="text-gray-400 text-lg leading-relaxed">
                           Your name, phone, linked apps, bank check, and safety signals combine into one easy score—so lenders and recruiters see the full picture, not just one app.
                        </p>
                     </div>
                     <div className="w-[200px] shrink-0 bg-black/40 rounded-[16px] border border-white/10 flex flex-col items-center justify-center p-6 z-10 shadow-inner">
                        <span className="uppercase text-[#6B7280] text-[10px] tracking-widest font-bold mb-2">Example</span>
                        <div className="relative w-32 h-32 flex items-center justify-center">
                           <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                             <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
                             <circle cx="50" cy="50" r="45" fill="none" stroke="#22C55E" strokeWidth="6" strokeDasharray="283" strokeDashoffset="85" strokeLinecap="round" className="opacity-80" />
                           </svg>
                           <span className="font-dm-mono text-3xl font-bold tabular-nums">72</span>
                        </div>
                     </div>
                  </div>

                  {/* Standard Bento Card */}
                  <div className="col-span-1 scroll-fade-up bg-white/5 border border-white/10 hover:border-white/20 p-8 rounded-[20px] flex flex-col justify-between group glow-hover backdrop-blur-md">
                     <div className="w-12 h-12 bg-white/10 rounded-[12px] flex items-center justify-center mb-6">
                        <Banknote className="w-6 h-6 text-white" />
                     </div>
                     <div>
                        <h3 className="text-2xl font-bold font-jakarta text-white mb-3">Income proof</h3>
                        <p className="text-gray-400 text-base leading-relaxed">Show steady earnings from your apps—or add a bank check—so loans and rentals do not depend only on a salary slip.</p>
                     </div>
                  </div>

                  <div className="col-span-1 scroll-fade-up bg-white/5 border border-white/10 hover:border-white/20 p-8 rounded-[20px] flex flex-col justify-between group glow-hover backdrop-blur-md">
                     <div className="w-12 h-12 bg-white/10 rounded-[12px] flex items-center justify-center mb-6">
                        <Lock className="w-6 h-6 text-white" />
                     </div>
                     <div>
                        <h3 className="text-2xl font-bold font-jakarta text-white mb-3">Share only what is needed</h3>
                        <p className="text-gray-400 text-base leading-relaxed">When a bank or employer verifies you, they see proof your work is real—not a dump of every personal detail.</p>
                     </div>
                  </div>

                  <div className="col-span-1 scroll-fade-up bg-white/5 border border-white/10 hover:border-white/20 p-8 rounded-[20px] flex flex-col justify-between group glow-hover backdrop-blur-md">
                     <div className="w-12 h-12 bg-white/10 rounded-[12px] flex items-center justify-center mb-6">
                        <MessageSquare className="w-6 h-6 text-white" />
                     </div>
                     <div>
                        <h3 className="text-2xl font-bold font-jakarta text-white mb-3">Sign up on Telegram</h3>
                        <p className="text-gray-400 text-base leading-relaxed">No laptop? Chat with our GigID bot on Telegram and complete the same steps as on the website.</p>
                     </div>
                  </div>

                  <div className="col-span-1 scroll-fade-up bg-white/5 border border-white/10 hover:border-white/20 p-8 rounded-[20px] flex flex-col justify-between group glow-hover backdrop-blur-md">
                     <div className="w-12 h-12 bg-[#0D6E6E]/20 rounded-[12px] flex items-center justify-center mb-6 border border-[#0D6E6E]/30">
                        <Briefcase className="w-6 h-6 text-[#0D6E6E]" />
                     </div>
                     <div>
                        <h3 className="text-2xl font-bold font-jakarta text-white mb-3">#OpenToWork</h3>
                        <p className="text-gray-400 text-base leading-relaxed">Turn visibility on when you want recruiters to find you—with clear consent, and turn it off when you need privacy.</p>
                     </div>
                  </div>

               </div>
            </div>
         </section>
      </main>
   );
}
