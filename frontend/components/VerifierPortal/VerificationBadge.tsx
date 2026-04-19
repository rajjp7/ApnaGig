"use client";

import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VerifyCertificateResult } from "@/lib/gigcred/verifier";

type Props = {
  result: VerifyCertificateResult;
  className?: string;
};

export function VerificationBadge({ result, className }: Props) {
  if (result.valid) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2",
          className
        )}
      >
        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
        <span className="text-sm font-bold text-emerald-900">Valid certificate</span>
      </div>
    );
  }

  if (result.status === "tampered") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2",
          className
        )}
      >
        <XCircle className="w-4 h-4 text-red-700" />
        <span className="text-sm font-bold text-red-900">Tampered</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2",
        className
      )}
    >
      <AlertTriangle className="w-4 h-4 text-amber-800" />
      <span className="text-sm font-bold text-amber-950">Invalid signature</span>
    </div>
  );
}
