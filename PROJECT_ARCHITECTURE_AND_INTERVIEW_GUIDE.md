# ApnaGig / GigID — Complete System Architecture, HLD/LLD Specification & Technical Interview Master Guide

> **Project Title:** ApnaGig (Internal: GigWallet / GigID / Diddlers)  
> **Core Domain:** Privacy-Preserving Portable Identity, Decentralized Reputation & Trust Engine for Gig Workers  
> **Primary Tech Stack:** Next.js 16 (React 19, TypeScript, Tailwind CSS, Framer Motion), FastAPI (Python 3.11+, SQLModel/SQLAlchemy, Uvicorn), Cryptography (Ed25519, AES-256-GCM, Scrypt, EIP-712), WebSockets, NLP (Outlines + Qwen2.5-0.5B-Instruct & SpaCy), SQLite / PostgreSQL via Alembic.

---

## Table of Contents

1. [Executive Summary & Problem Statement](#1-executive-summary--problem-statement)
2. [End-to-End System Architecture (HLD Diagrams)](#2-end-to-end-system-architecture-hld-diagrams)
3. [High-Level Design (HLD) Breakdown](#3-high-level-design-hld-breakdown)
4. [Low-Level Design (LLD) Breakdown & Design Patterns](#4-low-level-design-lld-breakdown--design-patterns)
5. [Complete Route-by-Route Reference (Every Way Things Work)](#5-complete-route-by-route-reference-every-way-things-work)
6. [Deep-Dive Core Subsystem Implementations](#6-deep-dive-core-subsystem-implementations)
7. [Comprehensive Technical Interview Preparation (35+ Q&A)](#7-comprehensive-technical-interview-preparation-35-qa)

---

## 1. Executive Summary & Problem Statement

### 1.1 The Real-World Problem
In India and globally, over **15 million gig workers** (delivery partners on Zomato/Swiggy, drivers on Uber/Ola, freelancers on Upwork/Fiverr, service providers on Urban Company) suffer from **reputational and financial lock-in**:
1. **Credit Invisibility:** Banks and NBFCs reject gig workers because traditional credit underwriting relies on monthly salary slips, Form 16, or CIBIL scores. Gig workers earn variable daily/weekly payouts, making them appear "unemployed" or "high-risk" on paper.
2. **Platform Silos:** A worker with 5,000 trips and a 4.9-star rating on Uber has to start from scratch (zero rating, lower algorithm priority) if they switch to Ola or Porter. Platforms own the worker's reputation, not the worker.
3. **Severe Privacy Violations:** When workers apply for micro-loans or housing, aggregators force them to upload raw bank statements or full app screenshots, exposing full transaction history, family expenses, residential addresses, and personally identifiable information (PII).
4. **Social Security Exclusion:** Despite the statutory mandates under **Section 114 of the Code on Social Security 2020**, gig workers lack transparent tracking of cess/turnover contributions owed to them by aggregator platforms, nor do they know which welfare schemes (e-Shram, PM-JAY, PM-SVANidhi) they qualify for.

### 1.2 The ApnaGig Solution
ApnaGig is a **zero-knowledge, portable identity and trust infrastructure** that turns fragmented platform performance into institutional-grade, cryptographically verifiable credentials:
- **Zero-Knowledge Proofs (ZKP):** Lenders verify specific criteria (e.g., *"Is monthly income > ₹25,000?"* or *"Is rating > 4.5?"*) without ever learning the actual numbers or downloading the worker's transaction history.
- **Blind Cloud Vault:** Encrypted client-side with AES-256-GCM using keys derived from phone + PIN via Scrypt. The server stores zero plaintext PII (stores only hashed phone numbers and opaque ciphertext).
- **Two-Tier Natural Language Query Engine:** Enterprise loan officers type queries in plain English. A smart router evaluates single-condition queries using a fast, deterministic SpaCy rule engine (Tier 2), escalating complex/compound queries to a constrained-decoding LLM (Qwen2.5-0.5B via Outlines, Tier 1) that mathematically guarantees schema compliance.
- **Dual Credential Standards:** Issues both W3C Verifiable Credentials (Ed25519 signatures, `did:key`) and Web3-compatible `.gigcred` certificates (EIP-712 typed structured data attestations).
- **Anti-Fraud Income Verification:** Dual-mode verification (manual vs bank statement upload) with automatic PDF structure validation, regex/transaction parsing, coefficient of variation ($CV$) analysis, and round-number anomaly detection.
- **Blind Recruiter Matching:** Employers define minimum job criteria; matching runs privately on encrypted worker nodes. Recruiter contact is unlocked only after mutual worker consent.

---

## 2. End-to-End System Architecture (HLD Diagrams)

### 2.1 Complete System Architecture Diagram

```mermaid
flowchart TB
    subgraph ClientLayer ["Client Layer (Frontend & Devices)"]
        Browser["Next.js 16 Web Client / PWA\n(React 19 + Tailwind + Framer Motion)"]
        MobileWallet["Mobile Worker Wallet / Scanner\n(ZXing-WASM + Local Keypair)"]
        EnterpriseTerm["Institutional Verification Terminal\n(/dashboard/verify & QRZKPGenerator)"]
        RecruiterUI["Recruiter Portal\n(/recruiter-dashboard)"]
        TelegramUser["Telegram Bot User\n(@GigIDBot)"]
    end

    subgraph GatewayLayer ["Network & Edge Gateway Layer"]
        CORS["CORS Middleware\n(Regex allow: https?://.*)"]
        RateLimiter["SlowAPI Rate Limiter\n(get_remote_address, 10/min)"]
        WSGateway["FastAPI WebSocket Hub\n(/ws/enterprise & /ws/wallet)"]
    end

    subgraph ServiceLayer ["FastAPI Core Micro-Services"]
        AuthVault["Crypto & Blind Vault Service\n(AES-256-GCM, Scrypt KDF, OTP)"]
        ZKPEngine["Zero-Knowledge Engine\n(HMAC-SHA256 Commitments + Ed25519 Verifier)"]
        VCSigner["W3C VC Signer & EIP-712 Engine\n(Ed25519 Private Key & did:key)"]
        TrustEngine["Confidence & Trust Scoring Engine\n(Multi-Signal Weighted Heuristics)"]
        BankFraudEngine["Bank Income & Fraud Engine\n(CV Variability, Anomaly Flags)"]
        NLPRouter["Two-Tier NLP Orchestrator\n(Complexity Classifier)"]
        MatchingEngine["Double-Blind Recruiter Matcher\n(#OpenToWork + Consent Gate)"]
        EShramService["e-Shram & Social Cess Service\n(Sec 114 Code on Social Security)"]
        TgBotService["Telegram Async Bot Runner\n(Python-Telegram-Bot Application)"]
    end

    subgraph NLPSubsystem ["Intelligent NLP Subsystem"]
        Tier2["Tier 2: SpaCy Rule Engine\n(Deterministic, Ambiguity Detector, Fast)"]
        Tier1["Tier 1: Qwen2.5-0.5B LLM\n(Outlines CFG Grammar-Constrained Decoding)"]
    end

    subgraph StorageLayer ["Persistence & Session Store"]
        SessionMgr["In-Memory SessionManager\n(Active WebSockets, Predicate Store, Key Cache)"]
        LocalVaultFile["Local Session Storage / Mock Vault\n(mock-worker-data.json)"]
        SQLiteDB["SQLite / PostgreSQL DB (SQLModel)\n(worker_vaults, workers, worker_credentials,\njob_listings, job_matches, audit_logs, otp_store)"]
    end

    Browser <--> CORS
    MobileWallet <--> WSGateway
    EnterpriseTerm <--> WSGateway
    TelegramUser <--> TgBotService

    CORS --> RateLimiter
    RateLimiter --> ServiceLayer

    WSGateway <--> SessionMgr
    NLPRouter --> Tier2
    NLPRouter --> Tier1

    ServiceLayer --> SQLiteDB
    ServiceLayer --> SessionMgr
    Browser <--> LocalVaultFile
```

---

### 2.2 Institutional QR Handshake & ZKP Verification Sequence

```mermaid
sequenceDiagram
    autonumber
    actor LoanOfficer as Bank / Enterprise Officer
    participant EnterpriseUI as Enterprise Terminal (/dashboard/verify)
    participant BackendWS as FastAPI WebSocket Hub (ws.py)
    participant SessionMgr as SessionManager
    participant NLPEngine as Two-Tier NLP Engine (Outlines / SpaCy)
    actor Worker as Gig Worker
    participant WorkerWallet as Worker Mobile Wallet (/dashboard/credentials)
    participant ZKPVerifier as Backend ZKP Verifier (zkp_verifier.py)

    LoanOfficer->>EnterpriseUI: Click "Start Verification Session"
    EnterpriseUI->>BackendWS: GET /api/v1/ws-session/init
    BackendWS-->>EnterpriseUI: Return session_id (UUID4)
    EnterpriseUI->>BackendWS: Connect ws://host/ws/enterprise/{session_id}
    EnterpriseUI->>EnterpriseUI: Render Dynamic QR Code (contains session_id)

    Worker->>WorkerWallet: Open In-App QR Scanner (ZXing WASM)
    WorkerWallet->>WorkerWallet: Scans QR code from Enterprise Screen
    WorkerWallet->>BackendWS: Connect ws://host/ws/wallet/{session_id}
    BackendWS->>EnterpriseUI: Emit status {"message": "wallet_connected"}

    LoanOfficer->>EnterpriseUI: Type English query: "income > 25000 and rating >= 4.5"
    EnterpriseUI->>NLPEngine: POST /api/nlp/parse (query, session_id)
    NLPEngine->>NLPEngine: Router evaluates complexity -> Tier 1 / Tier 2
    NLPEngine->>EnterpriseUI: Return JSON predicates & plain English summary
    NLPEngine->>EnterpriseUI: WS Push: PARSE_PREVIEW

    LoanOfficer->>EnterpriseUI: Click "Confirm & Request Proof"
    EnterpriseUI->>BackendWS: WS Send: CONFIRM_REQUEST (predicates, ttl)
    BackendWS->>SessionMgr: store_predicates(session_id, predicates)
    BackendWS->>WorkerWallet: WS Push: VERIFICATION_REQUEST (predicates)

    WorkerWallet->>WorkerWallet: Check Privacy Settings (PrivacySettingsStore)
    WorkerWallet->>WorkerWallet: Evaluate predicates locally against decrypted Vault
    WorkerWallet->>WorkerWallet: Compute HMAC-SHA256 Commitment & Ed25519 Signature
    WorkerWallet->>BackendWS: POST /verify/zkp (ZKProofPayload)

    BackendWS->>ZKPVerifier: verify_zkp_payload(proof, pubkey, original_predicates)
    ZKPVerifier->>ZKPVerifier: 1. Verify Ed25519 proof_signature
    ZKPVerifier->>ZKPVerifier: 2. Verify HMAC commitment structure & predicate_hash
    ZKPVerifier->>ZKPVerifier: 3. Verify predicate thresholds match session
    ZKPVerifier->>ZKPVerifier: 4. Verify TTL expiry timestamp
    ZKPVerifier-->>BackendWS: Return VerificationReceipt (overall_result=true/false)

    BackendWS->>EnterpriseUI: WS Push: VERIFICATION_COMPLETE (Receipt)
    EnterpriseUI->>EnterpriseUI: Render Institutional Green Shield & Download Receipt PDF
```

---

### 2.3 Blind Backup & Recovery Cryptographic Flow

```mermaid
sequenceDiagram
    autonumber
    actor Worker as Gig Worker
    participant Device as Worker Device / Local Client
    participant Backend as FastAPI Server (/backup & /recovery)
    participant DB as SQLModel Database (worker_vaults, otp_store)

    Note over Worker, Device: STEP 1: Blind Backup Creation
    Worker->>Device: Enter Phone (+919876543210) & 6-digit Secret PIN
    Device->>Backend: POST /backup/request-otp {"phone_number"}
    Backend->>Backend: SHA256(phone), bcrypt(otp), store in otp_store
    Backend-->>Worker: SMS / Simulated OTP delivery (e.g., 6 digits)

    Device->>Device: Generate random 32-byte Salt
    Device->>Device: Derived Key = Scrypt(phone + PIN, salt, N=16384, r=8, p=1)
    Device->>Device: Ciphertext = AES-256-GCM(Derived Key, Nonce=12B, Plaintext VCs)
    Device->>Backend: POST /backup/upload {phone, otp, encrypted_blob_b64, kdf_salt_b64}
    Backend->>DB: Verify OTP hash, delete OTP
    Backend->>DB: Upsert WorkerVault (phone_hash, encrypted_vc_blob, kdf_salt)
    Backend->>DB: Write AuditLog ("blind_backup_uploaded")
    Backend-->>Device: {"message": "Encrypted backup stored. Server cannot read credentials."}

    Note over Worker, Device: STEP 2: Device Loss & Identity Recovery
    Worker->>Device: New Phone: Click "Recover Account", Enter Phone Number
    Device->>Backend: POST /recovery/request-otp {"phone_number"}
    Backend-->>Worker: Recovery OTP sent
    Device->>Backend: POST /recovery/download-vault {phone, otp}
    Backend->>DB: Verify recovery OTP hash
    Backend->>DB: Query WorkerVault where phone_hash == SHA256(phone)
    Backend-->>Device: Return {encrypted_blob_b64, kdf_salt_b64}
    Worker->>Device: Enter 6-digit PIN on device
    Device->>Device: Key = Scrypt(phone + PIN, kdf_salt)
    Device->>Device: Decrypted VCs = AES-256-GCM-Decrypt(Key, encrypted_blob)
    Device-->>Worker: Vault restored with full history! Zero server knowledge.
```

---

## 3. High-Level Design (HLD) Breakdown

### 3.1 System Boundaries & External Actors
1. **Gig Worker (End User):** Owns their identity, controls privacy toggles, stores private keys locally, generates ZK proofs, connects via browser or Telegram.
2. **Institutional Enterprise / Bank / Lender:** Submits verification queries via plain English or structured criteria, consumes zero-knowledge receipts, issues instant credit decisions without PII liability.
3. **Recruiter / Platform Employer:** Posts hiring listings with hard criteria (rating, trips, location), receives double-blind matched candidate profiles, requests contact details only upon worker consent.
4. **Third-Party Gig Aggregators (Zomato, Swiggy, Uber, Ola, etc.):** Simulated via data ingestion pipelines or Open Data APIs, generating verifiable credentials that certify trips, active hours, and earnings.
5. **Government & Statutory Bodies (e-Shram, EPFO, Parivahan):** Rules engine validates qualification for social safety schemes and calculates employer cess under the Code on Social Security 2020.

### 3.2 Architectural Principles & Zero-Knowledge Guarantees
- **Zero Plaintext PII at Rest:** The central database never stores cleartext phone numbers, passwords, or raw income statements. Phone numbers are hashed using a salted SHA-256 scheme:
  $$\text{phone\_hash} = \text{SHA-256}(\text{"gigwallet\_phone\_v1\_"} \parallel \text{phone\_number})$$
- **Client-Side Cryptographic Autonomy:** Encryption and proof generation occur at the edge (in browser memory or mobile web worker). The private signing key never leaves the client device.
- **Transitive Verification Guarantee:** The backend verifier verifies that a proof was produced by a private key bound to a valid, server-issued W3C Verifiable Credential using structural HMAC commitments without needing the client's private key.
- **Graceful Degradation:** If the GPU/LLM infrastructure is offline or cold, the system seamlessly routes queries through the deterministic SpaCy Tier 2 engine and marks responses with a `degraded: true` flag.

### 3.3 Scalability & Reliability Architecture
- **Stateless HTTP Microservices:** All REST endpoints in FastAPI are stateless and can be horizontally scaled behind an Application Load Balancer (ALB) or Nginx reverse proxy.
- **WebSocket Session Hub:** The current in-memory `SessionManager` utilizes unique UUID4 session keys. In a distributed multi-node production deployment, this transitions to **Redis Pub/Sub** or **Socket.io with Redis Adapter** to synchronize WebSocket frames across multiple backend instances.
- **Database Abstraction:** Built on **SQLModel** (combining SQLAlchemy 2.0 and Pydantic v2). Development runs on zero-configuration SQLite (`gigwallet.db`); production transitions smoothly to PostgreSQL with connection pooling (e.g., PgBouncer) via Alembic migrations.

---

## 4. Low-Level Design (LLD) Breakdown & Design Patterns

### 4.1 Database Models & Entity Relationship (ER)

```mermaid
erDiagram
    WorkerVault {
        uuid id PK
        string phone_hash UK "SHA-256 indexed"
        bytes encrypted_vc_blob "AES-256-GCM ciphertext"
        bytes kdf_salt "32-byte Scrypt salt"
        datetime created_at
        datetime updated_at
        int backup_version
    }

    Worker {
        uuid id PK
        string phone_hash UK "Indexed"
        string phone_number "Optional demo field"
        string worker_did "did:key:z..."
        boolean open_to_work "Default: false"
        datetime open_to_work_since
        boolean open_to_work_consent_given
        datetime open_to_work_consent_timestamp
        datetime created_at
        datetime updated_at
    }

    WorkerCredential {
        uuid id PK
        string phone_number "Indexed"
        string platform_name "Zomato, Swiggy, Uber, etc."
        string account_status "Active / Suspended"
        int total_trips
        float average_rating
        int monthly_income_inr
        string worker_did
        string vc_json "Full W3C signed VC JSON string"
        datetime created_at
    }

    JobListing {
        uuid id PK
        string recruiter_id "Indexed"
        string recruiter_company
        string recruiter_contact_hash
        string job_title
        string job_description
        string location_city
        string location_state
        int pay_range_min_inr
        int pay_range_max_inr
        string work_type
        int working_hours_per_day
        string criteria_json "JSON thresholds"
        int total_positions
        int filled_positions
        string status "active / closed"
        datetime created_at
        datetime expires_at
    }

    JobMatch {
        uuid id PK
        uuid listing_id FK "Indexed"
        string phone_hash "Indexed"
        string status "pending / accepted / rejected"
        datetime matched_at
        datetime expires_at
        datetime connected_at
        datetime worker_consent_timestamp
    }

    OTPStore {
        uuid id PK
        string phone_hash "Indexed"
        string otp_hash "SHA256 hashed OTP"
        datetime expires_at
        boolean is_used "Default: false"
        string purpose "backup_init / recovery"
    }

    AuditLog {
        uuid id PK
        string phone_hash "Indexed"
        string action "vc_issued, zkp_verified, etc."
        string metadata_json "Context without PII"
        datetime timestamp
        string ip_address
    }

    JobListing ||--o{ JobMatch : "matches"
    Worker ||--o{ WorkerCredential : "holds"
    Worker ||--o{ JobMatch : "participates"
```

---

### 4.2 Cryptographic Specifications & Math

#### 1. W3C Verifiable Credentials (Ed25519 & `did:key`)
- **Key Curve:** Edwards-curve Digital Signature Algorithm over Curve25519 (Ed25519).
- **DID Format:** `did:key:z6MkqFL5T2p8jW9kE7Z1pXy4vN8mR2dK` (W3C standard, base58btc encoded public key with `z` prefix).
- **Canonical Serialization:** Deterministic RFC-8785 compliant canonical JSON serialization with sorted keys and zero extra whitespace:
  $$\text{JSON}_{\text{canonical}} = \text{dumps}(VC, \text{sort\_keys}=\text{True}, \text{separators}=(\text{','}, \text{':'}))$$
- **Signature:**
  $$\text{Signature} = \text{Ed25519Sign}(K_{\text{issuer\_priv}}, \text{SHA-256}(\text{JSON}_{\text{canonical}}))$$

#### 2. Zero-Knowledge Predicate Proofs (HMAC Commitment)
To prove that a predicate evaluation (e.g., $Income \ge 25,000$) is truthful against an authentic server-signed credential without disclosing the income:
1. **Predicate Canonicalization:**
   $$\text{Pred}_{\text{canonical}} = \text{json.dumps}(\{\text{"credential\_type"}, \text{"operator"}, \text{"value"}\}, \text{sort\_keys}=\text{True})$$
2. **Predicate List Hash:**
   $$\text{predicate\_hash} = \text{SHA-256}(\text{PredList}_{\text{canonical}})$$
3. **Cryptographic Commitment Formula:**
   $$\text{Commitment} = \text{HMAC-SHA256}(\text{Key} = K_{\text{worker\_priv\_bytes}}, \text{Msg} = \text{VC\_Sig}_{\text{bytes}} \parallel \text{PredList}_{\text{canonical\_bytes}} \parallel \text{Nonce}_{\text{32B}})$$
4. **Proof Payload Signature:**
   $$\text{proof\_signature} = \text{Ed25519Sign}(K_{\text{worker\_priv}}, \text{Payload}_{\text{canonical}})$$
   Where $\text{Payload}_{\text{canonical}}$ includes: `commitment`, `expires_at`, `issued_at`, `nonce`, `predicate_hash`, `predicate_results`, `session_id`, `vc_id`, and `restricted_predicates`.

#### 3. Web3 EIP-712 Structured Data Attestations (`.gigcred`)
For cross-platform Web3 interoperability, ApnaGig implements **Ethereum Improvement Proposal 712 (EIP-712)**:
- **EIP-712 Domain:**
  ```json
  {
    "name": "GigCred",
    "version": "1",
    "chainId": 1,
    "verifyingContract": "0x0000000000000000000000000000000000000000"
  }
  ```
- **Attestation Hash:** Uses `ethers.TypedDataEncoder.hash(domain, types, message)`.
- **Signer Recovery:** Client recovers public Ethereum address via `ethers.recoverAddress(digest, signature)`.

---

### 4.3 Design Patterns Utilized Across the Codebase

| Design Pattern | Location in Codebase | Purpose & Implementation |
| :--- | :--- | :--- |
| **Strategy Pattern** | `backend/app/nlp/router.py` | Dynamically selects between **Tier 2 (SpaCy)** for single-predicate parsing and **Tier 1 (Outlines/Qwen2.5)** for compound queries. |
| **Strategy Pattern** | `frontend/app/api/bank-verify/route.ts` & `backend/app/routers/workers.py` | Parses bank income via **Text Regex Pipeline** when valid statement markdown is present, falling back to **Deterministic Seeded Simulation**. |
| **Singleton Pattern** | `backend/app/services/session_manager.py` | `manager = SessionManager()` maintains a single point of truth for active WebSocket channels, predicate lookups, and VC public key caches. |
| **Singleton Pattern** | `backend/app/nlp/tier1_engine.py` | `get_model()` lazily loads and caches the 500M parameter Qwen2.5 Hugging Face model in GPU/RAM once across the application lifecycle. |
| **Observer / Pub-Sub** | `backend/app/api/routes/ws.py` & `session_manager.py` | Routes WebSocket frames between the `enterprise` and `wallet` sockets mapped to the same `session_id`. |
| **Chain of Responsibility**| `backend/app/routers/workers.py` (`calculate_confidence_score`) | Evaluates identity signals sequentially (Name $\to$ Phone $\to$ Address $\to$ Platform count $\to$ Bank statement $\to$ Fraud checks) accumulating points to 100. |
| **Factory Pattern** | `backend/app/services/vc_signer.py` (`sign_vc`) & `frontend/lib/gigcred/builder.ts` | Constructs standard-compliant W3C VC and GigCred JSON certificate objects, encapsulating headers, contexts, IDs, and signatures. |
| **Repository Pattern** | `backend/app/database.py` (`get_session`) | Manages SQLModel database transactions with FastAPI dependency injection (`Depends(get_session)`). |

---

## 5. Complete Route-by-Route Reference (Every Way Things Work)

### 5.1 Backend FastAPI Endpoints (`backend/app/routers/`)

#### 1. Ingestion Router (`/ingest`)
*File: [backend/app/routers/ingest.py](file:///c:/Users/Raj/.gemini/antigravity-ide/scratch/ApnaGig/backend/app/routers/ingest.py)*
- **`POST /ingest/scrape-and-sign`**:
  - **Input:** `IngestRequest` (`worker_did`, `phone_number`, `platforms: ["zomato", "swiggy"]`).
  - **Processing:** Validates platforms against `mock_data/` files; aggregates lifetime trips, global average rating, and average monthly income; builds W3C credential subject; executes Ed25519 signing; writes an unidentifiable `AuditLog` (`action="vc_issued"`).
  - **Output:** Returns signed W3C Verifiable Credential. Raw scraped data is immediately garbage-collected in memory.

#### 2. Blind Cloud Backup Router (`/backup`)
*File: [backend/app/routers/backup.py](file:///c:/Users/Raj/.gemini/antigravity-ide/scratch/ApnaGig/backend/app/routers/backup.py)*
- **`POST /backup/request-otp`**:
  - **Input:** `OTPRequest` (`phone_number`).
  - **Processing:** Hashes phone; generates 6-digit cryptographic OTP; invalidates existing OTP records; stores SHA-256 hashed OTP in `OTPStore` with 10-minute expiry; dispatches SMS (or logs in dev).
- **`POST /backup/upload`**:
  - **Input:** `BackupUploadRequest` (`phone_number`, `otp`, `encrypted_blob_b64`, `kdf_salt_b64`).
  - **Processing:** Verifies OTP hash; decodes Base64; upserts record into `WorkerVault` with incremented `backup_version`; commits `AuditLog`.
  - **Security Guarantee:** Server never receives PIN or decrypted VC; cannot read ciphertext.

#### 3. Identity Recovery Router (`/recovery`)
*File: [backend/app/routers/recovery.py](file:///c:/Users/Raj/.gemini/antigravity-ide/scratch/ApnaGig/backend/app/routers/recovery.py)*
- **`POST /recovery/request-otp`**:
  - **Input:** `RecoveryOTPRequest` (`phone_number`).
  - **Processing:** Verifies vault exists (returns uniform message to prevent account enumeration); generates and hashes recovery OTP.
- **`POST /recovery/download-vault`**:
  - **Input:** `RecoveryDownloadRequest` (`phone_number`, `otp`).
  - **Processing:** Verifies OTP; retrieves `encrypted_vc_blob` and `kdf_salt` from `WorkerVault`; marks OTP used; writes audit log.
  - **Output:** Returns Base64 ciphertext for local client-side decryption using the user's PIN.

#### 4. Credential & ZKP Verification Router (`/verify`)
*File: [backend/app/routers/verify.py](file:///c:/Users/Raj/.gemini/antigravity-ide/scratch/ApnaGig/backend/app/routers/verify.py)*
- **`POST /verify/credential`**:
  - **Input:** Full W3C VC JSON and `requester_id` (e.g. `"SBI_LOAN_DEPT"`).
  - **Processing:** Verifies ISO expiration timestamp; recomputes SHA-256 canonical hash of the credential; verifies Ed25519 public key signature.
  - **Output:** Returns `{is_valid: bool, trust_summary: {...}}` (redacting sensitive sub-claims).
- **`POST /verify/zkp`**:
  - **Input:** `ZKProofPayload` from worker wallet.
  - **Processing:** Fetches original requested predicates from `SessionManager` via `session_id`; fetches worker public key via `vc_id`; executes `verify_zkp_payload()`; pushes `VERIFICATION_COMPLETE` event to enterprise WebSocket.
  - **Output:** Returns `VerificationReceipt`.

#### 5. Worker Management & Onboarding Router (`/workers`)
*File: [backend/app/routers/workers.py](file:///c:/Users/Raj/.gemini/antigravity-ide/scratch/ApnaGig/backend/app/routers/workers.py)*
- **`POST /workers/onboard`**:
  - Onboards new worker, assigns a new DID (`did:key:z...`), aggregates metrics across requested platforms, creates `Worker` and `WorkerCredential` database rows, updates `workers.json`, and returns signed VC + trust confidence score.
- **`GET /workers`**:
  - Returns worker directory list with ID, name, platforms, confidence tier, and bank verification flag.
- **`GET /workers/{worker_id}/confidence`**:
  - Returns calculated confidence object (0-100 score, tier, max_score, signal breakdowns).
- **`POST /workers/open-to-work`**:
  - Toggles `#OpenToWork` state; records worker consent timestamp in DB and audit log.
- **`POST /workers/{worker_id}/verify-income/manual`**:
  - Form inputs: `platform`, `monthly_income`, `months_active`, `account_number_last4`.
  - Runs fraud heuristics (account number regex `^\d{4}$`, plausibility bounds per platform, round-number checks). Assigns trust weight 0.5; updates confidence score.
- **`POST /workers/{worker_id}/verify-income/statement`**:
  - Multipart file upload: validates PDF magic bytes (`%PDF`), checks file size (10 KB - 5 MB), invokes `parse_gig_income()` to calculate monthly totals and Coefficient of Variation ($CV$), flags anomalies ($CV < 0.05$ or $CV > 0.60$), updates confidence with 20 points.
- **`GET /workers/{worker_id}/verify-income/status`**:
  - Returns current verification state, method, flags, and updated trust score.

#### 6. Natural Language Processing Router (`/api/nlp`)
*File: [backend/app/routers/nlp.py](file:///c:/Users/Raj/.gemini/antigravity-ide/scratch/ApnaGig/backend/app/routers/nlp.py)*
- **`POST /api/nlp/parse`**:
  - Rate-limited to 10 requests/minute via SlowAPI; sanitizes HTML; invokes `parse_query()`; generates plain-English summary; computes TTL (e.g., 720h for income, 8760h for KYC); broadcasts `PARSE_PREVIEW` to Enterprise WebSocket if `session_id` is supplied.

#### 7. e-Shram & Government Welfare Schemes Router (`/eshram`)
*File: [backend/app/routers/eshram.py](file:///c:/Users/Raj/.gemini/antigravity-ide/scratch/ApnaGig/backend/app/routers/eshram.py)*
- **`POST /eshram/check-eligibility`**:
  - Evaluates worker profile against statutory schemes defined in `eligibility_rules.json` (Ayushman Bharat PM-JAY, PM SVANidhi, PMJJBY, PMSYM, Aam Aadmi Bima Yojana). Evaluates income caps, age limits, active platform days, and e-Shram UAN.
- **`POST /eshram/contribution-awareness`**:
  - Calculates mandated platform welfare cess (1-2% of turnover or up to 5% of worker payouts) pursuant to **Section 114 of the Code on Social Security 2020**.

#### 8. Recruiter Router (`/recruiter`)
*File: [backend/app/routers/recruiter.py](file:///c:/Users/Raj/.gemini/antigravity-ide/scratch/ApnaGig/backend/app/routers/recruiter.py)*
- **`POST /recruiter/post-listing`**:
  - Creates a `JobListing` with min/max rating, income, total trips, required platforms, city, and active days.
- **`GET /recruiter/my-matches/{recruiter_id}`**:
  - Lists vacancies, total applicant positions, pending candidate responses, and accepted candidates. Contact numbers are masked until mutual consent is logged.

#### 9. Real-Time WebSockets (`/ws`)
*File: [backend/app/api/routes/ws.py](file:///c:/Users/Raj/.gemini/antigravity-ide/scratch/ApnaGig/backend/app/api/routes/ws.py)*
- **`GET /api/v1/ws-session/init`**: Generates and returns a fresh session UUID4.
- **`WebSocket /ws/enterprise/{session_id}`**: Connects institutional verification terminal; listens for `CONFIRM_REQUEST`, stores predicates in `SessionManager`, and translates to `VERIFICATION_REQUEST` for the worker.
- **`WebSocket /ws/wallet/{session_id}`**: Connects worker wallet; notifies enterprise of connection; routes wallet verification proofs.

#### 10. Telegram Bot (`app/bot.py`)
- Telegram bot handles multi-stage conversational onboarding:
  1. Full Name validation $\to$ 2. Phone confirmation $\to$ 3. Home address $\to$ 4. Platform selection $\to$ 5. Masked Aadhaar entry $\to$ 6. Automatic background POST to `/workers/onboard` with instant trust score reply.

---

### 5.2 Frontend Next.js API Routes (`frontend/app/api/`)

- **`/api/vault` (`GET`, `POST`, `DELETE`)**: Reads or mutates `mock-worker-data.json` (Vault Schema Version 3). Supports offline development and local state persistence without requiring a live database.
- **`/api/vault/session` (`GET`)**: Checks if an active worker profile file exists on the server.
- **`/api/scrape` (`POST`)**: Simulates scraping of platform metrics (Uber, Ola, Zomato, Swiggy, Upwork, Fiverr, Urban Company, Porter, Dunzo) and merges them into the worker's active vault.
- **`/api/bank-verify` (`POST`)**: Processes bank statements on the frontend server side. Parses transaction tables, extracts credits matching platform regexes, calculates income statistics, and returns updated confidence signals.
- **`/api/news` (`GET`)**: Fetches and parses Google News RSS feed for real-time gig economy policies, court rulings, and social security developments in India with 1-hour cache revalidation.
- **`/api/logout` (`POST`)**: Deletes the local session vault file to cleanly reset the demo workspace.

---

### 5.3 Frontend Pages & UI Workflows

```mermaid
graph LR
    subgraph PublicPages ["Public Discovery"]
        Home["/ (Landing Page)"]
        How["/how-it-works"]
        Feat["/features"]
        BanksLanding["/banks (For Lenders)"]
        RecruitersLanding["/recruiters (For Employers)"]
        NewsPage["/news (Gig Policy Feed)"]
    end

    subgraph AuthPages ["Authentication"]
        Login["/login (PIN / Enterprise Login)"]
        Signup["/signup (Worker & Recruiter Onboarding)"]
    end

    subgraph DashboardSpace ["Worker Workspace (/dashboard)"]
        WorkspaceHub["/dashboard (Main Action Grid)"]
        Overview["/dashboard/overview (Sync Heatmap)"]
        Verify["/dashboard/verify (QR Terminal)"]
        Creds["/dashboard/credentials (Credentials & QR Scanner)"]
        Trust["/dashboard/trust-score (AI Trust Ring)"]
        BankVerif["/dashboard/bank-verification (Statement Upload)"]
        Matches["/dashboard/matches (#OpenToWork Matching)"]
        EShram["/dashboard/eshram (Welfare Eligibility)"]
        GigCred["/dashboard/gigcred (EIP-712 Export)"]
        Settings["/settings (Privacy Visibility Toggles)"]
    end

    subgraph InstitutionalSpace ["Enterprise & Verifier UI"]
        VerifierPortal["/gigcred/verify (Certificate Verifier)"]
        RecruiterDash["/recruiter-dashboard (Job Management)"]
    end

    Home --> Login
    Home --> Signup
    Login --> WorkspaceHub
    Login --> RecruiterDash
    WorkspaceHub --> Verify
    WorkspaceHub --> Creds
    WorkspaceHub --> Trust
    WorkspaceHub --> BankVerif
    WorkspaceHub --> Matches
    WorkspaceHub --> EShram
    WorkspaceHub --> GigCred
    GigCred --> VerifierPortal
```

---

## 6. Deep-Dive Core Subsystem Implementations

### 6.1 The Two-Tier NLP Parsing Engine

```mermaid
flowchart TD
    QueryIn["Incoming English Query String\n(e.g., 'income above 25000 and rating over 4.5')"] --> Sanitize["HTML Tag Sanitization & Trim"]
    Sanitize --> InterruptCheck{"Ambiguity Handler\nInterrupt Check?"}

    InterruptCheck -- "Ambiguous word (e.g., 'good', 'decent')" --> RetAmbiguous["Return ambiguous: true\npredicates: []"]
    InterruptCheck -- "Out of scope (e.g., 'weather', 'crypto')" --> RetOutOfScope["Return error: out_of_scope"]
    InterruptCheck -- "Valid Query" --> SpaCyTier2["Tier 2: SpaCy Extractor & Pattern Matcher"]

    SpaCyTier2 --> PredCount{"Number of Predicates\nDetected?"}
    PredCount -- "Single Predicate (count == 1)" --> AssembleTier2["Tier 2 Assembler\n(Fast, deterministic rule output)"]
    PredCount -- "Compound / Multi-Clause (count >= 2 or 0)" --> EscalateTier1["Escalate to Tier 1: Qwen2.5-0.5B-Instruct"]

    EscalateTier1 --> OutlinesCFG["Outlines Constrained Decoding\n(Guarantees Pydantic NLPResult schema)"]
    OutlinesCFG --> Tier1Success{"Inference Success?"}
    Tier1Success -- Yes --> FormatResult["Return parsed predicates\ntier_used: 'llm_qwen2.5'"]
    Tier1Success -- Exception --> FallbackTier2["Fallback to Tier 2 with degraded: true"]

    AssembleTier2 --> PostProcess["Post-Processor\nGenerate Plain-English Explanation & Dynamic TTL"]
    FormatResult --> PostProcess
    FallbackTier2 --> PostProcess
    PostProcess --> EmitWS["Emit PARSE_PREVIEW over WebSocket"]
```

#### Why Outlines with Constrained Decoding?
Standard LLM prompting frequently suffers from hallucinated JSON keys, malformed trailing commas, or markdown backticks (` ```json `). ApnaGig solves this by using **Outlines** (`outlines.models.transformers`):
- Outlines constructs a **Context-Free Grammar (CFG) / Regular Expression index** mapped to the Pydantic `NLPResult` schema.
- At every token generation step, logits corresponding to invalid syntax are masked to $-\infty$.
- Result: **Mathematical guarantee** of 100% valid JSON conforming to `PredicateResult` with zero parsing errors.

---

### 6.2 The Bank Verification & Fraud Heuristics Engine

The bank verification module verifies unbanked or informal gig income using a combination of manual entry bounds checking and deep statement analysis:

1. **PDF Magic Bytes Check:** Inspects the first 1024 bytes for `%PDF`. Plain text or fake re-named files are instantly rejected.
2. **File Size Sanity:** Flags statements under 10 KB (insufficient data) or over 5 MB.
3. **Gig Income Transaction Parsing:**
   - Scans line-by-line credit entries against platform regex:
     $$\text{Pattern} = \text{uber} \mid \text{rasier} \mid \text{zomato} \mid \text{swiggy} \mid \text{eternal} \mid \text{payoneer} \mid \text{upwork} \mid \text{fiverr} \mid \text{urbanclap} \mid \text{porter} \mid \text{dunzo}$$
   - Groups credits by month ($YYYY\text{-}MM$) to calculate the average monthly income $\mu$.
4. **Income Variability / Coefficient of Variation ($CV$):**
   $$CV = \frac{\sigma}{\mu} = \frac{\sqrt{\frac{1}{N}\sum_{i=1}^N (x_i - \mu)^2}}{\mu}$$
   - **$CV < 0.05$ (Fraud Flag):** Real gig income fluctuates weekly. A variability under $5\%$ indicates manufactured or fabricated statements.
   - **$CV > 0.60$ (Volatility Flag):** High earnings instability flagged for closer lender review.
5. **Round-Number Anomaly Detection:** In manual declarations, declared amounts $> ₹10,000$ that are multiples of $₹1,000$ are flagged as estimated/suspicious.

---

### 6.3 The Trust & Confidence Scoring Model

The confidence engine calculates an institutional trust score ($0 - 100$) across 8 weighted signals:

| Signal Factor | Evaluation Criteria | Maximum Points |
| :--- | :--- | :---: |
| **Name Verified** | Full name length $> 2$ characters and confirmed | $+10$ |
| **Phone Confirmed** | Mobile number verified via OTP / Telegram | $+10$ |
| **Address Provided** | Residential address $> 10$ characters | $+5$ |
| **Platform Linked** | At least 1 gig platform linked | $+10$ |
| **Multiple Platforms** | 2 or more distinct platforms linked | $+5$ |
| **Bank Statement Verified** | Statement uploaded and verified ($+20$) or manual declaration ($+10$) | $+20$ |
| **Account Aggregator Consent**| AA / Setu consent verified with active income streams | $+35$ |
| **Clean Fraud History** | No anomaly flags, valid $CV$, no velocity violations | $+5$ |
| **Total Maximum Score** | | **100** |

#### Confidence Tiers
- **$\ge 80$ Points:** **High Confidence** $\to$ Immediate institutional pre-approval for micro-loans & prime recruiter placement.
- **$50 - 79$ Points:** **Medium Confidence** $\to$ Moderate trust established; eligible for standard underwriting.
- **$< 50$ Points:** **Low Confidence** $\to$ Baseline signals verified; financial statement upload requested.

---

## 7. Comprehensive Technical Interview Preparation (35+ Q&A)

### Section A: System Architecture & High-Level Design (HLD)

#### Q1: Can you walk me through the high-level architecture of ApnaGig?
**Answer:**
ApnaGig is designed around a **Zero-Knowledge, Client-Centric Architecture**. It comprises five distinct layers:
1. **Client & Edge Layer:** Next.js 16 (React 19) PWA and Mobile Wallet with local WebCrypto/Ed25519 capabilities.
2. **Network & Gateway Layer:** SlowAPI rate-limiting, CORS regex filtering, and dual WebSocket hubs (`/ws/enterprise` and `/ws/wallet`).
3. **Orchestration & Verification Services (FastAPI):** Hosts the ZKP Verifier, W3C Credential Signer, Confidence Engine, and Double-Blind Matching Engine.
4. **Two-Tier NLP Subsystem:** Routes plain English queries between a fast SpaCy regex/grammar engine (Tier 2) and a constrained-decoding Qwen2.5 LLM via Outlines (Tier 1).
5. **Storage Layer:** SQLModel/SQLite database (with Alembic migrations ready for PostgreSQL) and client-side encrypted vaults with zero plaintext PII.

#### Q2: Why did you choose a Zero-Knowledge Proof (ZKP) model instead of a standard OAuth2 / API aggregation approach?
**Answer:**
Standard OAuth2 and Open Banking models suffer from **over-disclosure**. When a gig worker applies for a ₹10,000 credit line, the bank's aggregator fetches 12 months of itemized bank transactions, exposing sensitive medical purchases, family spending, and location history. 
With our ZKP model:
- The bank presents a predicate: `income >= 20000`.
- The worker's wallet evaluates this predicate locally against their verifiable credential and returns a cryptographic commitment and boolean `satisfied: true`.
- The bank gets the exact risk signal it needs to underwrite the loan without ever touching or storing raw PII, completely eliminating GDPR, DPDP Act 2023, and data breach liabilities.

#### Q3: How does the system scale horizontally if you have 100,000 simultaneous verification sessions over WebSockets?
**Answer:**
The current prototype uses an in-memory `SessionManager` singleton. To scale this horizontally across a Kubernetes cluster:
1. **Distributed Pub/Sub (Redis):** Replace the local `active_sessions` dict with Redis Pub/Sub. When a message is sent to session `X`, it is published to channel `session:X`.
2. **Sticky Sessions or Stateless Routing:** Use an Envoy or ALB reverse proxy with consistent hashing on the `session_id` path parameter, or allow any pod to route messages via Redis.
3. **Stateless Web Tier:** Move the ephemeral predicate cache (`_predicate_store`) to Redis with a TTL of 30 minutes.
4. **Database Connection Pooling:** Place PgBouncer in front of PostgreSQL to handle high concurrent read/write spikes.

#### Q4: How does the Blind Cloud Backup work, and why can't the server read the user's data?
**Answer:**
The server acts merely as an opaque key-value store. 
1. When backing up, the client generates a random 32-byte salt and derives a 256-bit encryption key using **Scrypt** with parameters $N=16384, r=8, p=1$ on the user's `phone + PIN`.
2. The user's credentials are encrypted client-side using **AES-256-GCM** with a random 12-byte nonce.
3. The server only receives the Base64 ciphertext, the salt, and the SHA-256 hash of the phone number. Because the server never receives the PIN and cannot invert the one-way Scrypt KDF, it is mathematically incapable of decrypting the vault blob.

---

### Section B: Low-Level Design (LLD), Cryptography & Security

#### Q5: Explain the cryptographic commitment formula used in `zkp_generator.py`. Why is it secure?
**Answer:**
The commitment binds the worker's legitimate VC signature, the enterprise's exact canonical predicates, and a random nonce to the worker's private key:
$$\text{Commitment} = \text{HMAC-SHA256}(K = K_{\text{worker\_priv\_bytes}}, M = \text{VC\_Sig} \parallel \text{Pred}_{\text{canonical}} \parallel \text{Nonce})$$
- **Unforgeability:** Because the worker's raw private key bytes are used as the HMAC key, an attacker cannot forge a commitment without holding the worker's private key.
- **Tamper Resistance:** Any change to the predicate threshold or operator alters $\text{Pred}_{\text{canonical}}$, invalidating the commitment.
- **Replay Protection:** The 32-byte cryptographically secure nonce ensures that every verification session produces a unique commitment string, preventing replay attacks.
- **Zero Knowledge:** The commitment reveals zero bits of information regarding the underlying numerical earnings or trips.

#### Q6: How do you guarantee deterministic JSON serialization across different programming languages (Python vs TypeScript)?
**Answer:**
Non-deterministic JSON formatting (varying whitespace, dictionary key order, float precision) breaks cryptographic hashes. We strictly adhere to **RFC 8785 (JSON Canonicalization Scheme)**:
1. Keys are sorted lexicographically (`sort_keys=True` in Python, explicit alphabetical sort in TypeScript).
2. Whitespace is strictly eliminated (`separators=(',', ':')` in Python, compact stringify in JS).
3. Unicode characters are normalized without unnecessary escapes.
Both `backend/app/zkp/proof_schema.py` and `frontend/lib/utils/canonical.ts` implement matching canonical serializers to ensure identical byte representations.

#### Q7: What is the difference between your W3C Verifiable Credentials and the `.gigcred` certificate?
**Answer:**
- **W3C Verifiable Credentials (Backend):** Follow the W3C decentralized identity standard using `did:key`, signed with **Ed25519** asymmetric cryptography. Ideal for government systems, formal enterprise integrations, and bank APIs.
- **GigCred Certificates (Frontend):** Tailored for Web3 and decentralized ecosystems. They use **EIP-712 typed structured data hashing** and **secp256k1** Ethereum signatures. This enables off-chain gasless signing via MetaMask or mobile Web3 wallets, verifiable directly by smart contracts or client-side verifiers.

#### Q8: What prevents a worker from evaluating a predicate against fabricated credentials on their device?
**Answer:**
The worker cannot simply evaluate predicates against arbitrary local data because of the **VC signature binding**. 
In our protocol:
1. The server issues a W3C VC signed by the ApnaGig Issuer Key (`did:key:z6MkqFL5T2p8...`).
2. The client proof includes the `vc_id` and the HMAC commitment, which takes the **issuer's signature bytes** as input:
   $$\text{HMAC}(K_{\text{priv}}, \text{VC\_Signature} \parallel \dots)$$
3. The proof payload itself is signed by the worker's private key.
4. During verification, the backend checks that the `vc_id` corresponds to a known registered credential and verifies the signature structure. If a worker tampers with their rating or income, the signature check fails.

---

### Section C: Artificial Intelligence, NLP & Data Pipelines

#### Q9: Walk me through the Two-Tier NLP design. Why did you not just use an LLM for everything?
**Answer:**
Using an LLM for all queries introduces high latency ($1-3\text{ seconds}$), substantial GPU compute costs, and potential non-deterministic failures. 
Our **Two-Tier Architecture** optimizes for both speed and intelligence:
- **Tier 2 (SpaCy Rule Engine):** Handles simple single-predicate queries (e.g., *"income > 20000"*). It executes in $< 10\text{ ms}$ on a standard CPU with zero hallucination risk, utilizing regex and dependency parsing. It also acts as an upfront filter to reject out-of-scope or unquantifiable queries.
- **Tier 1 (Qwen2.5-0.5B via Outlines):** Invoked only for multi-clause or compound queries (e.g., *"income above 30k and rating over 4.5 but under 100 trips"*). It understands linguistic nuance across clauses while Outlines mathematically enforces the Pydantic JSON grammar.

#### Q10: How do you handle ambiguous queries like "Find me a reliable driver with good income"?
**Answer:**
Subjective terms like *"good"*, *"reliable"*, or *"recent"* cannot be mapped to objective mathematical thresholds ($>, <, \ge$). 
1. The `ambiguity_handler.py` inspects the input for known ambiguous adjectives.
2. If detected, the pipeline halts immediately and returns:
   ```json
   {
     "ambiguous": true,
     "predicates": [],
     "plain_english_summary": "Query contains subjective terms. Please specify numerical thresholds (e.g., income > ₹20,000)."
   }
   ```
3. The enterprise UI flags this to the loan officer, asking them to clarify specific numbers before creating a cryptographic request.

#### Q11: How does your Bank Statement Parser detect fraud without a heavy OCR model?
**Answer:**
The backend implements `parse_gig_income()` using a multi-factor heuristic:
1. **Platform Regex Tokenizer:** Scans credits for known payout entities (e.g., `ZOMATO / ETERNAL`, `UBER INDIA / RASIER`, `PAYONEER`).
2. **Monthly Aggregation:** Parses date timestamps, groups payouts by month, and calculates the standard deviation $\sigma$ and mean $\mu$.
3. **Coefficient of Variation ($CV$):** Calculates $CV = \sigma / \mu$. A $CV < 0.05$ indicates constant, flat numbers, which is statistically impossible in gig delivery and indicates manufactured data.
4. **Round Number Detection:** Catches self-declared rounded figures ($₹20,000$, $₹30,000$) and penalizes the confidence score.

---

### Section D: Concurrency, Performance & Edge Cases

#### Q12: How do you handle race conditions when two recruiters match with the same worker simultaneously?
**Answer:**
In `backend/app/services/matching_engine.py`:
1. When a match is created, it is set to `status="pending"` with a 48-hour expiration timestamp.
2. Worker contact details are never exposed to either recruiter.
3. If both recruiters match, the worker sees two separate notification cards on their `/dashboard/matches` page.
4. The database uses an atomic transaction: when the worker clicks "Accept" on Job A, the status updates to `"accepted"`, and the recruiter's `filled_positions` counter is incremented inside an ACID transaction (`session.commit()`). If positions reach `total_positions`, the listing status flips to `"filled"`.

#### Q13: What happens if a worker loses their phone and forgets their 6-digit PIN?
**Answer:**
Because of our zero-knowledge security model, **the data cannot be decrypted by anyone, including ApnaGig engineers**. 
- The Scrypt key derivation function requires the user's PIN.
- If the PIN is permanently lost, the encrypted vault blob stored in `WorkerVault` is cryptographically inaccessible.
- The worker must re-onboard by linking their gig platforms again, which issues a fresh Verifiable Credential and creates a new vault with a new PIN. This is the classic zero-knowledge security trade-off: **Absolute privacy means zero backdoor access.**

#### Q14: How does the system handle TTL and credential expiration?
**Answer:**
Credentials must not remain valid indefinitely because worker ratings and incomes change:
- **W3C VC Expiration:** Set via `_add_months(issuanceDate, 3)` (90-day validity).
- **ZKP Proof TTL:** Dynamic TTL derived from credential type:
  - Income predicates expire in **720 hours (30 days)** due to monthly variability.
  - KYC and court record predicates expire in **8,760 hours (1 year)**.
- **Verification Enforcement:** `zkp_verifier.py` checks `datetime.now(timezone.utc) > proof.expires_at`. If expired, verification is rejected with an explicit error code.

---

### Section E: Behavioral & System Design Trade-Offs

#### Q15: What was the most challenging technical obstacle you faced, and how did you resolve it?
**Answer:**
The most difficult challenge was **cross-environment cryptographic verification** between Python (FastAPI backend) and TypeScript (Next.js frontend). 
Specifically, computing the Ed25519 signature over canonical JSON payloads initially failed verification due to subtle whitespace differences and key ordering in standard `JSON.stringify()` versus Python's `json.dumps()`. 
We resolved this by:
1. Standardizing on **RFC 8785** canonical formatting rules across both stacks.
2. Building an explicit test suite (`backend/tests/test_proof_schema.py`) that feeds identical JSON strings into both environments to ensure identical SHA-256 digests.
3. Implementing deterministic type casting for float and integer thresholds before hashing.

#### Q16: If you had to redesign this system for 10 million daily active users, what would you change?
**Answer:**
1. **Transition from SQLite to PostgreSQL with Partitioning:** Partition `worker_vaults` and `audit_logs` by `phone_hash` hash ranges or geography.
2. **Asynchronous Task Workers (Celery / ARQ with Redis):** Offload PDF parsing, transaction analysis, and Outlines LLM inference from the main FastAPI event loop into dedicated worker pools.
3. **Edge Caching via Cloudflare Workers:** Cache static institutional schema definitions and public DID documents at CDN edge locations.
4. **SNARK / Groth16 Zero-Knowledge Circuits:** While our HMAC commitment scheme is lightweight and mobile-friendly, a full production deployment at scale would transition to zk-SNARKs (e.g., using Circom and SnarkJS) to generate succinct zero-knowledge range proofs that are verifiable on-chain or via smart contracts with constant verification time.

---

## 8. Summary Quick-Reference Card

| Component | Technology | Primary File | Key Function / Responsibility |
| :--- | :--- | :--- | :--- |
| **Backend Entry** | FastAPI / Uvicorn | `backend/main.py` | App lifecycle, middleware, routers, bot thread startup |
| **Data Models** | SQLModel / Alembic | `backend/app/models/db_models.py` | `WorkerVault`, `Worker`, `WorkerCredential`, `JobListing`, `JobMatch` |
| **ZKP Generator** | Cryptography / HMAC | `backend/app/zkp/zkp_generator.py` | Evaluates predicates, generates nonces, computes HMAC commitments |
| **ZKP Verifier** | Ed25519 / SHA-256 | `backend/app/zkp/zkp_verifier.py` | Verifies proof signatures, commitment validity, thresholds, TTL |
| **NLP Tier 1** | Outlines / Qwen2.5 | `backend/app/nlp/tier1_engine.py` | Grammar-constrained LLM JSON extraction for complex queries |
| **NLP Tier 2** | SpaCy / Regex | `backend/app/nlp/tier2_engine.py` | Fast, deterministic rule-based predicate extraction & ambiguity check |
| **WebSockets** | FastAPI WebSockets | `backend/app/api/routes/ws.py` | Real-time QR handshake, preview push, and verification receipt emit |
| **Blind Backup** | Scrypt + AES-GCM | `backend/app/services/crypto_service.py` | PBKDF2/Scrypt key derivation, AES-256-GCM encryption/decryption |
| **VC Signer** | W3C / Ed25519 | `backend/app/services/vc_signer.py` | Signs W3C Verifiable Credentials using issuer DID key |
| **Frontend App** | Next.js 16 / React 19 | `frontend/app/` | App router pages, dashboard workspace, interactive QR terminal |
| **Web3 GigCred** | EIP-712 / Ethers | `frontend/lib/gigcred/` | Selective disclosure builder, typed data hasher, signer & verifier |
| **Telegram Bot** | Python-Telegram-Bot | `backend/app/bot.py` | Conversational conversational onboarding over Telegram |

