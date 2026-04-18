"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Hexagon, LogIn, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  
  return (
    <nav className="w-full border-b border-zinc-900 bg-black/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 flex items-center justify-center bg-white rounded-md group-hover:scale-95 transition-transform">
            <Hexagon className="w-5 h-5 text-black" />
          </div>
          <span className="font-semibold tracking-wide text-white">SYN3RGY</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link href="/dashboard" className={cn("transition-colors", pathname.includes("/dashboard") ? "text-white" : "text-zinc-500 hover:text-white")}>
            Workspace
          </Link>
          <Link href="/settings" className={cn("transition-colors", pathname === "/settings" ? "text-white" : "text-zinc-500 hover:text-white")}>
            Settings
          </Link>
        </div>

        {!isAuthPage && (
          <div className="flex items-center gap-4 text-sm font-medium">
            <Link href="/login" className="text-zinc-400 hover:text-white transition-colors hidden md:flex items-center gap-2">
              <LogIn className="w-4 h-4" /> Sign In
            </Link>
            <Link href="/signup" className="px-4 py-2 bg-white text-black rounded-lg hover:bg-zinc-200 transition-colors flex items-center gap-2">
               Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
