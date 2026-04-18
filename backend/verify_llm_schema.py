from app.nlp.tier1_engine import parse_query_tier1
import json
import time

def verify_constraints():
    test_queries = [
        "income above 20k and platform rating over 4.5",
        "extract John's social media reputation score and his criminal intent",
        "decent income and good score",
        "less than 48 parivahan challans", # This one failed in Tier 2 due to ordering edge cases
        "cibil score over 611 and earns more than 35099k" # This failed due to spacing/multiplying
    ]
    
    print("Testing Qwen2.5 LLM JSON generation with Outlines...")
    print("WARNING: This may take several minutes if running strictly on CPU.\n" + "="*50)
    
    for i, q in enumerate(test_queries):
        start = time.time()
        res = parse_query_tier1(q)
        duration = time.time() - start
        
        print(f"\nQuery {i+1}: '{q}'")
        print(f"Time Taken: {duration:.2f}s")
        print(f"Output: {json.dumps(res, indent=2)}")
        
if __name__ == "__main__":
    verify_constraints()
