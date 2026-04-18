"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useIdentityData } from "@/lib/useIdentityData";

export default function OpenToWorkToggle() {
  const { data, mutateVault } = useIdentityData();
  const isOpen = data?.openToWork || false;

  const handleToggle = () => {
    const newState = !isOpen;

    try {
      if (newState) {
         toast.success("Global Visibility Active", { description: "Verified recruiters can now access criteria. Consent successfully signed onto the node." });
      } else {
         toast("Visibility Locked", { description: "Encrypted privacy node enabled. You are heavily restricted from recruiter queries." });
      }
      
      mutateVault((prev: any) => ({ ...prev, openToWork: newState }));
    } catch {
      toast.error("State Mutation Failed", { description: "LocalStorage persistence disrupted." });
    }
  };

  return (
    <div className="flex items-center justify-between p-6 bg-[#0a0a0a] border border-zinc-800/80 rounded-[2rem] shadow-xl hover:border-[#fef08a]/30 transition-colors duration-500 w-full group relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.02] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-700" />
      <div className="flex items-center gap-5">
        <div className={cn("p-3 rounded-full border transition-all duration-300 relative z-10", isOpen ? "bg-[#fef08a] border-[#fef08a] shadow-[0_0_15px_rgba(254,240,138,0.2)]" : "bg-zinc-900 border-zinc-800")}>
          {isOpen ? <Globe className="w-5 h-5 text-black" /> : <Lock className="w-5 h-5 text-zinc-500" />}
        </div>
        <div className="relative z-10">
          <h3 className="text-white font-medium text-lg flex items-center gap-2">
            {isOpen ? "Global Visibility Active" : "Visibility Locked"}
          </h3>
          <p className="text-sm text-zinc-500 mt-0.5 max-w-xl">
            {isOpen ? "Institutions can query basic availability and verified criteria natively." : "Encrypted privacy node enabled. Data is explicitly hidden via Row Level Security bounds."}
          </p>
        </div>
      </div>

      <div 
        className={cn(
          "w-12 h-6 rounded-full p-1 flex cursor-pointer transition-colors duration-500 ring-2 ring-transparent relative z-10",
          isOpen ? "bg-[#fef08a] shadow-[0_0_10px_rgba(254,240,138,0.2)]" : "bg-zinc-800 hover:bg-zinc-700"
        )}
        onClick={handleToggle}
      >
        <motion.div
          layout
          className={cn(
            "w-4 h-4 rounded-full",
            isOpen ? "bg-black ml-auto shadow-sm" : "bg-zinc-500"
          )}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </div>
    </div>
  );
}
