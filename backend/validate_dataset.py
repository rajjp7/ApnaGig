import json
from pathlib import Path
from jsonschema import validate, ValidationError

base_dir = Path(__file__).parent / "app"
with open(base_dir / "mock_data" / "nlp_test_cases.json", "r", encoding="utf-8") as f:
    cases = json.load(f)

with open(base_dir / "schemas" / "predicate_schema.json", "r", encoding="utf-8") as f:
    schema = json.load(f)

    
errors = 0
for i, case in enumerate(cases):
    if case["category"] == "out_of_scope":
        continue # we don't validate these since they return an error directly
        
    try:
        validate(instance=case["expected_output"], schema=schema)
    except ValidationError as e:
        print(f"Error in Case {i} ({case['category']}): {e.message}")
        errors += 1

if errors == 0:
    print("All relevant test cases match the strict JSON schema perfectly.")
else:
    print(f"Found {errors} schema validation errors.")
