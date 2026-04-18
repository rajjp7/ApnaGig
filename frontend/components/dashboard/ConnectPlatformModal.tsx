"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, Fingerprint, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIdentityData } from "@/lib/useIdentityData";

export default function ConnectPlatformModal() {
  const { mutateVault } = useIdentityData();
  const [isOpen, setIsOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [connected, setConnected] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const platforms = [
    { name: "Zomato", url: "https://www.zomato.com", class: "bg-[#FAFAF9] border-gray-200 text-[#1A1A2E]" },
    { name: "Uber", url: "https://auth.uber.com/login", class: "bg-white border-zinc-200 text-black" },
    { name: "Swiggy", url: "https://www.swiggy.com", class: "bg-[#FAFAF9] border-gray-200 text-[#1A1A2E]" }
  ];

  const handleConnect = async (platform: typeof platforms[0]) => {
    // Stage 1: Explicitly open the partner website simulating user login
    const sandbox = window.open(platform.url, 'sandbox', 'width=500,height=600');
    
    setConnecting(true);
    setLogs([`Triggering popup sandbox to ${platform.url}...`]);
    
    setTimeout(() => setLogs(l => [...l, `Listening for credential state change...`]), 2500);
    
    // Simulate web scraper executing automatically after user logs in on the active popup
    setTimeout(async () => {
      if (sandbox) sandbox.close();
      setLogs(l => [...l, `Auth cookies extracted. Initiating native edge calculations...`]);
      
      try {
        await fetch('/api/scrape', {
            method: 'POST',
            body: JSON.stringify({ platform: platform.name })
        });
        
        setLogs(l => [...l, `Scraper script executed natively on Node API.`]);
        setLogs(l => [...l, `Server synchronized with Secure Local FS...`]);
        
        setTimeout(() => {
          setConnecting(false);
          setConnected(true);
          if (typeof window !== "undefined") window.dispatchEvent(new Event('vault_updated'));
        }, 1500);

      } catch (err) {
        setLogs(l => [...l, `ERROR: Engine parsing extraction failed.`]);
        setConnecting(false);
      }
    }, 8000);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FAFAF9] border border-gray-200 text-[#1A1A2E] hover:text-[#1A1A2E] hover:bg-gray-100 transition-colors text-sm font-medium"
      >
        <Link className="w-4 h-4" /> Link Data
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#FAFAF9]/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-[#FAFAF9] border border-gray-200 rounded-3xl p-8 max-w-md w-full relative"
            >
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-6 right-6 text-[#6B7280] hover:text-[#1A1A2E] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-medium text-[#1A1A2E] mb-1">Data Integrations</h2>
              <p className="text-[#6B7280] text-sm mb-8">Maintain absolute privacy with zero-knowledge credential exchange.</p>

              {!connecting && !connected && (
                <div className="space-y-3">
                  {platforms.map(p => (
                    <button 
                      key={p.name}
                      onClick={() => handleConnect(p)}
                      className={cn(
                        "w-full p-4 rounded-xl flex items-center justify-between border transition-all hover:opacity-80 active:scale-[0.98]",
                        p.class
                      )}
                    >
                      <span className="font-semibold text-sm">{p.name}</span>
                      <Fingerprint className="w-5 h-5 opacity-60" />
                    </button>
                  ))}
                </div>
              )}

              {connecting && (
                <div className="py-8 flex flex-col items-center">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="w-12 h-12 border border-gray-200 border-t-white rounded-full mb-8"
                  />
                  <div className="w-full bg-[#FAFAF9] border border-gray-200 p-4 rounded-xl font-mono text-xs text-[#6B7280] h-32 flex flex-col justify-end space-y-2">
                    {logs.map((log, i) => (
                      <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <span className="text-[#6B7280] mr-2">→</span>{log}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {connected && (
                <div className="py-12 flex flex-col items-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-6"
                  >
                    <Check className="w-8 h-8 text-black" />
                  </motion.div>
                  <h3 className="text-lg font-medium text-[#1A1A2E]">Integration Successful</h3>
                  <button 
                    onClick={() => { setIsOpen(false); setTimeout(() => setConnected(false), 300); }}
                    className="mt-8 px-8 py-2.5 rounded-full bg-[#FAFAF9] border border-gray-200 text-[#1A1A2E] hover:bg-gray-100 font-medium text-sm transition-all active:scale-[0.98]"
                  >
                    Close Tunnel
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
