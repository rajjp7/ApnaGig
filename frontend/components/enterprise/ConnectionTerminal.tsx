"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";
import { Copy, Check, ExternalLink, Scan } from "lucide-react";

interface ConnectionTerminalProps {
  sessionId: string;
}

export const ConnectionTerminal: React.FC<ConnectionTerminalProps> = ({ sessionId }) => {
  const [copied, setCopied] = useState(false);
  const connectionUri = `wallet-app://connect?sid=${sessionId}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(sessionId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 border border-gray-200 rounded-3xl bg-[#FAFAF9] shadow-soft max-w-sm mx-auto w-full">
      <h2 className="text-lg font-semibold mb-4 text-center text-[#1A1A2E]">Scan with Gig Wallet</h2>
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
        <QRCodeSVG value={connectionUri} size={240} />
      </div>

      <div className="mt-4 w-full flex items-center justify-between bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono">
        <span className="truncate text-[#6B7280]">SID: {sessionId}</span>
        <button
          onClick={handleCopy}
          type="button"
          className="ml-2 flex items-center gap-1 text-[#0D6E6E] font-medium hover:underline shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy SID"}
        </button>
      </div>

      <div className="mt-4 w-full flex flex-col gap-2">
        <Link
          href={`/dashboard/credentials?sid=${sessionId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0D6E6E] text-white text-xs font-bold hover:bg-[#0A5656] shadow-sm transition-all"
        >
          <Scan className="w-4 h-4" />
          Open Worker Wallet Scanner
          <ExternalLink className="w-3.5 h-3.5 opacity-80" />
        </Link>
        <p className="text-[11px] text-[#6B7280] text-center">
          Click to simulate scanning from the worker&apos;s mobile wallet in a new tab.
        </p>
      </div>
    </div>
  );
};
