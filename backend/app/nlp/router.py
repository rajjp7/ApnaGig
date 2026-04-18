from app.nlp.tier2_engine import parse_query_tier2

def parse_query(text: str) -> dict:
    """
    Intelligent NLP Orchestration Layer — routes by predicate complexity.

    Routing Strategy (Option C):
      - Single predicate  → Tier 2 (SpaCy rule engine). Fast, deterministic, no GPU.
      - Compound/ambiguous → Tier 1 (Qwen2.5 LLM). Better context understanding for
                             multi-clause queries where rule-based parsing loses precision.
    """

    # Always run Tier 2 first — it's cheap and handles ambiguity/out-of-scope interrupts
    t2_result = parse_query_tier2(text)

    # Ambiguous or out-of-scope — return immediately regardless of predicate count
    if t2_result.get("ambiguous") or t2_result.get("error"):
        print(f"[Router] Tier 2 flagged ambiguous/out-of-scope. Returning rule-based result.")
        return t2_result

    predicate_count = len(t2_result.get("predicates", []))

    # Simple single-predicate → Tier 2 is sufficient
    if predicate_count == 1:
        print(f"[Router] Single predicate detected. Tier 2 sufficient.")
        return t2_result

    # Compound (0 or 2+ predicates) → escalate to Tier 1 LLM
    print(f"[Router] {predicate_count} predicates detected. Escalating to Tier 1 LLM for compound parsing...")
    try:
        from app.nlp.tier1_engine import parse_query_tier1
        t1_result = parse_query_tier1(text)
        return t1_result
    except ImportError as e:
        print(f"[Router] CRITICAL: Tier 1 not reachable — {e}. Falling back to Tier 2.")
        return t2_result
    except Exception as e:
        print(f"[Router] CRITICAL: Tier 1 failure — {e}. Falling back to Tier 2 with degraded flag.")
        t2_result["degraded"] = True
        return t2_result
