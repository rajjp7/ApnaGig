from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from app.database import create_db_and_tables
from app.routers import ingest, backup, recovery, verify, workers, nlp
from app.api.routes import ws

limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="GigWallet Backend",
    description="Decentralized identity system for gig workers",
    version="1.0.0"
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(ingest.router)
app.include_router(backup.router)
app.include_router(recovery.router)
app.include_router(verify.router)
app.include_router(workers.router)
app.include_router(nlp.router)
app.include_router(ws.router)


@app.on_event("startup")
def on_startup():
    try:
        create_db_and_tables()
        print("✅ Database tables created")
    except Exception as e:
        print(f"⚠️  WARNING: Database unavailable at startup: {e}")
        print("⚠️  Continuing without database. NLP and WebSocket features will work. DB-dependent routes will return errors.")


@app.get("/health")
def health():
    return {"status": "ok", "service": "gigwallet-backend"}
