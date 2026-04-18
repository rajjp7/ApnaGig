import json
import os
import re
import time
from datetime import datetime

import httpx
from dotenv import load_dotenv
from telegram import Update
from telegram.ext import ApplicationBuilder, ContextTypes, MessageHandler, CommandHandler, filters

load_dotenv()

TELEGRAM_TOKEN = os.getenv("TELEGRAM_TOKEN")
if not TELEGRAM_TOKEN:
    raise RuntimeError("Missing required env var: TELEGRAM_TOKEN")

PLATFORMS = {
    "1": "Uber / Ola",
    "2": "Zomato / Swiggy",
    "3": "Upwork / Fiverr",
    "4": "Urban Company",
    "5": "Porter / Dunzo",
    "6": "Other",
}

sessions: dict = {}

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
        "registered_at": datetime.utcnow().isoformat(),
    })
    with open(WORKERS_FILE, "w") as f:
        json.dump(workers, f, indent=2)


def process_message(user_id: int, text: str) -> str:
    if user_id not in sessions:
        sessions[user_id] = {
            "stage": "awaiting_name",
            "data": {"name": None, "phone_confirmed": None, "address": None, "platforms": []},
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
            session["stage"] = "complete"
            save_worker(session)
            d = session["data"]
            payload = {
                "full_name": d["name"],
                "phone_number": d["phone_confirmed"],
                "address": d["address"],
                "platforms": d["platforms"],
            }
            print(json.dumps(payload, indent=2))
            session["_pending_payload"] = payload
            first_name = d["name"].split()[0]
            return (
                f"Your GigID profile is ready!\n\n"
                f"Name: {d['name']}\n"
                f"Phone: {d['phone_confirmed']}\n"
                f"Address: {d['address']}\n"
                f"Platforms: {', '.join(d['platforms'])}\n\n"
                f"Welcome to GigID, {first_name}! A lender or partner can now verify your profile."
            )
        session["retries"] += 1
        if session["retries"] >= 3:
            session["retries"] = 0
        return "Please reply with numbers from the list. Example: 1,3"

    return "Something went wrong. Please try again."


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user_id = update.effective_user.id
    # Reset session on /start
    if user_id in sessions:
        del sessions[user_id]
    reply = process_message(user_id, "")
    await update.message.reply_text(reply)


GREETINGS = {"hi", "hello", "hey", "hii", "helo", "start", "hola", "yo", "sup", "namaste"}

async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user_id = update.effective_user.id
    text = update.message.text.strip()

    # Treat greetings from new users as /start
    if text.lower() in GREETINGS and user_id not in sessions:
        if user_id in sessions:
            del sessions[user_id]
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
            except Exception as e:
                print(f"Failed to send to backend: {e}")
    except Exception as e:
        stage = sessions.get(user_id, {}).get("stage", "unknown")
        print(f"Error at stage={stage}: {e}")
        reply = "Something went wrong. Please try again."
    await update.message.reply_text(reply)


if __name__ == "__main__":
    app = ApplicationBuilder().token(TELEGRAM_TOKEN).build()
    app.add_handler(CommandHandler("start", start))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message))
    print("GigID bot is running...")
    app.run_polling()
