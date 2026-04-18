import json
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session, select
from pydantic import BaseModel
from app.database import get_session
from app.models.db_models import WorkerVault, OTPStore, AuditLog
from app.services.crypto_service import (
    hash_phone, hash_otp, verify_otp_hash, generate_salt
)
from app.services.otp_service import generate_otp, send_otp, otp_expiry
import base64

router = APIRouter(prefix="/backup", tags=["Blind Cloud Backup"])


# ─── Step 1: Request OTP before backup ───────────────────────────────────────

class OTPRequest(BaseModel):
    phone_number: str

@router.post("/request-otp")
async def request_backup_otp(
    req: OTPRequest,
    session: Session = Depends(get_session)
):
    otp = generate_otp()
    phone_hash = hash_phone(req.phone_number)
    
    # Invalidate old OTPs for this phone
    old_otps = session.exec(
        select(OTPStore).where(OTPStore.phone_hash == phone_hash)
    ).all()
    for o in old_otps:
        session.delete(o)
    
    # Store hashed OTP
    otp_record = OTPStore(
        phone_hash=phone_hash,
        otp_hash=hash_otp(otp),
        expires_at=otp_expiry(),
        purpose="backup_init"
    )
    session.add(otp_record)
    session.commit()
    
    send_otp(req.phone_number, otp)
    
    return {"message": "OTP sent", "expires_in_minutes": 10}


# ─── Step 2: Upload the encrypted blob ───────────────────────────────────────

class BackupUploadRequest(BaseModel):
    phone_number: str
    otp: str
    # Base64-encoded ciphertext from device
    # Device did: key = KDF(phone+PIN, salt); ciphertext = AES_GCM(key, VCs)
    encrypted_blob_b64: str
    kdf_salt_b64: str   # salt used during KDF — safe to store


@router.post("/upload")
async def upload_encrypted_backup(
    req: BackupUploadRequest,
    session: Session = Depends(get_session)
):
    phone_hash = hash_phone(req.phone_number)
    
    # Verify OTP
    otp_record = session.exec(
        select(OTPStore).where(
            OTPStore.phone_hash == phone_hash,
            OTPStore.is_used == False,
            OTPStore.purpose == "backup_init"
        )
    ).first()
    
    if not otp_record:
        raise HTTPException(404, "No valid OTP found. Request a new one.")
    
    if datetime.now(timezone.utc) > otp_record.expires_at.replace(tzinfo=timezone.utc):
        raise HTTPException(400, "OTP expired.")
    
    if not verify_otp_hash(req.otp, otp_record.otp_hash):
        raise HTTPException(401, "Invalid OTP.")
    
    # Mark OTP as used
    otp_record.is_used = True
    session.add(otp_record)

    # Decode the blob (encryption happened on device)
    try:
        encrypted_blob = base64.b64decode(req.encrypted_blob_b64)
        kdf_salt = base64.b64decode(req.kdf_salt_b64)
    except Exception:
        raise HTTPException(400, "Invalid base64 encoding.")

    # Upsert the vault record
    existing_vault = session.exec(
        select(WorkerVault).where(WorkerVault.phone_hash == phone_hash)
    ).first()

    if existing_vault:
        existing_vault.encrypted_vc_blob = encrypted_blob
        existing_vault.kdf_salt = kdf_salt
        existing_vault.updated_at = datetime.utcnow()
        existing_vault.backup_version += 1
        session.add(existing_vault)
    else:
        vault = WorkerVault(
            phone_hash=phone_hash,
            encrypted_vc_blob=encrypted_blob,
            kdf_salt=kdf_salt
        )
        session.add(vault)

    # Audit log
    session.add(AuditLog(
        phone_hash=phone_hash,
        action="blind_backup_uploaded",
        metadata_json=json.dumps({
            "blob_size_bytes": len(encrypted_blob),
            "version": (existing_vault.backup_version if existing_vault else 1)
        })
    ))

    session.commit()
    return {"message": "Encrypted backup stored. Server cannot read your credentials."}
