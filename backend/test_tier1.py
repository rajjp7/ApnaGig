from app.nlp.tier1_engine import get_model, NLPResult

model = get_model()
res = model("income above 20k and platform rating over 4.5", NLPResult)
print("RAW RESOLUTION:")
print(repr(res))
