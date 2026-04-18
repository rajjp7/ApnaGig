"use client";
import { useState, useEffect } from "react";
import { useIdentityData } from "@/lib/useIdentityData";
import { Bot, FileJson, QrCode, ArrowRight, ShieldCheck, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { useEnterpriseSession } from "@/hooks/useEnterpriseSession";
import { ConnectionTerminal } from "@/components/enterprise/ConnectionTerminal";

export default function QRZKPGenerator() {
  const { data } = useIdentityData();
  const [prompt, setPrompt] = useState("");
  const [vcJson, setVcJson] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  
  // Bring in our Enterprise WebSocket Hook
  const { sessionId, connectionState, walletResponse, sendRequest } = useEnterpriseSession();

  const handleCreateSession = () => {
    if (!prompt.trim()) return;
    setShowQr(true);
    setVcJson(null);
  };

  // 1. Send the requested context immediately upon a wallet connecting to the session
  useEffect(() => {
     if (connectionState === "connected" && showQr && prompt) {
         sendRequest({
             type: "verification_request",
             context: prompt,
             timestamp: new Date().toISOString()
         });
     }
  }, [connectionState, showQr, prompt, sendRequest]);

  // 2. Listen for the W3C JSON payload coming back from the Wallet
  useEffect(() => {
     if (walletResponse) {
        setVcJson(JSON.stringify(walletResponse, null, 2));
        setShowQr(false); // Success! Collapse the QR segment
     }
  }, [walletResponse]);

  return (
    <div className="w-full flex flex-col gap-6">
       
       {/* 1. NLP Prompt input segment */}
       <div className="w-full">
         <label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-3 block flex items-center gap-2">
           <Bot className="w-4 h-4" /> Bank Identification Request
         </label>
         <div className="flex flex-col sm:flex-row items-center gap-3 bg-black border border-zinc-800 rounded-2xl p-2 pl-6">
           <input 
              type="text" 
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="e.g. Generate verifiable KYC for Swiggy and Zomato income."
              className="flex-1 w-full bg-transparent border-none text-white text-sm outline-none placeholder:text-zinc-600 py-2 sm:py-0"
              disabled={showQr && !vcJson} // Disable input while waiting
           />
           <button 
             onClick={handleCreateSession}
             disabled={!prompt.trim() || !sessionId || showQr}
             className="px-6 py-2.5 w-full sm:w-auto rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
           >
             {sessionId ? (
                 <>Initialize Hook <ArrowRight className="w-4 h-4" /></>
             ) : (
                 <><RefreshCw className="w-4 h-4 animate-spin" /> Starting Engine...</>
             )}
           </button>
         </div>
       </div>

       {/* 2. QR Code Connection Module */}
       {showQr && sessionId && (
         <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-2">
             <div className="flex flex-col md:flex-row items-center gap-8 bg-black border border-zinc-800 rounded-3xl p-8 shadow-2xl">
                 {/* Mount the official Enterprise Socket QR UI */}
                 <div className="shrink-0 w-full md:w-auto flex justify-center">
                    <ConnectionTerminal sessionId={sessionId} />
                 </div>
                 
                 <div className="flex-1 flex flex-col justify-center gap-4 text-center md:text-left">
                     <h3 className="text-white font-medium flex items-center justify-center md:justify-start gap-2 text-base">
                       <QrCode className="w-5 h-5 text-zinc-400" /> Pending Mobile Handshake
                     </h3>
                     <p className="text-sm text-zinc-500 leading-relaxed">
                         Present this code to the user's mobile Gig Wallet. We will establish an end-to-end socket allowing structured payload requests to be dispatched without intersecting centralized databases.
                     </p>
                     
                     <div className="flex items-center justify-center md:justify-start gap-2 font-mono text-xs text-zinc-400 mt-2 p-3 bg-zinc-900 border border-zinc-800 rounded-xl">
                         Socket Status: 
                         <span className={connectionState === 'connected' ? 'text-green-400' : 'text-yellow-500 animate-pulse'}>
                            {connectionState}
                         </span>
                     </div>
                 </div>
             </div>
         </motion.div>
       )}

       {/* 3. Structured JSON VC View (Received from Node/Wallet over sockets) */}
       {vcJson && (
         <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full bg-black border border-zinc-800 rounded-3xl p-6 shadow-xl mt-4">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                  <h3 className="text-white font-medium flex items-center gap-2 text-sm">
                    <FileJson className="w-4 h-4 text-zinc-400" /> Authorized VerifiableCredential Payload
                  </h3>
                  <div className="flex items-center gap-2 text-xs font-semibold text-green-400 uppercase tracking-widest bg-green-500/10 px-3 py-1.5 rounded-full w-fit">
                    <ShieldCheck className="w-3.5 h-3.5" /> P2P Validated
                  </div>
              </div>
              <p className="text-sm text-zinc-500 leading-relaxed">
                  The remote mobile node established a socket connection, decrypted our requested NLP query, and forwarded back this verified W3C JSON claim signature dynamically.
              </p>
              <div className="bg-zinc-950 border border-zinc-900 rounded-xl max-h-96 overflow-y-auto p-5 custom-scrollbar mt-2">
                 <pre className="text-xs text-green-400 font-mono leading-relaxed whitespace-pre-wrap select-all">
                   {vcJson}
                 </pre>
              </div>
            </div>
         </motion.div>
       )}
    </div>
  );
}
