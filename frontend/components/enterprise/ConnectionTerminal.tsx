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
        <div className="flex flex-col items-center justify-center p-6 border rounded-lg bg-white shadow-sm max-w-sm mx-auto">
            <h2 className="text-xl font-semibold mb-4 text-center text-gray-800">Scan to Connect Wallet</h2>
            <div className="bg-white p-4 rounded-xl border border-gray-200">
                <QRCodeSVG value={connectionUri} size={256} />
            </div>
            <p className="mt-4 text-sm text-gray-500 font-mono break-all text-center">
                Session ID: {sessionId}
            </p>
        </div>
    );
};
