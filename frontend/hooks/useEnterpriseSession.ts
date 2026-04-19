"use client";

import { useState, useEffect, useRef, useCallback } from 'react';

// ── Types (Task 4.1.1) ─────────────────────────────────────────────────────────

export interface PredicateResult {
    credential_type: string;
    operator: string;
    threshold: number | boolean | number[] | null;
    /** null when backend marks predicate as RESTRICTED (Phase 4). */
    satisfied: boolean | null;
    /** "RESTRICTED" when worker withheld this credential (Phase 4). */
    status?: string;
}

export interface VerificationReceipt {
    session_id: string;
    overall_result: boolean;
    predicate_results: PredicateResult[];
    proof_signature: string;
    verified_at: string;       // ISO datetime string
    proof_expires_at: string;  // ISO datetime string
    /** Credential types withheld by worker privacy settings (Phase 3 wallet WS). */
    restricted_predicates?: string[];
    /** Phase 4 — backend receipt: any predicate was privacy-restricted. */
    has_restrictions?: boolean;
    /** Phase 4 — false when worker restricted at least one requested predicate. */
    all_predicates_resolved?: boolean;
    /** Phase 4 — human-readable restriction summary from backend. */
    restriction_notice?: string;
}

type ConnectionState = "idle" | "waiting_for_scan" | "connected" | "disconnected";

// ── Hook ───────────────────────────────────────────────────────────────────────

export function useEnterpriseSession(backendUrl: string = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000') {
    const [sessionId, setSessionId]               = useState<string | null>(null);
    const [connectionState, setConnectionState]   = useState<ConnectionState>("idle");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [walletResponse, setWalletResponse]     = useState<any | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [nlpPreview, setNlpPreview]             = useState<any | null>(null);

    // Task 4.1.2 — VerificationReceipt state from VERIFICATION_COMPLETE event
    const [verificationReceipt, setVerificationReceipt] = useState<VerificationReceipt | null>(null);

    // Task 4.1.3 — proofExpiry derived from receipt, displayed as "Verified until [date]"
    const [proofExpiry, setProofExpiry]           = useState<Date | null>(null);

    const wsRef = useRef<WebSocket | null>(null);

    // Manually triggered — called only after the loan officer confirms the NLP preview.
    const startSession = useCallback(async () => {
        if (sessionId) return; // prevent double-init
        try {
            const res = await fetch(`${backendUrl}/api/v1/ws-session/init`);
            if (res.ok) {
                const data = await res.json();
                setSessionId(data.session_id);
                setConnectionState("waiting_for_scan");
            } else {
                console.error("Failed to initialize session");
            }
        } catch (err) {
            console.error("Error initializing session:", err);
        }
    }, [backendUrl, sessionId]);

    useEffect(() => {
        if (!sessionId) return;

        const wsUrl = backendUrl.replace(/^http/, 'ws') + `/ws/enterprise/${sessionId}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
            console.log("Enterprise WebSocket connected, waiting for wallet scan...");
            setConnectionState("waiting_for_scan");
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                if (data.type === "status" && data.message === "wallet_connected") {
                    setConnectionState("connected");
                } else if (data.type === "status" && data.message === "peer_disconnected") {
                    setConnectionState("disconnected");
                } else if (data.type === "PARSE_PREVIEW") {
                    setNlpPreview(data.data);
                } else if (data.type === "VERIFICATION_COMPLETE" || data.type === "VERIFICATION_RESPONSE") {
                    // Task 4.1.1 — Parse wallet proof payload (legacy COMPLETE or Phase 3 RESPONSE)
                    const receipt: VerificationReceipt = data.data as VerificationReceipt;
                    setVerificationReceipt(receipt);
                    // Task 4.1.3 — Derive proofExpiry from receipt.proof_expires_at
                    setProofExpiry(new Date(receipt.proof_expires_at));
                    // Also set walletResponse for backward compatibility with QRZKPGenerator
                    setWalletResponse(data.data);
                } else {
                    // Fallback for other data payloads
                    setWalletResponse(data);
                }
            } catch (e) {
                console.error("Failed to parse websocket message", e);
            }
        };

        ws.onclose = () => {
            setConnectionState("disconnected");
        };

        return () => {
            ws.close();
        };
    }, [sessionId, backendUrl]);

    // Task 2.4: Message Dispatcher
    const sendRequest = useCallback((payload: object) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(payload));
        } else {
            console.warn("WebSocket is not open. Cannot send request.");
        }
    }, []);

    // Reset all session state (called on handleReset in the generator)
    const resetSession = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
        setSessionId(null);
        setConnectionState("idle");
        setWalletResponse(null);
        setNlpPreview(null);
        setVerificationReceipt(null);
        setProofExpiry(null);
    }, []);

    return {
        sessionId,
        connectionState,
        walletResponse,
        nlpPreview,
        setNlpPreview,
        startSession,
        sendRequest,
        resetSession,
        // Task 4.1.2-3
        verificationReceipt,
        proofExpiry,
    };
}
