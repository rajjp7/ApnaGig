"use client";

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface ConnectionTerminalProps {
    sessionId: string;
}

export const ConnectionTerminal: React.FC<ConnectionTerminalProps> = ({ sessionId }) => {
    // Construct a connection URI format (Task 2.2)
    const connectionUri = `wallet-app://connect?sid=${sessionId}`;

    return (
        <div className="flex flex-col items-center justify-center p-6 border border-gray-200 rounded-2xl bg-[#FAFAF9] shadow-soft max-w-sm mx-auto w-full">
            <h2 className="text-lg font-semibold mb-4 text-center text-[#1A1A2E]">Scan to connect wallet</h2>
            <div className="bg-white p-4 rounded-xl border border-gray-200">
                <QRCodeSVG value={connectionUri} size={256} />
            </div>
            <p className="mt-4 text-sm text-[#6B7280] font-mono break-all text-center">
                Session ID: {sessionId}
            </p>
        </div>
    );
};
