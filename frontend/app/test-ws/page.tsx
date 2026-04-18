"use client";

import { useEnterpriseSession, ConnectionTerminal } from "@/hooks/useEnterpriseSession";
// Note: We need to adjust imports if ConnectionTerminal is in a different file.
// Let's import them correctly based on where we created them.
import { ConnectionTerminal as Terminal } from "@/components/enterprise/ConnectionTerminal";

export default function TestWSPilot() {
    const { sessionId, connectionState } = useEnterpriseSession("http://localhost:8000");

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#FAFAF9] text-[#1A1A2E] p-8">
            <h1 className="text-2xl font-bold mb-4">WebSocket Test Page</h1>
            
            <div className="mb-6 space-y-2 text-center">
                <p><strong>Session ID:</strong> {sessionId || "Fetching..."}</p>
                <p>
                    <strong>State:</strong> 
                    <span className={`ml-2 px-2 py-1 rounded text-sm ${
                        connectionState === 'connected' ? 'bg-green-600' :
                        connectionState === 'waiting_for_scan' ? 'bg-yellow-600' : 'bg-red-600'
                    }`}>
                        {connectionState}
                    </span>
                </p>
            </div>

            {sessionId ? (
                <Terminal sessionId={sessionId} />
            ) : (
                <div className="animate-pulse">Initializing Session...</div>
            )}
        </div>
    );
}
