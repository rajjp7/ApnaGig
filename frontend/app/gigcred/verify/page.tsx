"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { GigCredCertificate } from "@/lib/gigcred/schema";
import { verifyCertificate } from "@/lib/gigcred/verifier";
import { FileDropzone } from "@/components/VerifierPortal/FileDropzone";
import { CertificateView } from "@/components/VerifierPortal/CertificateView";

function parseCert(input: unknown): GigCredCertificate | null {
  if (!input || typeof input !== "object") return null;
  const o = input as Record<string, unknown>;
  if (o.file_format !== "gigcred") return null;
  if (!o.worker || typeof o.worker !== "object") return null;
  if (!Array.isArray(o.tasks)) return null;
  if (!o.aggregate_stats || typeof o.aggregate_stats !== "object") return null;
  if (!o.attestation || typeof o.attestation !== "object") return null;
  return input as GigCredCertificate;
}

export default function GigCredVerifyPage() {
  const [cert, setCert] = useState<GigCredCertificate | null>(null);
  const [rawLoaded, setRawLoaded] = useState(false);

  const verify = useMemo(() => {
    if (!cert) return null;
    return verifyCertificate(cert);
  }, [cert]);

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
      <Link
        href="/dashboard/gigcred"
        className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-8 transition-colors text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to GigCred export
      </Link>

      <header className="mb-10">
        <h1 className="text-3xl tracking-tight font-[800] text-[#1A1A2E] font-jakarta flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-[#0D6E6E]" />
          GigCred verifier
        </h1>
        <p className="text-[#6B7280] mt-2 text-sm font-medium max-w-2xl leading-relaxed">
          Upload a worker-exported <span className="font-mono">.gigcred</span> file. We recompute the payload digest and
          recover the EIP-712 signer locally in your browser.
        </p>
      </header>

      {!cert && (
        <FileDropzone
          onLoad={(json) => {
            setRawLoaded(true);
            setCert(parseCert(json));
          }}
        />
      )}

      {rawLoaded && !cert && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">
          <p className="font-bold">Unrecognized file</p>
          <p className="text-red-800/90 mt-1">
            This JSON does not look like a GigCred certificate (missing required sections).
          </p>
          <button
            type="button"
            className="mt-4 text-sm font-semibold text-red-900 underline"
            onClick={() => {
              setRawLoaded(false);
              setCert(null);
            }}
          >
            Try another file
          </button>
        </div>
      )}

      {cert && verify && (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <button
              type="button"
              className="text-sm font-semibold text-[#0D6E6E] hover:underline"
              onClick={() => {
                setCert(null);
                setRawLoaded(false);
              }}
            >
              Upload a different file
            </button>
          </div>
          <CertificateView cert={cert} verify={verify} />
        </div>
      )}
    </main>
  );
}
