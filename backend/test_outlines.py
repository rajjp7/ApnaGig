import json
from transformers import AutoModelForCausalLM, AutoTokenizer
from outlines.models.transformers import Transformers

model_name = "Qwen/Qwen2.5-0.5B-Instruct"
m = AutoModelForCausalLM.from_pretrained(model_name)
t = AutoTokenizer.from_pretrained(model_name)
model = Transformers(m, t)

# Test 1: Pydantic Model
from pydantic import BaseModel
class Test(BaseModel):
    name: str
    
prompt = "My name is Alice."
res = model(prompt, Test)
print("Pydantic:", res)

# Test 2: JSON Schema String
schema_str = json.dumps({"type": "object", "properties": {"name": {"type": "string"}}})
try:
    res = model(prompt, schema_str)
    print("Schema string:", res)
except Exception as e:
    print("String schema failed:", e)

    # Let's try JSONLogitsProcessor or json from types
    try:
        import outlines.types
        # no it's in outlits.processors
        from outlines.processors import JSONLogitsProcessor
        processor = JSONLogitsProcessor(schema_str, t)
        print("Got processor")
    except Exception as e2:
        print("Processor failed:", e2)
