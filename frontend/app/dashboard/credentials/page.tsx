"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Globe, Scan } from 'lucide-react';
import IdentityNode from "@/components/dashboard/IdentityNode";
import GraphAnalytics from "@/components/dashboard/GraphAnalytics";
import PlatformMetrics from "@/components/dashboard/PlatformMetrics";
import { ScannerInterface } from "@/components/wallet/ScannerInterface";
import { useWalletSession } from "@/hooks/useWalletSession";
import { toast } from 'sonner';

export default function CredentialsPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  
  const { connectionState, incomingRequest, sendResponse } = useWalletSession(sessionId);

  const handleScanSuccess = (sid: string) => {
      setSessionId(sid);
      setShowScanner(false);
      toast.success("Wallet session bridged successfully");
  };

  const handleSendResponse = () => {
     // A mock ZKP payload the user sends when connected
     sendResponse({ 
         type: "wallet_response", 
         status: "verified", 
         data: { zkp_proof: "0xb10cd...45f", valid: true } 
     });
     toast.success("Identity validation sent to Enterprise stream.");
  };

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-8 transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <header className="mb-10 flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div>
          <h1 className="text-3xl tracking-tight font-medium text-[#1A1A2E] flex items-center gap-3">
            <Globe className="w-8 h-8 text-[#6B7280]" /> Aggregated Credentials
          </h1>
          <p className="text-[#6B7280] mt-2 text-sm font-medium">Live data synced from your linked institutional nodes.</p>
        </div>
        
        {/* Added QR Connect Button */}
        <button 
          onClick={() => setShowScanner(!showScanner)} 
          className="px-4 py-2 bg-[#FAFAF9] border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center gap-2 text-sm font-semibold transition-colors text-[#1A1A2E]"
        >
            <Scan className="w-4 h-4" /> {showScanner ? "Close Scanner" : "Connect via QR"}
        </button>
      </header>

      {/* Conditional Scanner Module */}
      {showScanner && (
         <div className="mb-12 p-4 bg-[#FAFAF9] border border-gray-100 rounded-3xl max-w-sm mx-auto shadow-2xl">
             <ScannerInterface onScanSuccess={handleScanSuccess} />
             <p className="mt-4 text-center text-xs text-[#6B7280]">Center the Enterprise QR code in the camera frame.</p>
         </div>
      )}

      {/* Active Session Console */}
      {sessionId && (
        <div className="mb-12 p-6 bg-[#FAFAF9] border border-gray-200 rounded-3xl flex flex-col gap-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-gray-200 pb-4">
                <h3 className="font-semibold text-[#1A1A2E]">Active Inter-Node Connection</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                    connectionState === 'connected' ? 'bg-green-500/20 text-green-400' : 
                    connectionState === 'connecting' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-red-500/20 text-red-500'
                }`}>
                    {connectionState}
                </span>
            </div>
            
            <p className="text-sm text-[#6B7280] font-mono">Session Target: {sessionId}</p>
            
            {/* Display inbound requests passed from sendRequest in Hook 2 */}
            {incomingRequest && (
                <div className="p-4 bg-[#FAFAF9] border border-gray-200 rounded-xl mt-2">
                    <p className="text-xs text-[#6B7280] mb-2 uppercase tracking-wide">Inbound Enterprise Payload:</p>
                    <pre className="text-xs text-green-400 overflow-x-auto custom-scrollbar">{JSON.stringify(incomingRequest, null, 2)}</pre>
                </div>
            )}
            
            {connectionState === 'connected' && (
                <button 
                  onClick={handleSendResponse} 
                  className="mt-4 w-full py-3 bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-colors shadow-lg"
                >
                    Send Authorization Payload Over WebSockets
                </button>
            )}
        </div>
      )}

      {/* Existing Credentials Metrics */}
      <IdentityNode />
      <PlatformMetrics />
      <GraphAnalytics />
    </main>
  );
}
