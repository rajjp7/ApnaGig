"""
zkp_generator.py — Phase 2 · Tasks 2.1, 2.2, 2.3

Wallet-side Zero-Knowledge Proof generator.
Runs on the worker's device (or simulated wallet server during demo).
This module NEVER sends raw credential values anywhere — only boolean
predicate outcomes, thresholds, and cryptographic commitments.

Entry point: generate_proof(vc_bundle, predicates, session_id, private_key)
"""

from __future__ import annotations

import hashlib
import hmac
import json
import secrets
import base64
from datetime import datetime, timezone, timedelta
from typing import Literal

from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey,
)

from app.zkp.proof_schema import (
    PredicateResult,
    ZKProofPayload,
    canonical_predicate_list_json,
    compute_predicate_hash,
)


# ── Task 2.3.3 ─────────────────────────────────────────────────────────────────

def is_proof_expired(proof: ZKProofPayload) -> bool:
    """
    Task 2.3.3 — Returns True if the proof's expires_at is in the past.
    Used by the backend verifier before accepting a proof.
    """
    return datetime.now(timezone.utc) > proof.expires_at


# ── Task 2.1.1 ─────────────────────────────────────────────────────────────────

def evaluate_predicate(vc_value: float | int | bool, operator: str, threshold: float | int | bool | list) -> bool:
    """
    Task 2.1.1 — Evaluate a single predicate against the worker's real VC value.

    Operators:
      gte     — vc_value >= threshold
      gt      — vc_value >  threshold
      lte     — vc_value <= threshold
      lt      — vc_value <  threshold
      eq      — vc_value == threshold  (works for bool, int, str)
      between — threshold must be [low, high]; low <= vc_value <= high
      exists  — threshold is ignored; returns True if vc_value is truthy

    PRIVACY NOTE: This function is called with the real vc_value but its
    return value is a bool — the raw value is NEVER stored or transmitted.
    """
    if operator == "gte":
        return float(vc_value) >= float(threshold)
    elif operator == "gt":
        return float(vc_value) > float(threshold)
    elif operator == "lte":
        return float(vc_value) <= float(threshold)
    elif operator == "lt":
        return float(vc_value) < float(threshold)
    elif operator == "eq":
        # Support bool equality (e.g. court_records eq False)
        if isinstance(threshold, bool):
            return bool(vc_value) == threshold
        return vc_value == threshold
    elif operator == "between":
        if not isinstance(threshold, (list, tuple)) or len(threshold) != 2:
            raise ValueError("'between' operator requires threshold=[low, high]")
        low, high = threshold
        return float(low) <= float(vc_value) <= float(high)
    elif operator == "exists":
        return vc_value is not None and vc_value is not False and vc_value != 0
    else:
        raise ValueError(f"Unknown operator: {operator!r}")


# ── Task 2.1.2 ─────────────────────────────────────────────────────────────────

def generate_nonce() -> bytes:
    """
    Task 2.1.2 — Cryptographically secure 32-byte random nonce.
    MUST use secrets module — never use random or os.urandom for proof nonces.
    """
    return secrets.token_bytes(32)


# ── Task 2.1.3 ─────────────────────────────────────────────────────────────────

def compute_commitment(
    vc_signature: bytes,
    predicates: list[dict],
    nonce: bytes,
    private_key: Ed25519PrivateKey,
) -> str:
    """
    Task 2.1.3 — Compute the HMAC-SHA256 commitment.

    Formula (Task 1.2.1):
        HMAC-SHA256(
            msg  = vc_signature_bytes || predicate_canonical_json_bytes || nonce,
            key  = worker_private_key_bytes (raw 32 bytes)
        )

    The private key bytes serve as the HMAC key — this binds the commitment
    to the specific worker's keypair, making it impossible for any third party
    to forge a valid commitment without the private key.

    Returns hex-encoded digest string.
    """
    # Extract raw private key bytes for use as HMAC key
    from cryptography.hazmat.primitives.serialization import Encoding, PrivateFormat, NoEncryption
    private_key_bytes = private_key.private_bytes(Encoding.Raw, PrivateFormat.Raw, NoEncryption())

    canonical = canonical_predicate_list_json(predicates).encode("utf-8")
    msg = vc_signature + canonical + nonce
    return hmac.new(private_key_bytes, msg, hashlib.sha256).hexdigest()


# ── Task 2.1.4 ─────────────────────────────────────────────────────────────────

