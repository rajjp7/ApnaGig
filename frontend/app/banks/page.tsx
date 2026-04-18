"use client";
import { Building } from "lucide-react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

export default function Banks() {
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
      <main ref={containerRef} className="w-full flex justify-center flex-col bg-white font-inter overflow-x-hidden pt-12 md:pt-24 min-h-screen">
         <section className="w-full bg-white py-24 px-6 flex justify-center">
            <div className="max-w-4xl w-full scroll-fade-up bg-[#F9F7F4] border border-gray-200 rounded-[2rem] p-10 md:p-16 flex flex-col items-start shadow-soft">
               <div className="w-16 h-16 bg-white border border-gray-200 rounded-full flex items-center justify-center mb-8 shadow-sm">
                  <Building className="w-8 h-8 text-[#0D6E6E]" />
               </div>
               <h1 className="text-4xl md:text-5xl font-bold font-jakarta text-[#1A1A2E] mb-6">For Banks & Lenders</h1>
               <p className="text-[#6B7280] leading-relaxed mb-10 text-xl">
                  Gig workers repay when you can see their real income and behaviour—not only a CIBIL score. ApnaGig gives you verified trust signals while workers keep control of sensitive details. They can also add bank or income checks in-app to strengthen their file.
               </p>
               <Link href="/signup" className="px-8 py-4 border-2 border-[#0D6E6E] text-[#0D6E6E] font-bold rounded-full hover:bg-[#0D6E6E] hover:text-white transition-colors w-full md:w-auto text-center text-lg">
                  Talk to us about a pilot
               </Link>
            </div>
         </section>
      </main>
   );
}
