"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

export default function Recruiters() {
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
      <main ref={containerRef} className="w-full flex justify-center flex-col bg-[#F9F7F4] font-inter overflow-x-hidden pt-12 md:pt-24 min-h-screen">
         <section className="w-full py-24 px-6 flex justify-center">
            <div className="max-w-4xl w-full scroll-fade-up bg-[#0D6E6E]/5 border border-[#0D6E6E]/10 rounded-[2rem] p-10 md:p-16 flex flex-col items-start shadow-soft">
               <div className="w-16 h-16 bg-[#0D6E6E] rounded-full flex items-center justify-center mb-8 shadow-sm">
                  <Search className="w-8 h-8 text-white" />
               </div>
               <h1 className="text-4xl md:text-5xl font-bold font-jakarta text-[#1A1A2E] mb-6">For Recruiters</h1>
               <p className="text-[#6B7280] leading-relaxed mb-10 text-xl">
                  Filter and find verified, skilled gig workers who are currently #OpenToWork. Save hours of vetting time by accessing our pool of pre-verified independent talent.
               </p>
               <Link href="/recruiters/signup" className="px-8 py-4 border-2 border-[#0D6E6E] bg-[#0D6E6E] text-white font-bold rounded-full hover:bg-[#0A4A4A] transition-colors w-full md:w-auto text-center text-lg">
                  Find Candidates
               </Link>
            </div>
         </section>
      </main>
   );
}
