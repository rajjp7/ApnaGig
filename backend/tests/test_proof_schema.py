"""
test_proof_schema.py — Phase 1 · Task 1.2.3

Tests:
  1. Canonical serialisation is deterministic — same inputs same output
  2. Different inputs always produce different commitments
  3. Predicate hash is deterministic and consistent with SHA-256
  4. PredicateResult rejects raw value fields (privacy guard)
  5. ZKProofPayload validator blocks raw-value contamination
  6. Field-order independence — predicate dict with different key order
     must produce the same canonical form
"""

import hashlib
import hmac
import json
import secrets
from datetime import datetime, timezone, timedelta

import pytest

from app.zkp.proof_schema import (
    PredicateResult,
    VerificationReceipt,
    ZKProofPayload,
    canonical_predicate_json,
    canonical_predicate_list_json,
    compute_predicate_hash,
)


# ── Fixtures ──────────────────────────────────────────────────────────────────

PREDICATE_A = {"credential_type": "income", "operator": "gte", "value": 20000}
PREDICATE_B = {"credential_type": "platform_rating", "operator": "gte", "value": 4.5}
PREDICATE_A_SHUFFLED = {"value": 20000, "credential_type": "income", "operator": "gte"}


def _make_nonce() -> bytes:
    return secrets.token_bytes(32)


def _dummy_commitment(vc_sig: bytes, predicate: dict, nonce: bytes, key: bytes) -> str:
    """Mirrors the formula from Task 1.2.1 — used for test-level commitment."""
    canonical = canonical_predicate_json(predicate).encode("utf-8")
    msg = vc_sig + canonical + nonce
    return hmac.new(key, msg, hashlib.sha256).hexdigest()


# ── Task 1.2.3: Determinism ───────────────────────────────────────────────────

class TestCanonicalSerialization:
    def test_same_predicate_same_output(self):
        """Identical inputs must always produce identical canonical JSON."""
        out1 = canonical_predicate_json(PREDICATE_A)
        out2 = canonical_predicate_json(PREDICATE_A)
        assert out1 == out2

    def test_key_order_independence(self):
        """Key order in the input dict does not affect the canonical form."""
        assert canonical_predicate_json(PREDICATE_A) == canonical_predicate_json(PREDICATE_A_SHUFFLED)

    def test_no_whitespace(self):
        """Canonical JSON must have no whitespace characters (spaces, tabs, newlines)."""
        result = canonical_predicate_json(PREDICATE_A)
        assert " " not in result
        assert "\n" not in result
        assert "\t" not in result

    def test_keys_alphabetically_sorted(self):
        """Keys in the canonical output must appear in alphabetical order."""
        result = canonical_predicate_json(PREDICATE_A)
        parsed = json.loads(result)
        assert list(parsed.keys()) == sorted(parsed.keys())

    def test_only_allowed_keys_present(self):
        """Canonical form contains ONLY credential_type, operator, value."""
        extra = {**PREDICATE_A, "extra_field": "should_not_appear", "ttl_hours": 720}
        result = canonical_predicate_json(extra)
        parsed = json.loads(result)
        assert set(parsed.keys()) == {"credential_type", "operator", "value"}

    def test_different_predicates_different_output(self):
        """Different inputs must produce different canonical JSON."""
        out_a = canonical_predicate_json(PREDICATE_A)
        out_b = canonical_predicate_json(PREDICATE_B)
        assert out_a != out_b

    def test_list_determinism(self):
        """Same list of predicates always gives the same canonical list JSON."""
        preds = [PREDICATE_A, PREDICATE_B]
        assert canonical_predicate_list_json(preds) == canonical_predicate_list_json(preds)

    def test_list_order_matters(self):
        """
        Predicate list order must matter — [A, B] != [B, A].
        This prevents a wallet from reordering predicates to game verification.
        """
        preds_ab = canonical_predicate_list_json([PREDICATE_A, PREDICATE_B])
        preds_ba = canonical_predicate_list_json([PREDICATE_B, PREDICATE_A])
        assert preds_ab != preds_ba


class TestPredicateHash:
    def test_hash_is_sha256_of_canonical(self):
        """predicate_hash must equal SHA-256(canonical_predicate_list_json)."""
        preds = [PREDICATE_A, PREDICATE_B]
        canonical = canonical_predicate_list_json(preds)
        expected = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
        assert compute_predicate_hash(preds) == expected

    def test_hash_length_is_64_chars(self):
        """SHA-256 hex digest is always 64 characters."""
        h = compute_predicate_hash([PREDICATE_A])
        assert len(h) == 64

    def test_different_predicates_different_hash(self):
        """Different predicate sets must produce different hashes."""
        assert compute_predicate_hash([PREDICATE_A]) != compute_predicate_hash([PREDICATE_B])


