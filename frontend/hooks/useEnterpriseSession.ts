"use client";

import { useState, useEffect, useRef, useCallback } from 'react';

type ConnectionState = "idle" | "waiting_for_scan" | "connected" | "disconnected";

export function useEnterpriseSession(backendUrl: string = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000') {
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [connectionState, setConnectionState] = useState<ConnectionState>("idle");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [walletResponse, setWalletResponse] = useState<any | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [nlpPreview, setNlpPreview] = useState<any | null>(null);
    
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
        // Task 2.3: WebSocket Client Implementation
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
                } else {
                    // Data payload scenario (e.g. VERIFICATION_RESPONSE or actual payload)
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

    return {
        sessionId,
        connectionState,
        walletResponse,
        nlpPreview,
        setNlpPreview,
        startSession,
        sendRequest
    };
}
