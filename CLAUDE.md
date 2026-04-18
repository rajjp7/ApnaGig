# CLAUDE.md — GigID WhatsApp Onboarding Bot

> Read this entire file before writing any code. Follow every rule strictly.
> When in doubt, keep it simple. This is a hackathon MVP.

---

## What This Is

A WhatsApp bot built with FastAPI that onboards gig workers by collecting:
1. Full name
2. Phone number (confirm it)
3. Home address
4. Gig platforms they work on

That's it. No Aadhaar. No document uploads. No verification APIs.
Simple conversation -> structured data saved to a JSON file.

---

## Tech Stack — Do Not Deviate

| Layer | Choice |
|---|---|
| Language | Python 3.11+ |
| Framework | FastAPI |
| Server | Uvicorn |
| WhatsApp | Meta WhatsApp Business Cloud API |
| Session store | In-memory Python dict (no Redis, no DB) |
| Storage | `workers.json` flat file |
| HTTP client | `httpx` (async) |
| Config | `python-dotenv` |

---

## File Structure — Keep It Flat

```
gigid-bot/
├── CLAUDE.md
├── main.py          <- everything lives here: FastAPI app, webhook, bot logic, storage
├── .env
├── workers.json     <- auto-created on first save
└── requirements.txt
```

**All code goes in `main.py`. Do not split into multiple files.**

---

## requirements.txt

```
fastapi
uvicorn
httpx
python-dotenv
```

---

## Environment Variables (.env)

```env
WHATSAPP_TOKEN=        # Bearer token from Meta Developer Portal
WHATSAPP_PHONE_ID=     # Phone number ID from Meta portal
VERIFY_TOKEN=          # Any random string for webhook verification
```

Load with `python-dotenv`. If any are missing, raise a clear error at startup.

---

## Session Shape

One dict keyed by phone number. Stored in a module-level `sessions = {}`.

```python
sessions = {}

# Each session looks like:
{
    "phone": "919876543210",
    "stage": "welcome",
    "data": {
        "name": None,
        "phone_confirmed": None,
        "address": None,
        "platforms": []
    },
    "retries": 0
}
```

---

## Stages (in order)

```
welcome -> awaiting_name -> awaiting_phone -> awaiting_address -> awaiting_platforms -> complete
```

Never skip. Never go back. On bad input, increment retries and re-ask.
If retries >= 3, reset retries to 0 and resend the question with a gentle hint.

---

## Conversation Script — Follow Exactly

### welcome
Triggered when: phone number is new (no session exists yet)

```
Hi! Welcome to GigID.

I'll collect a few quick details to build your gig worker profile. Takes less than 2 minutes.

What's your full name?
```

Advance to: `awaiting_name`

---

### awaiting_name
Input: any text
Validation: at least 3 chars, letters and spaces only (allow dots for initials)
On fail:
```
Please enter your full name using only letters. (e.g. Ramesh Kumar)
```
On success: save to `data["name"]`
Reply:
```
Thanks, {name}!

What's your WhatsApp phone number? (include country code, e.g. 919876543210)
```
Advance to: `awaiting_phone`

---

### awaiting_phone
Input: text
Validation: digits only, 10-15 characters
On fail:
```
Please enter a valid phone number with country code. Example: 919876543210
```
On success: save to `data["phone_confirmed"]`
Reply:
```
Got it.

What's your home address? (street, city, and state is enough)
```
Advance to: `awaiting_address`

---

### awaiting_address
Input: any text
Validation: at least 10 characters
On fail:
```
Please share a bit more detail — street, city, and state.
```
On success: save to `data["address"]`
Reply:
```
Almost done!

Which platforms do you work on? Reply with the numbers:

1. Uber / Ola
2. Zomato / Swiggy
3. Upwork / Fiverr
4. Urban Company
5. Porter / Dunzo
6. Other
```
Advance to: `awaiting_platforms`

---

### awaiting_platforms
Input: comma or space separated numbers (e.g. "1,2" or "1 3" or "2, 4, 6")
Validation: at least one valid number between 1-6
On fail:
```
Please reply with numbers from the list. Example: 1,3
```

