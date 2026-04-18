from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from pydantic import BaseModel
from datetime import datetime, timezone, timedelta
from app.database import get_session
from app.models.db_models import JobListing, AuditLog, JobMatch
from app.services.crypto_service import hash_phone
import uuid, json

router = APIRouter(prefix="/recruiter", tags=["Recruiter"])

class JobListingRequest(BaseModel):
    recruiter_company: str
    recruiter_contact: str        
    recruiter_id: str             

    job_title: str
    job_description: str
    location_city: str
    location_state: str
    pay_range_min_inr: int
    pay_range_max_inr: int
    work_type: str                
    working_hours_per_day: int
    total_positions: int = 1

    min_rating: float = 0.0
    max_rating: float = 5.0
    min_monthly_income_inr: int = 0
    min_total_trips: int = 0
    min_active_months: int = 0
    required_platforms: list[str] = []    
    preferred_languages: list[str] = []
    min_age: int = 18
    max_age: int = 65
    required_skills: list[str] = []      
    location_radius_km: int = 50
    listing_valid_days: int = 30

@router.post("/post-listing")
async def post_job_listing(
    req: JobListingRequest,
    session: Session = Depends(get_session)
):
    criteria = {
        "min_rating": req.min_rating,
        "max_rating": req.max_rating,
        "min_monthly_income_inr": req.min_monthly_income_inr,
        "min_total_trips": req.min_total_trips,
        "min_active_months": req.min_active_months,
        "required_platforms": req.required_platforms,
        "preferred_languages": req.preferred_languages,
        "min_age": req.min_age,
        "max_age": req.max_age,
        "required_skills": req.required_skills,
        "location_city": req.location_city,
        "location_state": req.location_state,
        "location_radius_km": req.location_radius_km
    }

    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(days=req.listing_valid_days)

    listing = JobListing(
        recruiter_id=req.recruiter_id,
        recruiter_company=req.recruiter_company,
        recruiter_contact_hash=hash_phone(req.recruiter_contact),
        job_title=req.job_title,
        job_description=req.job_description,
        location_city=req.location_city,
        location_state=req.location_state,
        pay_range_min_inr=req.pay_range_min_inr,
        pay_range_max_inr=req.pay_range_max_inr,
        work_type=req.work_type,
        working_hours_per_day=req.working_hours_per_day,
        criteria_json=json.dumps(criteria),
        total_positions=req.total_positions,
        expires_at=expires_at
    )

    session.add(listing)
    session.add(AuditLog(
        phone_hash=f"recruiter_{req.recruiter_id}",
        action="job_listing_posted",
        metadata_json=json.dumps({
            "listing_id": str(listing.id),
            "company": req.recruiter_company,
            "city": req.location_city
        })
    ))
    session.commit()

    return {
        "listing_id": str(listing.id),
        "status": "active",
        "message": (
            f"Listing posted. Matching will run and notify eligible workers. "
            f"You will be connected only when a worker accepts."
        ),
        "expires_at": expires_at.isoformat(),
        "privacy_note": (
            "Worker data is never exposed to you during matching. "
            "Contact details are shared only after mutual consent."
        )
    }

@router.get("/my-matches/{recruiter_id}")
async def get_recruiter_matches(
    recruiter_id: str,
    session: Session = Depends(get_session)
):
    listings = session.exec(
        select(JobListing).where(
            JobListing.recruiter_id == recruiter_id
        )
    ).all()

    result = []
    for listing in listings:
        accepted_matches = session.exec(
            select(JobMatch).where(
                JobMatch.listing_id == listing.id,
                JobMatch.status == "accepted"
            )
        ).all()

        pending_count = session.exec(
            select(JobMatch).where(
                JobMatch.listing_id == listing.id,
                JobMatch.status == "pending"
            )
        ).all()

        result.append({
            "listing_id": str(listing.id),
            "job_title": listing.job_title,
            "listing_status": listing.status,
            "positions": f"{listing.filled_positions}/{listing.total_positions} filled",
            "pending_responses": len(pending_count),
            "accepted_workers": [
                {
                    "match_id": str(m.id),
                    "connected_at": m.connected_at.isoformat() if m.connected_at else None,
                    "worker_contact": "Revealed via secure channel",
                    "consent_given_at": m.worker_consent_timestamp.isoformat() if m.worker_consent_timestamp else None
                }
                for m in accepted_matches
            ]
        })

    return {
        "recruiter_id": recruiter_id,
        "listings": result,
        "privacy_note": (
            "You only see workers who explicitly accepted your listing. "
            "Rejected candidates are completely anonymous."
        )
    }
