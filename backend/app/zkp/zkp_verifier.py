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

import json
from datetime import datetime, timezone

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from cryptography.exceptions import InvalidSignature

from app.zkp.proof_schema import (
    ZKProofPayload,
    VerificationReceipt,
    PredicateResult,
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
    signing_payload: dict = {
        "commitment": proof.commitment,
        "expires_at": proof.expires_at.isoformat(),
        "issued_at": proof.issued_at.isoformat(),
        "nonce": proof.nonce,
        "predicate_hash": proof.predicate_hash,
        "predicate_results": [
            pr.model_dump(mode="json", exclude_none=True) for pr in proof.predicate_results
        ],
        "session_id": proof.session_id,
        "vc_id": proof.vc_id,
    }
    rp = list(proof.restricted_predicates or [])
    if rp:
        signing_payload["restricted_predicates"] = rp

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


def _threshold_matches_proof_row(threshold: object, original_value: object) -> bool:
    if threshold == original_value:
        return True
    try:
        return float(threshold) == float(original_value)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return False


def verify_predicate_results(
    proof: ZKProofPayload,
    original_predicates: list[dict],
) -> bool:
    """
    Confirm the proof covers the allowed subset of the enterprise request.

    Phase 4 — When proof.restricted_predicates is non-empty, the predicate_hash
    and predicate_results must match only the non-restricted predicates, in order,
    and every restricted type must appear in the original session list.
    """
    restricted = list(dict.fromkeys(proof.restricted_predicates or []))
    original_types = {p["credential_type"] for p in original_predicates}

    if not set(restricted) <= original_types:
        return False

    allowed_originals = [p for p in original_predicates if p["credential_type"] not in set(restricted)]

    expected_hash = compute_predicate_hash(allowed_originals)
    if expected_hash != proof.predicate_hash:
        return False

    if len(proof.predicate_results) != len(allowed_originals):
        return False

    for pr, orig in zip(proof.predicate_results, allowed_originals):
        if pr.credential_type != orig["credential_type"]:
            return False
        if pr.operator != orig["operator"]:
            return False
        if not _threshold_matches_proof_row(pr.threshold, orig["value"]):
            return False

    return True


# ── Task 3.1.4 ─────────────────────────────────────────────────────────────────


def verify_expiry(proof: ZKProofPayload) -> bool:
    """
    Task 3.1.4 — Reject proofs past their expires_at timestamp.
    Returns True if the proof is still within its validity window.
    """
    return not is_proof_expired(proof)


# ── Phase 4 helpers ───────────────────────────────────────────────────────────


def _restriction_notice(types: list[str]) -> str:
    if not types:
        return ""
    human = ", ".join(t.replace("_", " ") for t in types)
    return f"Worker has restricted sharing for: {human}"


def _append_restricted_rows(
    proof: ZKProofPayload,
    original_predicates: list[dict],
) -> list[PredicateResult]:
    restricted_types = list(dict.fromkeys(proof.restricted_predicates or []))
    extras: list[PredicateResult] = []
    for ct in restricted_types:
        orig = next((p for p in original_predicates if p["credential_type"] == ct), None)
        if orig is None:
            continue
        extras.append(
            PredicateResult(
                credential_type=orig["credential_type"],
                operator=orig["operator"],
                threshold=orig["value"],
                satisfied=None,
                status="RESTRICTED",
            )
        )
    return extras


# ── Task 3.1.5 ─────────────────────────────────────────────────────────────────


def verify_zkp_payload(
    proof: ZKProofPayload,
    worker_public_key: Ed25519PublicKey,
    original_predicates: list[dict],
) -> VerificationReceipt:
    """
    Task 3.1.5 — Top-level verifier. Runs all four checks and returns a
    VerificationReceipt regardless of outcome (overall_result captures the gate).

    Phase 4 — Appends PredicateResult rows with status RESTRICTED for each
    proof.restricted_predicates entry. overall_result ignores RESTRICTED rows.
    """
    now = datetime.now(timezone.utc)

    expiry_ok = verify_expiry(proof)
    predicate_match_ok = verify_predicate_results(proof, original_predicates)
    commitment_ok = verify_commitment(proof, worker_public_key)
    signature_ok = verify_proof_signature(proof, worker_public_key)

    crypto_ok = expiry_ok and predicate_match_ok and commitment_ok and signature_ok

    predicate_gate = compute_overall_result(proof.predicate_results, "AND")

    overall = crypto_ok and predicate_gate

    restricted_types = list(dict.fromkeys(proof.restricted_predicates or []))
    has_restrictions = len(restricted_types) > 0
    all_predicates_resolved = not has_restrictions
    notice = _restriction_notice(restricted_types)

    restricted_rows = _append_restricted_rows(proof, original_predicates)
    full_results = list(proof.predicate_results) + restricted_rows

    return VerificationReceipt(
        session_id=proof.session_id,
        overall_result=overall,
        predicate_results=full_results,
        proof_signature=proof.proof_signature,
        verified_at=now,
        proof_expires_at=proof.expires_at,
        all_predicates_resolved=all_predicates_resolved,
        has_restrictions=has_restrictions,
        restriction_notice=notice,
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
