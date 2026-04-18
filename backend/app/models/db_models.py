from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime
import uuid
import json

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
    phone_number: Optional[str] = None
    worker_did: str
    
    # #OpenToWork state
    open_to_work: bool = Field(default=False)
    open_to_work_since: Optional[datetime] = None
    open_to_work_consent_given: bool = Field(default=False)
    open_to_work_consent_timestamp: Optional[datetime] = None
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class JobListing(SQLModel, table=True):
    __tablename__ = "job_listings"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    
    recruiter_id: str = Field(index=True)
    recruiter_company: str           
    recruiter_contact_hash: str      

    job_title: str                   
    job_description: str             
    location_city: str               
    location_state: str              
    pay_range_min_inr: int           
    pay_range_max_inr: int           
    work_type: str                   
    working_hours_per_day: int       

    criteria_json: str               
    
    status: str = Field(default="active")   
    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: Optional[datetime] = None
    total_positions: int = Field(default=1)
    filled_positions: int = Field(default=0)


class JobMatch(SQLModel, table=True):
    __tablename__ = "job_matches"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    listing_id: uuid.UUID = Field(foreign_key="job_listings.id", index=True)
    phone_hash: str = Field(index=True)      

    status: str = Field(default="pending")

    matched_at: datetime = Field(default_factory=datetime.utcnow)
    notified_at: Optional[datetime] = None
    responded_at: Optional[datetime] = None
    connected_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None    

    worker_consent_given: bool = Field(default=False)
    worker_consent_timestamp: Optional[datetime] = None

    recruiter_contact_revealed: bool = Field(default=False)


class WorkerCredential(SQLModel, table=True):
    __tablename__ = "worker_credentials"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, index=True)
    phone_number: str = Field(index=True)
    platform_name: str
    account_status: str
    total_trips: int = Field(default=0)
    average_rating: float = Field(default=0.0)
    monthly_income_inr: int = Field(default=0)
    worker_did: str
    vc_json: str  # full signed VC as JSON string
    created_at: datetime = Field(default_factory=datetime.utcnow)
