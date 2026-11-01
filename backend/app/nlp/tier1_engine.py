import json
from pydantic import BaseModel, root_validator
import os
import typing
from transformers import AutoModelForCausalLM, AutoTokenizer
from outlines.models.transformers import Transformers

class Predicate(BaseModel):
    credential_type: typing.Literal[
        "income",
        "employment",
        "credit_score",
        "platform_rating",
        "kyc",
        "court_records",
        "eshram_vintage",
        "cibil",
        "parivahan",
        "epfo",
    ]
    operator: typing.Literal["gt", "gte", "lt", "lte", "eq", "between", "exists"]
    value: typing.Union[int, bool, float, list, None] = None


class NLPResult(BaseModel):
    logic: typing.Literal["AND", "OR"]
    proof_type: typing.Literal["ZKP"]
    ttl_hours: int
    version: typing.Literal["1.0"]
    ambiguous: bool
    predicates: typing.List[Predicate]

# Using Qwen2.5-0.5B-Instruct for very fast local inference and smaller download size
_model = None

def get_model():
    global _model
    if _model is None:
        print("Loading Qwen2.5 Model into memory (This takes a moment)...")
        model_name = "Qwen/Qwen2.5-0.5B-Instruct"
        
        # Explicit HF instantiation 
        hf_model = AutoModelForCausalLM.from_pretrained(model_name, device_map="auto", torch_dtype="auto")
        hf_model.generation_config.max_new_tokens = 512
        hf_tokenizer = AutoTokenizer.from_pretrained(model_name)
        
        _model = Transformers(hf_model, hf_tokenizer)
        print("Model loaded.")
    return _model

# The System Prompt is heavily responsible for guiding the LLM before the json schema enforces the syntax
SYSTEM_PROMPT = """You are a strictly logical financial extraction AI. 
Your job is to read user queries and extract conditions into the provided JSON schema format.
If you recognize valid credential thresholds, extract them.
If a query uses subjective, unquantifiable words (like "good", "reliable", "recent", "not too many"), set "ambiguous": true and leave predicates empty.
Do NOT attempt to guess numbers if they are qualitatively stated.
Supported credentials: income, platform_rating, eshram_vintage, court_records, cibil, parivahan, epfo.

Example 1:
User: "income above 20k and platform rating over 4.5"
{"logic": "AND", "proof_type": "ZKP", "ttl_hours": 720, "version": "1.0", "ambiguous": false, "predicates": [{"credential_type": "income", "operator": "gte", "value": 20000}, {"credential_type": "platform_rating", "operator": "gte", "value": 4.5}]}

Example 2:
User: "no court records"
{"logic": "AND", "proof_type": "ZKP", "ttl_hours": 8760, "version": "1.0", "ambiguous": false, "predicates": [{"credential_type": "court_records", "operator": "eq", "value": false}]}

Example 3:
User: "has decent income"
{"logic": "AND", "proof_type": "ZKP", "ttl_hours": 720, "version": "1.0", "ambiguous": true, "predicates": []}

User: "{query}"
"""

def parse_query_tier1(text: str):
    """
    Tier 1 Gemma/Qwen LLM-based pipeline execution.
    Outlines mathematically guarantees the output perfectly matches `NLPResult` Pydantic schema.
    """
    model = get_model()
    prompt = SYSTEM_PROMPT.replace("{query}", text)
    
    # Outlines 1.2+ native Pydantic invocation
    # Pass max_new_tokens to prevent the output from truncating (HF native parameter)
    res_obj = model(prompt, NLPResult, max_new_tokens=512)
    
    # Result might be a Pydantic object, dict, or string
    if hasattr(res_obj, "model_dump"):
        result = res_obj.model_dump()
    elif hasattr(res_obj, "dict"):
        result = res_obj.dict()
    elif isinstance(res_obj, str):
        result = json.loads(res_obj)
    elif isinstance(res_obj, dict):
        result = res_obj
    else:
        result = json.loads(str(res_obj))
        
    # Append the tier metadata
    result["tier_used"] = "llm_qwen2.5"
    result["confidence"] = 1.0 # The LLM is the final arbiter
    return result
