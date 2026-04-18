import json
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session, select
import uuid
from pydantic import BaseModel
from datetime import datetime
from app.database import get_session
from app.services.vc_signer import sign_vc
from app.models.db_models import AuditLog, Worker
from app.services.crypto_service import hash_phone

router = APIRouter(prefix="/workers", tags=["Worker Onboarding"])

MOCK_DATA_DIR = Path(__file__).parent.parent / "mock_data"

PLATFORM_MOCK_FILES = {
    "zomato": "zomato_worker_01.json",
    "swiggy": "swiggy_worker_01.json",
}

# Maps bot display names → mock file keys
BOT_PLATFORM_MAP = {
    "zomato / swiggy": "zomato",
    "uber / ola": None,
    "upwork / fiverr": None,
    "urban company": None,
    "porter / dunzo": None,
    "other": None,
}

class OnboardRequest(BaseModel):
    phone_number: str      
    full_name: str
    address: str
    platforms: list[str]   

class OnboardResponse(BaseModel):
    verifiable_credential: dict
    message: str

@router.post("/onboard", response_model=OnboardResponse)
async def onboard_worker(
    request: OnboardRequest,
    session: Session = Depends(get_session)
):
    
    if not request.platforms:
        raise HTTPException(400, "At least one platform is required")

    # Normalize bot display names to mock keys; unknown platforms are listed but have no mock data
    def resolve_key(p: str) -> str | None:
        lower = p.lower()
        if lower in BOT_PLATFORM_MAP:
            return BOT_PLATFORM_MAP[lower]
        if lower in PLATFORM_MOCK_FILES:
            return lower
        return None

    # Hash the phone number
    phone_hash = hash_phone(request.phone_number)

    worker_did = f"did:key:z{uuid.uuid4().hex}"

    # Upsert Worker record
    existing = session.exec(select(Worker).where(Worker.phone_hash == phone_hash)).first()
    if existing:
        existing.worker_did = worker_did
        existing.updated_at = datetime.utcnow()
        session.add(existing)
    else:
        worker = Worker(
            phone_hash=phone_hash,
            worker_did=worker_did
        )
        session.add(worker)

    # Load mock data only for platforms that have it; others are noted but skipped
    platform_data = []
    total_trips = 0
    total_income = 0
    ratings = []

    for platform in request.platforms:
        mock_key = resolve_key(platform)
        if mock_key and mock_key in PLATFORM_MOCK_FILES:
            mock_file = MOCK_DATA_DIR / PLATFORM_MOCK_FILES[mock_key]
            with open(mock_file) as f:
                data = json.load(f)
            platform_data.append({
                "platform_name": data["platform"],
                "account_status": data["account_status"],
                "onboarding_date": data["onboarding_date"],
                "performance_metrics": data["performance"],
                "financial_metrics": data["financials"],
                "verified_skills": data.get("skills", [])
            })
            total_trips += data["performance"]["total_trips"]
            total_income += data["financials"]["average_monthly_earnings_inr"]
            ratings.append(data["performance"]["average_rating"])
        else:
            platform_data.append({
                "platform_name": platform,
                "account_status": "self_reported",
                "note": "No mock data available for this platform"
            })

    # Build credential subject combining verified work data + personal identity
    credential_subject = {
        "personal_identity": {
            "full_name": request.full_name,
            "address": request.address
        },
        "aggregated_trust_profile": {
            "total_lifetime_trips": total_trips,
            "global_average_rating": round(sum(ratings) / len(ratings), 2) if ratings else 0.0,
            "verified_monthly_income_avg_inr": total_income,
            "platforms_verified_count": len(request.platforms),
            "data_freshness": datetime.utcnow().date().isoformat()
        },
        "platforms": platform_data
    }

    # Sign the VC
    signed_vc = sign_vc(credential_subject, worker_did)

    # Audit log (no PII stored)
    log = AuditLog(
        phone_hash=phone_hash,
        action="worker_onboarded_vc_issued",
        metadata_json=json.dumps({
            "platforms": request.platforms,
            "vc_id": signed_vc["id"]
        })
    )
    session.add(log)
    session.commit()

    return OnboardResponse(
        verifiable_credential=signed_vc,
        message=f"Onboarded successfully. VC issued for {len(request.platforms)} platforms."
    )
