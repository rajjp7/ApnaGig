from typing import Dict
from fastapi import WebSocket

class SessionManager:
    def __init__(self):
        # Structure: {"session_id": {"enterprise": WebSocket, "wallet": WebSocket}}
        self.active_sessions: Dict[str, Dict[str, WebSocket]] = {}

    async def connect_enterprise(self, session_id: str, ws: WebSocket):
        await ws.accept()
        if session_id not in self.active_sessions:
            self.active_sessions[session_id] = {}
        self.active_sessions[session_id]["enterprise"] = ws

    async def connect_wallet(self, session_id: str, ws: WebSocket):
        await ws.accept()
        if session_id not in self.active_sessions:
            self.active_sessions[session_id] = {}
        self.active_sessions[session_id]["wallet"] = ws
        
        # If the enterprise is already connected, notify it
        enterprise_ws = self.active_sessions[session_id].get("enterprise")
        if enterprise_ws:
            try:
                await enterprise_ws.send_json({"type": "status", "message": "wallet_connected"})
            except Exception:
                pass

    async def route_message(self, session_id: str, sender_role: str, payload: dict):
        session = self.active_sessions.get(session_id)
        if not session:
            return

        target_role = "wallet" if sender_role == "enterprise" else "enterprise"
        target_ws: WebSocket = session.get(target_role)

        if target_ws:
            try:
                await target_ws.send_json(payload)
            except Exception:
                pass

    async def disconnect(self, session_id: str, role: str):
        if session_id in self.active_sessions:
            session = self.active_sessions[session_id]
            if role in session:
                del session[role]
            
            # Notify the remaining peer if one drops
            target_role = "wallet" if role == "enterprise" else "enterprise"
            if target_role in session:
                target_ws = session[target_role]
                try:
                    await target_ws.send_json({"type": "status", "message": "peer_disconnected"})
                except Exception:
                    pass

            # If both sockets are gone, delete the session_id key entirely
            if not session:
                del self.active_sessions[session_id]

# Singleton instance
manager = SessionManager()
