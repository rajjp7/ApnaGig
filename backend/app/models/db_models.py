from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime
import uuid

class WorkerVault(SQLModel, table=True):
    """
    The Blind Cloud Backup table.
    CRITICAL: This table stores ZERO plaintext PII.
    The server cannot read what's inside encrypted_vc_blob.
    """
    __tablename__ = "worker_vaults"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        primary_key=True,
        index=True
    )
    # Hashed phone — we never store raw phone numbers
    phone_hash: str = Field(index=True, unique=True)

    # The AES-encrypted blob of all VCs — server cannot decrypt this
    encrypted_vc_blob: bytes  

    # KDF salt used during encryption — safe to store, useless without PIN
    kdf_salt: bytes

    # For recovery flow
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    backup_version: int = Field(default=1)  # increment on each update


class OTPStore(SQLModel, table=True):
    """
    Temporary OTP storage — records auto-expire.
    """
    __tablename__ = "otp_store"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    phone_hash: str = Field(index=True)
    otp_hash: str  # bcrypt hash of OTP — never store raw OTP
    expires_at: datetime
    is_used: bool = Field(default=False)
    purpose: str  # "recovery" or "backup_init"


class AuditLog(SQLModel, table=True):
    """
    Immutable consent/access log — required for compliance.
    This was flagged as missing in your VC review.
    """
    __tablename__ = "audit_logs"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    phone_hash: str  # which worker
    action: str      # "backup_created", "recovery_initiated", "vc_shared_with:SBI", etc.
    metadata_json: Optional[str] = None  # extra context, no PII
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    ip_address: Optional[str] = None

class Worker(SQLModel, table=True):
    __tablename__ = "workers"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, index=True)
    phone_hash: str = Field(index=True, unique=True)
    worker_did: str
    open_to_work: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
