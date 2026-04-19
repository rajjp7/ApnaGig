import re

import httpx
from telegram import Update
from telegram.ext import ApplicationBuilder, CommandHandler, ContextTypes, MessageHandler, filters

PLATFORMS = {
    "1": "Uber / Ola",
    "2": "Zomato / Swiggy",
    "3": "Upwork / Fiverr",
    "4": "Urban Company",
    "5": "Porter / Dunzo",
    "6": "Other",
}

GREETINGS = {"hi", "hello", "hey", "hii", "helo", "start", "hola", "yo", "sup", "namaste"}

sessions: dict = {}


def process_message(user_id: int, text: str) -> str:
    if user_id not in sessions:
        sessions[user_id] = {
            "stage": "awaiting_name",
            "data": {"name": None, "phone_confirmed": None, "address": None, "platforms": [], "aadhar": None},
            "retries": 0,
        }
        return (
            "Hi! Welcome to GigID.\n\n"
            "I'll collect a few quick details to build your gig worker profile. Takes less than 2 minutes.\n\n"
            "What's your full name?"
        )

    session = sessions[user_id]
    stage = session["stage"]

    if stage == "complete":
        return "You're already registered! Your GigID profile is active."

    if stage == "awaiting_name":
        if len(text) >= 3 and re.fullmatch(r"[A-Za-z .]+", text):
            session["data"]["name"] = text.strip()
            session["stage"] = "awaiting_phone"
            session["retries"] = 0
            return (
                f"Thanks, {text.strip()}!\n\n"
                "What's your phone number? (include country code, e.g. 919876543210)"
            )
        session["retries"] += 1
        if session["retries"] >= 3:
            session["retries"] = 0
        return "Please enter your full name using only letters. (e.g. Ramesh Kumar)"

    if stage == "awaiting_phone":
        digits = re.sub(r"\D", "", text)
        if 10 <= len(digits) <= 15:
            session["data"]["phone_confirmed"] = digits
            session["stage"] = "awaiting_address"
            session["retries"] = 0
            return "Got it.\n\nWhat's your home address? (street, city, and state is enough)"
        session["retries"] += 1
        if session["retries"] >= 3:
            session["retries"] = 0
        return "Please enter a valid phone number with country code. Example: 919876543210"

    if stage == "awaiting_address":
        if len(text) >= 10:
            session["data"]["address"] = text.strip()
            session["stage"] = "awaiting_platforms"
            session["retries"] = 0
            return (
                "Almost done!\n\n"
                "Which platforms do you work on? Reply with the numbers:\n\n"
                "1. Uber / Ola\n"
                "2. Zomato / Swiggy\n"
                "3. Upwork / Fiverr\n"
                "4. Urban Company\n"
                "5. Porter / Dunzo\n"
                "6. Other"
            )
        session["retries"] += 1
        if session["retries"] >= 3:
            session["retries"] = 0
        return "Please share a bit more detail — street, city, and state."

    if stage == "awaiting_platforms":
        tokens = re.split(r"[\s,]+", text.strip())
        chosen = [PLATFORMS[t] for t in tokens if t in PLATFORMS]
        if chosen:
            session["data"]["platforms"] = chosen
            session["stage"] = "awaiting_aadhar"
            session["retries"] = 0
            return "Great! Last step — what's your Aadhaar card number? (12 digits)"
        session["retries"] += 1
        if session["retries"] >= 3:
            session["retries"] = 0
        return "Please reply with numbers from the list. Example: 1,3"

    if stage == "awaiting_aadhar":
        digits = re.sub(r"\D", "", text)
        if len(digits) == 12:
            session["data"]["aadhar"] = digits
            session["stage"] = "complete"
            d = session["data"]
            payload = {
                "full_name": d["name"],
                "phone_number": d["phone_confirmed"],
                "address": d["address"],
                "platforms": d["platforms"],
                "aadhar_number": d["aadhar"],
            }
            session["_pending_payload"] = payload
            first_name = d["name"].split()[0]
            masked_aadhar = "XXXX-XXXX-" + d["aadhar"][-4:]
            return (
                f"Profile ready, {first_name}!\n\n"
                f"Name: {d['name']}\n"
                f"Phone: {d['phone_confirmed']}\n"
                f"Platforms: {', '.join(d['platforms'])}\n"
                f"Aadhaar: {masked_aadhar}\n\n"
                f"A lender or partner can now verify your GigID profile."
            )
        session["retries"] += 1
        if session["retries"] >= 3:
            session["retries"] = 0
        return "Please enter a valid 12-digit Aadhaar number."

    return "Something went wrong. Please try again."


async def cmd_start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user_id = update.effective_user.id
    sessions.pop(user_id, None)
    reply = process_message(user_id, "")
    await update.message.reply_text(reply)


async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user_id = update.effective_user.id
    text = update.message.text.strip()

    if text.lower() in GREETINGS and user_id not in sessions:
        reply = process_message(user_id, "")
        await update.message.reply_text(reply)
        return

    try:
        reply = process_message(user_id, text)
        payload = sessions.get(user_id, {}).pop("_pending_payload", None)
        if payload:
            try:
                async with httpx.AsyncClient() as client:
                    resp = await client.post("http://localhost:8000/workers/onboard", json=payload)
                    print(f"Backend response: {resp.status_code} {resp.text}")
                    if resp.status_code == 200:
                        data = resp.json()
                        conf = data.get("confidence", {})
                        score = conf.get("score", "—")
                        tier = conf.get("tier_label", "")
                        reply += f"\n\nTrust score: {score}/100 — {tier}"
                    else:
                        reply += f"\n\nBackend error: {resp.status_code}"
            except Exception as e:
                print(f"Failed to send to backend: {e}")
                reply += "\n\nCould not reach backend to save profile."
    except Exception as e:
        stage = sessions.get(user_id, {}).get("stage", "unknown")
        print(f"Error at stage={stage}: {e}")
        reply = "Something went wrong. Please try again."
    await update.message.reply_text(reply)


def build_bot(token: str):
    tg_app = ApplicationBuilder().token(token).build()
    tg_app.add_handler(CommandHandler("start", cmd_start))
    tg_app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message))
    return tg_app
