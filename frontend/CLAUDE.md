# CLAUDE.md

## Before You Write a Single Line of Code

Read the entire codebase first. If things are done then just cross check if its logically sound and functional

Do not start implementing until you understand:
- Exact shape of the worker object in workers.json
- Every existing route in main.py
- Every existing React page and component
- How routing works in the frontend
- How API calls are made (fetch/axios, base URL, headers)
- What UI library or CSS pattern is used

---

## What Needs to Be Built

Four things. Do them in this order. Do not skip ahead.

---

### 1. Confidence Score (main.py)

Add calculate_confidence_score(worker) to main.py.

Score based only on fields that actually exist in the worker object.
Check workers.json first — only reference fields you can see there.

Scoring signals (skip any whose field does not exist):

| Field to check | Points |
|---|---|
| name present and len > 2 | 10 |
| phone or phone_confirmed present | 10 |
| address present and len > 10 | 5 |
| platforms list has 1+ items | 10 |
| platforms list has 2+ items | 5 |
| bank_verification.passed is true and method is statement_upload | 20 |
| bank_verification.passed is true and method is manual | 10 |
| aa_verified or aa_data present | 25 |
| no fraud_flag or anomaly_flag | 5 |

Return shape:
```json
{
  "score": 40,
  "max_score": 100,
  "tier": "medium",
  "tier_label": "Medium confidence",
  "signals": [
    { "label": "Name verified", "points": 10, "status": "pass" }
  ]
}
```

Tier labels: score >= 80 = high, score >= 50 = medium, below 50 = low.

Call this inside save_worker and attach result as worker["confidence"]
before writing to workers.json.

Add two endpoints:
- GET /worker/{worker_id}/confidence
- GET /workers — returns id, name, platforms, confidence for each worker

---

### 2. Bank Verification (main.py)

Add three endpoints. Do not create new files.

POST /worker/{worker_id}/verify-income/manual

Form fields: platform, monthly_income, months_active, account_number_last4

Validation checks:
- Income within plausible range for the platform
- months_active between 1 and 120
- account_number_last4 is exactly 4 digits
- Flag if income divisible by 1000 and > 10000

Platform income ranges:
- uber/ola: 3000-80000
- zomato/swiggy: 5000-60000
- upwork/fiverr: 5000-200000
- urban company: 8000-70000
- porter/dunzo: 4000-50000
- other: 1000-150000

Store result as worker["bank_verification"].
Recalculate confidence. Save to workers.json.

POST /worker/{worker_id}/verify-income/statement

Form fields: platform, file (multipart, accept pdf/png/jpg)

Simulate parsing:
- Check file starts with %PDF bytes if pdf
- Flag if file < 10KB or > 5000KB
- Use random.seed(len(file_contents)) for deterministic results
- Generate 6 months of simulated credits from the platform sender
- Calculate avg_monthly_income and income_variability_cv
- Flag if cv < 0.05 or cv > 0.6

Store in worker["bank_verification"]. Set worker["bank_verified"] = passed.

Store ONLY these fields — never store simulated_transactions:
method, platform, filename, file_size_kb, avg_monthly_income,
income_variability_cv, months_analyzed, passed, flags, trust_weight, verified_at

GET /worker/{worker_id}/verify-income/status

Returns bank_verification and confidence for that worker.

Platform sender map:
- uber/ola: "UBER INDIA / RASIER"
- zomato/swiggy: "ZOMATO / ETERNAL LTD"
- upwork/fiverr: "PAYONEER INC"
- urban company: "URBANCLAP TECH"
- porter/dunzo: "PORTER LOGISTICS"
- other: "GIG PLATFORM PAYOUT"

Add CORS if not already present:

```python
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

### 3. Bank Verification Page (React)

Read all existing React pages before writing anything.
Match their exact style — same cards, buttons, inputs, colors, spacing.
Tailwind: use same classes. MUI/Chakra: use same components. CSS: same pattern.

Create ONE new file in the same folder as other pages.
Same file extension as other pages (jsx or tsx).

Three views managed by local state:

View 1 — Mode selector
Two options: "Enter manually" and "Upload statement".
Match existing card/button style exactly.

View 2a — Manual form
Fields: platform (select), monthly income (number),
months active (number), account last 4 digits (text maxLength 4).
Calls POST /worker/{id}/verify-income/manual on submit.

View 2b — Upload form
Fields: platform (select), file picker (pdf/png/jpg only).
Show filename and size after selection.
Calls POST /worker/{id}/verify-income/statement on submit.

View 3 — Result
Show: pass/fail, flags, confidence score, tier label.
Uploads: also show avg monthly income, months analyzed, variability %.
Never show simulated_transactions — that field does not exist in the response.

Get workerId the same way other pages get it.
Read other pages first to find the pattern — URL params, context, props.
Copy it exactly.

Loading: disable button and show loading text during request.
Error: show message below form on failure.

---

### 4. Wire Into Dashboard

Read router file and nav/sidebar file before touching them.

Add bank verification route — mirror exactly how other routes are added.
Add nav link — mirror exactly how other links are added.

Do not change any existing route, link, or component.

---

## Hard Rules

- Read the full codebase before writing a single line
- All backend changes go in main.py only — no new Python files
- One new React file only — no new components, no new utility files
- No new npm packages
- No new Python packages
- Never store simulated_transactions anywhere
- Never display raw transaction data in the frontend
- Never break the WhatsApp webhook or any existing route
- After backend changes: uvicorn main:app --reload and confirm /workers returns 200
- After frontend changes: npm run dev and confirm new page loads with no console errors