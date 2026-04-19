import json
from jsonschema import validate, ValidationError

with open(r"c:\Users\vedpr\Workspace\synergy\backend\app\mock_data\nlp_test_cases.json", "r") as f:
    cases = json.load(f)

with open(r"c:\Users\vedpr\Workspace\synergy\backend\app\schemas\predicate_schema.json", "r") as f:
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
