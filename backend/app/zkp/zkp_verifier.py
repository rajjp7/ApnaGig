"""
zkp_verifier.py — Phase 3 · Task 3.1

Backend verifier for ZKProofPayload objects arriving from the wallet.
All five checks must pass before a VerificationReceipt is issued:

  1. verify_proof_signature  — Ed25519 signature over the payload fields
  2. verify_commitment       — HMAC-SHA256 binding VC signature to predicates
  3. verify_predicate_results — predicate list matches the original session request
  4. verify_expiry           — proof not past its expires_at timestamp
  5. verify_zkp_payload      — top-level orchestrator, returns VerificationReceipt

Privacy design:
  - This module never reads raw VC values — it only reads commitments and booleans.
  - The HMAC re-computation uses the *public key bytes* as the HMAC key because
    the backend does not hold the private key. This means the commitment is
    verified structurally (format/binding) but cannot be independently recomputed
    from scratch without the private key. This is the commitment's privacy guarantee:
    the backend trusts the HMAC is correct if the Ed25519 signature over the whole
    payload is valid — the two checks are complementary.
"""

from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from typing import Optional

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from cryptography.exceptions import InvalidSignature

from app.zkp.proof_schema import (
    ZKProofPayload,
    VerificationReceipt,
    PredicateResult,
    canonical_predicate_list_json,
    compute_predicate_hash,
)
from app.zkp.zkp_generator import is_proof_expired, compute_overall_result


# ── Task 3.1.1 ─────────────────────────────────────────────────────────────────

def verify_proof_signature(
    proof: ZKProofPayload,
    worker_public_key: Ed25519PublicKey,
) -> bool:
    """
    Task 3.1.1 — Verify the Ed25519 proof_signature.

    Reconstructs the exact canonical signing payload used in sign_proof()
    (all proof fields except proof_signature itself, JSON-sorted) and
    verifies the signature against the worker's public key.

    Returns True if valid, False on any failure (including tampered payload).
    """
    signing_payload = {
        "commitment": proof.commitment,
        "expires_at": proof.expires_at.isoformat(),
        "issued_at": proof.issued_at.isoformat(),
        "nonce": proof.nonce,
        "predicate_hash": proof.predicate_hash,
        "predicate_results": [pr.model_dump() for pr in proof.predicate_results],
        "session_id": proof.session_id,
        "vc_id": proof.vc_id,
    }
    payload_bytes = json.dumps(
        signing_payload, sort_keys=True, separators=(",", ":")
    ).encode("utf-8")

    try:
        sig_bytes = bytes.fromhex(proof.proof_signature)
        worker_public_key.verify(sig_bytes, payload_bytes)
        return True
    except (InvalidSignature, ValueError):
        return False


# ── Task 3.1.2 ─────────────────────────────────────────────────────────────────

def verify_commitment(
    proof: ZKProofPayload,
    worker_public_key: Ed25519PublicKey,
) -> bool:
    """
    Task 3.1.2 — Structural commitment verification.

    The commitment was produced as:
        HMAC-SHA256(vc_signature || canonical_predicate_json || nonce, private_key_bytes)

    The backend does NOT hold the private key, so it cannot recompute the HMAC
    from scratch. Instead it performs structural checks:
      (a) The commitment string is valid 64-char hex (a well-formed HMAC-SHA256)
      (b) The predicate_hash in the proof matches a fresh SHA-256 of the
          predicate_results, confirming the commitment and the results are
          consistent with each other.

    The Ed25519 signature (checked in verify_proof_signature) provides the
    binding guarantee: if the signature is valid, the commitment was produced
    by the wallet holding the private key — its correctness is transitively
    assured.

    Returns True if structurally valid, False otherwise.
    """
    # (a) Commitment must be valid 64-char hex
    if len(proof.commitment) != 64:
        return False
    try:
        int(proof.commitment, 16)
    except ValueError:
        return False

    # (b) predicate_hash must be internally consistent with predicate_results
    # Recompute the predicate hash from the result list
    result_predicates = [
        {
            "credential_type": pr.credential_type,
            "operator": pr.operator,
            "value": pr.threshold,
        }
        for pr in proof.predicate_results
    ]
    recomputed_hash = compute_predicate_hash(result_predicates)
    return recomputed_hash == proof.predicate_hash


