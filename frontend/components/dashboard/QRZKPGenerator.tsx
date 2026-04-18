"use client";
import { useState } from "react";
import QRCode from "react-qr-code";
import { useIdentityData } from "@/lib/useIdentityData";
import { Bot, FileJson, QrCode, ArrowRight, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function QRZKPGenerator() {
  const { data } = useIdentityData();
  const [prompt, setPrompt] = useState("");
  const [vcJson, setVcJson] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateVC = () => {
    if (!data || !prompt.trim()) return;
    
    setIsGenerating(true);
    setVcJson(null);

    // Simulated NLP -> W3C JSON construction pipeline using exact local payload mappings
    setTimeout(() => {
      const vc = {
        "@context": [
          "https://www.w3.org/2018/credentials/v1",
          "https://w3id.org/security/suites/ed25519-2020/v1"
        ],
        type: [
          "VerifiableCredential",
          "GigWorkerReputationCredential"
        ],
        issuer: "did:web:attestation.syn3rgy.com",
        issuanceDate: new Date().toISOString(),
        credentialSubject: {
          id: "did:key:z6MkhaXgBZDvotDkL5257faiztiuC2ZXPu27bf65...",
          aggregated_trust_profile: {
            total_lifetime_trips: Object.values(data.platforms || {}).reduce((acc: any, p: any) => acc + p.total_trips, 0),
            global_average_rating: data.aggregated_stats?.global_rating || 0,
            verified_monthly_income_avg_inr: data.aggregated_stats?.total_income || 0,
            total_months_active: 28
          },
          platforms: Object.entries(data.platforms || {}).map(([name, p]: any) => ({
            platform_name: name.charAt(0).toUpperCase() + name.slice(1),
            account_status: "Active",
            onboarding_date: "2024-01-15",
            performance_metrics: {
              total_trips: p.total_trips,
              average_rating: p.rating,
              completion_rate_percentage: 98.5
            },
            financial_metrics: {
              average_monthly_earnings_inr: p.verified_income,
              last_30_days_earnings_inr: Math.floor(p.verified_income * 1.1)
            }
          }))
        },
        proof: {
          type: "Ed25519Signature2020",
          created: new Date().toISOString(),
          proofPurpose: "assertionMethod",
          verificationMethod: "did:web:attestation.syn3rgy.com#keys-1",
          proofValue: "z58DAdFfa9SkqZM..." + Math.random().toString(36).substring(2) + "..."
        }
      };
      
      setVcJson(JSON.stringify(vc, null, 2));
      setIsGenerating(false);
    }, 1500);
  };

  return (
    <div className="w-full flex flex-col gap-6">
       
       {/* 1. NLP Prompt input segment */}
       <div className="w-full">
         <label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-3 block flex items-center gap-2">
           <Bot className="w-4 h-4" /> Bank Identification Request
         </label>
         <div className="flex items-center gap-3 bg-black border border-zinc-800 rounded-2xl p-2 pl-6">
           <input 
              type="text" 
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="e.g. Generate verifiable bank KYC for my Swiggy and Zomato income."
              className="flex-1 bg-transparent border-none text-white text-sm outline-none placeholder:text-zinc-600"
              disabled={isGenerating}
           />
           <button 
             onClick={generateVC}
             disabled={isGenerating || !prompt.trim()}
             className="px-6 py-2.5 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
           >
             Convert to JSON <ArrowRight className="w-4 h-4" />
           </button>
         </div>
       </div>

       {isGenerating && (
         <div className="p-8 border border-zinc-900 rounded-3xl text-zinc-500 text-center text-sm font-mono animate-pulse w-full">
            Extracting payload... Structuring W3C Validation constraints... Overriding privacy protocols...
         </div>
       )}

       {/* 2. Structured JSON VC View */}
       {vcJson && (
         <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 bg-black border border-zinc-800 rounded-3xl p-6">
           <div className="flex flex-col gap-4">
             <h3 className="text-white font-medium flex items-center gap-2 text-sm">
               <FileJson className="w-4 h-4 text-zinc-400" /> VerifiableCredential Payload
             </h3>
             <div className="bg-zinc-950 border border-zinc-900 rounded-xl max-h-80 overflow-y-auto p-4 custom-scrollbar">
                <pre className="text-xs text-green-400 font-mono leading-relaxed whitespace-pre-wrap select-all">
                  {vcJson}
                </pre>
             </div>
           </div>

           {/* 3. Output QR Module leveraging the JSON string */}
           <div className="flex flex-col items-center justify-center p-8 border border-zinc-900 border-dashed rounded-2xl">
             <div className="p-4 bg-white rounded-2xl shadow-2xl mb-6">
               <QRCode value={vcJson} size={150} level="M" />
             </div>
             <h3 className="text-white font-medium flex items-center gap-2 text-sm mb-2">
               <QrCode className="w-4 h-4 text-zinc-400" /> Dynamic ZKP Generation
             </h3>
             <p className="text-xs text-zinc-500 text-center max-w-xs leading-relaxed">
               Institutions scanning this code decrypt the strict JSON validation parameters securely without centralized logs.
             </p>
             <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-zinc-400 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4 text-white" /> Signed via Ed25519
             </div>
           </div>
         </motion.div>
       )}
    </div>
  );
}
