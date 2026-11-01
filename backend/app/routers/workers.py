import json
import math
import random
import re
from datetime import datetime
from pathlib import Path
import uuid

from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.models.db_models import AuditLog, Worker, WorkerCredential
from app.services.crypto_service import hash_phone
from app.services.vc_signer import sign_vc, _load_private_key
from app.services.session_manager import manager
from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat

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

PLATFORM_INCOME_RANGES = {
    "uber": (3000, 80000), "ola": (3000, 80000),
    "zomato": (5000, 60000), "swiggy": (5000, 60000),
    "upwork": (5000, 200000), "fiverr": (5000, 200000),
    "urban_company": (8000, 70000),
    "porter": (4000, 50000), "dunzo": (4000, 50000),
    "other": (1000, 150000),
}

PLATFORM_SENDER_MAP = {
    "uber": "UBER INDIA / RASIER", "ola": "UBER INDIA / RASIER",
    "zomato": "ZOMATO / ETERNAL LTD", "swiggy": "ZOMATO / ETERNAL LTD",
    "upwork": "PAYONEER INC", "fiverr": "PAYONEER INC",
    "urban_company": "URBANCLAP TECH",
    "porter": "PORTER LOGISTICS", "dunzo": "PORTER LOGISTICS",
    "other": "GIG PLATFORM PAYOUT",
}


def resolve_platform_key(platform: str) -> str:
    lower = platform.lower().strip()
    return BOT_PLATFORM_MAP.get(lower, lower.split("/")[0].strip())


def normalize_phone(p: str | None) -> str:
    if not p:
        return ""
    digits = re.sub(r"\D", "", str(p))
    return digits[-10:] if len(digits) >= 10 else digits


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

    bank_v = worker.get("bank_verification", {})
    if bank_v and bank_v.get("passed"):
        pts = 20 if bank_v.get("method") == "statement_upload" else 10
        score += pts
        signals.append({"label": "Bank statement verified", "points": pts, "status": "pass"})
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
    session: Session = Depends(get_session),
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

    # Upsert worker: delete previous credentials only for this worker if re-onboarding
    existing_worker = session.exec(select(Worker).where(Worker.phone_hash == phone_hash)).first()
    if existing_worker:
        for c in session.exec(select(WorkerCredential).where(WorkerCredential.phone_number == request.phone_number)).all():
            session.delete(c)
        worker = existing_worker
        worker.worker_did = worker_did
        worker.phone_number = request.phone_number
        worker.updated_at = datetime.utcnow()
    else:
        worker = Worker(
            phone_hash=phone_hash,
            phone_number=request.phone_number,
            worker_did=worker_did,
        )
        session.add(worker)

    platforms_data: list[dict] = []

    cred_objects: list[WorkerCredential] = []
    total_trips = 0
    total_income = 0
    total_months = 0
    ratings: list[float] = []
    db_records: list[dict] = []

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

            platforms_data.append(
                {
                    "platform_name": platform_name,
                    "account_status": account_status,
                    "onboarding_date": data["onboarding_date"],
                    "performance_metrics": data["performance"],
                    "financial_metrics": data["financials"],
                    "verified_skills": data.get("skills", []),
                }
            )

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
            platforms_data.append({"platform_name": platform_name, "account_status": account_status})

        cred = WorkerCredential(
            phone_number=request.phone_number,
            platform_name=platform_name,
            account_status=account_status,
            total_trips=trips,
            average_rating=rating,
            monthly_income_inr=income,
            worker_did=worker_did,
            vc_json="",
        )
        session.add(cred)
        cred_objects.append(cred)

        db_records.append(
            {
                "platform": platform_name,
                "account_status": account_status,
                "total_trips": trips,
                "average_rating": rating,
                "monthly_income_inr": income,
            }
        )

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

    try:
        priv_key = _load_private_key()
        pub_hex = priv_key.public_key().public_bytes(Encoding.Raw, PublicFormat.Raw).hex()
        manager.register_vc_public_key(signed_vc["id"], pub_hex)
    except Exception as e:
        print(f"[WARN] Failed to register VC public key: {e}")

    for cred in cred_objects:
        cred.vc_json = json.dumps(signed_vc)
        session.add(cred)

    session.add(
        AuditLog(
            phone_hash=phone_hash,
            action="worker_onboarded_vc_issued",
            metadata_json=json.dumps({"platforms": request.platforms, "vc_id": signed_vc["id"]}),
        )
    )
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
    req_norm = normalize_phone(request.phone_number)
    existing = [w for w in existing if normalize_phone(w.get("phone")) != req_norm]
    existing.append(worker_record)
    save_workers(existing)


    return OnboardResponse(
        verifiable_credential=signed_vc,
        message=f"Onboarded successfully. VC issued for {len(request.platforms)} platforms.",
        db_records=db_records,
        confidence=worker_record["confidence"],
    )


