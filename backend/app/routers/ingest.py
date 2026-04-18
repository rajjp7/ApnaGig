import json
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session
from pydantic import BaseModel
from app.database import get_session
from app.services.vc_signer import sign_vc
from app.models.db_models import AuditLog
from app.services.crypto_service import hash_phone

router = APIRouter(prefix="/ingest", tags=["Data Ingestion"])

MOCK_DATA_DIR = Path(__file__).parent.parent / "mock_data"

PLATFORM_MOCK_FILES = {
    "zomato": "zomato_worker_01.json",
    "swiggy": "swiggy_worker_01.json",
}


class IngestRequest(BaseModel):
    worker_did: str        # Generated on device, sent to us
    phone_number: str      # For audit logging (hashed)
    platforms: list[str]   # ["zomato", "swiggy"]


class IngestResponse(BaseModel):
    verifiable_credential: dict
    message: str


@router.post("/scrape-and-sign", response_model=IngestResponse)
async def ingest_and_sign(
    request: IngestRequest,
    session: Session = Depends(get_session)
):
    """
    Step 1 of the flow:
    - Simulate scraping by loading mock JSON
    - Aggregate data across platforms
    - Sign as a Verifiable Credential
    - Return VC to worker device
    - Raw data is NEVER persisted
    """
    
    # Validate platforms
    invalid = [p for p in request.platforms if p.lower() not in PLATFORM_MOCK_FILES]
    if invalid:
        raise HTTPException(400, f"Unsupported platforms: {invalid}")

    # Load mock data for each platform (simulates scraping)
    platform_data = []
    total_trips = 0
    total_income = 0
    ratings = []
    months_active = set()

    for platform in request.platforms:
        mock_file = MOCK_DATA_DIR / PLATFORM_MOCK_FILES[platform.lower()]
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

        history = data["financials"].get("monthly_earnings_history", [])
        monthly_avg = (
            round(sum(m["earnings_inr"] for m in history) / len(history))
            if history
            else data["financials"]["average_monthly_earnings_inr"]
        )
        total_trips += data["performance"]["total_trips"]
        total_income += monthly_avg
        ratings.append(data["performance"]["average_rating"])

    # Build aggregated trust profile
    credential_subject = {
        "aggregated_trust_profile": {
            "total_lifetime_trips": total_trips,
            "global_average_rating": round(sum(ratings) / len(ratings), 2),
            "verified_monthly_income_avg_inr": total_income,
            "platforms_verified_count": len(request.platforms),
            "data_freshness": "2026-04-18"  # in production: today's date
        },
        "platforms": platform_data
    }

    # Sign the VC — this is the only moment raw data exists in memory
    signed_vc = sign_vc(credential_subject, request.worker_did)

    # Audit log (no PII stored)
    log = AuditLog(
        phone_hash=hash_phone(request.phone_number),
        action="vc_issued",
        metadata_json=json.dumps({
            "platforms": request.platforms,
            "vc_id": signed_vc["id"]
        })
    )
    session.add(log)
    session.commit()

    # Raw data is now garbage collected — only the signed VC was returned
    return IngestResponse(
        verifiable_credential=signed_vc,
        message=f"VC issued for {len(request.platforms)} platforms. Store this on your device."
    )
