"use client";
import { QrCode } from "lucide-react";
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
      <main ref={containerRef} className="w-full flex justify-center flex-col bg-white font-inter overflow-x-hidden pt-12 md:pt-24">
         <section className="w-full bg-white py-24 px-6 flex justify-center min-h-[80vh]">
            <div className="max-w-6xl w-full">
               <div className="text-center md:text-left mb-16 scroll-fade-up">
                  <h1 className="text-4xl md:text-6xl font-bold font-jakarta text-[#1A1A2E]">One Profile. Total Control.</h1>
                  <p className="text-[#6B7280] mt-4 text-xl">Your data works for you. Start proving your reliability.</p>
               </div>

               <div className="flex flex-col gap-12 relative">
                  <div className="hidden md:block absolute left-[2.25rem] top-6 bottom-6 w-1 bg-gray-100" />
                  {[
                     { step: 1, title: "Connect", desc: "Link Uber, Swiggy, Upwork, Fiverr & more. We pull your work history automatically without looking at your passwords." },
                     { step: 2, title: "Build", desc: "We generate your verified Trust Score, income proof, skills graph, and secure credential cards." },
                     { step: 3, title: "Share", desc: "You decide who sees what. Share with a bank or recruiter via a QR code or secure temporary link." }
                  ].map((item, i) => (
                     <div key={i} className="flex flex-col md:flex-row items-center md:items-start gap-8 scroll-fade-up z-10 relative">
                        <div className="w-16 h-16 bg-[#0D6E6E] text-white rounded-full flex items-center justify-center font-bold text-2xl shrink-0 shadow-lg font-jakarta">
                           {item.step}
                        </div>
                        <div className="bg-[#F9F7F4] p-8 mt-2 md:mt-0 rounded-2xl flex-1 flex flex-col md:flex-row gap-8 items-center border border-gray-100 shadow-soft">
                           <div className="flex-1 text-center md:text-left">
                              <h3 className="text-2xl font-bold font-jakarta text-[#1A1A2E] mb-3">{item.title}</h3>
                              <p className="text-[#6B7280] leading-relaxed text-lg">{item.desc}</p>
                           </div>
                           <div className="w-full md:w-64 h-40 bg-white rounded-xl shadow-inner border border-gray-100 flex items-center justify-center text-gray-300 relative overflow-hidden">
                              {item.step === 1 && <div className="flex gap-2"><div className="w-10 h-10 bg-gray-200 rounded animate-pulse" /><div className="w-10 h-10 bg-gray-200 rounded animate-pulse" /><div className="w-10 h-10 bg-[#0D6E6E]/20 rounded animate-pulse" /></div>}
                              {item.step === 2 && <div className="w-32 h-32 border-8 border-[#0D6E6E] rounded-full flex items-center justify-center text-[#1A1A2E] font-bold">Score</div>}
                              {item.step === 3 && <QrCode className="w-20 h-20 text-[#1A1A2E]" />}
                           </div>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>
      </main>
   );
}
