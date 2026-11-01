import uuid
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.services.session_manager import manager

router = APIRouter()

@router.get("/api/v1/ws-session/init")
async def init_session():
    """Generates a secure, randomized UUID4 string and returns it."""
    session_id = str(uuid.uuid4())
    return {"session_id": session_id}

@router.websocket("/ws/enterprise/{session_id}")
async def websocket_enterprise(websocket: WebSocket, session_id: str):
    await manager.connect_enterprise(session_id, websocket)
    try:
        while True:
            # Receive message as dict
            payload = await websocket.receive_json()
            
            # Intercept CONFIRM_REQUEST to construct VERIFICATION_REQUEST for the wallet
            if payload.get("type") == "CONFIRM_REQUEST":
                predicates = payload.get("predicates", [])
                manager.store_predicates(session_id, predicates)
                wallet_payload = {
                    "type": "VERIFICATION_REQUEST",
                    "predicates": predicates,
                    "ttl_hours": payload.get("ttl_hours", 180)
                }
                await manager.route_message(session_id, "enterprise", wallet_payload)
            else:
                await manager.route_message(session_id, "enterprise", payload)

    except WebSocketDisconnect:
        await manager.disconnect(session_id, "enterprise")

@router.websocket("/ws/wallet/{session_id}")
async def websocket_wallet(websocket: WebSocket, session_id: str):
    await manager.connect_wallet(session_id, websocket)
    try:
        while True:
            # Receive message as dict
            payload = await websocket.receive_json()
            await manager.route_message(session_id, "wallet", payload)
    except WebSocketDisconnect:
        await manager.disconnect(session_id, "wallet")
