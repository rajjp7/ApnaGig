"use client";

import Link from "next/link";
import { ShieldCheck, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="w-full bg-[#FAFAF9]/95 backdrop-blur-md sticky top-0 z-50 transition-all duration-300 border-b border-[rgba(0,0,0,0.06)]">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between shadow-none">
        
        <Link href="/" className="flex items-center gap-2 group relative z-10 hover:opacity-90">
          <div className="w-10 h-10 flex items-center justify-center bg-[#0D6E6E] text-white rounded-[12px] shadow-sm transition-colors">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="font-[800] font-ss01 text-2xl tracking-tight text-[#1A1A2E] font-jakarta">ApnaGig</span>
        </Link>

        <div className="hidden lg:flex items-center gap-10 text-[15px] font-medium font-inter">
          <Link href="/features" className="text-[#6B7280] hover:text-[#1A1A2E] transition-colors link-underline">Features</Link>
          <Link href="/banks" className="text-[#6B7280] hover:text-[#1A1A2E] transition-colors link-underline">For Banks</Link>
          <Link href="/recruiters" className="text-[#6B7280] hover:text-[#1A1A2E] transition-colors link-underline">For Recruiters</Link>
          <Link href="/how-it-works" className="text-[#6B7280] hover:text-[#1A1A2E] transition-colors link-underline">How it Works</Link>
        </div>

        {!isAuthPage && (
          <div className="hidden lg:flex items-center gap-5 text-[15px] font-semibold">
            <Link href="/login" className="px-3 py-2 text-[#0D6E6E] hover:text-[#0A4A4A] transition-colors flex items-center justify-center">
              Log In
            </Link>
            <Link href="/signup" className="px-6 py-2.5 bg-[#0D6E6E] text-white rounded-full hover:bg-[rgba(13,110,110,0.9)] hover:shadow-card-hover transition-all duration-300 flex items-center justify-center min-h-[48px]">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#22C55E] pulse-dot relative z-10 flex-shrink-0" />
                Get Your Profile
              </span>
            </Link>
          </div>
        )}

        {/* Mobile Hamburger Menu */}
        <div className="flex lg:hidden items-center">
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-3 bg-gray-50 rounded-full text-[#1A1A2E] hover:bg-gray-100 min-w-[48px] min-h-[48px] flex items-center justify-center transition-colors">
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-20 left-0 w-full bg-[#FAFAF9] border-b border-gray-100 shadow-soft py-4 flex flex-col px-6 gap-4 font-inter text-[15px] font-medium z-40">
          <Link href="/features" onClick={() => setMobileMenuOpen(false)} className="py-2 text-[#6B7280]">Features</Link>
          <Link href="/banks" onClick={() => setMobileMenuOpen(false)} className="py-2 text-[#6B7280]">For Banks</Link>
          <Link href="/recruiters" onClick={() => setMobileMenuOpen(false)} className="py-2 text-[#6B7280]">For Recruiters</Link>
          <Link href="/how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-2 text-[#6B7280]">How it Works</Link>
          {!isAuthPage && (
            <div className="flex flex-col gap-3 mt-4 border-t border-gray-100 pt-4">
               <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-3 text-[#0D6E6E] font-semibold border border-[#0D6E6E] rounded-full">Log In</Link>
               <Link href="/signup" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-3 bg-[#0D6E6E] text-white font-semibold rounded-full flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#22C55E] pulse-dot flex-shrink-0" /> Get Your Profile
               </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
