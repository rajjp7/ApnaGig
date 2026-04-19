from typing import Any, Dict, List, Optional
from fastapi import WebSocket


class SessionManager:
    def __init__(self):
        # WebSocket connections: {"session_id": {"enterprise": WebSocket, "wallet": WebSocket}}
        self.active_sessions: Dict[str, Dict[str, WebSocket]] = {}

        # Task 3.2.2 — Predicate store: {"session_id": [predicate_dicts]}
        # Populated when enterprise calls POST /api/verify/zkp with session context,
        # or earlier when the NLP CONFIRM_REQUEST is dispatched via the WS router.
        self._predicate_store: Dict[str, List[dict]] = {}

        # Task 3.2.3 — VC public key registry: {"vc_id": hex_encoded_public_key_bytes}
        # Populated during worker onboarding when a VC is signed and issued.
        self._vc_registry: Dict[str, str] = {}

    # ── Predicate store helpers (Task 3.2.2) ──────────────────────────────────

    def store_predicates(self, session_id: str, predicates: List[dict]) -> None:
        """
        Store the predicates the enterprise confirmed for a session.
        Called from the NLP router when CONFIRM_REQUEST is dispatched.
        """
        self._predicate_store[session_id] = predicates

    def get_predicates(self, session_id: str) -> Optional[List[dict]]:
        """Returns the confirmed predicates for a session, or None if not found."""
        return self._predicate_store.get(session_id)

    # ── VC registry helpers (Task 3.2.3) ──────────────────────────────────────

    def register_vc_public_key(self, vc_id: str, public_key_hex: str) -> None:
        """
        Register a worker's Ed25519 public key against their VC id.
        Called from the worker onboarding endpoint after signing.
        """
        self._vc_registry[vc_id] = public_key_hex

    def get_vc_public_key(self, vc_id: str) -> Optional[str]:
        """Returns the hex-encoded public key bytes for a vc_id, or None."""
        return self._vc_registry.get(vc_id)

    # ── Direct enterprise emit (Task 3.2.5) ───────────────────────────────────

    async def emit_to_enterprise(self, session_id: str, payload: dict) -> bool:
        """
        Send a payload directly to the enterprise WebSocket for a session.
        Returns True if sent, False if enterprise is not connected.
        Used to push VERIFICATION_COMPLETE events from the verifier.
        """
        session = self.active_sessions.get(session_id)
        if not session:
            return False
        enterprise_ws: Optional[WebSocket] = session.get("enterprise")
        if not enterprise_ws:
            return False
        try:
            await enterprise_ws.send_json(payload)
            return True
        except Exception:
            return False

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
