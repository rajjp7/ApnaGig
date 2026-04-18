import json
from datetime import datetime, timezone, timedelta
from sqlmodel import Session, select
from app.models.db_models import Worker, WorkerVault, JobListing, JobMatch, AuditLog
from app.services.crypto_service import hash_phone


def run_matching_for_listing(listing_id: str, session: Session) -> dict:
    listing = session.get(JobListing, listing_id)
    if not listing or listing.status != "active":
        return {"error": "Listing not found or inactive"}

    criteria = json.loads(listing.criteria_json)

    open_workers = session.exec(
        select(Worker).where(
            Worker.open_to_work == True,
            Worker.open_to_work_consent_given == True
        )
    ).all()

    matched = 0
    skipped = 0
    already_notified = 0

    for worker in open_workers:
        existing_match = session.exec(
            select(JobMatch).where(
                JobMatch.listing_id == listing.id,
                JobMatch.phone_hash == worker.phone_hash
            )
        ).first()

        if existing_match:
            already_notified += 1
            continue

        vault = session.exec(
            select(WorkerVault).where(
                WorkerVault.phone_hash == worker.phone_hash
            )
        ).first()

        if not vault:
            skipped += 1
            continue

        match_result = _evaluate_worker_against_criteria(
            worker_phone_hash=worker.phone_hash,
            vault=vault,
            criteria=criteria,
            session=session
        )

        if match_result["matched"]:
            now = datetime.now(timezone.utc)
            match = JobMatch(
                listing_id=listing.id,
                phone_hash=worker.phone_hash,
                status="pending",
                matched_at=now,
                expires_at=now + timedelta(hours=48)
            )
            session.add(match)
            matched += 1

            session.add(AuditLog(
                phone_hash=worker.phone_hash,
                action="job_match_created",
                metadata_json=json.dumps({
                    "listing_id": listing_id,
                    "company": listing.recruiter_company,
                    "match_score": match_result["score"]
                })
            ))

    session.commit()

    return {
        "listing_id": listing_id,
        "workers_evaluated": len(open_workers),
        "matched": matched,
        "skipped_no_vault": skipped,
        "already_notified": already_notified
    }


def _evaluate_worker_against_criteria(
    worker_phone_hash: str,
    vault,
    criteria: dict,
    session: Session
) -> dict:
    mock_vc_data = _get_mock_vc_for_demo(worker_phone_hash)
    
    score = 0
    total_criteria = 0
    reasons = []

    worker_rating = mock_vc_data.get("global_average_rating", 0)
    if criteria.get("min_rating", 0) > 0:
        total_criteria += 1
        if worker_rating >= criteria["min_rating"]:
            score += 1
            reasons.append(f"Rating {worker_rating} >= {criteria['min_rating']} ✅")
        else:
            reasons.append(f"Rating {worker_rating} < {criteria['min_rating']} ❌")
            return {"matched": False, "score": 0, "reasons": reasons}

    worker_income = mock_vc_data.get("verified_monthly_income_avg_inr", 0)
    if criteria.get("min_monthly_income_inr", 0) > 0:
        total_criteria += 1
        if worker_income >= criteria["min_monthly_income_inr"]:
            score += 1
            reasons.append(f"Income ₹{worker_income:,} >= ₹{criteria['min_monthly_income_inr']:,} ✅")
        else:
            reasons.append(f"Income below requirement ❌")
            return {"matched": False, "score": 0, "reasons": reasons}

    worker_trips = mock_vc_data.get("total_lifetime_trips", 0)
    if criteria.get("min_total_trips", 0) > 0:
        total_criteria += 1
        if worker_trips >= criteria["min_total_trips"]:
            score += 1
            reasons.append(f"Trips {worker_trips:,} >= {criteria['min_total_trips']:,} ✅")
        else:
            reasons.append(f"Insufficient trips ❌")
            return {"matched": False, "score": 0, "reasons": reasons}

    required_platforms = criteria.get("required_platforms", [])
    if required_platforms:
        total_criteria += 1
        worker_platforms = mock_vc_data.get("platforms", [])
        if any(p in worker_platforms for p in required_platforms):
            score += 1
            reasons.append(f"Platform experience matches ✅")
        else:
            reasons.append(f"Missing required platform experience ❌")
            return {"matched": False, "score": 0, "reasons": reasons}

    required_skills = criteria.get("required_skills", [])
    if required_skills:
        total_criteria += 1
        worker_skills = mock_vc_data.get("skills", [])
        matching_skills = [s for s in required_skills if s in worker_skills]
        if len(matching_skills) >= len(required_skills) * 0.7:
            score += 1
            reasons.append(f"Skills match: {matching_skills} ✅")
        else:
            reasons.append(f"Insufficient skill match ❌")
            return {"matched": False, "score": 0, "reasons": reasons}

    match_score = (score / total_criteria * 100) if total_criteria > 0 else 100

    return {
        "matched": True,
        "score": round(match_score),
        "reasons": reasons
    }


def _get_mock_vc_for_demo(phone_hash: str) -> dict:
    return {
        "global_average_rating": 4.8,
        "verified_monthly_income_avg_inr": 24500,
        "total_lifetime_trips": 3240,
        "platforms": ["Zomato", "Swiggy"],
        "skills": ["navigation", "food_handling", "customer_communication", "time_management"],
        "active_months": 28
    }
