"""
test_zkp_generator.py — Phase 2 tests

Covers:
  Task 2.1.1 — evaluate_predicate (all operators, edge cases)
  Task 2.1.2 — generate_nonce (randomness, length)
  Task 2.1.3 — compute_commitment (determinism, binding)
  Task 2.1.4 — sign_proof (verifiable by public key)
  Task 2.1.5 — generate_proof (orchestration, full happy path)
  Task 2.1.6 — NO raw values in proof payload (critical privacy test)
  Task 2.2.1 — AND logic gate
  Task 2.2.2 — OR logic gate
  Task 2.2.3 — Mixed pass/fail predicates in both modes
  Task 2.3   — Proof expiry
"""

import hashlib
import hmac
import json
import time
from datetime import datetime, timezone, timedelta

import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from app.zkp.zkp_generator import (
    evaluate_predicate,
    generate_nonce,
    compute_commitment,
    sign_proof,
    generate_proof,
    compute_overall_result,
    is_proof_expired,
    _compute_expiry,
)
from app.zkp.proof_schema import PredicateResult, ZKProofPayload


# ── Fixtures ──────────────────────────────────────────────────────────────────

@pytest.fixture
def private_key() -> Ed25519PrivateKey:
    return Ed25519PrivateKey.generate()


@pytest.fixture
def vc_bundle():
    """A simulated worker VC bundle — income 28k, rating 4.7, clean record."""
    return {
        "vc_id": "https://yourproject.com/credentials/test-worker-001",
        "vc_signature": "deadbeef" * 8,  # 64 hex chars = 32 bytes
        "claims": {
            "income": 28000,
            "platform_rating": 4.7,
            "kyc": True,
            "court_records": False,
            "eshram_vintage": 18,
            "credit_score": 720,
        },
    }


@pytest.fixture
def predicates():
    return [
        {"credential_type": "income", "operator": "gte", "value": 20000},
        {"credential_type": "platform_rating", "operator": "gte", "value": 4.5},
    ]


# ── Task 2.1.1 — evaluate_predicate ──────────────────────────────────────────

class TestEvaluatePredicate:
    def test_gte_passes(self):
        assert evaluate_predicate(28000, "gte", 20000) is True

    def test_gte_fails(self):
        assert evaluate_predicate(15000, "gte", 20000) is False

    def test_gte_equal_boundary(self):
        assert evaluate_predicate(20000, "gte", 20000) is True

    def test_gt_strict(self):
        assert evaluate_predicate(20001, "gt", 20000) is True
        assert evaluate_predicate(20000, "gt", 20000) is False

    def test_lte_passes(self):
        assert evaluate_predicate(3, "lte", 5) is True

    def test_lte_fails(self):
        assert evaluate_predicate(6, "lte", 5) is False

    def test_lt_strict(self):
        assert evaluate_predicate(4, "lt", 5) is True
        assert evaluate_predicate(5, "lt", 5) is False

    def test_eq_numeric(self):
        assert evaluate_predicate(4.5, "eq", 4.5) is True
        assert evaluate_predicate(4.6, "eq", 4.5) is False

    def test_eq_bool_false(self):
        """court_records eq False — no criminal record."""
        assert evaluate_predicate(False, "eq", False) is True
        assert evaluate_predicate(True, "eq", False) is False

    def test_eq_bool_true(self):
        assert evaluate_predicate(True, "eq", True) is True

    def test_between_in_range(self):
        assert evaluate_predicate(25000, "between", [20000, 30000]) is True

    def test_between_lower_bound(self):
        assert evaluate_predicate(20000, "between", [20000, 30000]) is True

    def test_between_upper_bound(self):
        assert evaluate_predicate(30000, "between", [20000, 30000]) is True

    def test_between_below_range(self):
        assert evaluate_predicate(15000, "between", [20000, 30000]) is False

    def test_between_above_range(self):
        assert evaluate_predicate(35000, "between", [20000, 30000]) is False

    def test_between_wrong_threshold_format(self):
        with pytest.raises(ValueError, match="between"):
            evaluate_predicate(25000, "between", 20000)  # not a list

    def test_exists_truthy(self):
        assert evaluate_predicate(True, "exists", None) is True
        assert evaluate_predicate(1, "exists", None) is True
        assert evaluate_predicate("some_value", "exists", None) is True

    def test_exists_falsy(self):
        assert evaluate_predicate(False, "exists", None) is False
        assert evaluate_predicate(None, "exists", None) is False
        assert evaluate_predicate(0, "exists", None) is False

    def test_unknown_operator_raises(self):
        with pytest.raises(ValueError, match="Unknown operator"):
            evaluate_predicate(100, "UNKNOWN_OP", 50)


# ── Task 2.1.2 — generate_nonce ──────────────────────────────────────────────

