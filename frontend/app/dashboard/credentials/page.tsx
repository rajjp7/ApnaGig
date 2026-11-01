"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Globe,
  Scan,
  Loader2,
  WifiOff,
  Lock,
  QrCode,
  Sparkles,
  RefreshCw,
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

  // Auto-connect if ?sid=... is present in the URL (e.g. from Institutional Verify page)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sid = params.get("sid");
      if (sid && sid !== sessionId) {
        setSessionId(sid);
        setShowScanner(false);
        toast.success(`Connected to session ${sid.substring(0, 8)}…`);
      }
    }
  }, [sessionId]);

  const handleScanSuccess = (sid: string) => {
    setSessionId(sid);
    setShowScanner(false);
    toast.success("Connected successfully");
  };

  const handleDisconnect = () => {
    setSessionId(null);
    setShowScanner(false);
    toast.info("Session disconnected");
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

      <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-[#1A1A2E]">
            <Globe className="h-8 w-8 text-[#0D6E6E]" /> Worker Wallet & Credentials
          </h1>
          <p className="mt-2 text-sm font-medium text-[#6B7280]">
            Live data from your linked apps—ratings, trips, and earnings in one view.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowScanner(!showScanner)}
          className="flex items-center gap-2 rounded-xl bg-[#0D6E6E] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#0A5656] transition-all"
        >
          <Scan className="h-4 w-4" /> {showScanner ? "Close Scanner" : "Scan Institutional QR"}
        </button>
      </header>

      {/* Prominent QR Scanner Hero Banner */}
      {!sessionId && !showScanner && (
        <div className="mb-10 p-6 rounded-3xl border-2 border-[#0D6E6E]/20 bg-gradient-to-r from-[#0D6E6E]/5 via-[#0D6E6E]/10 to-[#F5A623]/5 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-[#0D6E6E] text-white rounded-2xl shadow-md shrink-0">
              <QrCode className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-[#0D6E6E] bg-[#0D6E6E]/10 px-2.5 py-0.5 rounded-full">
                  Worker Mobile Gig Wallet
                </span>
                <span className="flex items-center gap-1 text-xs text-amber-700 font-medium">
                  <Sparkles className="w-3.5 h-3.5" /> Instant Handshake
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#1A1A2E] mt-1">
                Scan Institutional Verification QR Code
              </h2>
              <p className="text-xs text-[#6B7280] mt-1 max-w-xl">
                Presented with a verification QR on the Institutional Verify portal or recruiter kiosk? Click the button to activate your camera scanner or paste the Session ID.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowScanner(true)}
            className="shrink-0 flex items-center gap-2 rounded-xl bg-[#0D6E6E] text-white px-6 py-3 text-sm font-bold hover:bg-[#0A5656] shadow-md transition-all"
          >
            <Scan className="h-4 w-4" /> Open Camera / Paste ID
          </button>
        </div>
      )}

      {showScanner && (
        <div className="mx-auto mb-12 max-w-md rounded-3xl border border-gray-200 bg-[#FAFAF9] p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-200">
            <h3 className="font-bold text-sm text-[#1A1A2E] flex items-center gap-2">
              <Scan className="h-4 w-4 text-[#0D6E6E]" /> Gig Wallet Scanner
            </h3>
            <button
              onClick={() => setShowScanner(false)}
              className="text-xs text-[#6B7280] hover:text-[#1A1A2E] font-medium"
            >
              Cancel
            </button>
          </div>
          <ScannerInterface onScanSuccess={handleScanSuccess} />
          <p className="mt-4 text-center text-xs text-[#6B7280]">
            Point your camera at the QR code generated on the Verify page, or paste the session ID above.
          </p>
        </div>
      )}

      {sessionId && (
        <div className="mb-12 flex flex-col gap-4 rounded-3xl border border-gray-200 bg-[#FAFAF9] p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-gray-200 pb-4">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-[#1A1A2E]">Active Verification Handshake</h3>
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

            <button
              onClick={handleDisconnect}
              className="flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 hover:underline"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Disconnect / Scan New
            </button>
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
              <p className="mb-2 font-semibold text-emerald-700">✓ Proof successfully dispatched to verifier</p>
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
              <Loader2 className="h-4 w-4 animate-spin text-[#0D6E6E]" /> Establishing secure channel…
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
    </main>
  );
}
