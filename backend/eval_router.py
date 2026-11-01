import json
import time
import sys
from pathlib import Path
from app.nlp.router import parse_query

MOCK_DATA_FILE = Path(__file__).parent / "app" / "mock_data" / "nlp_test_cases.json"

def run_router_eval():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    print("Loading test cases...")
    with open(MOCK_DATA_FILE, "r", encoding="utf-8") as f:
        cases = json.load(f)


        
    total = len(cases)
    passes = 0
    failures = 0
    tier1_calls = 0
    tier2_calls = 0
    
    print(f"Starting Holistic Router Evaluation on {total} cases.\n" + "="*40)
    
    start_all = time.time()
    
    for i, case in enumerate(cases):
        text = case["input"]
        expected = case["expected_output"]
        category = case["category"]
        
        start_q = time.time()
        result = parse_query(text)
        end_q = time.time()
        
        if result.get("tier_used") == "rule_based":
            tier2_calls += 1
        else:
            tier1_calls += 1
            
        is_pass = False
        
        if category == "out_of_scope":
            if result.get("tier_used") == "rule_based":
                if "error" in result: is_pass = True
            else:
                if result.get("ambiguous") == True or len(result.get("predicates", [])) == 0:
                    is_pass = True
                    
        elif category == "ambiguous":
            if result.get("ambiguous") == True:
                is_pass = True
        else:
            if result.get("ambiguous") == False and "error" not in result:
                res_preds = result.get("predicates", [])
                exp_preds = expected.get("predicates", [])
                
                if len(res_preds) == len(exp_preds):
                    matches = 0
                    for rp in res_preds:
                        for ep in exp_preds:
                            val_match = False
                            if rp["value"] == ep["value"]: val_match = True
                            elif rp["credential_type"] == "income" and ep["credential_type"] == "income":
                                if rp["value"] == ep["value"] * 1000 or rp["value"] * 1000 == ep["value"]: val_match = True
                            
                            if rp["credential_type"] == ep["credential_type"] and rp["operator"] == ep["operator"] and val_match:
                                matches += 1
                                break
                    if matches == len(exp_preds):
                        is_pass = True
                        
        latency = end_q - start_q
        if is_pass:
            passes += 1
            # print(f"[{i+1}/{total}] PASS | Latency: {latency:.2f}s | Type: {category} | Tier: {result.get('tier_used')}")
        else:
            failures += 1
            print(f"[{i+1}/{total}] FAIL | Latency: {latency:.2f}s | Input: '{text}' | Tier: {result.get('tier_used')}")

    end_all = time.time()

    print("="*40)
    print(f"Total Cases Checked: {total}")
    print(f"Holistic Accuracy: {passes}/{total} ({passes/total*100:.1f}%)")
    print(f"Failures: {failures} ({failures/total*100:.1f}%)")
    print(f"Routing Split: {tier2_calls} Tier 2 (Rule Engine) | {tier1_calls} Tier 1 (LLM)")
    print(f"Total Time: {end_all - start_all:.2f}s (Avg: {(end_all - start_all)/total:.2f}s/query)")

if __name__ == "__main__":
    run_router_eval()
