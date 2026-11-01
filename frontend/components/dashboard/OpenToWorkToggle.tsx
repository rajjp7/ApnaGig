"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, Lock, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useIdentityData } from "@/lib/useIdentityData";

export default function OpenToWorkToggle() {
  const { data, mutateVault } = useIdentityData();
  const isOpen = data?.openToWork || false;
  const phoneNumber = data?.settings?.phone || "";
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleStatus = async (newState: boolean, consentAcknowledged: boolean = false) => {
    setLoading(true);
    try {
      if (!phoneNumber) {
        toast.error("Phone Number Missing", { description: "Please complete onboarding to link your contact." });
        setLoading(false);
        return;
      }

      // Backend sync
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
      const res = await fetch(`${backendUrl}/workers/open-to-work`, {
        method: "POST",

        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone_number: phoneNumber,
          toggle: newState,
          consent_acknowledged: consentAcknowledged
        })
      });

      if (!res.ok) {
         const err = await res.json();
         throw new Error(err.detail || "Failed to update visibility");
      }

      // Update local vault
      mutateVault((prev: any) => ({ ...prev, openToWork: newState }));

      if (newState) {
         toast.success("Global Visibility Active", { description: "Verified recruiters can now access criteria. Consent successfully signed onto the node." });
      } else {
         toast("Visibility Locked", { description: "Encrypted privacy node enabled. You are heavily restricted from recruiter queries." });
      }
    } catch (err: any) {
      toast.error("Visibility Update Failed", { description: err.message });
    } finally {
      setLoading(false);
      setShowConsentModal(false);
    }
  };

  const handleToggleClick = () => {
    if (loading) return;
    if (!isOpen) {
      // Must show consent to turn ON
      setShowConsentModal(true);
    } else {
      // Turning OFF doesn't need consent modal
      toggleStatus(false, false);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between p-6 bg-white border border-gray-200 rounded-[24px] shadow-xl hover:border-[#fef08a]/30 transition-colors duration-500 w-full group relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#0D6E6E] opacity-[0.02] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-700" />
        <div className="flex items-center gap-5">
          <div className={cn("p-3 rounded-full border transition-all duration-300 relative z-10", isOpen ? "bg-[#0D6E6E] border-[#fef08a] shadow-[0_0_15px_rgba(254,240,138,0.2)]" : "bg-[#FAFAF9] border-gray-200")}>
            {isOpen ? <Globe className="w-5 h-5 text-white" /> : <Lock className="w-5 h-5 text-[#6B7280]" />}
          </div>
          <div className="relative z-10 break-all pr-4">
            <h3 className="text-[#1A1A2E] font-medium text-lg flex items-center gap-2">
              {isOpen ? "Global Visibility Active" : "Visibility Locked"}
            </h3>
            <p className="text-sm text-[#6B7280] mt-0.5 max-w-xl">
              {isOpen ? "Institutions can query basic availability and verified criteria natively." : "Encrypted privacy node enabled. Data is explicitly hidden via Row Level Security bounds."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          {isOpen && (
            <motion.a 
              href="/dashboard/matches"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="px-5 py-2.5 bg-white text-black font-semibold text-sm rounded-xl hover:bg-zinc-200 transition-colors"
            >
              View Blind Matches
            </motion.a>
          )}

          <div 
            className={cn(
              "w-12 h-6 flex-shrink-0 rounded-full p-1 flex cursor-pointer transition-colors duration-500 ring-2 ring-transparent",
              isOpen ? "bg-[#0D6E6E] shadow-[0_0_10px_rgba(254,240,138,0.2)]" : "bg-gray-100 hover:bg-zinc-700",
              loading ? "opacity-50 cursor-not-allowed" : ""
            )}
            onClick={handleToggleClick}
          >
            <motion.div
              layout
              className={cn(
                "w-4 h-4 rounded-full",
                isOpen ? "bg-[#FAFAF9] ml-auto shadow-sm" : "bg-zinc-500"
              )}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showConsentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#FAFAF9]/80 backdrop-blur-sm"
              onClick={() => setShowConsentModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white border border-gray-200 rounded-3xl p-8 shadow-2xl relative z-10 max-w-md w-full overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500 opacity-[0.05] blur-[40px] rounded-full pointer-events-none" />
              
              <h2 className="text-2xl font-medium text-[#1A1A2E] mb-6 uppercase tracking-tight">Are you sure?</h2>
              <p className="text-[#6B7280] text-sm mb-6">Turning on #OpenToWork means:</p>
              
              <ul className="space-y-4 mb-8">
                <li className="flex gap-3 text-sm text-[#1A1A2E]">
                   <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                   <span>We will match your profile against job listings from recruiters</span>
                </li>
                <li className="flex gap-3 text-sm text-[#1A1A2E]">
                   <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                   <span>Recruiters will NOT see your data until YOU say yes to a listing</span>
                </li>
                <li className="flex gap-3 text-sm text-[#1A1A2E]">
                   <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                   <span>You can turn this off anytime</span>
                </li>
              </ul>
              
              <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl flex gap-3 items-start mb-8">
                 <AlertTriangle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                 <p className="text-xs text-orange-400/90 leading-relaxed">
                   Your work history, income range, rating and skills will be used for matching — privately.
                 </p>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowConsentModal(false)}
                  className="flex-1 py-3 px-4 rounded-xl font-medium text-[#6B7280] hover:text-[#1A1A2E] bg-[#FAFAF9] border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => toggleStatus(true, true)}
                  disabled={loading}
                  className="flex-1 py-3 px-4 rounded-xl font-medium text-white bg-[#0D6E6E] hover:bg-[#0a5252] transition-colors flex items-center justify-center gap-2 hover:shadow-[0_0_15px_rgba(254,240,138,0.3)] disabled:opacity-50"
                >
                  {loading ? "Approving..." : "Yes, I'm in"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
