from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.vc_signer import verify_vc
import json
from datetime import datetime, timezone

from app.zkp.proof_schema import ZKProofPayload, VerificationReceipt
from app.zkp.zkp_verifier import verify_zkp_payload, public_key_from_hex
from app.services.session_manager import manager

router = APIRouter(prefix="/verify", tags=["Credential Verification"])



class VerificationRequest(BaseModel):
    verifiable_credential: dict
    requester_id: str  # "SBI_LOAN_DEPT" or "recruiter_id_xyz"


@router.post("/credential")
async def verify_credential(req: VerificationRequest):
    """
    Banks/recruiters call this endpoint.
    They present the VC the worker shared with them.
    We verify the cryptographic signature.
    Zero data leaves our system — we only return true/false + summary.
    """
    vc = req.verifiable_credential.copy()
    
    # Check expiration
    expiry = vc.get("expirationDate")
    if expiry:
        exp_dt = datetime.fromisoformat(expiry.replace("Z", "+00:00"))
        if datetime.now(timezone.utc) > exp_dt:
            return {
                "is_valid": False,
                "reason": "Credential has expired.",
                "issued_by": vc.get("issuer")
            }
    
    # Verify cryptographic signature
    is_valid = verify_vc(vc)
    
    if not is_valid:
        return {
            "is_valid": False,
            "reason": "Signature verification failed. Credential may be tampered.",
            "issued_by": vc.get("issuer")
        }
    
    # Return summary — not the full credential (privacy)
    subject = vc.get("credentialSubject", {})
    trust = subject.get("aggregated_trust_profile", {})
    
    return {
        "is_valid": True,
        "issued_by": vc.get("issuer"),
        "issued_at": vc.get("issuanceDate"),
        "expires_at": vc.get("expirationDate"),
        "trust_summary": {
            "global_rating": trust.get("global_average_rating"),
            "monthly_income_inr": trust.get("verified_monthly_income_avg_inr"),
            "total_trips": trust.get("total_lifetime_trips"),
            "platforms_count": trust.get("platforms_verified_count")
        },
        "requester_logged": req.requester_id
    }


# ── Task 3.2.1 — POST /api/verify/zkp ─────────────────────────────────────────

@router.post("/zkp", response_model=VerificationReceipt)
async def verify_zkp_endpoint(proof: ZKProofPayload):
    """
    Task 3.2.1 — Accept a ZKProofPayload from the wallet (relayed via WebSocket)
    and run all four verification checks, returning a VerificationReceipt.

    Flow:
      1. Look up original predicates from session store   (Task 3.2.2)
      2. Look up worker public key from VC registry       (Task 3.2.3)
      3. Run verify_zkp_payload                           (Task 3.2.4)
      4. Emit VERIFICATION_COMPLETE to enterprise WS      (Task 3.2.5)
      5. Return VerificationReceipt as HTTP response
    """
    # ── 3.2.2: Look up original predicates ────────────────────────────────────
    original_predicates = manager.get_predicates(proof.session_id)
    if original_predicates is None:
        raise HTTPException(
            status_code=404,
            detail=(
                f"No predicate record found for session '{proof.session_id}'. "
                "The enterprise must confirm predicates before a proof can be submitted."
            ),
        )

    # ── 3.2.3: Look up worker public key from VC registry ────────────────────
    public_key_hex = manager.get_vc_public_key(proof.vc_id)
    if public_key_hex is None:
        raise HTTPException(
            status_code=404,
            detail=(
                f"No public key registered for VC '{proof.vc_id}'. "
                "The worker's VC must be registered with the backend before verification."
            ),
        )

    try:
        worker_public_key = public_key_from_hex(public_key_hex)
    except Exception as e:
        raise HTTPException(
            status_code=422,
            detail=f"Failed to deserialise worker public key: {e}",
        )

    # ── 3.2.4: Run full verification ──────────────────────────────────────────
    receipt = verify_zkp_payload(proof, worker_public_key, original_predicates)

    # ── 3.2.5: Emit VERIFICATION_COMPLETE to enterprise over WebSocket ─────────
    await manager.emit_to_enterprise(
        session_id=proof.session_id,
        payload={
            "type": "VERIFICATION_COMPLETE",
            "data": receipt.model_dump(mode="json"),
        },
    )

    return receipt
