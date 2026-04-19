"use client";

import { useState } from "react";
import { Scanner } from '@yudiel/react-qr-scanner';

interface Props {
  onScanSuccess: (sessionId: string) => void;
}

export function ScannerInterface({ onScanSuccess }: Props) {
  const [manualId, setManualId] = useState("");

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualId.trim()) {
      onScanSuccess(manualId.trim());
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="w-full aspect-square overflow-hidden rounded-2xl relative border border-gray-200 bg-[#FAFAF9] flex items-center justify-center">
        <Scanner
          onScan={(result) => {
            if (result && result.length > 0) {
              try {
                const scanValue = result[0].rawValue;
                // Expected format: wallet-app://connect?sid={session_id}
                if (scanValue.includes('sid=')) {
                  const url = new URL(scanValue);
                  const sid = url.searchParams.get('sid');
                  if (sid) {
                    onScanSuccess(sid);
                  }
                } else {
                   onScanSuccess(scanValue);
                }
              } catch (err) {
                console.error("Error parsing QR scan", err);
              }
            }
          }}
          onError={(error: unknown) =>
            console.log(error instanceof Error ? error.message : String(error))
          }
        />
      </div>
      
      {/* Manual Fallback Input for Development */}
      <form onSubmit={handleManualSubmit} className="flex gap-2">
        <input 
          type="text" 
          value={manualId}
          onChange={(e) => setManualId(e.target.value)}
          placeholder="Paste Session ID..." 
          className="flex-1 bg-[#FAFAF9] border border-gray-200 rounded-xl px-4 py-2 text-sm text-[#1A1A2E] outline-none focus:border-zinc-500"
        />
        <button 
          type="submit" 
          disabled={!manualId.trim()}
          className="bg-white text-black font-semibold px-4 py-2 rounded-xl text-sm disabled:opacity-50 transition-colors"
        >
          Link
        </button>
      </form>
    </div>
  );
}
