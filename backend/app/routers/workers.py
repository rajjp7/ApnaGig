import json
from datetime import datetime
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session, select
import uuid
from pydantic import BaseModel
from datetime import datetime, timezone, timedelta
from app.database import get_session
from app.services.vc_signer import sign_vc
from app.models.db_models import AuditLog, Worker, JobMatch, JobListing, WorkerCredential
from app.services.crypto_service import hash_phone

router = APIRouter(prefix="/workers", tags=["Worker Onboarding"])

MOCK_DATA_DIR = Path(__file__).parent.parent / "mock_data"
WORKERS_FILE = Path(__file__).parent.parent.parent / "workers.json"

PLATFORM_MOCK_FILES = {
    "zomato": "zomato_worker_01.json",
    "swiggy": "swiggy_worker_01.json",
    "uber": "uber_worker_01.json",
    "ola": "ola_worker_01.json",
    "upwork": "upwork_worker_01.json",
    "fiverr": "fiverr_worker_01.json",
    "urban_company": "urban_company_worker_01.json",
    "porter": "porter_worker_01.json",
    "dunzo": "dunzo_worker_01.json",
    "other": "other_worker_01.json",
}

BOT_PLATFORM_MAP = {
    "zomato / swiggy": "zomato",
    "uber / ola": "uber",
    "upwork / fiverr": "upwork",
    "urban company": "urban_company",
    "porter / dunzo": "porter",
    "other": "other",
}


def load_workers() -> list:
    if not WORKERS_FILE.exists():
        return []
    with open(WORKERS_FILE) as f:
        return json.load(f)


def save_workers(workers: list):
    with open(WORKERS_FILE, "w") as f:
        json.dump(workers, f, indent=2, default=str)


def calculate_confidence_score(worker: dict) -> dict:
    score = 0
    signals = []

    if worker.get("name") and len(str(worker.get("name", ""))) > 2:
        score += 10
        signals.append({"label": "Name verified", "points": 10, "status": "pass"})
    else:
        signals.append({"label": "Name verified", "points": 0, "status": "fail"})

    if worker.get("phone") or worker.get("phone_confirmed"):
        score += 10
        signals.append({"label": "Phone confirmed", "points": 10, "status": "pass"})
    else:
        signals.append({"label": "Phone confirmed", "points": 0, "status": "fail"})

    if worker.get("address") and len(str(worker.get("address", ""))) > 10:
        score += 5
        signals.append({"label": "Address provided", "points": 5, "status": "pass"})
    else:
        signals.append({"label": "Address provided", "points": 0, "status": "fail"})

    platforms = worker.get("platforms", [])
    if len(platforms) >= 1:
        score += 10
        signals.append({"label": "Platform linked", "points": 10, "status": "pass"})
    else:
        signals.append({"label": "Platform linked", "points": 0, "status": "fail"})

    if len(platforms) >= 2:
        score += 5
        signals.append({"label": "Multiple platforms", "points": 5, "status": "pass"})
    else:
        signals.append({"label": "Multiple platforms", "points": 0, "status": "skip"})

    bank_field = worker.get("bank_verified") or worker.get("statement_uploaded") or worker.get("perfios_result")
    if bank_field:
        score += 20
        signals.append({"label": "Bank statement verified", "points": 20, "status": "pass"})
    else:
        signals.append({"label": "Bank statement verified", "points": 0, "status": "fail"})

    aa_field = worker.get("aa_verified") or worker.get("aa_data") or worker.get("setu_verified")
    if aa_field:
        score += 25
        signals.append({"label": "AA consent verified", "points": 25, "status": "pass"})
        aa_data = worker.get("aa_data", {})
        if aa_data and (aa_data.get("transactions") or aa_data.get("income")):
            score += 10
            signals.append({"label": "AA income data present", "points": 10, "status": "pass"})
    else:
        signals.append({"label": "AA consent verified", "points": 0, "status": "fail"})

    fraud = worker.get("fraud_flag") or worker.get("anomaly_flag") or worker.get("suspicious")
    if not fraud:
        score += 5
        signals.append({"label": "No fraud flags", "points": 5, "status": "pass"})
    else:
        signals.append({"label": "No fraud flags", "points": 0, "status": "fail"})

    if score >= 80:
        tier = "high"
        tier_label = "High confidence"
    elif score >= 50:
        tier = "medium"
        tier_label = "Medium confidence"
    else:
        tier = "low"
        tier_label = "Low confidence — more verification needed"

    return {
        "score": score,
        "max_score": 100,
        "tier": tier,
        "tier_label": tier_label,
        "signals": signals,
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
    db_records: list[dict]
    confidence: dict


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
            history = data["financials"].get("monthly_earnings_history", [])
            income = (
                round(sum(m["earnings_inr"] for m in history) / len(history))
                if history
                else data["financials"]["average_monthly_earnings_inr"]
            )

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

    from app.services.eshram_service import mock_eshram_lookup

    # Build credential subject combining verified work data + personal identity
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

    worker_record = {
        "id": f"gigid_{int(datetime.utcnow().timestamp())}",
        "name": request.full_name,
        "phone": request.phone_number,
        "address": request.address,
        "platforms": request.platforms,
        "registered_at": datetime.utcnow().isoformat(),
    }
    worker_record["confidence"] = calculate_confidence_score(worker_record)

    existing = load_workers()
    existing = [w for w in existing if w.get("phone") != request.phone_number]
    existing.append(worker_record)
    save_workers(existing)

    return OnboardResponse(
        verifiable_credential=signed_vc,
        message=f"Onboarded successfully. VC issued for {len(request.platforms)} platforms.",
        db_records=db_records,
        confidence=worker_record["confidence"],
    )

<<<<<<< HEAD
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


@router.get("")
def list_workers_endpoint():
    workers = load_workers()
    return [
        {
            "id": w.get("id"),
            "name": w.get("name"),
            "platforms": w.get("platforms", []),
            "confidence": w.get("confidence", calculate_confidence_score(w)),
        }
        for w in workers
    ]


@router.get("/{worker_id}/confidence")
def get_confidence_score(worker_id: str):
    workers = load_workers()
    worker = next((w for w in workers if w.get("id") == worker_id), None)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    if "confidence" not in worker:
        worker["confidence"] = calculate_confidence_score(worker)
    return worker["confidence"]
