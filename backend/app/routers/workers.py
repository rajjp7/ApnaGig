import json
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session, select
import uuid
from pydantic import BaseModel
from app.database import get_session
from app.services.vc_signer import sign_vc
from app.models.db_models import AuditLog, Worker, WorkerCredential
from app.services.crypto_service import hash_phone

router = APIRouter(prefix="/workers", tags=["Worker Onboarding"])

MOCK_DATA_DIR = Path(__file__).parent.parent / "mock_data"

PLATFORM_MOCK_FILES = {
    "zomato": "zomato_worker_01.json",
    "swiggy": "swiggy_worker_01.json",
}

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
    db_records: list[dict]


@router.post("/onboard", response_model=OnboardResponse)
async def onboard_worker(
    request: OnboardRequest,
    session: Session = Depends(get_session)
):
    if not request.platforms:
        raise HTTPException(400, "At least one platform is required")

    def resolve_key(p: str) -> str | None:
        lower = p.lower()
        if lower in BOT_PLATFORM_MAP:
            return BOT_PLATFORM_MAP[lower]
        if lower in PLATFORM_MOCK_FILES:
            return lower
        return None

    phone_hash = hash_phone(request.phone_number)
    worker_did = f"did:key:z{uuid.uuid4().hex}"

    # Wipe all existing records
    for w in session.exec(select(Worker)).all():
        session.delete(w)
    for c in session.exec(select(WorkerCredential)).all():
        session.delete(c)
    for log in session.exec(select(AuditLog)).all():
        session.delete(log)

    worker = Worker(
        phone_hash=phone_hash,
        phone_number=request.phone_number,
        worker_did=worker_did,
    )
    session.add(worker)

    # Collect per-platform data
    platforms_data = []
    cred_objects = []
    total_trips = 0
    total_income = 0
    total_months = 0
    ratings = []
    db_records = []

    for platform in request.platforms:
        mock_key = resolve_key(platform)

        if mock_key and mock_key in PLATFORM_MOCK_FILES:
            with open(MOCK_DATA_DIR / PLATFORM_MOCK_FILES[mock_key]) as f:
                data = json.load(f)
            platform_name = data["platform"]
            account_status = data["account_status"]
            trips = data["performance"]["total_trips"]
            rating = data["performance"]["average_rating"]
            income = data["financials"]["average_monthly_earnings_inr"]

            platforms_data.append({
                "platform_name": platform_name,
                "account_status": account_status,
                "onboarding_date": data["onboarding_date"],
                "performance_metrics": data["performance"],
                "financial_metrics": data["financials"],
                "verified_skills": data.get("skills", []),
            })
            total_trips += trips
            total_income += income
            total_months += data.get("months_active", 0)
            ratings.append(rating)
        else:
            platform_name = platform
            account_status = "self_reported"
            trips = 0
            rating = 0.0
            income = 0
            platforms_data.append({
                "platform_name": platform_name,
                "account_status": account_status,
            })

        # One DB row per platform
        cred = WorkerCredential(
            phone_number=request.phone_number,
            platform_name=platform_name,
            account_status=account_status,
            total_trips=trips,
            average_rating=rating,
            monthly_income_inr=income,
            worker_did=worker_did,
            vc_json="",  # filled after signing
        )
        session.add(cred)
        cred_objects.append(cred)
        db_records.append({
            "platform": platform_name,
            "account_status": account_status,
            "total_trips": trips,
            "average_rating": rating,
            "monthly_income_inr": income,
        })

    # One combined VC with aggregated_trust_profile + all platforms
    credential_subject = {
        "aggregated_trust_profile": {
            "total_lifetime_trips": total_trips,
            "global_average_rating": round(sum(ratings) / len(ratings), 2) if ratings else 0.0,
            "verified_monthly_income_avg_inr": total_income,
            "total_months_active": total_months,
            "platforms_verified_count": len(request.platforms),
        },
        "platforms": platforms_data,
    }

    signed_vc = sign_vc(credential_subject, worker_did)

    for cred in cred_objects:
        cred.vc_json = json.dumps(signed_vc)
        session.add(cred)

    session.add(AuditLog(
        phone_hash=phone_hash,
        action="worker_onboarded_vc_issued",
        metadata_json=json.dumps({
            "platforms": request.platforms,
            "vc_id": signed_vc["id"],
        })
    ))
    session.commit()

    return OnboardResponse(
        verifiable_credential=signed_vc,
        message=f"Onboarded successfully. VC issued for {len(request.platforms)} platforms.",
        db_records=db_records,
    )
