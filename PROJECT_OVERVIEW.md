# ApnaGig / Diddlers — Project Overview

This document summarizes the repository: architecture, major features, tech stack, important files, and how to run and extend the project.

## Quick summary
- **Name / title:** ApnaGig (internal repo name: `diddlers`)
- **Purpose:** Privacy-preserving portable identity for gig workers — aggregate app/platform data, generate verifiable credentials, provide ZKP support, and enable bank/recruiter integrations.

## High-level architecture
- **Backend:** FastAPI service with routers for ingestion, verification, NLP, workers, backup/recovery, ZKP generation/verification and a Telegram bot for automation. See [backend/main.py](backend/main.py).
- **Database / models:** SQLModel models and alembic migrations under [backend/app/models/db_models.py](backend/app/models/db_models.py) and [backend/alembic](backend/alembic).
- **ZKP / crypto:** ZKP generator & verifier in [backend/app/zkp](backend/app/zkp). Proof schema in [backend/app/zkp/proof_schema.py](backend/app/zkp/proof_schema.py).
- **NLP ingestion & extraction:** NLP pipeline files under [backend/app/nlp](backend/app/nlp) (spacy extractor, tier engines, predicate assembler).
- **Frontend:** Next.js (app router) site built with React + Tailwind + Framer Motion. Frontend app code lives under `frontend/app` and shared UI under `frontend/components`.
- **Client features:** Vault/profile UI, bank verification, dashboard, gigcred flows, recruiters portal and more (see `frontend/app`).

## Tech stack & libraries
- Frontend: Next.js 16, React 19, Tailwind CSS, Framer Motion, Lucide icons, Sonner toasts, Recharts, Supabase client present, plus PWA plugin. See [frontend/package.json](frontend/package.json).
- Backend: FastAPI, uvicorn, SQLModel/SQLAlchemy, Alembic for migrations, slowapi (rate-limiting), pydantic-settings for config; Telegram bot support in `app/bot.py`.

## Notable folders and files
- Root: [README.md](README.md) and contributor instructions like [CLAUDE.md](CLAUDE.md).
- Backend: `backend/`
  - [backend/main.py](backend/main.py) — FastAPI entrypoint and router includes.
  - [backend/app/models/db_models.py](backend/app/models/db_models.py) — main DB models (WorkerVault, Worker, WorkerCredential, OTPStore, AuditLog).
  - `backend/app/routers/` — routers: `ingest`, `backup`, `recovery`, `verify`, `workers`, `nlp`.
  - `backend/app/zkp/` — ZKP generator/verifier and proof schema.
  - `backend/app/nlp/` — NLP + extraction + tiered engines.
- Frontend: `frontend/` (Next app)
  - [frontend/app/layout.tsx](frontend/app/layout.tsx) — global layout, fonts, Navbar.
  - [frontend/app/page.tsx](frontend/app/page.tsx) — public landing page.
  - [frontend/app/dashboard/bank-verification/page.tsx](frontend/app/dashboard/bank-verification/page.tsx) — Bank Verification page (manual + upload flows).
  - `frontend/components/` and `frontend/app/*` — product pages, dashboard, recruiter area, API routes under `frontend/app/api`.

## Core features (what the repo implements)
- Identity vaults: encrypted worker vault storage (server stores AES-encrypted blobs, zero plaintext PII). See `WorkerVault` model in [backend/app/models/db_models.py](backend/app/models/db_models.py).
- Backup & recovery: blind backup flows and OTP-driven recovery (OTPStore model + routers).
- Ingestion: connectors & scraping endpoints to pull platform history (ingest router and frontend scraping endpoints).
- NLP pipeline: platform data normalization and predicate assembly for generating evidence used in proofs.
- Verifiable Credentials (VCs): issue/store signed VCs per worker credential (WorkerCredential model contains `vc_json`).
- ZKP generation & verification: create privacy-preserving proofs to share limited signals without leaking PII.
- Bank verification flow: frontend bank verification UI (manual declaration and bank statement upload) with confidence scoring and simulated transaction extraction UI. See [frontend/app/dashboard/bank-verification/page.tsx](frontend/app/dashboard/bank-verification/page.tsx).
- Dashboard + recruiter portal: UX for workers to view vault, trust score, matches, and recruiter views.

## Backend APIs (overview)
The backend includes routers wired in `main.py`. Key routers:
- `ingest` — data ingestion from connected apps / scrapers.
- `backup` — cloud backup endpoints for worker vaults.
- `recovery` — recovery flows and OTP.
- `verify` — verification endpoints (credential and verification flows).
- `workers` — worker CRUD and profile endpoints.
- `nlp` — endpoints to run NLP extraction or analysis tasks.
- WebSocket routes under `backend/app/api/routes/ws.py` for realtime events.

For specifics, inspect the router implementations in `backend/app/routers/` and the FastAPI startup code in [backend/main.py](backend/main.py).

## Frontend routes & UI patterns
- Pages use the Next app router (files under `frontend/app`). Global layout and styles are in [frontend/app/layout.tsx](frontend/app/layout.tsx) and [frontend/app/globals.css](frontend/app/globals.css).
- UI patterns: Tailwind utility classes, componentized UI under `frontend/components`, consistent card/input/button classes (see bank verification styles in [frontend/app/dashboard/bank-verification/page.tsx](frontend/app/dashboard/bank-verification/page.tsx)).

## How to run (development)
- Frontend (from `frontend/`):

  1. Install packages (Node 18+ recommended):

     npm install

  2. Start dev server:

     npm run dev

  The Next app uses Tailwind and expects typical environment variables for Supabase or API endpoints when present.

- Backend (from `backend/`):

  1. Install Python dependencies (use repo `requirements.txt` or your virtualenv). The backend uses FastAPI, SQLModel, Alembic, and other libraries.

  2. Provide environment variables (see [backend/app/config.py](backend/app/config.py)) — key vars include `DATABASE_URL`, `ED25519_PRIVATE_KEY_B64`, `ISSUER_DID`, `JWT_SECRET_KEY`, and `TELEGRAM_TOKEN`. The project expects an `.env` file by default.

  3. Run the service (development):

     python backend/main.py

  This will start FastAPI (uvicorn) and the Telegram bot as implemented in the entrypoint.

## Developer notes & conventions
- Private PII handling: server stores encrypted blobs only. DB models and comments emphasize zero plaintext PII in backups.
- Config: uses `pydantic-settings` and `.env` loading in [backend/app/config.py](backend/app/config.py).
- Migrations: Alembic migrations under `backend/alembic/versions`.
- Frontend uses Next.js app router and frequent Tailwind utility classes; global font variables defined in layout.
- Bank verification: a reference task/instruction for implementing an identical BankVerification page is in [CLAUDE.md](CLAUDE.md) (useful if implementing a new variation).

## Where to look next (quick pointers)
- Add/inspect routes: `backend/app/routers/`.
- Data model and DB: `backend/app/models/db_models.py` and `backend/alembic`.
- ZKP logic: `backend/app/zkp/`.
- Frontend pages: `frontend/app/*` especially dashboard pages and `frontend/components` for shared UI.

## Contact / running support
If you need me to expand this file with API endpoint lists (paths + parameters), or to generate OpenAPI snippets or a developer quickstart script, tell me which pieces you'd like next and I will add them.
