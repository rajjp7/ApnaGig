from .spacy_extractor import parse_with_spacy
from .predicate_assembler import assemble_predicates
from .ambiguity_handler import check_for_interrupts

def parse_query_tier2(text: str):
    """
    Tier 2 Rule-based pipeline execution.
    Returns a unified envelope mapping exactly to `predicate_schema.json`.
    """
    
    # 1. Check for immediate interruptions (ambiguous / out of scope)
    interrupt = check_for_interrupts(text)
    if interrupt:
        if interrupt["type"] == "out_of_scope":
            return {
                "error": "out_of_scope",
                "suggestion": interrupt["suggestion"],
                "confidence": 1.0,
                "tier_used": "rule_based"
            }
        else:
            return {
                "logic": "AND",
                "proof_type": "ZKP",
                "ttl_hours": 720,
                "version": "1.0",
                "ambiguous": True,
                "predicates": [],
                "confidence": 1.0, # Complete confidence that it's ambiguous
                "tier_used": "rule_based"
            }

    # 2. Run SpaCy Extraction
    doc = parse_with_spacy(text)
    
    # 3. Assemble components
    assembly = assemble_predicates(doc)
    
    # Calculate TTL based on types
    ttl = 8760
    for p in assembly["predicates"]:
        if p["credential_type"] == "income":
            ttl = 720
            
    # 4. Construct Final Envelope
    response = {
        "logic": assembly["logic"],
        "proof_type": "ZKP",
        "ttl_hours": ttl,
        "version": "1.0",
        "ambiguous": False,
        "predicates": assembly["predicates"],
        "confidence": assembly["confidence"],
        "tier_used": "rule_based"
    }
    
    return response
