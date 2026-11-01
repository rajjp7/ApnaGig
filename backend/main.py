import threading

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.bot import build_bot
from app.config import settings
from app.database import create_db_and_tables
from app.routers import backup, ingest, recovery, verify, workers, nlp, eshram, recruiter
from app.api.routes import ws

app = FastAPI(title="ApnaGig Backend", version="1.0.0")
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingest.router)
app.include_router(backup.router)
app.include_router(recovery.router)
app.include_router(verify.router)
app.include_router(workers.router)
app.include_router(nlp.router)
app.include_router(eshram.router)
app.include_router(recruiter.router)
app.include_router(ws.router)


@app.on_event("startup")
def on_startup():
    create_db_and_tables()
    print("[OK] Database tables created")



@app.get("/health")
def health():
    return {"status": "ok", "service": "gigwallet-backend"}


# ── Entrypoint ─────────────────────────────────────────────────────────────────

def _run_app():
    uvicorn.run(app, host="0.0.0.0", port=8000)


if __name__ == "__main__":
    if settings.TELEGRAM_TOKEN and settings.TELEGRAM_TOKEN != "dev_telegram_token":
        try:
            threading.Thread(target=_run_app, daemon=True).start()
            print("[OK] FastAPI running on http://localhost:8000")
            bot = build_bot(settings.TELEGRAM_TOKEN)
            print("[OK] GigID Telegram bot is running...")
            bot.run_polling()
        except Exception as e:
            print(f"[WARN] Telegram bot failed to start: {e}")
            _run_app()
    else:
        print("[INFO] Telegram bot disabled (no live TELEGRAM_TOKEN configured). Running FastAPI...")
        _run_app()

