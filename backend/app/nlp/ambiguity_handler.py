import re

AMBIGUOUS_TERMS = {
    "decent", "good", "consistent", "stable", "significant",
    "high", "few", "nice", "very few", "excellent", "respectable",
    "adequate", "sufficient", "long", "clean", "some", "really good",
    "top tier", "average", "okay", "experienced", "enough", "acceptable",
    "standard", "solid", "reliable", "not too many", "recent work history"
}

OUT_OF_SCOPE_TERMS = {
    "social media", "instagram", "followers", "criminal intent", "character",
    "medical", "hospital", "car", "neighborhood", "clothes", "pet", "animals",
    "traveled", "english", "degree", "university", "facebook", "twitter",
    "sports", "important people", "good person", "political opinions", "trustworthy face"
}

def check_for_interrupts(text: str):
    """
    Scans the text for out-of-scope or ambiguous terms before deep processing.
    """
    text_lower = text.lower()
    
    # 1. Check out of scope
    for term in OUT_OF_SCOPE_TERMS:
        if re.search(r'\b' + re.escape(term) + r'\b', text_lower):
            return {
                "type": "out_of_scope",
                "term": term,
                "suggestion": "Please check supported credentials like platform_rating, court_records, or cibil."
            }
            
    # 2. Check ambiguity
    for term in AMBIGUOUS_TERMS:
        if re.search(r'\b' + re.escape(term) + r'\b', text_lower):
            return {
                "type": "ambiguous",
                "term": term,
                "suggestion": f"The term '{term}' is too vague. Please quantify it (e.g., 'above 4.5' instead of 'good')."
            }
            
    return None