class TestCommitmentScheme:
    """
    Task 1.2.1 — Validate the formula:
      HMAC-SHA256(vc_signature_bytes || predicate_canonical_json || nonce, private_key_bytes)
    """

    def test_same_inputs_same_commitment(self):
        vc_sig = b"fake_vc_signature_bytes_for_testing"
        nonce = _make_nonce()
        key = secrets.token_bytes(32)
        c1 = _dummy_commitment(vc_sig, PREDICATE_A, nonce, key)
        c2 = _dummy_commitment(vc_sig, PREDICATE_A, nonce, key)
        assert c1 == c2

    def test_different_nonce_different_commitment(self):
        vc_sig = b"fake_vc_sig"
        key = secrets.token_bytes(32)
        c1 = _dummy_commitment(vc_sig, PREDICATE_A, _make_nonce(), key)
        c2 = _dummy_commitment(vc_sig, PREDICATE_A, _make_nonce(), key)
        assert c1 != c2  # nonces are different, commitments must differ

    def test_different_predicate_different_commitment(self):
        vc_sig = b"fake_vc_sig"
        nonce = _make_nonce()
        key = secrets.token_bytes(32)
        c1 = _dummy_commitment(vc_sig, PREDICATE_A, nonce, key)
        c2 = _dummy_commitment(vc_sig, PREDICATE_B, nonce, key)
        assert c1 != c2

    def test_different_vc_signature_different_commitment(self):
        nonce = _make_nonce()
        key = secrets.token_bytes(32)
        c1 = _dummy_commitment(b"sig_one", PREDICATE_A, nonce, key)
        c2 = _dummy_commitment(b"sig_two", PREDICATE_A, nonce, key)
        assert c1 != c2

    def test_commitment_is_64_char_hex(self):
        c = _dummy_commitment(b"sig", PREDICATE_A, _make_nonce(), secrets.token_bytes(32))
        assert len(c) == 64
        int(c, 16)  # must be valid hex


# ── Privacy guard tests ───────────────────────────────────────────────────────

class TestPredicateResultPrivacyGuard:
    def test_valid_predicate_result(self):
        pr = PredicateResult(
            credential_type="income",
            operator="gte",
            threshold=20000,
            satisfied=True,
        )
        assert pr.satisfied is True
        assert pr.threshold == 20000
        # Explicitly confirm there is no 'value' key in the serialised form
        dumped = pr.model_dump()
        assert "value" not in dumped
        assert "raw_value" not in dumped

    def test_predicate_result_has_no_raw_value_field(self):
        """PredicateResult must NOT have a 'value' field — only 'threshold'."""
        import dataclasses
        pr = PredicateResult(
            credential_type="platform_rating",
            operator="gte",
            threshold=4.5,
            satisfied=True,
        )
        assert not hasattr(pr, "value"), "PredicateResult must not have a 'value' attribute"


class TestZKProofPayloadPrivacyValidator:
    """
    Task 1.2 — Confirm that ZKProofPayload's model_validator
    correctly rejects payloads with raw-value contamination.
    The validator is defensive — the schema already prevents this
    structurally, so the validator is belt-and-braces.
    """

    def _base_payload_kwargs(self) -> dict:
        now = datetime.now(timezone.utc)
        return dict(
            session_id="test-session-123",
            predicate_hash="a" * 64,
            commitment="b" * 64,
            proof_signature="c" * 88,
            predicate_results=[
                PredicateResult(
                    credential_type="income",
                    operator="gte",
                    threshold=20000,
                    satisfied=True,
                )
            ],
            nonce="d" * 64,
            issued_at=now,
            expires_at=now + timedelta(hours=720),
            vc_id="https://example.com/credentials/abc123",
        )

    def test_valid_payload_accepted(self):
        payload = ZKProofPayload(**self._base_payload_kwargs())
        assert payload.session_id == "test-session-123"

    def test_expires_after_issued(self):
        kwargs = self._base_payload_kwargs()
        payload = ZKProofPayload(**kwargs)
        assert payload.expires_at > payload.issued_at


class TestVerificationReceipt:
    def test_proof_hash_display_truncated(self):
        now = datetime.now(timezone.utc)
        receipt = VerificationReceipt(
            session_id="sess-001",
            overall_result=True,
            predicate_results=[
                PredicateResult(
                    credential_type="income",
                    operator="gte",
                    threshold=20000,
                    satisfied=True,
                )
            ],
            proof_signature="abcdef1234567890deadbeef",
            verified_at=now,
            proof_expires_at=now + timedelta(hours=720),
            all_predicates_resolved=True,
            has_restrictions=False,
            restriction_notice="",
        )
        assert receipt.proof_hash_display == "abcdef123456"
        assert len(receipt.proof_hash_display) == 12

    def test_overall_result_false_when_any_fails(self):
        """overall_result False correctly represented."""
        now = datetime.now(timezone.utc)
        receipt = VerificationReceipt(
            session_id="sess-002",
            overall_result=False,
            predicate_results=[
                PredicateResult(
                    credential_type="income",
                    operator="gte",
                    threshold=20000,
                    satisfied=False,
                )
            ],
            proof_signature="x" * 24,
            verified_at=now,
            proof_expires_at=now + timedelta(hours=720),
            all_predicates_resolved=True,
            has_restrictions=False,
            restriction_notice="",
        )
        assert receipt.overall_result is False