@router.get("")
def list_workers_endpoint():
    workers = load_workers()
    return [
        {
            "id": w.get("id"),
            "name": w.get("name"),
            "platforms": w.get("platforms", []),
            "confidence": w.get("confidence", calculate_confidence_score(w)),
            "bank_verified": w.get("bank_verified", False),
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


class OpenToWorkRequest(BaseModel):
    phone_number: str
    toggle: bool
    consent_acknowledged: bool


@router.post("/open-to-work")
async def toggle_open_to_work(
    request: OpenToWorkRequest,
    session: Session = Depends(get_session),
):
    workers = load_workers()
    req_norm = normalize_phone(request.phone_number)
    worker = next((w for w in workers if normalize_phone(w.get("phone")) == req_norm), None)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found against this phone number")

    worker["openToWork"] = request.toggle
    worker["consent_acknowledged"] = request.consent_acknowledged
    save_workers(workers)

    phone_hash = hash_phone(request.phone_number)
    db_worker = session.exec(select(Worker).where(Worker.phone_hash == phone_hash)).first()
    if db_worker:
        db_worker.open_to_work = request.toggle
        db_worker.open_to_work_consent_given = request.consent_acknowledged
        db_worker.open_to_work_consent_timestamp = datetime.utcnow()
        session.add(db_worker)

    session.add(
        AuditLog(
            phone_hash=phone_hash,
            action="open_to_work_toggled",
            metadata_json=json.dumps(
                {"toggle": request.toggle, "consent_acknowledged": request.consent_acknowledged}
            ),
        )
    )
    session.commit()

    return {
        "status": "success",
        "openToWork": request.toggle,
        "message": "Visibility updated successfully",
    }



# ── Bank Verification ───────────────────────────────────────────────────────────

@router.post("/{worker_id}/verify-income/manual")
async def verify_income_manual(
    worker_id: str,
    platform: str = Form(...),
    monthly_income: int = Form(...),
    months_active: int = Form(...),
    account_number_last4: str = Form(...),
):
    workers = load_workers()
    worker = next((w for w in workers if w.get("id") == worker_id), None)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    if not re.match(r"^\d{4}$", account_number_last4):
        raise HTTPException(status_code=400, detail="account_number_last4 must be exactly 4 digits")

    platform_key = resolve_platform_key(platform)
    income_min, income_max = PLATFORM_INCOME_RANGES.get(platform_key, (1000, 150000))

    flags = []
    passed = True

    if not (1 <= months_active <= 120):
        flags.append("months_active out of range (1–120)")
    if monthly_income < income_min or monthly_income > income_max:
        flags.append(f"Income ₹{monthly_income} outside plausible range for {platform} (₹{income_min}–₹{income_max})")
        passed = False
    if monthly_income > 10000 and monthly_income % 1000 == 0:
        flags.append("Declared income is a suspiciously round number — flagged for review")

    worker["bank_verification"] = {
        "method": "manual",
        "platform": platform,
        "monthly_income": monthly_income,
        "months_active": months_active,
        "passed": passed,
        "flags": flags,
        "trust_weight": 0.5,
        "verified_at": datetime.utcnow().isoformat(),
    }
    worker["bank_verified"] = passed
    worker["confidence"] = calculate_confidence_score(worker)
    save_workers(workers)

    return {
        "status": "pass" if passed else "fail",
        "flags": flags,
        "bank_verification": worker["bank_verification"],
        "confidence": worker["confidence"],
    }


def parse_gig_income(contents: bytes) -> dict | None:
    """
    Parse gig income from a text/markdown bank statement.
    Returns monthly totals, avg, and CV. Returns None if nothing found.
    """
    MONTH_MAP = {
        "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
        "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
    }
    GIG_RE = re.compile(
        r"uber|rasier|zomato|swiggy|eternal|payoneer|upwork|fiverr|urbanclap|porter|dunzo|gig platform",
        re.I,
    )

    try:
        text = contents.decode("utf-8", errors="ignore")
        monthly: dict[str, float] = {}

        for line in text.splitlines():
            parts = [p.strip() for p in line.split("|")]
            if len(parts) < 7:
                continue

            date_str, description = parts[1], parts[2]
            debit_str, credit_str = parts[4], parts[5]

            # Must be a credit row (debit empty, credit has a number)
            if not credit_str or debit_str:
                continue
            if not GIG_RE.search(description):
                continue

            try:
                amount = float(credit_str.replace(",", ""))
            except ValueError:
                continue

            # Parse dates like "02 Aug 24" or "02 Aug 2024"
            dp = date_str.strip().split()
            if len(dp) < 3:
                continue
            m = MONTH_MAP.get(dp[1].lower()[:3])
            if not m:
                continue
            y = int("20" + dp[2]) if len(dp[2]) == 2 else int(dp[2])
            key = f"{y}-{m:02d}"
            monthly[key] = monthly.get(key, 0.0) + amount

        if not monthly:
            return None

        totals = list(monthly.values())
        avg = round(sum(totals) / len(totals))
        variance = sum((x - avg) ** 2 for x in totals) / len(totals)
        cv = round(math.sqrt(variance) / avg, 4) if avg > 0 else 0.0

        return {
            "avg_monthly_income": avg,
            "income_variability_cv": cv,
            "months_analyzed": len(totals),
            "monthly_breakdown": monthly,
        }
    except Exception:
        return None


@router.post("/{worker_id}/verify-income/statement")
async def verify_income_statement(
    worker_id: str,
    platform: str = Form(...),
    file: UploadFile = File(...),
):
    workers = load_workers()
    worker = next((w for w in workers if w.get("id") == worker_id), None)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    contents = await file.read()
    file_size_kb = len(contents) / 1024
    filename = file.filename or ""

    flags: list[str] = []
    passed = True

    if filename.lower().endswith(".pdf") and not contents.startswith(b"%PDF"):
        flags.append("File does not appear to be a valid PDF")
        passed = False
    if file_size_kb < 10:
        flags.append("File too small (<10 KB) — may not be a valid statement")
        passed = False
    if file_size_kb > 5000:
        flags.append("File too large (>5 MB)")
        passed = False

    # Try to parse real income from the statement text
    parsed = parse_gig_income(contents)

    if parsed:
        avg_monthly = parsed["avg_monthly_income"]
        cv = parsed["income_variability_cv"]
        months_count = parsed["months_analyzed"]
    else:
        # Fallback: deterministic simulation from file size
        platform_key = resolve_platform_key(platform)
        income_min, income_max = PLATFORM_INCOME_RANGES.get(platform_key, (1000, 150000))
        random.seed(len(contents))
        base = random.randint(income_min, income_max)
        months_data = [round(base * random.uniform(0.8, 1.2)) for _ in range(6)]
        avg_monthly = round(sum(months_data) / 6)
        variance = sum((x - avg_monthly) ** 2 for x in months_data) / 6
        cv = round(math.sqrt(variance) / avg_monthly, 4) if avg_monthly > 0 else 0.0
        months_count = 6

    if cv < 0.05:
        flags.append("Income variability too low — may indicate fabricated data")
    elif cv > 0.6:
        flags.append("Unusually high income variability detected")

    worker["bank_verification"] = {
        "method": "statement_upload",
        "platform": platform,
        "filename": filename,
        "file_size_kb": round(file_size_kb, 2),
        "avg_monthly_income": avg_monthly,
        "income_variability_cv": cv,
        "months_analyzed": months_count,
        "passed": passed,
        "flags": flags,
        "trust_weight": 1.0,
        "verified_at": datetime.utcnow().isoformat(),
    }
    worker["bank_verified"] = passed
    worker["confidence"] = calculate_confidence_score(worker)
    save_workers(workers)

    return {
        "status": "pass" if passed else "fail",
        "flags": flags,
        "bank_verification": worker["bank_verification"],
        "confidence": worker["confidence"],
    }


@router.get("/{worker_id}/verify-income/status")
def verify_income_status(worker_id: str):
    workers = load_workers()
    worker = next((w for w in workers if w.get("id") == worker_id), None)
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    return {
        "bank_verified": worker.get("bank_verified", False),
        "bank_verification": worker.get("bank_verification"),
        "confidence": worker.get("confidence", calculate_confidence_score(worker)),
    }
