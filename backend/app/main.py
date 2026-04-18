from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from app.database import create_db_and_tables
from app.routers import ingest, backup, recovery, verify, workers, eshram, recruiter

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
app.include_router(eshram.router)
app.include_router(recruiter.router)


@app.on_event("startup")
def on_startup():
    create_db_and_tables()
    print("✅ Database tables created")


@app.get("/health")
def health():
    return {"status": "ok", "service": "gigwallet-backend"}
