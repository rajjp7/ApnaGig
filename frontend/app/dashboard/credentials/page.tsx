"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Globe,
  Scan,
  Loader2,
  WifiOff,
  Lock,
} from "lucide-react";
import IdentityNode from "@/components/dashboard/IdentityNode";
import GraphAnalytics from "@/components/dashboard/GraphAnalytics";
import PlatformMetrics from "@/components/dashboard/PlatformMetrics";
import BankCredentialCard from "@/components/dashboard/BankCredentialCard";
import { ScannerInterface } from "@/components/wallet/ScannerInterface";
import { WalletVerificationApproval } from "@/components/wallet/WalletVerificationApproval";
import { useWalletSession } from "@/hooks/useWalletSession";
import { useIdentityData } from "@/lib/useIdentityData";
import { toast } from "sonner";

export default function CredentialsPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);

  const { data, loading } = useIdentityData();
  const { connectionState, incomingRequest, sentReceipt, approvePendingVerification } =
    useWalletSession(sessionId);

  const bankVerified = !loading && data?.bank_verified === true;

  const handleScanSuccess = (sid: string) => {
    setSessionId(sid);
    setShowScanner(false);
    toast.success("Connected successfully");
  };

  const showApproval =
    incomingRequest?.type === "VERIFICATION_REQUEST" && !sentReceipt;

  return (
    <main className="container mx-auto max-w-5xl flex-1 p-4 md:p-12">
      <Link
        href="/dashboard"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#6B7280] transition-colors hover:text-[#1A1A2E]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to workspace
      </Link>

      <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-medium tracking-tight text-[#1A1A2E]">
            <Globe className="h-8 w-8 text-[#6B7280]" /> Credentials
          </h1>
          <p className="mt-2 text-sm font-medium text-[#6B7280]">
            {bankVerified
              ? "Live data from your linked apps—ratings, trips, and earnings in one view."
              : "Verify your bank details to unlock your full credential profile."}
          </p>
        </div>

        {bankVerified && (
          <button
            type="button"
            onClick={() => setShowScanner(!showScanner)}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-[#FAFAF9] px-4 py-2 text-sm font-semibold text-[#1A1A2E] transition-colors hover:bg-gray-100"
          >
            <Scan className="h-4 w-4" /> {showScanner ? "Close scanner" : "Connect with QR"}
          </button>
        )}
      </header>

      {!bankVerified ? (
        <BankCredentialCard />
      ) : (
        <>
          {showScanner && (
            <div className="mx-auto mb-12 max-w-sm rounded-3xl border border-gray-100 bg-[#FAFAF9] p-4 shadow-2xl">
              <ScannerInterface onScanSuccess={handleScanSuccess} />
              <p className="mt-4 text-center text-xs text-[#6B7280]">
                Point your camera at the QR code to connect.
              </p>
            </div>
          )}

          {sessionId && (
            <div className="mb-12 flex flex-col gap-4 rounded-3xl border border-gray-200 bg-[#FAFAF9] p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                <h3 className="font-semibold text-[#1A1A2E]">Secure connection</h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                    connectionState === "connected"
                      ? "bg-green-500/20 text-green-700"
                      : connectionState === "connecting"
                        ? "bg-yellow-500/20 text-yellow-700"
                        : "bg-red-500/20 text-red-600"
                  }`}
                >
                  {connectionState}
                </span>
              </div>

              <p className="font-mono text-sm text-[#6B7280]">Session: {sessionId}</p>

              {showApproval ? (
                <WalletVerificationApproval
                  request={incomingRequest}
                  connectionState={connectionState}
                  onApprove={async () => {
                    await approvePendingVerification();
                    toast.success("Verification proof sent.");
                  }}
                  variant="light"
                />
              ) : null}

              {sentReceipt && (
                <div className="rounded-2xl border border-gray-200 bg-white p-4 text-sm text-[#1A1A2E] shadow-inner">
                  <p className="mb-2 font-semibold">Last proof sent</p>
                  <p className="text-xs text-[#6B7280]">
                    Overall: {sentReceipt.overall_result ? "pass" : "fail"} ·{" "}
                    {sentReceipt.predicate_results?.length ?? 0} predicate(s) in proof
                  </p>
                  {Array.isArray(sentReceipt.restricted_predicates) &&
                    sentReceipt.restricted_predicates.length > 0 && (
                      <p className="mt-2 flex items-start gap-2 text-xs text-[#6B7280]">
                        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          Privacy withhold:{" "}
                          <span className="font-mono text-[#1A1A2E]">
                            {sentReceipt.restricted_predicates.join(", ")}
                          </span>
                        </span>
                      </p>
                    )}
                </div>
              )}

              {connectionState === "connecting" && (
                <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                  <Loader2 className="h-4 w-4 animate-spin" /> Connecting…
                </div>
              )}

              {connectionState === "disconnected" && (
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <WifiOff className="h-4 w-4" /> Disconnected — scan again to reconnect.
                </div>
              )}
            </div>
          )}

          <IdentityNode />
          <BankCredentialCard />
          <PlatformMetrics />
          <GraphAnalytics />
        </>
      )}
    </main>
  );
}
