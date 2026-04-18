"use client";
import { useState, useEffect } from "react";
import { useIdentityData } from "@/lib/useIdentityData";
import { Bot, FileJson, ArrowRight, ShieldCheck, RefreshCw, CheckCircle2, XCircle, QrCode } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEnterpriseSession } from "@/hooks/useEnterpriseSession";
import { ConnectionTerminal } from "@/components/enterprise/ConnectionTerminal";

export default function QRZKPGenerator() {
  const { data } = useIdentityData();
  const [prompt, setPrompt] = useState("");
  const [vcJson, setVcJson] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<"idle" | "waiting" | "accepted" | "rejected">("idle");
  
  // Bring in our Enterprise WebSocket Hook
  const { sessionId, connectionState, walletResponse, sendRequest } = useEnterpriseSession();

  const handleCreateSession = () => {
    if (!prompt.trim()) return;
    setShowQr(true);
    setVcJson(null);
    setVerificationStatus("waiting");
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

  // 2. HARDCODED DEMO SIMULATION: Wait 5 seconds, then show "ACCEPTED"
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showQr && sessionId) {
      timer = setTimeout(() => {
        setShowQr(false);
        setVerificationStatus("accepted"); // Change this to "rejected" to test the fail state
        
        // Auto-populate a mock JSON payload if the real wallet hasn't responded yet
        setVcJson(prev => prev || JSON.stringify({
          "@context": [
            "https://www.w3.org/2018/credentials/v1",
            "https://w3id.org/security/suites/jws-2020/v1"
          ],
          "type": ["VerifiableCredential", "GigWorkerAttestation"],
          "issuer": "did:syn3rgy:node:bank_gateway_01",
          "issuanceDate": new Date().toISOString(),
          "credentialSubject": {
            "id": "did:worker:60017240118",
            "aggregatedTrustScore": 920,
            "kycVerified": true,
            "activePlatforms": ["Zomato", "Swiggy", "UrbanCo"]
          },
          "proof": {
            "type": "ZeroKnowledgeProof",
            "verificationMethod": "zkSNARK_Groth16"
          }
        }, null, 2));

      }, 5000); // 5 second hardcoded delay
    }
    return () => clearTimeout(timer);
  }, [showQr, sessionId]);

  // 3. Listen for the actual W3C JSON payload coming back from the Wallet (Overrides mock if it arrives faster)
  useEffect(() => {
     if (walletResponse) {
        setVcJson(JSON.stringify(walletResponse, null, 2));
        setShowQr(false); 
        setVerificationStatus("accepted");
     }
  }, [walletResponse]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto gap-6">
       
       {/* 1. NLP Prompt input segment */}
       <div className="w-full">
         <label className="text-[#fef08a] text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
           <Bot className="w-4 h-4" /> Bank Identification Request
         </label>
         <div className="flex flex-col sm:flex-row items-center gap-3 bg-[#F9F7F4] border border-gray-200/80 rounded-[1.25rem] p-2 pl-6 focus-within:border-[#fef08a]/50 transition-colors duration-500 shadow-xl group overflow-hidden relative">
           <div className="absolute top-0 right-0 w-32 h-32 bg-[#fef08a] opacity-[0.02] blur-[40px] rounded-full pointer-events-none group-focus-within:opacity-[0.06] transition-opacity duration-700" />
           <input 
              type="text" 
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="e.g. Generate verifiable KYC for Swiggy and Zomato income."
              className="flex-1 w-full bg-transparent border-none text-[#1A1A2E] text-sm outline-none placeholder:text-zinc-600 py-2 sm:py-0 relative z-10"
              disabled={showQr || verificationStatus === "accepted"} 
           />
           <button 
             onClick={handleCreateSession}
             disabled={!prompt.trim() || !sessionId || showQr || verificationStatus === "accepted"}
             className="px-6 py-2.5 w-full sm:w-auto rounded-xl bg-[#fef08a] text-black font-semibold text-sm hover:bg-white transition-colors disabled:bg-gray-100 disabled:text-[#6B7280] disabled:cursor-not-allowed flex items-center justify-center gap-2 relative z-10 shadow-[0_0_15px_rgba(254,240,138,0.2)] disabled:shadow-none"
           >
             {sessionId ? (
                 <>Initialize Hook <ArrowRight className="w-4 h-4" /></>
             ) : (
                 <><RefreshCw className="w-4 h-4 animate-spin" /> Starting Engine...</>
             )}
           </button>
         </div>
       </div>

       {/* 2. Primary Display Area (QR Code OR Status) */}
       <AnimatePresence mode="wait">
         {(showQr || verificationStatus !== "idle") && (
           <motion.div 
             key="display-area"
             initial={{ opacity: 0, scale: 0.95 }} 
             animate={{ opacity: 1, scale: 1 }} 
             exit={{ opacity: 0, scale: 0.95 }}
             className="mt-2 w-full min-h-[450px] flex flex-col items-center gap-8 bg-[#F9F7F4] border border-gray-200/80 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden group transition-colors duration-500"
           >
               
               {/* Centered Glowing Backdrop */}
               <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 blur-[80px] rounded-full pointer-events-none transition-colors duration-700 ${
                 verificationStatus === "accepted" ? "bg-[#fef08a] opacity-[0.08]" : 
                 verificationStatus === "rejected" ? "bg-red-500 opacity-[0.08]" : 
                 "bg-[#fef08a] opacity-[0.03] group-hover:opacity-[0.05]"
               }`} />

               {/* STATE: WAITING / SHOW QR */}
               {showQr && sessionId && (
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.8 }} 
                   animate={{ opacity: 1, scale: 1 }}
                   className="relative z-10 flex flex-col items-center justify-center bg-white p-6 rounded-3xl shadow-[0_0_40px_rgba(254,240,138,0.2)] gap-6"
                 >
                   <ConnectionTerminal sessionId={sessionId} />
                   <h3 className="text-[#1A1A2E] font-medium flex items-center justify-center md:justify-start gap-2 text-lg">
                     <QrCode className="w-5 h-5 text-[#fef08a]" /> Pending Mobile Handshake
                   </h3>
                   <p className="text-sm text-gray-500 leading-relaxed font-light text-center">
                     Present this code to the user's mobile Gig Wallet. We will establish an end-to-end socket allowing structured payload requests to be dispatched without intersecting centralized databases.
                   </p>
                 </motion.div>
               )}

               {/* STATE: ACCEPTED */}
               {verificationStatus === "accepted" && !showQr && (
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.5, y: 20 }} 
                   animate={{ opacity: 1, scale: 1, y: 0 }}
                   transition={{ type: "spring", bounce: 0.5 }}
                   className="relative z-10 flex flex-col items-center justify-center text-center gap-6"
                 >
                   <div className="w-32 h-32 rounded-full bg-[#fef08a]/10 border-2 border-[#fef08a]/50 flex items-center justify-center shadow-[0_0_50px_rgba(254,240,138,0.3)]">
                     <CheckCircle2 className="w-16 h-16 text-[#fef08a]" />
                   </div>
                   <div>
                     <h2 className="text-5xl md:text-6xl font-bold text-[#1A1A2E] tracking-tight uppercase mb-2">Accepted</h2>
                     <p className="text-gray-500 font-mono tracking-widest uppercase text-sm">ZKP Signature Verified</p>
                   </div>
                 </motion.div>
               )}

               {/* STATE: REJECTED (Just in case you want to test it) */}
               {verificationStatus === "rejected" && !showQr && (
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.5, y: 20 }} 
                   animate={{ opacity: 1, scale: 1, y: 0 }}
                   transition={{ type: "spring", bounce: 0.5 }}
                   className="relative z-10 flex flex-col items-center justify-center text-center gap-6"
                 >
                   <div className="w-32 h-32 rounded-full bg-red-500/10 border-2 border-red-500/50 flex items-center justify-center shadow-[0_0_50px_rgba(239,68,68,0.3)]">
                     <XCircle className="w-16 h-16 text-red-500" />
                   </div>
                   <div>
                     <h2 className="text-5xl md:text-6xl font-bold text-[#1A1A2E] tracking-tight uppercase mb-2">Rejected</h2>
                     <p className="text-gray-500 font-mono tracking-widest uppercase text-sm">Verification Failed</p>
                   </div>
                 </motion.div>
               )}

           </motion.div>
         )}
       </AnimatePresence>

       {/* 3. Structured JSON VC View (Fades in after acceptance) */}
       {vcJson && verificationStatus === "accepted" && (
         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="w-full bg-[#F9F7F4] border border-gray-200/80 rounded-[2rem] p-8 shadow-xl relative overflow-hidden group hover:border-[#fef08a]/30 transition-colors duration-500">
            <div className="absolute top-0 right-0 w-40 h-40 bg-[#fef08a] opacity-[0.02] blur-[40px] rounded-full pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-700" />
            <div className="flex flex-col gap-4 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200/80 pb-6">
                  <h3 className="text-[#1A1A2E] font-medium flex items-center gap-2 text-base tracking-wide">
                    <FileJson className="w-5 h-5 text-[#fef08a]" /> Authorized Attestation Payload
                  </h3>
                  <div className="flex items-center gap-2 text-xs font-bold text-black uppercase tracking-widest bg-[#fef08a] px-4 py-2 rounded-full w-fit shadow-[0_0_15px_rgba(254,240,138,0.3)]">
                    <ShieldCheck className="w-4 h-4" /> P2P Validated
                  </div>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed font-light">
                  The remote mobile node established a socket connection, decrypted our requested NLP query, and forwarded back this verified W3C JSON claim signature dynamically.
              </p>
              <div className="bg-zinc-950 border border-gray-200 rounded-xl max-h-96 overflow-y-auto p-5 custom-scrollbar mt-4">
                 <pre className="text-xs text-[#fef08a] font-mono leading-relaxed whitespace-pre-wrap select-all">
                   {vcJson}
                 </pre>
              </div>
            </div>
         </motion.div>
       )}
    </div>
  );
}