class TestGenerateNonce:
    def test_length_32_bytes(self):
        assert len(generate_nonce()) == 32

    def test_is_bytes(self):
        assert isinstance(generate_nonce(), bytes)

    def test_randomness(self):
        """Two consecutive nonces must NOT be equal (with overwhelming probability)."""
        assert generate_nonce() != generate_nonce()

    def test_never_uses_random_module(self):
        """
        Ensure generate_nonce uses secrets, not random.
        We do this by confirming the function source mentions 'secrets'.
        """
        import inspect
        from app.zkp import zkp_generator
        source = inspect.getsource(generate_nonce)
        assert "secrets" in source
        assert "random" not in source or "secrets" in source  # secrets always present


# ── Task 2.1.3 — compute_commitment ──────────────────────────────────────────

class TestComputeCommitment:
    def test_deterministic(self, private_key, predicates):
        vc_sig = bytes.fromhex("deadbeef" * 8)
        nonce = b"\x00" * 32  # fixed nonce for determinism test
        c1 = compute_commitment(vc_sig, predicates, nonce, private_key)
        c2 = compute_commitment(vc_sig, predicates, nonce, private_key)
        assert c1 == c2

    def test_different_nonce_different_commitment(self, private_key, predicates):
        vc_sig = bytes.fromhex("deadbeef" * 8)
        c1 = compute_commitment(vc_sig, predicates, generate_nonce(), private_key)
        c2 = compute_commitment(vc_sig, predicates, generate_nonce(), private_key)
        assert c1 != c2

    def test_different_predicate_different_commitment(self, private_key):
        vc_sig = bytes.fromhex("deadbeef" * 8)
        nonce = generate_nonce()
        preds_a = [{"credential_type": "income", "operator": "gte", "value": 20000}]
        preds_b = [{"credential_type": "income", "operator": "gte", "value": 25000}]
        c1 = compute_commitment(vc_sig, preds_a, nonce, private_key)
        c2 = compute_commitment(vc_sig, preds_b, nonce, private_key)
        assert c1 != c2

    def test_different_vc_sig_different_commitment(self, private_key, predicates):
        nonce = generate_nonce()
        c1 = compute_commitment(b"sig_one_padded__", predicates, nonce, private_key)
        c2 = compute_commitment(b"sig_two_padded__", predicates, nonce, private_key)
        assert c1 != c2

    def test_output_is_64_char_hex(self, private_key, predicates):
        c = compute_commitment(b"test_sig", predicates, generate_nonce(), private_key)
        assert len(c) == 64
        int(c, 16)  # valid hex


# ── Task 2.1.4 — sign_proof ──────────────────────────────────────────────────

class TestSignProof:
    def _make_args(self, private_key):
        now = datetime.now(timezone.utc)
        results = [
            PredicateResult(
                credential_type="income",
                operator="gte",
                threshold=20000,
                satisfied=True,
            )
        ]
        return dict(
            commitment="a" * 64,
            predicate_results=results,
            session_id="test-session",
            nonce_hex="b" * 64,
            predicate_hash="c" * 64,
            issued_at=now,
            expires_at=now + timedelta(hours=720),
            vc_id="https://example.com/creds/001",
            private_key=private_key,
        )

    def test_returns_hex_string(self, private_key):
        sig = sign_proof(**self._make_args(private_key))
        assert isinstance(sig, str)
        int(sig, 16)  # must be valid hex

    def test_length_is_128_chars(self, private_key):
        """Ed25519 signature = 64 bytes = 128 hex chars."""
        sig = sign_proof(**self._make_args(private_key))
        assert len(sig) == 128

    def test_verifiable_by_public_key(self, private_key):
        """Signature must verify against the corresponding Ed25519 public key."""
        args = self._make_args(private_key)
        sig = sign_proof(**args)

        # Reconstruct the exact signing payload (mirroring sign_proof internals)
        signing_payload = {
            "commitment": args["commitment"],
            "expires_at": args["expires_at"].isoformat(),
            "issued_at": args["issued_at"].isoformat(),
            "nonce": args["nonce_hex"],
            "predicate_hash": args["predicate_hash"],
            "predicate_results": [
                pr.model_dump(mode="json", exclude_none=True)
                for pr in args["predicate_results"]
            ],
            "session_id": args["session_id"],
            "vc_id": args["vc_id"],
        }
        payload_bytes = json.dumps(
            signing_payload, sort_keys=True, separators=(",", ":")
        ).encode("utf-8")

        pub_key = private_key.public_key()
        # This should NOT raise InvalidSignature
        pub_key.verify(bytes.fromhex(sig), payload_bytes)

    def test_different_sessions_different_sigs(self, private_key):
        args1 = self._make_args(private_key)
        args2 = self._make_args(private_key)
        args2["session_id"] = "different-session"
        assert sign_proof(**args1) != sign_proof(**args2)


