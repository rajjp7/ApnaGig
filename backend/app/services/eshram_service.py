import re

VALID_STATE_CODES = [
    "AP", "AR", "AS", "BR", "CG", "GA", "GJ", "HR", "HP", "JK",
    "JH", "KA", "KL", "MP", "MH", "MN", "ML", "MZ", "NL", "OR",
    "PB", "RJ", "SK", "TN", "TG", "TR", "UP", "UK", "WB", "DL",
    "AN", "CH", "DN", "DD", "LD", "PY"
]

def validate_uan_format(uan: str) -> dict:
    """
    Validates e-Shram UAN format locally.
    Real verification would call eshram.gov.in API (not publicly available).
    For hackathon: format validation + mock verification response.
    """
    if not uan:
        return {"valid": False, "reason": "No UAN provided"}

    # Normalize input
    uan = uan.strip().upper().replace(" ", "-")

    # Pattern: UAN-XX-XXXXXXXXXX (state code + 10 digits)
    pattern = r'^UAN-([A-Z]{2})-(\d{10})$'
    match = re.match(pattern, uan)

    if not match:
        return {
            "valid": False,
            "reason": "Invalid UAN format. Expected: UAN-XX-XXXXXXXXXX"
        }

    state_code = match.group(1)

    if state_code not in VALID_STATE_CODES:
        return {
            "valid": False,
            "reason": f"Invalid state code: {state_code}"
        }

    return {
        "valid": True,
        "uan": uan,
        "state_code": state_code,
        "verification_method": "format_validated",
        "note": "Full verification requires e-Shram API (government access required)"
    }

def mock_eshram_lookup(uan: str) -> dict:
    """
    Simulates what a real e-Shram API response would look like.
    In production: replace with actual eshram.gov.in API call.
    For hackathon demo: returns realistic mock data.
    """
    validation = validate_uan_format(uan)
    if not validation["valid"]:
        return {"verified": False, **validation}

    # Mock response simulating e-Shram database record
    return {
        "verified": True,
        "uan": uan,
        "worker_category": "Platform Worker",
        "registration_status": "Active",
        "aadhaar_seeded": True,
        "pmsby_insurance": {
            "covered": True,
            "cover_amount_inr": 200000,
            "scheme": "Pradhan Mantri Suraksha Bima Yojana"
        },
        "source": "e-Shram Portal (Mocked \u2014 eshram.gov.in)",
        "note": "Real API requires MoLE government credentials"
    }

PLATFORM_TURNOVER_ESTIMATES = {
    "Zomato": {
        "annual_turnover_crore": 12114,
        "estimated_gig_workers": 300000,
        "contribution_rate_min": 0.01,
        "contribution_rate_max": 0.02
    },
    "Swiggy": {
        "annual_turnover_crore": 11247,
        "estimated_gig_workers": 280000,
        "contribution_rate_min": 0.01,
        "contribution_rate_max": 0.02
    },
    "Ola": {
        "annual_turnover_crore": 2800,
        "estimated_gig_workers": 150000,
        "contribution_rate_min": 0.01,
        "contribution_rate_max": 0.02
    },
    "Urban Company": {
        "annual_turnover_crore": 637,
        "estimated_gig_workers": 40000,
        "contribution_rate_min": 0.01,
        "contribution_rate_max": 0.02
    }
}

def calculate_owed_contribution(
    platform_name: str,
    worker_monthly_income_inr: float,
    months_active: int
) -> dict:
    """
    Calculates what a platform LEGALLY OWES to the social security fund
    on behalf of this worker, under Section 114, Code on Social Security 2020.
    """
    # Use standard lowercase matching for platform resolution
    platform_key = next((k for k in PLATFORM_TURNOVER_ESTIMATES.keys() if k.lower() == platform_name.lower()), None)
    platform = PLATFORM_TURNOVER_ESTIMATES.get(platform_key, {
        "contribution_rate_min": 0.01,
        "contribution_rate_max": 0.02,
        "annual_turnover_crore": 1000,
        "estimated_gig_workers": 100000
    })
    
    annual_turnover_inr = platform.get("annual_turnover_crore", 1000) * 1e7
    worker_count = platform.get("estimated_gig_workers", 100000)
    
    per_worker_annual_min = (annual_turnover_inr * platform["contribution_rate_min"]) / worker_count
    per_worker_annual_max = (annual_turnover_inr * platform["contribution_rate_max"]) / worker_count
    
    months_fraction = months_active / 12
    owed_min = per_worker_annual_min * months_fraction
    owed_max = per_worker_annual_max * months_fraction

    return {
        "platform": platform_name,
        "legal_basis": "Section 114, Code on Social Security 2020",
        "effective_date": "November 21, 2025 (Labour Codes notified)",
        "months_active": months_active,
        "estimated_owed_min_inr": round(owed_min),
        "estimated_owed_max_inr": round(owed_max),
        "display_range": f"₹{round(owed_min):,} \u2013 ₹{round(owed_max):,}",
        "fund_status": "NOT YET OPERATIONALIZED",
        "important_disclaimer": (
            "This is an estimate of what the platform is legally obligated to contribute "
            "to your social security fund under Section 114. The central fund is not yet "
            "fully operational. This figure cannot be verified against an actual balance."
        ),
        "what_you_can_do": [
            "Register on e-Shram to ensure you are in the national database",
            "File a grievance at shramsuvidha.gov.in if your platform is not complying",
            "Check labour.gov.in for updates on fund operationalization"
        ],
        "grievance_portal": "https://shramsuvidha.gov.in",
        "helpline": "14434"
    }
