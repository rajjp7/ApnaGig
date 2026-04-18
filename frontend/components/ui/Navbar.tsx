"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Hexagon, LogIn, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  
  return (
    <nav className="w-full border-b border-zinc-900/50 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 flex items-center justify-center bg-[#fef08a] rounded-md group-hover:scale-95 transition-transform shadow-[0_0_15px_rgba(254,240,138,0.15)]">
            <Hexagon className="w-5 h-5 text-black" />
          </div>
          <span className="font-semibold tracking-wide text-white">SYN3RGY</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link href="/dashboard" className={cn("transition-colors", pathname.includes("/dashboard") ? "text-[#fef08a] drop-shadow-[0_0_8px_rgba(254,240,138,0.3)]" : "text-zinc-500 hover:text-white")}>
            Workspace
          </Link>
          <Link href="/settings" className={cn("transition-colors", pathname === "/settings" ? "text-white" : "text-zinc-500 hover:text-white")}>
            Settings
          </Link>
        </div>

        {!isAuthPage && (
          <div className="flex items-center gap-5 text-sm font-medium">
            <Link href="/login" className="text-zinc-400 hover:text-[#fef08a] transition-colors hidden md:flex items-center gap-2">
              <LogIn className="w-4 h-4" /> Sign In
            </Link>
            <Link href="/signup" className="px-5 py-2.5 bg-[#fef08a] text-black font-semibold rounded-full hover:bg-white hover:shadow-[0_0_20px_rgba(254,240,138,0.3)] hover:-translate-y-0.5 transition-all flex items-center gap-2">
               Initialize Vault
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
