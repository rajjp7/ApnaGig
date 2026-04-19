from typing import Dict, Any

CREDENTIAL_LABELS = {
    "income": "Monthly Income",
    "employment": "Employment Vintage",
    "credit_score": "Credit Score",
    "platform_rating": "Platform Rating",
    "kyc": "KYC Verification",
    "eshram_vintage": "eShram Vintage",
    "epfo": "EPFO Contribution",
    "parivahan": "Parivahan License"
}

OPERATOR_LABELS = {
    "gt": "greater than",
    "gte": "at least",
    "lt": "less than",
    "lte": "at most",
    "eq": "exactly"
}

def generate_plain_english_summary(result: Dict[str, Any]) -> str:
    """Converts a structured NLP result back into human-readable plain english bullets."""
    if result.get("ambiguous", False) or not result.get("predicates"):
        return "I need more specific numbers or requirements for this verification."
        
    logic = " AND " if result.get("logic", "AND").upper() == "AND" else " OR "
    
    statements = []
    for pred in result.get("predicates", []):
        cred = CREDENTIAL_LABELS.get(pred.get("credential_type"), pred.get("credential_type", "Value"))
        op = OPERATOR_LABELS.get(pred.get("operator"), pred.get("operator", "is"))
        val = pred.get("value", "")
        
        # Add formatting for currency if it's income
        if pred.get("credential_type") == "income":
            val = f"₹{val:,}"
            
        statements.append(f"{cred} must be {op} {val}")
        
    return logic.join(statements).capitalize() + "."
