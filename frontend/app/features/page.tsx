"use client";
import { Shield, Banknote, Lock, MessageSquare, Briefcase, LineChart } from "lucide-react";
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
      <main ref={containerRef} className="w-full flex justify-center flex-col bg-[#1A1A2E] font-inter overflow-x-hidden pt-12 md:pt-24 min-h-screen">
         <section className="w-full px-6 flex justify-center text-white py-24">
            <div className="max-w-6xl w-full">
               <div className="text-center mb-16 scroll-fade-up">
                  <h1 className="text-4xl md:text-6xl font-bold font-jakarta text-white mb-6">Powering true flexibility</h1>
                  <p className="text-gray-400 text-xl max-w-2xl mx-auto">Explore the rich capabilities ApnaGig provides to verify, protect, and leverage your gig identity.</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                     { icon: Shield, title: "Trust Score", desc: "AI-generated credibility score based on ratings, consistency, and verified income." },
                     { icon: Banknote, title: "Income Proof", desc: "Verified income statements that partner banks trust implicitly." },
                     { icon: Lock, title: "ZKP Privacy", desc: "Share proofs of your work completely without exposing raw platform login data." },
                     { icon: MessageSquare, title: "WhatsApp Integration", desc: "Receive alerts & share verified credentials securely via WhatsApp." },
                     { icon: Briefcase, title: "Recruiter Marketplace", desc: "Toggle #OpenToWork and get matched with relevant contracts automatically." },
                     { icon: LineChart, title: "Loan Eligibility", desc: "Get instant loan percentage recommendations to share directly with micro-lenders." }
                  ].map((f, i) => (
                     <div key={i} className="scroll-fade-up bg-white/5 border border-white/10 hover:border-[#0D6E6E] p-8 rounded-2xl flex flex-col gap-4 group transition-colors">
                        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-[#F5A623] transition-colors">
                           <f.icon className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="text-xl font-semibold font-jakarta text-white">{f.title}</h3>
                        <p className="text-gray-400 text-base leading-relaxed">{f.desc}</p>
                     </div>
                  ))}
               </div>
            </div>
         </section>
      </main>
   );
}