Platform map:
```python
PLATFORMS = {
    "1": "Uber / Ola",
    "2": "Zomato / Swiggy",
    "3": "Upwork / Fiverr",
    "4": "Urban Company",
    "5": "Porter / Dunzo",
    "6": "Other"
}
```

On success: save list of platform names to `data["platforms"]`
Save worker to `workers.json`
Reply:
```
Your GigID profile is ready!

Name: {name}
Phone: {phone_confirmed}
Address: {address}
Platforms: {platforms joined by ", "}

Welcome to GigID, {first_name}! A lender or partner can now verify your profile.
```
Advance to: `complete`

---

## main.py — Write Code in This Order

```
1. imports
2. load .env, read env vars, raise RuntimeError if any missing
3. PLATFORMS dict constant
4. sessions = {}
5. load_workers() and save_worker() functions using workers.json
6. process_message(phone, msg_type, text) -> str   (pure sync function, returns reply string)
7. send_message(phone, text) async function using httpx
8. handle_incoming(body) async function — extracts phone+text, calls process_message, calls send_message
9. FastAPI app = FastAPI()
10. GET /webhook route
11. POST /webhook route
12. if __name__ == "__main__": uvicorn.run(...)
```

---

## Webhook — GET (Meta Verification)

```python
@app.get("/webhook")
def verify_webhook(
    hub_mode: str = Query(None, alias="hub.mode"),
    hub_verify_token: str = Query(None, alias="hub.verify_token"),
    hub_challenge: str = Query(None, alias="hub.challenge"),
):
    if hub_mode == "subscribe" and hub_verify_token == VERIFY_TOKEN:
        return PlainTextResponse(hub_challenge)
    raise HTTPException(status_code=403, detail="Forbidden")
```

---

## Webhook — POST (Incoming Messages)

```python
@app.post("/webhook")
async def receive_message(request: Request, background_tasks: BackgroundTasks):
    body = await request.json()
    background_tasks.add_task(handle_incoming, body)
    return {"status": "ok"}
```

Extract from payload inside `handle_incoming`:
```python
entry = body["entry"][0]["changes"][0]["value"]
messages = entry.get("messages", [])
if not messages:
    return  # status update, ignore

msg = messages[0]
phone = msg["from"]
msg_type = msg["type"]
text = msg["text"]["body"].strip() if msg_type == "text" else ""
```

If `msg_type` is not "text": reply "Please send a text message."

---

## Storage Helpers

```python
import json, os, time
from datetime import datetime

WORKERS_FILE = "workers.json"

def load_workers():
    if not os.path.exists(WORKERS_FILE):
        return []
    with open(WORKERS_FILE, "r") as f:
        return json.load(f)

def save_worker(session: dict):
    workers = load_workers()
    workers.append({
        "id": f"gigid_{int(time.time())}",
        "name": session["data"]["name"],
        "phone": session["data"]["phone_confirmed"],
        "address": session["data"]["address"],
        "platforms": session["data"]["platforms"],
        "registered_at": datetime.utcnow().isoformat()
    })
    with open(WORKERS_FILE, "w") as f:
        json.dump(workers, f, indent=2)
```

---

## send_message Helper

```python
async def send_message(phone: str, text: str):
    url = f"https://graph.facebook.com/v18.0/{WHATSAPP_PHONE_ID}/messages"
    headers = {
        "Authorization": f"Bearer {WHATSAPP_TOKEN}",
        "Content-Type": "application/json"
    }
    payload = {
        "messaging_product": "whatsapp",
        "to": phone,
        "type": "text",
        "text": {"body": text}
    }
    async with httpx.AsyncClient() as client:
        await client.post(url, json=payload, headers=headers)
```

---

## Error Handling

- Wrap `handle_incoming` in try/except
- On any exception: send "Something went wrong. Please try again." to the user
- Print error to console with stage name — never log full phone numbers
- Never crash the server on a bad message

---

## Running

```bash
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

For Meta webhook testing use ngrok:
```bash
ngrok http 8000
# Paste the https ngrok URL + /webhook into Meta Developer Portal
```

---

## What NOT to Build

- Aadhaar or any document verification
- Image or file handling
- Multiple Python files
- Any database
- Authentication
- ZKP, DID, or encryption features
- A frontend

One file. Four fields. Working bot.