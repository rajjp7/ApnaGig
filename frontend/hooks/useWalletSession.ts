"use client";

import { useState, useEffect, useRef, useCallback } from 'react';

type ConnectionState = "connecting" | "connected" | "disconnected";

// ── Claim types the ZKP system understands ────────────────────────────────────
type VaultClaims = Record<string, number | boolean | null>;

// ── Map vault data to the flat claims object that ZKP predicates target ────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractClaimsFromVault(vault: any): VaultClaims {
    const stats    = vault?.aggregated_stats ?? {};
    const platforms = vault?.platforms ?? {};

    // Average monthly income across all platforms that have verified_income
    const platformValues = Object.values<any>(platforms);
    const incomeValues   = platformValues.filter(p => p.verified_income > 0).map(p => p.verified_income as number);
    const avgIncome      = incomeValues.length > 0
        ? Math.round(incomeValues.reduce((a, b) => a + b, 0) / incomeValues.length)
        : 0;

    // Global rating from aggregated stats (already pre-computed there)
    const globalRating = stats.global_rating ?? 0;

    // kyc: worker has a verified VC
    const hasVC = !!(vault?.verifiable_credential?.id);

    return {
        income:           avgIncome,
        platform_rating:  globalRating,
        kyc:              hasVC,
        court_records:    false,                     // no criminal-record field in vault → clean default
        eshram_vintage:   stats.months_active  ?? 0,
        total_trips:      stats.lifetime_trips ?? 0,
        credit_score:     null,                      // not tracked in vault
    };
}

// ── Evaluate a single predicate against the vault claims ──────────────────────
function evaluatePredicate(
    value: number | boolean | null,
    operator: string,
    threshold: number | boolean | null
): boolean {
    if (value === null || value === undefined) return false;
    switch (operator) {
        case 'gte':     return (value as number) >= (threshold as number);
        case 'gt':      return (value as number) >  (threshold as number);
        case 'lte':     return (value as number) <= (threshold as number);
        case 'lt':      return (value as number) <  (threshold as number);
        case 'eq':      return value === threshold;
        case 'between': return Array.isArray(threshold)
            ? (value as number) >= threshold[0] && (value as number) <= threshold[1]
            : false;
        case 'exists':  return !!value;
        default:        return false;
    }
}

// ── Build proof hash from the result set (matches proof_schema display) ───────
async function buildProofHash(sessionId: string, results: object[]): Promise<string> {
    const raw = JSON.stringify({ session_id: sessionId, results, ts: Date.now() });
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ═════════════════════════════════════════════════════════════════════════════

export function useWalletSession(
    sessionId: string | null,
    backendUrl: string = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'
) {
    const [connectionState, setConnectionState] = useState<ConnectionState>("connecting");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [incomingRequest, setIncomingRequest] = useState<any | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [sentReceipt, setSentReceipt]         = useState<any | null>(null);
    const wsRef   = useRef<WebSocket | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const vaultRef = useRef<any>(null);

    // ── Load real vault on mount ──────────────────────────────────────────────
    useEffect(() => {
        fetch('/api/vault')
            .then(r => r.json())
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .then((data: any) => { vaultRef.current = data; })
            .catch(e => console.error('[WalletSession] Failed to load vault:', e));
    }, []);

    useEffect(() => {
        if (!sessionId) return;

        const wsUrl = backendUrl.replace(/^http/, 'ws') + `/ws/wallet/${sessionId}`;
        const ws    = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen  = () => setConnectionState("connected");
        ws.onclose = () => setConnectionState("disconnected");

        ws.onmessage = async (event) => {
            try {
                const data = JSON.parse(event.data);

                // ── Peer disconnected ─────────────────────────────────────────
                if (data.type === 'status' && data.message === 'peer_disconnected') {
                    setConnectionState("disconnected");
                    return;
                }

                // ── VERIFICATION_REQUEST from enterprise ──────────────────────
                // Shape: { type: 'VERIFICATION_REQUEST', predicates: [{credential_type, operator, value}], ttl_hours }
                if (data.type === 'VERIFICATION_REQUEST' && Array.isArray(data.predicates)) {
                    setIncomingRequest(data);

                    const vault  = vaultRef.current;
                    const claims = vault ? extractClaimsFromVault(vault) : {};

                    // Evaluate each predicate against real vault claims
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const predicateResults = data.predicates.map((p: any) => ({
                        credential_type: p.credential_type,
                        operator:        p.operator,
                        threshold:       p.value,
                        satisfied:       evaluatePredicate(
                            claims[p.credential_type] ?? null,
                            p.operator,
                            p.value
                        ),
                    }));

                    const overallResult = predicateResults.every((r: { satisfied: boolean }) => r.satisfied);
                    const now           = new Date();
                    const expiresAt     = new Date(now.getTime() + (data.ttl_hours ?? 180) * 3_600_000);
                    const proofSig      = await buildProofHash(sessionId, predicateResults);

                    const receipt = {
                        session_id:        sessionId,
                        overall_result:    overallResult,
                        predicate_results: predicateResults,
                        proof_signature:   proofSig,
                        verified_at:       now.toISOString(),
                        proof_expires_at:  expiresAt.toISOString(),
                    };

                    setSentReceipt(receipt);

                    if (ws.readyState === WebSocket.OPEN) {
                        ws.send(JSON.stringify({
                            type: 'VERIFICATION_COMPLETE',
                            data: receipt,
                        }));
                    }
                    return;
                }

                // ── Any other non-status message ──────────────────────────────
                if (data.type !== 'status') {
                    setIncomingRequest(data);
                }

            } catch (e) {
                console.error('[WalletSession] Failed to parse or handle message:', e);
            }
        };

        return () => ws.close();
    }, [sessionId, backendUrl]);

    const sendResponse = useCallback((payload: object) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(payload));
        } else {
            console.warn('[WalletSession] WebSocket is not open. Cannot send response!');
        }
    }, []);

    return { connectionState, incomingRequest, sentReceipt, sendResponse };
}
