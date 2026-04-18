"use client";
import { QrCode, Smartphone, BarChart3, Fingerprint } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

export default function HowItWorks() {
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
      <main ref={containerRef} className="w-full flex justify-center flex-col bg-[#FAFAF9] font-inter overflow-x-hidden pt-12 md:pt-24 min-h-screen bg-noise border-b border-[rgba(0,0,0,0.06)]">
         <section className="w-full py-24 px-6 flex justify-center">
            <div className="max-w-[1200px] w-full">
               <div className="text-left mb-16 scroll-fade-up">
                  <span className="inline-block text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase mb-4">How it works</span>
                  <h1 className="text-5xl md:text-[76px] font-[800] tracking-[-0.03em] font-jakarta text-[#1A1A2E] leading-[1.05]">
                     One Profile.<br/>
                     <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D6E6E] to-[#F5A623]">Total Control.</span>
                  </h1>
                  <p className="text-[#6B7280] mt-8 text-xl max-w-lg leading-relaxed">We help you turn scattered gig work into one profile you can share—with you in charge of what others see.</p>
               </div>

               {/* Asymmetric 60/40 Split */}
               <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
                  
                  {/* Step 1: 60% Width Container */}
                  <div className="col-span-1 lg:col-span-7 scroll-fade-up bg-white rounded-[20px] p-10 border border-gray-200 shadow-soft flex flex-col justify-between min-h-[500px] glow-hover overflow-hidden relative">
                     <div className="absolute right-0 top-0 w-64 h-64 bg-[#0D6E6E] rounded-full blur-[100px] opacity-[0.05] pointer-events-none"></div>
                     <div className="mb-10 w-full md:w-3/4">
                        <div className="flex items-center gap-4 mb-6">
                           <div className="w-12 h-12 bg-[#0D6E6E] text-white rounded-full flex items-center justify-center font-bold text-xl shadow-lg font-jakarta">1</div>
                           <h3 className="text-[32px] font-[800] tracking-tight font-jakarta text-[#1A1A2E]">Connect Accounts</h3>
                        </div>
                        <p className="text-[#6B7280] leading-[1.6] text-lg">
                           Add the apps you already earn from—food delivery, rides, freelancing, errands, and more—so your trips and ratings live in one place instead of five different apps.
                        </p>
                     </div>
                     <div className="w-full h-48 bg-[#FAFAF9] rounded-t-[12px] border-t border-l border-r border-[rgba(0,0,0,0.04)] shadow-inner relative overflow-hidden flex items-end justify-center px-8 flex-col gap-4">
                         <div className="w-full bg-white h-16 rounded-[12px] border border-gray-100 shadow-sm flex items-center px-6 gap-4 animate-pulse">
                            <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                            <div className="w-32 h-4 bg-gray-200 rounded-sm"></div>
                         </div>
                         <div className="w-[85%] bg-white h-16 rounded-[12px] border border-gray-100 shadow-sm flex items-center px-6 gap-4 mx-auto animate-pulse">
                            <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                            <div className="w-24 h-4 bg-gray-200 rounded-sm"></div>
                         </div>
                     </div>
                  </div>

                  {/* 40% Stacked Container */}
                  <div className="col-span-1 lg:col-span-5 flex flex-col gap-6">
                     
                     {/* Step 2 */}
                     <div className="flex-1 scroll-fade-up bg-[#FAFAF9] rounded-[20px] p-8 border border-gray-200 border-l-[4px] border-l-[#0D6E6E] shadow-soft flex flex-col glow-hover">
                        <div className="flex items-center gap-4 mb-4">
                           <div className="w-10 h-10 bg-white border border-gray-200 text-[#0D6E6E] rounded-full flex items-center justify-center font-bold text-lg font-jakarta">2</div>
                           <h3 className="text-2xl font-bold font-jakarta text-[#1A1A2E]">Build Identity</h3>
                        </div>
                        <p className="text-[#6B7280] leading-[1.6] mb-6">
                           We roll your work history, ratings, and typical earnings into a single trusted profile—your ApnaGig trust score—so it is ready when you apply for credit or a new gig.
                        </p>
                        <div className="flex-1 w-full bg-white rounded-[12px] border border-gray-100 flex items-center justify-center min-h-[120px]">
                           <div className="text-center">
                              <span className="font-ss01 font-bold text-[#1A1A2E] text-2xl tracking-tight">Trust Score<br/>Generating...</span>
                           </div>
                        </div>
                     </div>

                     {/* Step 3 */}
                     <div className="flex-1 scroll-fade-up bg-white rounded-[20px] p-8 border border-gray-200 shadow-soft flex flex-col justify-between glow-hover">
                        <div className="mb-6">
                           <div className="flex items-center gap-4 mb-4">
                              <div className="w-10 h-10 bg-white border border-gray-200 text-[#1A1A2E] rounded-full flex items-center justify-center font-bold text-lg font-jakarta">3</div>
                              <h3 className="text-2xl font-bold font-jakarta text-[#1A1A2E]">Share Privately</h3>
                           </div>
                           <p className="text-[#6B7280] leading-[1.6]">
                              When a bank or employer needs proof, you share a verification—not your passwords and not more data than necessary.
                           </p>
                        </div>
                        <div className="w-full flex items-center justify-between bg-[#FAFAF9] p-4 rounded-[12px] border border-gray-100">
                           <span className="font-dm-mono text-[#0D6E6E] font-medium text-sm">Verify in your workspace</span>
                           <QrCode className="w-6 h-6 text-[#1A1A2E]" />
                        </div>
                     </div>

                  </div>
               </div>
            </div>
         </section>
      </main>
   );
}
