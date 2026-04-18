"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { evaluateRules, generateProofReceipt } from '../lib/zkp';

type ConnectionState = "connecting" | "connected" | "disconnected";

export function useWalletSession(sessionId: string | null, backendUrl: string = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000') {
    const [connectionState, setConnectionState] = useState<ConnectionState>("connecting");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [incomingRequest, setIncomingRequest] = useState<any | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    const MOCK_LOCAL_CREDENTIAL = { aggregated_stats: { total_income: 25000, global_rating: 4.8 } };

    useEffect(() => {
        if (!sessionId) return;
        
        const wsUrl = backendUrl.replace(/^http/, 'ws') + `/ws/wallet/${sessionId}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => setConnectionState("connected");
        ws.onmessage = async (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === "status" && data.message === "peer_disconnected") {
                    setConnectionState("disconnected");
                } else if (data.rules && Array.isArray(data.rules)) {
                    setIncomingRequest(data);
                    
                    const result = evaluateRules(MOCK_LOCAL_CREDENTIAL, data.rules);
                    const receipt = await generateProofReceipt(data.request_id, result, "did:wallet:local");
                    
                    if (ws.readyState === WebSocket.OPEN) {
                        ws.send(JSON.stringify(receipt));
                    }
                } else if (data.type !== "status") {
                    setIncomingRequest(data);
                }
            } catch (e) {
                console.error("Failed to parse or handle message from Enterprise", e);
            }
        };
        ws.onclose = () => setConnectionState("disconnected");

        return () => ws.close();
    }, [sessionId, backendUrl]);

    const sendResponse = useCallback((payload: object) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(payload));
        } else {
            console.warn("WebSocket is not open. Cannot send response!");
        }
    }, []);

    return { connectionState, incomingRequest, sendResponse };
}
