"use client";
import { User, QrCode, ToggleRight, Fingerprint } from "lucide-react";
import { useEffect, useRef } from "react";
import Link from "next/link";
import {
   ArrowRight, Shield, Database, Lock, Smartphone, MessageSquare, Zap, MapPin, Search, Star, Building, Briefcase, FileCheck2, Cpu, LineChart, Banknote, ShieldCheck
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function LandingPage() {
   const containerRef = useRef<HTMLElement>(null);

   useEffect(() => {
      if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
         gsap.fromTo(".hero-fade-up", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.15, ease: "power3.out" });
         gsap.utils.toArray<HTMLElement>(".scroll-fade-up").forEach((element) => {
            gsap.fromTo(element, { y: 40, opacity: 0 }, {
               y: 0, opacity: 1, duration: 0.8, ease: "power2.out",
               scrollTrigger: { trigger: element, start: "top 85%", toggleActions: "play none none reverse" }
            });
         });
         // Score Fill animation
         gsap.fromTo(".score-fill", { strokeDashoffset: 283 }, {
            strokeDashoffset: 80, duration: 1.5, ease: "power3.out",
            scrollTrigger: { trigger: ".score-container", start: "top 75%" }
         });
      }, containerRef);
      return () => ctx.revert();
   }, []);

   return (
      <main ref={containerRef} className="w-full flex justify-center flex-col bg-[#F9F7F4] font-inter overflow-x-hidden pt-12 md:pt-0">

         {/* 2. HERO SECTION */}
         <section className="relative w-full bg-gradient-to-br from-[#0D6E6E] to-[#0A4A4A] px-6 py-20 md:py-32 overflow-hidden flex justify-center">
            <div className="max-w-6xl w-full flex flex-col md:flex-row items-center gap-12 z-10">
               <div className="flex-1 text-center md:text-left text-white">
                  <h1 className="hero-fade-up text-5xl md:text-7xl font-[800] font-jakarta leading-[1.1] mb-6">
                     Your Work. <br />Your Identity. <br />Your Future.
                  </h1>
                  <p className="hero-fade-up text-lg md:text-xl text-[#F9F7F4]/90 mb-10 max-w-lg mx-auto md:mx-0">
                     Build a portable digital profile that banks, recruiters, and institutions can verify — powered by your real gig work history.
                  </p>
                  <div className="hero-fade-up flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
                     <Link href="/signup" className="w-full sm:w-auto px-8 py-4 bg-[#F5A623] hover:bg-[#D4891A] text-[#1A1A2E] font-bold rounded-full transition-all hover:scale-[1.03] flex items-center justify-center gap-2 shadow-soft">
                        Get Your Free Profile <ArrowRight className="w-5 h-5" />
                     </Link>
                     <Link href="/how-it-works" className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white/30 hover:bg-white hover:text-[#0D6E6E] text-white font-bold rounded-full transition-all flex items-center justify-center">
                        See How It Works
                     </Link>
                  </div>

                  <div className="hero-fade-up mt-12 pt-8 border-t border-white/20 flex flex-col items-center md:items-start gap-4">
                     <p className="text-sm font-jakarta text-white/80">Trusted by 10,000+ gig workers across platforms</p>
                     <div className="flex items-center gap-6 opacity-70 grayscale hover:grayscale-0 transition-all">
                        {/* Mock platform logos via text for now, could be SVG */}
                        <span className="font-bold text-lg tracking-tight">UBER</span>
                        <span className="font-bold text-lg tracking-tight">Swiggy</span>
                        <span className="font-bold text-lg tracking-tight">Upwork</span>
                     </div>
                  </div>
               </div>

               <div className="flex-1 w-full max-w-sm md:max-w-md hero-fade-up">
                  <div className="bg-white rounded-2xl shadow-2xl p-6 relative">
                     <div className="absolute -top-4 -right-4 bg-[#22C55E] text-white px-4 py-1.5 rounded-full font-dm-mono text-sm shadow-md flex items-center gap-1 font-medium z-20">
                        ✓ Verified
                     </div>
                     <div className="flex items-center gap-4 border-b border-gray-100 pb-6 mb-6">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center relative">
                           <User className="w-8 h-8 text-gray-400" />
                        </div>
                        <div>
                           <h3 className="text-xl font-bold font-jakarta text-[#1A1A2E]">Rahul Sharma</h3>
                           <p className="text-sm text-[#6B7280]">Verified Gig Worker</p>
                        </div>
                     </div>

                     <div className="space-y-4">
                        <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
                           <span className="text-[#6B7280] font-medium text-sm">Trust Score</span>
                           <div className="flex items-center gap-2">
                              <ShieldCheck className="w-5 h-5 text-[#22C55E]" />
                              <span className="font-dm-mono font-bold text-lg text-[#1A1A2E]">845</span>
                           </div>
                        </div>
                        <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
                           <span className="text-[#6B7280] font-medium text-sm">Avg Monthly Income</span>
                           <span className="font-dm-mono font-bold text-lg text-[#1A1A2E]">₹42,000</span>
                        </div>
                        <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
                           <span className="text-[#6B7280] font-medium text-sm">Platforms Linked</span>
                           <div className="flex -space-x-2">
                              <div className="w-8 h-8 rounded-full bg-[#0D6E6E] border-2 border-white flex items-center justify-center text-white text-xs font-bold">U</div>
                              <div className="w-8 h-8 rounded-full bg-[#F5A623] border-2 border-white flex items-center justify-center text-white text-xs font-bold">S</div>
                              <div className="w-8 h-8 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white text-xs font-bold">L</div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </section>

         {/* 3. PROBLEM STATEMENT SECTION */}
         <section className="w-full bg-[#F9F7F4] py-24 px-6 flex justify-center">
            <div className="max-w-6xl w-full">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                     { icon: "🔗", title: "Your work is scattered across 6+ platforms" },
                     { icon: "🏦", title: "Banks reject you without formal employment proof" },
                     { icon: "👤", title: "No single verified identity exists for gig workers" }
                  ].map((item, i) => (
                     <div key={i} className="scroll-fade-up bg-white p-8 rounded-2xl shadow-soft border border-gray-100 flex flex-col items-center md:items-start text-center md:text-left transition-transform hover:-translate-y-1">
                        <div className="text-5xl mb-6">{item.icon}</div>
                        <h3 className="text-xl font-bold font-jakarta text-[#1A1A2E] leading-snug">{item.title}</h3>
                     </div>
                  ))}
               </div>
            </div>
         </section>



         {/* 6. TRUST SCORE SHOWCASE */}
         <section className="w-full bg-[#F9F7F4] py-24 px-6 flex justify-center">
            <div className="max-w-6xl w-full flex flex-col lg:flex-row items-center gap-16">
               <div className="flex-1 score-container relative flex justify-center scroll-fade-up">
                  <svg className="w-72 h-72 md:w-96 md:h-96 transform -rotate-90" viewBox="0 0 100 100">
                     <circle cx="50" cy="50" r="45" fill="none" stroke="#E5E7EB" strokeWidth="8" />
                     <circle className="score-fill" cx="50" cy="50" r="45" fill="none" stroke="#22C55E" strokeWidth="8" strokeDasharray="283" strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                     <span className="text-[#6B7280] font-medium text-sm md:text-base uppercase tracking-widest font-jakarta mb-1">Excellent</span>
                     <span className="text-6xl md:text-8xl font-bold text-[#1A1A2E] font-dm-mono tracking-tight">845</span>
                  </div>
               </div>

               <div className="flex-1 text-center md:text-left scroll-fade-up">
                  <h2 className="text-4xl md:text-5xl font-bold font-jakarta text-[#1A1A2E] mb-6">More than just a number</h2>
                  <p className="text-[#6B7280] text-lg mb-8 leading-relaxed">
                     Your Trust Score goes beyond basic credit histories. It pulls from a rich tapestry of your actual working life.
                  </p>
                  <div className="space-y-4 mb-10">
                     <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
                        <span className="font-medium text-[#1A1A2E]">Income Consistency</span>
                        <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden"><div className="w-[85%] h-full bg-[#0D6E6E] rounded-full" /></div>
                     </div>
                     <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
                        <span className="font-medium text-[#1A1A2E]">Platform Ratings</span>
                        <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden"><div className="w-[95%] h-full bg-[#0D6E6E] rounded-full" /></div>
                     </div>
                     <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
                        <span className="font-medium text-[#1A1A2E]">Skill Verification</span>
                        <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden"><div className="w-[70%] h-full bg-[#F5A623] rounded-full" /></div>
                     </div>
                  </div>
                  <Link href="/signup" className="inline-block px-8 py-4 bg-[#F5A623] hover:bg-[#D4891A] text-[#1A1A2E] font-bold rounded-full transition-all hover:scale-[1.03] shadow-soft text-center w-full md:w-auto">
                     See Your Score Free
                  </Link>
               </div>
            </div>
         </section>


         {/* 8. SOCIAL PROOF / TESTIMONIALS */}
         <section className="w-full bg-[#F9F7F4] py-24 px-6 flex justify-center">
            <div className="max-w-6xl w-full">
               <h2 className="text-3xl md:text-5xl font-bold font-jakarta text-center text-[#1A1A2E] mb-16 scroll-fade-up">Trusted by real workers</h2>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                     { name: "Ravi S.", role: "Delivery Partner, Mumbai", rating: "4.9", text: "Finally got my first bank loan approved because I could actually prove my Swiggy income to HDFC easily." },
                     { name: "Anita W.", role: "Independent Consultant", rating: "5.0", text: "Having all my Upwork and Fiverr history wrapped into one simple card has made getting new clients effortless." },
                     { name: "Suresh P.", role: "Urban Company Pro", rating: "4.8", text: "The WhatsApp alerts make managing credentials super easy. I don't even need to open a tricky app." }
                  ].map((t, i) => (
                     <div key={i} className="bg-white p-8 rounded-2xl shadow-soft border border-gray-100 flex flex-col justify-between scroll-fade-up">
                        <div className="mb-6">
                           <div className="flex gap-1 mb-4">
                              {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-4 h-4 fill-[#F5A623] text-[#F5A623]" />)}
                           </div>
                           <p className="text-[#1A1A2E] text-lg font-medium leading-relaxed italic">"{t.text}"</p>
                        </div>
                        <div className="flex items-center gap-4 border-t border-gray-100 pt-6">
                           <div className="w-12 h-12 bg-[#0D6E6E]/10 rounded-full flex items-center justify-center font-bold text-[#0D6E6E] font-jakarta">
                              {t.name[0]}
                           </div>
                           <div>
                              <p className="font-bold text-[#1A1A2E] font-jakarta">{t.name}</p>
                              <p className="text-sm text-[#6B7280]">{t.role}</p>
                           </div>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>

         {/* 9. SECURITY SECTION */}
         <section className="w-full bg-white py-24 px-6 flex justify-center">
            <div className="max-w-6xl w-full">
               <div className="text-center mb-16 scroll-fade-up">
                  <h2 className="text-4xl md:text-5xl font-bold font-jakarta text-[#1A1A2E]">Your data is sacred.</h2>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
                  <div className="scroll-fade-up flex flex-col items-center md:items-start">
                     <Shield className="w-10 h-10 text-[#0D6E6E] mb-6" />
                     <h3 className="text-xl font-bold font-jakarta text-[#1A1A2E] mb-3">Bank-Grade Encryption</h3>
                     <p className="text-[#6B7280]">All your data is encrypted. We can't see your passwords, and hackers can't see your profile data.</p>
                  </div>
                  <div className="scroll-fade-up flex flex-col items-center md:items-start">
                     <ToggleRight className="w-10 h-10 text-[#0D6E6E] mb-6" />
                     <h3 className="text-xl font-bold font-jakarta text-[#1A1A2E] mb-3">Total Consent Control</h3>
                     <p className="text-[#6B7280]">You hold the keys. Share access with a specific bank for 24 hours, then automatically revoke it.</p>
                  </div>
                  <div className="scroll-fade-up flex flex-col items-center md:items-start">
                     <Fingerprint className="w-10 h-10 text-[#0D6E6E] mb-6" />
                     <h3 className="text-xl font-bold font-jakarta text-[#1A1A2E] mb-3">ZKP Privacy</h3>
                     <p className="text-[#6B7280]">We utilize mathematical proofs (Zero-Knowledge) so you can prove income without sharing raw bank statements.</p>
                  </div>
               </div>
            </div>
         </section>

         {/* 10. FINAL CTA BANNER */}
         <section className="w-full bg-gradient-to-br from-[#0D6E6E] to-[#0A4A4A] py-24 px-6 flex justify-center text-center">
            <div className="max-w-4xl w-full scroll-fade-up">
               <h2 className="text-4xl md:text-5xl font-bold font-jakarta text-white mb-8 leading-tight">
                  Your gig work is valuable.<br />It's time the world recognized it.
               </h2>
               <Link href="/signup" className="inline-block px-10 py-5 bg-[#F5A623] hover:bg-[#D4891A] text-[#1A1A2E] font-bold text-lg rounded-full transition-all hover:scale-[1.03] shadow-soft">
                  Build My Profile — It's Free
               </Link>
            </div>
         </section>

         {/* 11. FOOTER */}
         <footer className="w-full bg-[#1A1A2E] text-white pt-20 pb-8 px-6 flex flex-col items-center">
            <div className="max-w-6xl w-full grid grid-cols-2 md:grid-cols-5 gap-8 mb-16">
               <div className="col-span-2">
                  <Link href="/" className="flex items-center gap-2 mb-6">
                     <div className="w-8 h-8 flex items-center justify-center bg-[#0D6E6E] rounded-lg">
                        <ShieldCheck className="w-5 h-5 text-white" />
                     </div>
                     <span className="font-[800] text-xl tracking-tight font-jakarta">ApnaGig</span>
                  </Link>
                  <p className="text-gray-400 max-w-xs text-sm leading-relaxed">
                     Empowering independent workers with verified, portable digital identity to unlock financial access and growth.
                  </p>
               </div>

               <div className="flex flex-col gap-4">
                  <h4 className="font-bold font-jakarta mb-2">Product</h4>
                  <Link href="/worker" className="text-gray-400 hover:text-white transition-colors text-sm">For Workers</Link>
                  <Link href="/trust-score" className="text-gray-400 hover:text-white transition-colors text-sm">Trust Score</Link>
                  <Link href="/pricing" className="text-gray-400 hover:text-white transition-colors text-sm">Pricing</Link>
               </div>

               <div className="flex flex-col gap-4">
                  <h4 className="font-bold font-jakarta mb-2">Institutions</h4>
                  <Link href="/banks" className="text-gray-400 hover:text-white transition-colors text-sm">For Banks</Link>
                  <Link href="/recruiters" className="text-gray-400 hover:text-white transition-colors text-sm">For Recruiters</Link>
                  <Link href="/api" className="text-gray-400 hover:text-white transition-colors text-sm">API Integration</Link>
               </div>

               <div className="flex flex-col gap-4">
                  <h4 className="font-bold font-jakarta mb-2">Company</h4>
                  <Link href="/about" className="text-gray-400 hover:text-white transition-colors text-sm">About Us</Link>
                  <Link href="/careers" className="text-gray-400 hover:text-white transition-colors text-sm">Careers</Link>
                  <Link href="/press" className="text-gray-400 hover:text-white transition-colors text-sm">Press</Link>
               </div>
            </div>

            <div className="max-w-6xl w-full pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
               <p>© {new Date().getFullYear()} ApnaGig Platform. All rights reserved.</p>
               <div className="flex gap-6">
                  <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                  <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
               </div>
            </div>
         </footer>
      </main>
   );
}