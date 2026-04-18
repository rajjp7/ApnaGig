from fastapi import APIRouter, HTTPException, Request, Response
import logging
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
import re
from app.nlp.router import parse_query
from app.nlp.postprocessor import generate_plain_english_summary
from app.services.session_manager import manager
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

router = APIRouter()
logger = logging.getLogger("nlp_audit")
logger.setLevel(logging.INFO)
# Basic console handler for demo purposes
if not logger.handlers:
    ch = logging.StreamHandler()
    logger.addHandler(ch)

class NLPParseRequest(BaseModel):
    query: str = Field(..., max_length=500, description="The plain English query to parse")
    session_id: Optional[str] = Field(None, description="Session ID to broadcast results to via WebSocket (optional)")

def sanitize_html(text: str) -> str:
    """Basic XSS mitigation."""
    clean = re.compile('<.*?>')
    return re.sub(clean, '', text)

@router.post("/api/nlp/parse")
@limiter.limit("10/minute")
async def parse_nlp_query(request: Request, payload: NLPParseRequest):
    """
    Parses a query string, delegates to the two-tier NLP pipeline, 
    and broadcasts a preview to the enterprise over WebSocket.
    """
    # 1. Sanitisation
    clean_query = sanitize_html(payload.query.strip())
    if not clean_query:
        raise HTTPException(status_code=400, detail="Query cannot be empty.")
    
    # 2. Parse via Orchestrator
    try:
        nlp_result = parse_query(clean_query)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"NLP parsing failed: {str(e)}")
        
    # 3. Post-Process (Generate Plain English Summary & TTL info)
    summary = generate_plain_english_summary(nlp_result)
    
    # Compute dynamic TTL
    ttl_hours = 180 # default
    for pred in nlp_result.get("predicates", []):
        if pred.get("credential_type") == "income":
            ttl_hours = 720
        elif pred.get("credential_type") == "kyc":
            ttl_hours = 8760
            
    response_data = {
        "status": "success",
        "predicates": nlp_result.get("predicates", []),
        "plain_english_summary": summary,
        "ambiguous": nlp_result.get("ambiguous", False),
        "tier_used": nlp_result.get("tier_used"),
        "ttl_hours": ttl_hours
    }
    
    # 3.5. Audit Logging
    audit_log = {
        "session_id": payload.session_id,
        "tier_used": nlp_result.get("tier_used"),
        "confidence_score": nlp_result.get("confidence"),
        "predicate_count": len(nlp_result.get("predicates", [])),
        "ambiguous": nlp_result.get("ambiguous", False),
        "timestamp": datetime.utcnow().isoformat()
    }
    if audit_log["ambiguous"] or not audit_log["predicate_count"]:
        logger.warning(f"[AUDIT-REJECTION] {audit_log}")
    else:
        logger.info(f"[AUDIT-SUCCESS] {audit_log}")
    
    # 4. Emit to Enterprise via WebSocket (only if session_id provided)
    if payload.session_id:
        await manager.route_message(
            session_id=payload.session_id,
            sender_role="wallet",  # routes TO the enterprise
            payload={
                "type": "PARSE_PREVIEW",
                "data": response_data
            }
        )
    
    return response_data
