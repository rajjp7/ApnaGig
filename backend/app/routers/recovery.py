import json
import base64
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session, select
from pydantic import BaseModel
from app.database import get_session
from app.models.db_models import WorkerVault, OTPStore, AuditLog
from app.services.crypto_service import hash_phone, hash_otp, verify_otp_hash
from app.services.otp_service import generate_otp, send_otp, otp_expiry

router = APIRouter(prefix="/recovery", tags=["Identity Recovery"])


class RecoveryOTPRequest(BaseModel):
    phone_number: str

@router.post("/request-otp")
async def request_recovery_otp(
    req: RecoveryOTPRequest,
    session: Session = Depends(get_session)
):
    phone_hash = hash_phone(req.phone_number)
    
    # Check vault exists before sending OTP
    vault = session.exec(
        select(WorkerVault).where(WorkerVault.phone_hash == phone_hash)
    ).first()
    
    # Don't reveal if account exists — security best practice
    # Still send OTP flow, just won't return data later if no vault
    
    otp = generate_otp()
    
    # Clear old OTPs
    old = session.exec(
        select(OTPStore).where(OTPStore.phone_hash == phone_hash)
    ).all()
    for o in old:
        session.delete(o)
    
    session.add(OTPStore(
        phone_hash=phone_hash,
        otp_hash=hash_otp(otp),
        expires_at=otp_expiry(),
        purpose="recovery"
    ))
    session.commit()
    
    send_otp(req.phone_number, otp)
    return {"message": "Recovery OTP sent."}


class RecoveryDownloadRequest(BaseModel):
    phone_number: str
    otp: str

@router.post("/download-vault")
async def download_encrypted_vault(
    req: RecoveryDownloadRequest,
    session: Session = Depends(get_session)
):
    """
    Returns the encrypted blob + KDF salt.
    Device will: derive key from phone+PIN, decrypt locally.
    Server never sees the PIN or the decrypted VCs.
    """
    phone_hash = hash_phone(req.phone_number)
    
    # Verify OTP
    otp_record = session.exec(
        select(OTPStore).where(
            OTPStore.phone_hash == phone_hash,
            OTPStore.is_used == False,
            OTPStore.purpose == "recovery"
        )
    ).first()
    
    if not otp_record:
        raise HTTPException(404, "No recovery OTP found.")
    
    if datetime.now(timezone.utc) > otp_record.expires_at.replace(tzinfo=timezone.utc):
        raise HTTPException(400, "OTP expired.")
    
    if not verify_otp_hash(req.otp, otp_record.otp_hash):
        raise HTTPException(401, "Invalid OTP.")
    
    otp_record.is_used = True
    session.add(otp_record)
    
    # Fetch vault
    vault = session.exec(
        select(WorkerVault).where(WorkerVault.phone_hash == phone_hash)
    ).first()
    
    if not vault:
        raise HTTPException(404, "No backup found for this account.")
    
    # Audit log
    session.add(AuditLog(
        phone_hash=phone_hash,
        action="recovery_vault_downloaded",
        metadata_json=json.dumps({"backup_version": vault.backup_version})
    ))
    session.commit()
    
    return {
        "encrypted_blob_b64": base64.b64encode(vault.encrypted_vc_blob).decode(),
        "kdf_salt_b64": base64.b64encode(vault.kdf_salt).decode(),
        "backup_version": vault.backup_version,
        "message": "Decrypt this locally using your PIN. Server cannot read this."
    }
