import json
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session, select
import uuid
from pydantic import BaseModel
from datetime import datetime, timezone, timedelta
from app.database import get_session
from app.services.vc_signer import sign_vc
from app.models.db_models import AuditLog, Worker, JobMatch, JobListing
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
    eshram_uan: str | None = None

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

    from app.services.eshram_service import mock_eshram_lookup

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

    if request.eshram_uan:
        eshram_data = mock_eshram_lookup(request.eshram_uan)
        if eshram_data.get("verified"):
            credential_subject["government_identity"] = {
                "eshram_uan": eshram_data["uan"],
                "worker_category": eshram_data["worker_category"],
                "registration_status": eshram_data["registration_status"],
                "aadhaar_seeded": eshram_data["aadhaar_seeded"],
                "pmsby_insurance_cover_inr": eshram_data.get("pmsby_insurance", {}).get("cover_amount_inr", 200000),
                "verification_source": "e-Shram National Database",
                "verification_method": "UAN Format + Mock API",
                "verified_at": datetime.utcnow().isoformat()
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

@router.post("/verify-uan")
async def verify_eshram_uan(
    uan: str,
    session: Session = Depends(get_session)
):
    """
    Validates and mock-verifies an e-Shram UAN.
    """
    from app.services.eshram_service import mock_eshram_lookup
    result = mock_eshram_lookup(uan)
    return result

class OpenToWorkRequest(BaseModel):
    phone_number: str
    toggle: bool
    consent_acknowledged: bool

@router.post("/open-to-work")
async def toggle_open_to_work(
    req: OpenToWorkRequest,
    session: Session = Depends(get_session)
):
    if req.toggle and not req.consent_acknowledged:
        raise HTTPException(
            status_code=400,
            detail=(
                "Consent not acknowledged. Worker must confirm the data usage "
                "popup before enabling #OpenToWork."
            )
        )

    phone_hash = hash_phone(req.phone_number)
    now = datetime.now(timezone.utc)

    worker = session.exec(select(Worker).where(Worker.phone_hash == phone_hash)).first()
    if not worker:
        raise HTTPException(404, "Worker not found. Please complete onboarding first.")

    worker.open_to_work = req.toggle
    worker.updated_at = now

    if req.toggle:
        worker.open_to_work_since = now
        worker.open_to_work_consent_given = True
        worker.open_to_work_consent_timestamp = now
    else:
        worker.open_to_work_since = None
        worker.open_to_work_consent_given = False

    session.add(worker)

    import json
    session.add(AuditLog(
        phone_hash=phone_hash,
        action=f"open_to_work_{'enabled' if req.toggle else 'disabled'}",
        metadata_json=json.dumps({
            "consent_acknowledged": req.consent_acknowledged,
            "timestamp": now.isoformat()
        })
    ))
    session.commit()

    if req.toggle:
        return {
            "status": "enabled",
            "message": "You are now #OpenToWork.",
            "consent_recorded_at": now.isoformat(),
            "you_can_turn_off_anytime": True
        }
    else:
        return {
            "status": "disabled",
            "message": "You are no longer #OpenToWork."
        }

def _hours_until(dt) -> int:
    if not dt:
        return 48
    delta = dt.replace(tzinfo=timezone.utc) - datetime.now(timezone.utc)
    return max(0, int(delta.total_seconds() / 3600))

@router.get("/my-listings/{phone_number}")
async def get_worker_listings(
    phone_number: str,
    session: Session = Depends(get_session)
):
    phone_hash = hash_phone(phone_number)
    matches = session.exec(
        select(JobMatch).where(
            JobMatch.phone_hash == phone_hash,
            JobMatch.status == "pending"
        )
    ).all()

    listings_for_worker = []
    for match in matches:
        listing = session.get(JobListing, match.listing_id)
        if not listing: continue

        listings_for_worker.append({
            "match_id": str(match.id),
            "job_title": listing.job_title,
            "company_type": listing.recruiter_company,
            "location": f"{listing.location_city}, {listing.location_state}",
            "pay_range": f"₹{listing.pay_range_min_inr:,} \u2013 ₹{listing.pay_range_max_inr:,}/month",
            "work_type": listing.work_type,
            "working_hours": f"{listing.working_hours_per_day} hours/day",
            "job_description": listing.job_description,
            "expires_in_hours": _hours_until(match.expires_at),
            "recruiter_contact": "Revealed only if you accept ✅",
            "status": match.status
        })
    return {"pending_listings": listings_for_worker, "count": len(listings_for_worker)}

class RespondToListingRequest(BaseModel):
    phone_number: str
    match_id: str
    response: str

@router.post("/respond-to-listing")
async def respond_to_listing(
    req: RespondToListingRequest,
    session: Session = Depends(get_session)
):
    phone_hash = hash_phone(req.phone_number)
    now = datetime.now(timezone.utc)

    match = session.get(JobMatch, req.match_id)
    if not match: raise HTTPException(404, "Listing not found.")
    if match.phone_hash != phone_hash: raise HTTPException(403, "Not yours.")
    if match.status != "pending": raise HTTPException(400, "Already responded.")
    if match.expires_at and now > match.expires_at.replace(tzinfo=timezone.utc):
        match.status = "expired"
        session.commit()
        raise HTTPException(400, "Expired.")

    listing = session.get(JobListing, match.listing_id)

    if req.response == "accept":
        match.status = "accepted"
        match.responded_at = now
        match.connected_at = now
        match.worker_consent_given = True
        match.worker_consent_timestamp = now
        match.recruiter_contact_revealed = True

        listing.filled_positions += 1
        if listing.filled_positions >= listing.total_positions:
            listing.status = "filled"

        import json
        session.add(AuditLog(
            phone_hash=phone_hash,
            action="job_listing_accepted",
            metadata_json=json.dumps({"match_id": req.match_id, "company": listing.recruiter_company})
        ))
        session.commit()

        return {
            "status": "connected",
            "message": f"🎉 You accepted the {listing.job_title} role at {listing.recruiter_company}!",
            "recruiter_contact": "recruiter@company.com / +91-XXXXXXXXXX"
        }
    elif req.response == "reject":
        match.status = "rejected"
        match.responded_at = now
        session.commit()
        return {"status": "rejected"}
    else:
         raise HTTPException(400, "Response must be 'accept' or 'reject'.")
