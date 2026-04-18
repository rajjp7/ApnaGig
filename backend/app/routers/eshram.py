from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import json
from pathlib import Path

router = APIRouter(prefix="/eshram", tags=["e-Shram & Government Schemes"])

RULES_PATH = Path(__file__).parent.parent / "eshram" / "eligibility_rules.json"

class EligibilityRequest(BaseModel):
    eshram_uan: Optional[str] = None
    annual_income_inr: int
    active_days_single_platform: int
    active_days_multi_platform: int
    has_bank_account: bool
    age: int
    worker_category: str = "platform_worker"

@router.post("/check-eligibility")
async def check_eligibility(req: EligibilityRequest):
    with open(RULES_PATH) as f:
        rules_data = json.load(f)

    eligible = []
    ineligible = []
    partial = []

    for scheme in rules_data["schemes"]:
        rules = scheme["rules"]
        result = _evaluate_scheme(req, rules, scheme)
        
        if result["status"] == "ELIGIBLE":
            eligible.append({**scheme, "evaluation": result})
        elif result["status"] == "PARTIAL":
            partial.append({**scheme, "evaluation": result})
        else:
            ineligible.append({**scheme, "evaluation": result})

    return {
        "eligible_count": len(eligible),
        "eligible_schemes": eligible,
        "partially_eligible": partial,
        "ineligible_schemes": ineligible,
        "rules_version": rules_data["version"],
        "important_note": "Eligibility is indicative. Verify with scheme portal before applying."
    }

def _evaluate_scheme(req: EligibilityRequest, rules: dict, scheme: dict) -> dict:
    reasons_pass = []
    reasons_fail = []

    if rules.get("requires_eshram"):
        if req.eshram_uan:
            reasons_pass.append("e-Shram UAN verified ✅")
        else:
            reasons_fail.append("e-Shram registration required ❌")

    max_income = rules.get("max_annual_income_inr")
    if max_income:
        if req.annual_income_inr <= max_income:
            reasons_pass.append(f"Income ₹{req.annual_income_inr:,} within limit ✅")
        else:
            reasons_fail.append(
                f"Income ₹{req.annual_income_inr:,} exceeds limit of ₹{max_income:,} ❌"
            )

    if rules.get("min_age") and req.age < rules["min_age"]:
        reasons_fail.append(f"Minimum age {rules['min_age']} required ❌")
    if rules.get("max_age") and req.age > rules["max_age"]:
        reasons_fail.append(f"Maximum age {rules['max_age']} exceeded ❌")

    if rules.get("requires_bank_account") and not req.has_bank_account:
        reasons_fail.append("Bank account required ❌")

    single_min = rules.get("single_platform_min_days")
    multi_min = rules.get("multi_platform_min_days")
    if single_min or multi_min:
        if req.active_days_single_platform >= (single_min or 999):
            reasons_pass.append(f"{req.active_days_single_platform} days on single platform ✅")
        elif req.active_days_multi_platform >= (multi_min or 999):
            reasons_pass.append(f"{req.active_days_multi_platform} days across platforms ✅")
        else:
            days_needed = (single_min or 0) - req.active_days_single_platform
            reasons_fail.append(f"Need {days_needed} more active days for eligibility ❌")
            return {
                "status": "PARTIAL",
                "days_remaining": days_needed,
                "message": f"You need {days_needed} more active days. Keep going!",
                "reasons": reasons_pass + reasons_fail
            }

    if reasons_fail:
        return {"status": "INELIGIBLE", "reasons": reasons_pass + reasons_fail}

    return {"status": "ELIGIBLE", "reasons": reasons_pass}

class ContributionRequest(BaseModel):
    platforms: list[dict]

@router.post("/contribution-awareness")
async def get_contribution_awareness(req: ContributionRequest):
    from app.services.eshram_service import calculate_owed_contribution

    platform_breakdowns = []
    total_min = 0
    total_max = 0

    for p in req.platforms:
        result = calculate_owed_contribution(
            platform_name=p["platform_name"],
            worker_monthly_income_inr=p["monthly_income_inr"],
            months_active=p["months_active"]
        )
        platform_breakdowns.append(result)
        total_min += result["estimated_owed_min_inr"]
        total_max += result["estimated_owed_max_inr"]

    return {
        "total_estimated_owed": {
            "min_inr": total_min,
            "max_inr": total_max,
            "display": f"₹{total_min:,} \u2013 ₹{total_max:,}"
        },
        "platform_breakdowns": platform_breakdowns,
        "legal_basis": "Section 114, Code on Social Security 2020",
        "fund_operationalization_status": (
            "The central social security fund for gig workers was mandated by the "
            "Labour Codes notified on November 21, 2025. Operationalization is in progress. "
            "Track updates at labour.gov.in"
        ),
        "your_rights": (
            "You have the right to know what your platform owes on your behalf. "
            "If your platform is not complying, file a grievance at shramsuvidha.gov.in"
        )
    }