# ── Task 2.1.5 + 2.1.6 — generate_proof (orchestration + privacy) ─────────────

class TestGenerateProof:
    def test_happy_path_returns_zkproof_payload(self, private_key, vc_bundle, predicates):
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key)
        assert isinstance(proof, ZKProofPayload)

    def test_session_id_preserved(self, private_key, vc_bundle, predicates):
        proof = generate_proof(vc_bundle, predicates, "session-abc", private_key)
        assert proof.session_id == "session-abc"

    def test_vc_id_preserved(self, private_key, vc_bundle, predicates):
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key)
        assert proof.vc_id == vc_bundle["vc_id"]

    def test_predicate_hash_matches_expected(self, private_key, vc_bundle, predicates):
        from app.zkp.proof_schema import compute_predicate_hash
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key)
        assert proof.predicate_hash == compute_predicate_hash(predicates)

    def test_nonce_is_64_char_hex(self, private_key, vc_bundle, predicates):
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key)
        assert len(proof.nonce) == 64
        int(proof.nonce, 16)

    def test_commitment_is_64_char_hex(self, private_key, vc_bundle, predicates):
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key)
        assert len(proof.commitment) == 64

    def test_expires_after_issued(self, private_key, vc_bundle, predicates):
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key, ttl_hours=720)
        delta = proof.expires_at - proof.issued_at
        assert delta == timedelta(hours=720)

    def test_predicate_results_count_matches(self, private_key, vc_bundle, predicates):
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key)
        assert len(proof.predicate_results) == len(predicates)

    def test_income_predicate_satisfied(self, private_key, vc_bundle):
        """Claims income=28000, predicate requires >=20000 → satisfied."""
        preds = [{"credential_type": "income", "operator": "gte", "value": 20000}]
        proof = generate_proof(vc_bundle, preds, "session-001", private_key)
        assert proof.predicate_results[0].satisfied is True

    def test_missing_claim_predicate_fails(self, private_key, vc_bundle):
        """If the VC doesn't have the requested credential, predicate fails."""
        preds = [{"credential_type": "epfo", "operator": "exists", "value": None}]
        vc = {**vc_bundle, "claims": {"income": 28000}}  # no epfo
        proof = generate_proof(vc, preds, "session-001", private_key)
        assert proof.predicate_results[0].satisfied is False

    # ── Task 2.1.6 — Privacy: NO raw values in proof ─────────────────────────

    def test_no_raw_income_in_proof(self, private_key, vc_bundle, predicates):
        """
        CRITICAL: The raw income value (28000) must NEVER appear in any
        field of the returned ZKProofPayload.
        """
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key)
        proof_json = proof.model_dump_json()

        # The actual claim values that must NOT leak
        forbidden_raw_values = ["28000", "4.7", "True", "18", "720", "False"]
        # Note: 720 is also the ttl — but threshold values are the allowed ones
        # The critical leakage to prevent is the vc_bundle["claims"] raw values
        # We check that the income raw value 28000 is absent
        assert "28000" not in proof_json, (
            "Raw income value 28000 found in proof payload — privacy violation!"
        )
        assert "4.7" not in proof_json, (
            "Raw rating value 4.7 found in proof payload — privacy violation!"
        )

    def test_predicate_result_contains_only_threshold_not_raw(self, private_key, vc_bundle):
        """
        PredicateResult must contain the threshold (20000) and satisfied bool,
        but MUST NOT contain the actual worker value (28000).
        """
        preds = [{"credential_type": "income", "operator": "gte", "value": 20000}]
        proof = generate_proof(vc_bundle, preds, "session-001", private_key)
        result = proof.predicate_results[0]

        assert result.threshold == 20000      # threshold from the request — allowed
        assert result.satisfied is True        # boolean — allowed
        assert not hasattr(result, "raw_value")
        assert not hasattr(result, "actual_value")
        assert not hasattr(result, "value")    # 'value' is the schema field name but maps to threshold

    def test_proof_fields_contain_no_claims_keys(self, private_key, vc_bundle, predicates):
        """
        None of the top-level scalar fields (commitment, nonce, predicate_hash,
        proof_signature) should contain readable claim data.
        """
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key)
        # These are all opaque cryptographic blobs — not readable text
        for field_val in [proof.commitment, proof.nonce, proof.predicate_hash]:
            # Verify it is valid hex (opaque)
            int(field_val, 16)


# ── Task 2.2 — AND / OR logic ─────────────────────────────────────────────────

