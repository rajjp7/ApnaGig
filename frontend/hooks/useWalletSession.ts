"use client";

import { useState, useEffect, useRef, useCallback } from "react";

import { filterPredicates, type Predicate } from "@/lib/PrivacySettingsStore";
import {
  generateVerificationReceiptFromPredicates,
  type WalletPredicateInput,
} from "@/lib/zkp_generator";

type ConnectionState = "connecting" | "connected" | "disconnected";

/** Enriched VERIFICATION_REQUEST stored until the worker approves. */
export type PendingVerificationRequest = {
  type: "VERIFICATION_REQUEST";
  predicates: Predicate[];
  allowed_predicates: Predicate[];
  restricted_predicates: Predicate[];
  ttl_hours?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

// ═════════════════════════════════════════════════════════════════════════════

export function useWalletSession(
  sessionId: string | null,
  backendUrl: string = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000"
) {
  const [connectionState, setConnectionState] = useState<ConnectionState>("connecting");
  const [incomingRequest, setIncomingRequest] = useState<PendingVerificationRequest | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [sentReceipt, setSentReceipt] = useState<any | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vaultRef = useRef<any>(null);
  const pendingRef = useRef<PendingVerificationRequest | null>(null);

  // ── Load real vault on mount ──────────────────────────────────────────────
  useEffect(() => {
    fetch("/api/vault")
      .then((r) => r.json())
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((data: any) => {
        vaultRef.current = data;
      })
      .catch((e) => console.error("[WalletSession] Failed to load vault:", e));
  }, []);

  useEffect(() => {
    pendingRef.current = incomingRequest;
  }, [incomingRequest]);

  useEffect(() => {
    if (!sessionId) return;

    const wsUrl = backendUrl.replace(/^http/, "ws") + `/ws/wallet/${sessionId}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => setConnectionState("connected");
    ws.onclose = () => setConnectionState("disconnected");

    ws.onmessage = async (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "status" && data.message === "peer_disconnected") {
          setConnectionState("disconnected");
          return;
        }

        if (data.type === "VERIFICATION_REQUEST" && Array.isArray(data.predicates)) {
          const { allowed, restricted } = filterPredicates(data.predicates as Predicate[]);

          const enriched: PendingVerificationRequest = {
            ...data,
            type: "VERIFICATION_REQUEST",
            predicates: data.predicates,
            allowed_predicates: allowed,
            restricted_predicates: restricted,
          };

          pendingRef.current = enriched;
          setIncomingRequest(enriched);
          setSentReceipt(null);
          return;
        }

        if (data.type !== "status") {
          setIncomingRequest(data);
        }
      } catch (e) {
        console.error("[WalletSession] Failed to parse or handle message:", e);
      }
    };

    return () => {
      ws.close();
      setIncomingRequest(null);
      setSentReceipt(null);
      pendingRef.current = null;
    };
  }, [sessionId, backendUrl]);

  const sendResponse = useCallback((payload: object) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    } else {
      console.warn("[WalletSession] WebSocket is not open. Cannot send response!");
    }
  }, []);

  const approvePendingVerification = useCallback(async () => {
    const pending = pendingRef.current;
    if (!pending || !sessionId) return;

    const allowed = pending.allowed_predicates ?? [];
    if (!Array.isArray(allowed) || allowed.length === 0) return;

    const vault = vaultRef.current;
    const ttlHours = pending.ttl_hours ?? 180;

    const predicates: WalletPredicateInput[] = allowed.map((p) => ({
      credential_type: p.credential_type,
      operator: p.operator ?? "exists",
      value: p.value as WalletPredicateInput["value"],
    }));

    const receipt = await generateVerificationReceiptFromPredicates({
      sessionId,
      predicates,
      vault,
      ttlHours,
    });

    const restrictedTypes = (pending.restricted_predicates ?? []).map(
      (p: Predicate) => p.credential_type
    );

    const merged = {
      ...receipt,
      restricted_predicates: restrictedTypes,
    };

    setSentReceipt(merged);
    setIncomingRequest(null);
    pendingRef.current = null;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "VERIFICATION_RESPONSE",
          data: merged,
        })
      );
    }
  }, [sessionId]);

  return {
    connectionState,
    incomingRequest,
    sentReceipt,
    sendResponse,
    approvePendingVerification,
  };
}
