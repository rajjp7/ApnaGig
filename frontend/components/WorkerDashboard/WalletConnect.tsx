"use client";

import { useCallback, useEffect, useState } from "react";
import { ethers } from "ethers";
import { Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

function getEthereum(): unknown | null {
  if (typeof window === "undefined") return null;
  return (window as unknown as { ethereum?: unknown }).ethereum ?? null;
}

export function useEthereumAddress() {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const eth = getEthereum();
    if (!eth) return;
    const provider = new ethers.providers.Web3Provider(eth as ethers.providers.ExternalProvider);
    const accounts = await provider.listAccounts();
    if (accounts.length) {
      setAddress(ethers.utils.getAddress(accounts[0]));
      const net = await provider.getNetwork();
      setChainId(net.chainId);
    } else {
      setAddress(null);
      setChainId(null);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const eth = getEthereum() as {
      on?: (e: string, fn: () => void) => void;
      removeListener?: (e: string, fn: () => void) => void;
    } | null;
    const onAccounts = () => void refresh();
    const onChain = () => void refresh();
    eth?.on?.("accountsChanged", onAccounts);
    eth?.on?.("chainChanged", onChain);
    return () => {
      eth?.removeListener?.("accountsChanged", onAccounts);
      eth?.removeListener?.("chainChanged", onChain);
    };
  }, [refresh]);

  const connect = useCallback(async () => {
    const eth = getEthereum();
    if (!eth) throw new Error("No wallet found. Install MetaMask or a compatible wallet.");
    const provider = new ethers.providers.Web3Provider(eth as ethers.providers.ExternalProvider);
    await provider.send("eth_requestAccounts", []);
    await refresh();
  }, [refresh]);

  return { address, chainId, connect, refresh };
}

type Props = {
  address: string | null;
  chainId: number | null;
  onConnect: () => Promise<void>;
  busy?: boolean;
  error?: string | null;
  className?: string;
};

export function WalletConnect({ address, chainId, onConnect, busy, error, className }: Props) {
  return (
    <div className={cn("rounded-2xl border border-gray-200 bg-white p-5 shadow-sm", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#0D6E6E]/10 text-[#0D6E6E]">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#1A1A2E] font-jakarta">Wallet</p>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Connect the address you want on the certificate. Signing is off-chain (no gas).
            </p>
            {chainId != null && address && (
              <p className="text-[11px] text-[#6B7280] mt-2 font-mono">
                Chain ID {chainId} · {address.slice(0, 6)}…{address.slice(-4)}
              </p>
            )}
            {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void onConnect()}
          disabled={busy}
          className="shrink-0 px-5 py-2.5 rounded-xl bg-[#0D6E6E] text-white text-sm font-semibold hover:bg-[#0b5c5c] disabled:opacity-50 transition-colors"
        >
          {address ? "Reconnect" : busy ? "Connecting…" : "Connect wallet"}
        </button>
      </div>
    </div>
  );
}