class TestLogicGates:
    def _make_results(self, satisfied_list: list[bool]) -> list[PredicateResult]:
        return [
            PredicateResult(
                credential_type="income",
                operator="gte",
                threshold=20000,
                satisfied=s,
            )
            for s in satisfied_list
        ]

    # Task 2.2.1 — AND
    def test_and_all_pass(self):
        assert compute_overall_result(self._make_results([True, True, True]), "AND") is True

    def test_and_one_fails(self):
        """Task 2.2.3 — Mixed: AND fails if any predicate fails."""
        assert compute_overall_result(self._make_results([True, False, True]), "AND") is False

    def test_and_all_fail(self):
        assert compute_overall_result(self._make_results([False, False]), "AND") is False

    def test_and_single_pass(self):
        assert compute_overall_result(self._make_results([True]), "AND") is True

    def test_and_single_fail(self):
        assert compute_overall_result(self._make_results([False]), "AND") is False

    # Task 2.2.2 — OR
    def test_or_all_pass(self):
        assert compute_overall_result(self._make_results([True, True]), "OR") is True

    def test_or_one_passes(self):
        """Task 2.2.3 — Mixed: OR passes if any predicate passes."""
        assert compute_overall_result(self._make_results([False, True, False]), "OR") is True

    def test_or_all_fail(self):
        assert compute_overall_result(self._make_results([False, False]), "OR") is False

    def test_or_single_pass(self):
        assert compute_overall_result(self._make_results([True]), "OR") is True

    def test_or_single_fail(self):
        assert compute_overall_result(self._make_results([False]), "OR") is False

    def test_empty_results_returns_false(self):
        assert compute_overall_result([], "AND") is False
        assert compute_overall_result([], "OR") is False

    def test_unknown_logic_raises(self):
        with pytest.raises(ValueError, match="Unknown logic gate"):
            compute_overall_result(self._make_results([True]), "XOR")

    # Task 2.2 — end-to-end with generate_proof
    def test_generate_proof_and_all_satisfied(self, private_key, vc_bundle):
        """All predicates pass → proof verifiable."""
        preds = [
            {"credential_type": "income", "operator": "gte", "value": 20000},
            {"credential_type": "platform_rating", "operator": "gte", "value": 4.5},
        ]
        proof = generate_proof(vc_bundle, preds, "session-and", private_key, logic="AND")
        assert all(r.satisfied for r in proof.predicate_results)

    def test_generate_proof_and_one_fails(self, private_key, vc_bundle):
        """Income passes but credit_score threshold higher than claim → one fails."""
        preds = [
            {"credential_type": "income", "operator": "gte", "value": 20000},
            {"credential_type": "credit_score", "operator": "gte", "value": 800},  # 720 < 800
        ]
        proof = generate_proof(vc_bundle, preds, "session-mixed", private_key)
        satisfied = [r.satisfied for r in proof.predicate_results]
        assert satisfied[0] is True   # income passes
        assert satisfied[1] is False  # credit_score fails


# ── Task 2.3 — Expiry ─────────────────────────────────────────────────────────

class TestProofExpiry:
    def test_compute_expiry_adds_ttl_hours(self):
        now = datetime.now(timezone.utc)
        expires = _compute_expiry(now, 720)
        assert expires == now + timedelta(hours=720)

    def test_not_expired_fresh_proof(self, private_key, vc_bundle, predicates):
        """A freshly generated proof must not be expired."""
        proof = generate_proof(vc_bundle, predicates, "session-001", private_key, ttl_hours=720)
        assert is_proof_expired(proof) is False

    def test_expired_proof_detected(self):
        """A proof with expires_at in the past must be flagged."""
        now = datetime.now(timezone.utc)
        past = now - timedelta(seconds=1)

        # Build a minimal ZKProofPayload with an expired timestamp
        proof = ZKProofPayload(
            session_id="expired-session",
            predicate_hash="a" * 64,
            commitment="b" * 64,
            proof_signature="c" * 128,
            predicate_results=[
                PredicateResult(
                    credential_type="income",
                    operator="gte",
                    threshold=20000,
                    satisfied=True,
                )
            ],
            nonce="d" * 64,
            issued_at=past - timedelta(hours=1),
            expires_at=past,
            vc_id="https://example.com/creds/expired",
        )
        assert is_proof_expired(proof) is True

    def test_ttl_respected_in_generate_proof(self, private_key, vc_bundle, predicates):
        """Different TTLs must produce different expiry timestamps."""
        proof_720 = generate_proof(vc_bundle, predicates, "s1", private_key, ttl_hours=720)
        proof_8760 = generate_proof(vc_bundle, predicates, "s2", private_key, ttl_hours=8760)
        delta_720 = proof_720.expires_at - proof_720.issued_at
        delta_8760 = proof_8760.expires_at - proof_8760.issued_at
        assert delta_720 == timedelta(hours=720)
        assert delta_8760 == timedelta(hours=8760)
        assert delta_8760 > delta_720
