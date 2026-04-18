from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.vc_signer import verify_vc
import json
from datetime import datetime, timezone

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