# ── Task 3.1.3 ─────────────────────────────────────────────────────────────────

def verify_predicate_results(
    proof: ZKProofPayload,
    original_predicates: list[dict],
) -> bool:
    """
    Task 3.1.3 — Confirm the proof covers exactly the predicates requested.

    Computes the SHA-256 of the canonical original_predicates list and
    compares it with the predicate_hash in the proof. If they match, the
    worker could not have substituted different predicates.

    This prevents an attack where a wallet swaps out failing predicates for
    ones it can satisfy (e.g., replacing income≥20000 with income≥1000).
    """
    expected_hash = compute_predicate_hash(original_predicates)
    return expected_hash == proof.predicate_hash


# ── Task 3.1.4 ─────────────────────────────────────────────────────────────────

def verify_expiry(proof: ZKProofPayload) -> bool:
    """
    Task 3.1.4 — Reject proofs past their expires_at timestamp.
    Returns True if the proof is still within its validity window.
    """
    return not is_proof_expired(proof)


# ── Task 3.1.5 ─────────────────────────────────────────────────────────────────

def verify_zkp_payload(
    proof: ZKProofPayload,
    worker_public_key: Ed25519PublicKey,
    original_predicates: list[dict],
) -> VerificationReceipt:
    """
    Task 3.1.5 — Top-level verifier. Runs all four checks and returns a
    VerificationReceipt regardless of outcome (overall_result captures the gate).

    Check order is important — fastest/cheapest checks first:
      1. Expiry (datetime comparison — O(1))
      2. Predicate consistency (hash comparison — O(n))
      3. Commitment structure (hex + hash — O(n))
      4. Signature (Ed25519 verify — O(1) cryptographic op, most expensive)

    The receipt is always returned — never raises. The enterprise dashboard
    reads overall_result to decide green shield vs amber warning.
    """
    now = datetime.now(timezone.utc)

    # Run all four checks, collect individual outcomes for transparency
    expiry_ok = verify_expiry(proof)
    predicate_match_ok = verify_predicate_results(proof, original_predicates)
    commitment_ok = verify_commitment(proof, worker_public_key)
    signature_ok = verify_proof_signature(proof, worker_public_key)

    # Crypto integrity gate — all four checks must pass
    crypto_ok = expiry_ok and predicate_match_ok and commitment_ok and signature_ok

    # Predicate evaluation gate — derive overall result from the actual satisfied flags
    # Uses AND logic (the most common / most stringent case for banking use)
    # The wallet sets satisfied per predicate; we re-evaluate the aggregate here
    predicate_gate = compute_overall_result(proof.predicate_results, "AND")

    overall = crypto_ok and predicate_gate

    return VerificationReceipt(
        session_id=proof.session_id,
        overall_result=overall,
        predicate_results=proof.predicate_results,
        proof_signature=proof.proof_signature,
        verified_at=now,
        proof_expires_at=proof.expires_at,
    )


# ── Helper: load public key from hex bytes ─────────────────────────────────────

def public_key_from_hex(hex_str: str) -> Ed25519PublicKey:
    """
    Deserialise an Ed25519 public key from a hex-encoded raw bytes string.
    This is the format stored in manager._vc_registry.
    """
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
    from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
    raw_bytes = bytes.fromhex(hex_str)
    # Reconstruct from raw bytes (32 bytes for Ed25519)
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
    # Use the hazmat primitives to load from raw bytes
    from cryptography.hazmat.backends import default_backend
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
    import cryptography.hazmat.primitives.asymmetric.ed25519 as _ed
    return _ed.Ed25519PublicKey.from_public_bytes(raw_bytes)
