"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { ethers } from "ethers";
import { buildUnsignedCertificate } from "@/lib/gigcred/builder";
import { signCertificate } from "@/lib/gigcred/signer";
import { exportAsGigcred } from "@/lib/gigcred/exporter";
import type { DisclosurePolicy } from "@/lib/gigcred/schema";
type Props = {
  vault: Record<string, unknown> | null;
  disclosure: Omit<DisclosurePolicy, "task_ids_included">;
  selectedIds: Set<string>;
  walletAddress: string | null;
};

function getEthereum(): ethers.providers.ExternalProvider | null {
  if (typeof window === "undefined") return null;
  const eth = (window as unknown as { ethereum?: ethers.providers.ExternalProvider }).ethereum;
  return eth ?? null;
}

export function ExportButton({ vault, disclosure, selectedIds, walletAddress }: Props) {
  const [busy, setBusy] = useState(false);

  const onExport = async () => {
    if (!walletAddress) {
      toast.error("Connect a wallet first");
      return;
    }
    if (selectedIds.size === 0) {
      toast.error("Select at least one task");
      return;
    }
    const eth = getEthereum();
    if (!eth) {
      toast.error("No wallet provider found");
      return;
    }

    setBusy(true);
    try {
      const provider = new ethers.providers.Web3Provider(eth);
      const net = await provider.getNetwork();

      const unsigned = await buildUnsignedCertificate({
        vault,
        ethereumAddress: walletAddress,
        selectedTaskIds: [...selectedIds],
        disclosure,
        chainId: net.chainId,
      });

      toast.message("Sign in your wallet", {
        description: "GigCred uses an EIP-712 typed signature (off-chain, no gas).",
      });

      const signed = await signCertificate(unsigned, eth);
      exportAsGigcred(signed);
      toast.success("Exported", { description: "Your signed .gigcred file download should start." });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Export failed";
      toast.error("Could not export", { description: msg });
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void onExport()}
      disabled={busy}
      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1A1A2E] text-white text-sm font-bold hover:bg-black/90 disabled:opacity-50 transition-colors"
    >
      <Download className="w-4 h-4" />
      {busy ? "Signing…" : "Sign & download .gigcred"}
    </button>
  );
}