def sign_proof(
    commitment: str,
    predicate_results: list[PredicateResult],
    session_id: str,
    nonce_hex: str,
    predicate_hash: str,
    issued_at: datetime,
    expires_at: datetime,
    vc_id: str,
    private_key: Ed25519PrivateKey,
    restricted_predicates: list[str] | None = None,
) -> str:
    """
    Task 2.1.4 — Sign the proof payload with Ed25519.

    The signing payload is the canonical JSON of all proof fields EXCEPT
    proof_signature itself. This lets the backend reconstruct the same bytes
    and verify the signature.

    Returns hex-encoded Ed25519 signature.
    """
    # Build the exact object that will be signed — must be deterministic
    rp = list(restricted_predicates or [])
    signing_payload: dict = {
        "commitment": commitment,
        "expires_at": expires_at.isoformat(),
        "issued_at": issued_at.isoformat(),
        "nonce": nonce_hex,
        "predicate_hash": predicate_hash,
        "predicate_results": [
            pr.model_dump(mode="json", exclude_none=True) for pr in predicate_results
        ],
        "session_id": session_id,
        "vc_id": vc_id,
    }
    if rp:
        signing_payload["restricted_predicates"] = rp
    # Canonical JSON — sort_keys ensures deterministic byte sequence
    payload_bytes = json.dumps(signing_payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    signature = private_key.sign(payload_bytes)
    return signature.hex()


# ── Task 2.2 — AND / OR logic ─────────────────────────────────────────────────

def compute_overall_result(results: list[PredicateResult], logic: Literal["AND", "OR"]) -> bool:
    """
    Task 2.2.1 — AND: all predicates must be satisfied.
    Task 2.2.2 — OR:  at least one predicate must be satisfied.

    Phase 4 — Rows with satisfied=None (e.g. RESTRICTED) are excluded from the gate.
    """
    evaluated = [r for r in results if r.satisfied is not None]
    if not evaluated:
        return False
    if logic == "AND":
        return all(r.satisfied for r in evaluated)
    elif logic == "OR":
        return any(r.satisfied for r in evaluated)
    else:
        raise ValueError(f"Unknown logic gate: {logic!r}")


# ── Task 2.3.1-2 — Timestamps ─────────────────────────────────────────────────

def _compute_expiry(issued_at: datetime, ttl_hours: int) -> datetime:
    """
    Task 2.3.1 / 2.3.2 — expires_at = issued_at + ttl_hours from predicate envelope.
    """
    return issued_at + timedelta(hours=ttl_hours)


# ── Task 2.1.5 — Top-level orchestrator ───────────────────────────────────────

def generate_proof(
    vc_bundle: dict,
    predicates: list[dict],
    session_id: str,
    private_key: Ed25519PrivateKey,
    logic: Literal["AND", "OR"] = "AND",
    ttl_hours: int = 720,
    restricted_predicates: list[str] | None = None,
) -> ZKProofPayload:
    """
    Task 2.1.5 — Orchestrate the full proof generation pipeline.

    vc_bundle structure (the worker's decrypted local VC storage):
        {
            "vc_id":        "https://...",   # W3C VC id field
            "vc_signature": "<hex>",          # the proof.proofValue from the signed VC
            "claims": {
                "income":           28000,
                "platform_rating":  4.7,
                "kyc":              True,
                "court_records":    False,
                ...
            }
        }

    predicates — the list received from the enterprise CONFIRM_REQUEST:
        [{"credential_type": "income", "operator": "gte", "value": 20000}, ...]

    PRIVACY GUARANTEE (Task 2.1.6): The returned ZKProofPayload contains
    only boolean `satisfied` flags, thresholds, and cryptographic material.
    Raw claim values from vc_bundle["claims"] are evaluated and immediately
    discarded — they never appear in any field of the returned object.
    """
    rp = list(restricted_predicates or [])
    for t in rp:
        if not any(p["credential_type"] == t for p in predicates):
            raise ValueError(f"restricted_predicates: unknown credential_type {t!r}")

    allowed_preds = [p for p in predicates if p["credential_type"] not in set(rp)]
    if not allowed_preds:
        raise ValueError("At least one non-restricted predicate is required to build a proof")

    # ── Step 1: Timestamps (Task 2.3.1-2)
    issued_at = datetime.now(timezone.utc)
    expires_at = _compute_expiry(issued_at, ttl_hours)

    # ── Step 2: Generate nonce (Task 2.1.2)
    nonce = generate_nonce()
    nonce_hex = nonce.hex()

    # ── Step 3: Evaluate predicates (Task 2.1.1) — raw values used here and nowhere else
    claims = vc_bundle.get("claims", {})
    predicate_results: list[PredicateResult] = []

    for pred in allowed_preds:
        cred_type = pred["credential_type"]
        operator = pred["operator"]
        threshold = pred["value"]

        raw_value = claims.get(cred_type)
        if raw_value is None:
            # Credential not present in VC — predicate fails
            satisfied = False
        else:
            satisfied = evaluate_predicate(raw_value, operator, threshold)

        # Task 2.1.6: Only threshold + bool enter the result list, never raw_value
        predicate_results.append(
            PredicateResult(
                credential_type=cred_type,
                operator=operator,
                threshold=threshold,
                satisfied=satisfied,
            )
        )

    # ── Step 4: Compute predicate hash (Task 1.2.2) — allowed predicates only (Phase 4)
    predicate_hash = compute_predicate_hash(allowed_preds)

    # ── Step 5: Compute HMAC commitment (Task 2.1.3)
    vc_sig_bytes = bytes.fromhex(vc_bundle.get("vc_signature", "")) if vc_bundle.get("vc_signature") else b""
    commitment = compute_commitment(vc_sig_bytes, allowed_preds, nonce, private_key)

    # ── Step 6: Sign the proof (Task 2.1.4)
    proof_signature = sign_proof(
        commitment=commitment,
        predicate_results=predicate_results,
        session_id=session_id,
        nonce_hex=nonce_hex,
        predicate_hash=predicate_hash,
        issued_at=issued_at,
        expires_at=expires_at,
        vc_id=vc_bundle["vc_id"],
        private_key=private_key,
        restricted_predicates=rp,
    )

    # ── Step 7: Assemble and return ZKProofPayload
    return ZKProofPayload(
        session_id=session_id,
        predicate_hash=predicate_hash,
        commitment=commitment,
        proof_signature=proof_signature,
        predicate_results=predicate_results,
        restricted_predicates=rp,
        nonce=nonce_hex,
        issued_at=issued_at,
        expires_at=expires_at,
        vc_id=vc_bundle["vc_id"],
    )
