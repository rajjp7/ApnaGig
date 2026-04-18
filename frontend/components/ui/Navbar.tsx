"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="w-full bg-[#FFFFFF]/90 backdrop-blur-md sticky top-0 z-50 shadow-soft transition-all duration-300">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 flex items-center justify-center bg-[#0D6E6E] text-white rounded-xl group-hover:bg-[#0A4A4A] transition-colors shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="font-[800] text-2xl tracking-tight text-[#1A1A2E] font-jakarta">ApnaGig</span>
        </Link>

        <div className="hidden lg:flex items-center gap-8 text-[15px] font-medium font-inter">
          <Link href="/features" className="text-[#6B7280] hover:text-[#0D6E6E] transition-colors">Features</Link>
          <Link href="/banks" className="text-[#6B7280] hover:text-[#0D6E6E] transition-colors">For Banks</Link>
          <Link href="/recruiters" className="text-[#6B7280] hover:text-[#0D6E6E] transition-colors">For Recruiters</Link>
          <Link href="/how-it-works" className="text-[#6B7280] hover:text-[#0D6E6E] transition-colors">How it Works</Link>
          <Link href="/dashboard" className={cn("transition-colors", pathname.includes("/dashboard") ? "text-[#0D6E6E] font-bold" : "text-[#6B7280] hover:text-[#0D6E6E]")}>
            Workspace
          </Link>
        </div>

        {!isAuthPage && (
          <div className="hidden lg:flex items-center gap-4 text-sm font-semibold">
            <Link href="/login" className="px-5 py-2.5 text-[#0D6E6E] hover:bg-[#0D6E6E]/5 rounded-full transition-colors flex items-center justify-center min-h-[48px]">
              Log In
            </Link>
            <Link href="/signup" className="px-6 py-2.5 bg-[#0D6E6E] text-white rounded-full hover:bg-[#0A4A4A] hover:scale-105 transition-all duration-200 flex items-center justify-center min-h-[48px] shadow-md">
              Get Your Profile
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

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-20 bg-white z-40 flex flex-col px-6 py-8 font-inter overflow-y-auto">
          <div className="flex flex-col gap-6 text-xl font-medium text-[#1A1A2E]">
            <Link onClick={() => setMobileMenuOpen(false)} href="/features" className="py-2 border-b border-gray-100">Features</Link>
            <Link onClick={() => setMobileMenuOpen(false)} href="/banks" className="py-2 border-b border-gray-100">For Banks</Link>
            <Link onClick={() => setMobileMenuOpen(false)} href="/recruiters" className="py-2 border-b border-gray-100">For Recruiters</Link>
            <Link onClick={() => setMobileMenuOpen(false)} href="/how-it-works" className="py-2 border-b border-gray-100">How it Works</Link>
            <Link onClick={() => setMobileMenuOpen(false)} href="/dashboard" className="py-2 border-b border-gray-100">Workspace</Link>
          </div>
          {!isAuthPage && (
            <div className="flex flex-col gap-4 mt-10 font-semibold text-base">
              <Link onClick={() => setMobileMenuOpen(false)} href="/login" className="w-full py-4 text-center border-2 border-[#0D6E6E] text-[#0D6E6E] rounded-full min-h-[48px]">
                Log In
              </Link>
              <Link onClick={() => setMobileMenuOpen(false)} href="/signup" className="w-full py-4 text-center bg-[#0D6E6E] text-white rounded-full min-h-[48px]">
                Get Your Profile
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
