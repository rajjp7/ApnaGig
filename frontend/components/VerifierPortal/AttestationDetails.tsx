"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { GigCredCertificate } from "@/lib/gigcred/schema";
import { cn } from "@/lib/utils";

export function AttestationDetails({ cert }: { cert: GigCredCertificate }) {
  const [open, setOpen] = useState(false);
  const a = cert.attestation;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-gray-50 transition-colors"
      >
        <div>
          <p className="text-sm font-bold text-[#1A1A2E] font-jakarta">Attestation (EIP-712)</p>
          <p className="text-xs text-[#6B7280] mt-0.5">Domain, typed data, payload hash, and signature bytes</p>
        </div>
        <ChevronDown className={cn("w-5 h-5 text-[#6B7280] transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-gray-100">
          <div>
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Domain</p>
            <pre className="text-[11px] leading-relaxed bg-gray-50 border border-gray-200 rounded-xl p-3 overflow-x-auto font-mono text-[#1A1A2E]">
              {JSON.stringify(a.domain, null, 2)}
            </pre>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Types</p>
            <pre className="text-[11px] leading-relaxed bg-gray-50 border border-gray-200 rounded-xl p-3 overflow-x-auto font-mono text-[#1A1A2E]">
              {JSON.stringify(a.types, null, 2)}
            </pre>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Message</p>
            <pre className="text-[11px] leading-relaxed bg-gray-50 border border-gray-200 rounded-xl p-3 overflow-x-auto font-mono text-[#1A1A2E]">
              {JSON.stringify(a.message, null, 2)}
            </pre>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">payload_hash</p>
            <p className="text-[11px] font-mono break-all text-[#1A1A2E]">{a.payload_hash}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">signature</p>
            <p className="text-[11px] font-mono break-all text-[#1A1A2E]">{a.signature}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">signer_address</p>
            <p className="text-[11px] font-mono break-all text-[#1A1A2E]">{a.signer_address}</p>
          </div>
        </div>
      )}
    </div>
  );
}
