import json
import random

# Generate 50 simple queries
simple_templates = [
    ("income above ₹{val}", "income", "gte", "{val}", "simple"),
    ("earns more than {val}k", "income", "gte", "{val}000", "simple"),
    ("platform rating of at least {val}", "platform_rating", "gte", "{val}", "simple"),
    ("rating above {val}", "platform_rating", "gte", "{val}", "simple"),
    ("eshram vintage of {val} years", "eshram_vintage", "gte", "{val}", "simple"),
    ("has no court records", "court_records", "eq", False, "simple"),
    ("cibil score over {val}", "cibil", "gte", "{val}", "simple"),
    ("less than {val} parivahan challans", "parivahan", "lte", "{val}", "simple"),
    ("epfo contribution above {val}", "epfo", "gte", "{val}", "simple"),
    ("income is exactly ₹{val}", "income", "eq", "{val}", "simple"),
]

compound_templates = [
    ("income above ₹{val1} and rating of at least {val2}", [("income", "gte", "{val1}"), ("platform_rating", "gte", "{val2}")]),
    ("cibil score over {val1} and earns more than {val2}k", [("cibil", "gte", "{val1}"), ("income", "gte", "{val2}000")]),
    ("has no court records and parivahan challans less than {val1}", [("court_records", "eq", False), ("parivahan", "lte", "{val1}")]),
    ("eshram vintage of {val1} years and rating above {val2}", [("eshram_vintage", "gte", "{val1}"), ("platform_rating", "gte", "{val2}")]),
    ("income above ₹{val1} and epfo contribution above {val2}", [("income", "gte", "{val1}"), ("epfo", "gte", "{val2}")])
]

ambiguous_queries = [
    "decent income", "good rating", "recent work history", "stable earnings", "high score",
    "few challans", "nice platform feedback", "consistent epfo", "very few court problems",
    "excellent cibil", "respectable salary", "adequate income", "sufficient platform rating",
    "long eshram vintage", "clean record", "some parivahan challans", "mostly clean",
    "really good rating", "top tier income", "average cibil", "okay rating", "good worker",
    "experienced", "experienced gig worker", "makes enough money", "not too many challans",
    "acceptable score", "standard rating", "solid background", "reliable worker"
]

out_of_scope_queries = [
    "good social media reputation", "lots of instagram followers", "no criminal intent",
    "general character is okay", "healthy medical history", "no past hospital visits",
    "has a nice car", "lives in a good neighborhood", "knows important people",
    "wears clean clothes", "is a good person", "trustworthy face", "good political opinions",
    "plays sports", "has a pet", "likes animals", "is well traveled", "speaks good english",
    "has a degree in computer science", "went to a good university"
]

test_cases = []

# Generate Simple (50 cases)
for i in range(50):
    template = random.choice(simple_templates)
    
    val = random.randint(10, 50) if template[1] == "eshram_vintage" or template[1] == "parivahan" else \
          round(random.uniform(3.0, 5.0), 1) if template[1] == "platform_rating" else \
          random.randint(600, 850) if template[1] == "cibil" else \
          random.randint(10000, 50000)
    
    text = template[0].replace("{val}", str(val))
    expected = {
        "logic": "AND",
        "proof_type": "ZKP",
        "ttl_hours": 720 if template[1] == "income" else 8760,
        "version": "1.0",
        "ambiguous": False,
        "predicates": [
            {
                "credential_type": template[1],
                "operator": template[2],
                "value": val if type(val) != bool and template[2] != "eq" or type(val) == bool else int(val) if template[1] != "platform_rating" else float(val)
            }
        ]
    }
    
    # special case for False
    if template[1] == "court_records":
        expected["predicates"][0]["value"] = False
        
    test_cases.append({"input": text, "expected_output": expected, "category": "simple"})

# Generate Compound (50 cases)
for i in range(50):
    template = random.choice(compound_templates)
    
    val1 = random.randint(10000, 50000) if template[1][0][0] == "income" else random.randint(1, 10) if template[1][0][0] in ["eshram_vintage", "parivahan"] else random.randint(600, 800)
    val2 = round(random.uniform(4.0, 5.0), 1) if template[1][1][0] == "platform_rating" else random.randint(1, 10) if template[1][1][0] == "parivahan" else random.randint(1000, 50000)
    
    text = template[0].replace("{val1}", str(val1)).replace("{val2}", str(val2))
    
    predicates = []
    ttl = 8760
    for p in template[1]:
        v = val1 if p == template[1][0] else val2
        if p[0] == "court_records": v = False
        if p[0] == "income": ttl = 720
        # Clean type to correct primitives
        val_parsed = False if p[0] == "court_records" else float(v) if p[0] == "platform_rating" else int(v) if type(v) != bool else v
        
        predicates.append({
            "credential_type": p[0],
            "operator": p[1],
            "value": val_parsed
        })
        
    expected = {
        "logic": "AND",
        "proof_type": "ZKP",
        "ttl_hours": ttl,
        "version": "1.0",
        "ambiguous": False,
        "predicates": predicates
    }
    
    test_cases.append({"input": text, "expected_output": expected, "category": "compound"})

# Ambiguous (30 cases)
for i in range(30):
    text = ambiguous_queries[i]
    expected = {
        "logic": "AND",
        "proof_type": "ZKP",
        "ttl_hours": 720,
        "version": "1.0",
        "ambiguous": True,
        "predicates": []
    }
    test_cases.append({"input": text, "expected_output": expected, "category": "ambiguous"})
    
# Out of Scope (20 cases)
for i in range(20):
    text = out_of_scope_queries[i]
    expected = {
        "error": "out_of_scope",
        "suggestion": "Please check supported credentials like platform_rating, court_records, or cibil."
    }
    test_cases.append({"input": text, "expected_output": expected, "category": "out_of_scope"})

from pathlib import Path
out_path = Path(__file__).parent / "app" / "mock_data" / "nlp_test_cases.json"
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(test_cases, f, indent=2)

