"""
test_zkp_verifier.py — Phase 3 tests

Covers:
  Task 3.1.1 — verify_proof_signature (valid, tampered, wrong key)
  Task 3.1.2 — verify_commitment (structural checks)
  Task 3.1.3 — verify_predicate_results (hash match, substitution attack)
  Task 3.1.4 — verify_expiry (valid, expired)
  Task 3.1.5 — verify_zkp_payload (full happy path, each failure mode)
  Task 3.2.2 — SessionManager.store_predicates / get_predicates
  Task 3.2.3 — SessionManager.register_vc_public_key / get_vc_public_key
  SessionManager.emit_to_enterprise (covered structurally)
"""

import json
from datetime import datetime, timezone, timedelta

import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat

from app.zkp.zkp_generator import generate_proof, generate_nonce
from app.zkp.zkp_verifier import (
    verify_proof_signature,
    verify_commitment,
    verify_predicate_results,
    verify_expiry,
    verify_zkp_payload,
    public_key_from_hex,
)
from app.zkp.proof_schema import (
    ZKProofPayload,
    PredicateResult,
    VerificationReceipt,
    compute_predicate_hash,
)
from app.services.session_manager import SessionManager


# ── Fixtures ──────────────────────────────────────────────────────────────────

@pytest.fixture
def private_key() -> Ed25519PrivateKey:
    return Ed25519PrivateKey.generate()


@pytest.fixture
def public_key(private_key):
    return private_key.public_key()


@pytest.fixture
def vc_bundle(private_key):
    pub_hex = private_key.public_key().public_bytes(Encoding.Raw, PublicFormat.Raw).hex()
    return {
        "vc_id": "https://yourproject.com/credentials/test-v3-001",
        "vc_signature": "deadbeef" * 8,
        "claims": {
            "income": 28000,
            "platform_rating": 4.7,
            "kyc": True,
            "court_records": False,
            "credit_score": 720,
        },
        "_pub_key_hex": pub_hex,  # convenience for test setup; never in real bundle
    }


@pytest.fixture
def predicates():
    return [
        {"credential_type": "income", "operator": "gte", "value": 20000},
        {"credential_type": "platform_rating", "operator": "gte", "value": 4.5},
    ]


@pytest.fixture
def valid_proof(private_key, vc_bundle, predicates) -> ZKProofPayload:
    """A freshly generated, fully valid proof."""
    return generate_proof(vc_bundle, predicates, "session-test-001", private_key)


# ── Task 3.1.1 — verify_proof_signature ──────────────────────────────────────

class TestVerifyProofSignature:
    def test_valid_signature_accepted(self, valid_proof, public_key):
        assert verify_proof_signature(valid_proof, public_key) is True

    def test_tampered_session_id_rejected(self, valid_proof, public_key):
        """Changing session_id after signing must invalidate the signature."""
        tampered = valid_proof.model_copy(update={"session_id": "EVIL_SESSION"})
        assert verify_proof_signature(tampered, public_key) is False

    def test_tampered_commitment_rejected(self, valid_proof, public_key):
        tampered = valid_proof.model_copy(update={"commitment": "0" * 64})
        assert verify_proof_signature(tampered, public_key) is False

    def test_tampered_predicate_results_rejected(self, valid_proof, public_key):
        """Flipping a satisfied field after signing must be caught."""
        new_results = [
            pr.model_copy(update={"satisfied": not pr.satisfied})
            for pr in valid_proof.predicate_results
        ]
        tampered = valid_proof.model_copy(update={"predicate_results": new_results})
        assert verify_proof_signature(tampered, public_key) is False

    def test_wrong_public_key_rejected(self, valid_proof):
        """A different keypair's public key must reject the signature."""
        wrong_key = Ed25519PrivateKey.generate().public_key()
        assert verify_proof_signature(valid_proof, wrong_key) is False

    def test_invalid_hex_signature_rejected(self, valid_proof, public_key):
        tampered = valid_proof.model_copy(update={"proof_signature": "z" * 128})
        assert verify_proof_signature(tampered, public_key) is False


# ── Task 3.1.2 — verify_commitment ────────────────────────────────────────────

class TestVerifyCommitment:
    def test_valid_commitment_accepted(self, valid_proof, public_key):
        assert verify_commitment(valid_proof, public_key) is True

    def test_wrong_length_commitment_rejected(self, valid_proof, public_key):
        tampered = valid_proof.model_copy(update={"commitment": "abc"})
        assert verify_commitment(tampered, public_key) is False

    def test_non_hex_commitment_rejected(self, valid_proof, public_key):
        tampered = valid_proof.model_copy(update={"commitment": "z" * 64})
        assert verify_commitment(tampered, public_key) is False

    def test_mismatched_predicate_hash_rejected(self, valid_proof, public_key):
        """
        If predicate_hash doesn't match the actual results, it's structurally
        inconsistent and must be rejected.
        """
        tampered = valid_proof.model_copy(update={"predicate_hash": "a" * 64})
        assert verify_commitment(tampered, public_key) is False

    def test_consistent_proof_passes(self, valid_proof, public_key):
        """A freshly generated proof has internally consistent commitment + hash."""
        assert verify_commitment(valid_proof, public_key) is True


# ── Task 3.1.3 — verify_predicate_results ─────────────────────────────────────

class TestVerifyPredicateResults:
    def test_matching_predicates_accepted(self, valid_proof, predicates):
        assert verify_predicate_results(valid_proof, predicates) is True

    def test_different_predicates_rejected(self, valid_proof):
        """
        Core substitution attack prevention:
        A wallet cannot present predicates different from what was requested.
        """
        attacker_preds = [
            {"credential_type": "income", "operator": "gte", "value": 1000}  # lowered threshold
        ]
        assert verify_predicate_results(valid_proof, attacker_preds) is False

    def test_extra_predicate_rejected(self, valid_proof, predicates):
        """Adding an extra predicate to the original list must fail."""
        extra = predicates + [
            {"credential_type": "kyc", "operator": "eq", "value": True}
        ]
        assert verify_predicate_results(valid_proof, extra) is False

    def test_reordered_predicates_rejected(self, valid_proof, predicates):
        """
        Predicate order is part of the canonical hash.
        A wallet cannot reorder predicates to avoid failing ones.
        """
        reordered = list(reversed(predicates))
        # Only fails if there are >=2 predicates and they hash differently reordered
        if len(predicates) >= 2:
            assert verify_predicate_results(valid_proof, reordered) is False

    def test_empty_predicates_rejected(self, valid_proof):
        assert verify_predicate_results(valid_proof, []) is False


# ── Task 3.1.4 — verify_expiry ────────────────────────────────────────────────

class TestVerifyExpiry:
    def test_fresh_proof_not_expired(self, valid_proof):
        assert verify_expiry(valid_proof) is True

    def test_expired_proof_rejected(self):
        now = datetime.now(timezone.utc)
        past = now - timedelta(seconds=1)
        expired_proof = ZKProofPayload(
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
        assert verify_expiry(expired_proof) is False

    def test_long_ttl_not_expired(self, private_key, vc_bundle, predicates):
        proof = generate_proof(
            vc_bundle, predicates, "session-long", private_key, ttl_hours=8760
        )
        assert verify_expiry(proof) is True


# ── Task 3.1.5 — verify_zkp_payload ──────────────────────────────────────────

class TestVerifyZkpPayload:
    def test_happy_path_returns_receipt(self, valid_proof, public_key, predicates):
        receipt = verify_zkp_payload(valid_proof, public_key, predicates)
        assert isinstance(receipt, VerificationReceipt)

    def test_happy_path_overall_true(self, valid_proof, public_key, predicates):
        receipt = verify_zkp_payload(valid_proof, public_key, predicates)
        assert receipt.overall_result is True

    def test_happy_path_predicate_count(self, valid_proof, public_key, predicates):
        receipt = verify_zkp_payload(valid_proof, public_key, predicates)
        assert len(receipt.predicate_results) == len(predicates)

    def test_happy_path_session_id_preserved(self, valid_proof, public_key, predicates):
        receipt = verify_zkp_payload(valid_proof, public_key, predicates)
        assert receipt.session_id == valid_proof.session_id

    def test_happy_path_expiry_preserved(self, valid_proof, public_key, predicates):
        receipt = verify_zkp_payload(valid_proof, public_key, predicates)
        assert receipt.proof_expires_at == valid_proof.expires_at

    def test_wrong_public_key_overall_false(self, valid_proof, predicates):
        """Wrong public key → signature check fails → overall_result False."""
        wrong_pub = Ed25519PrivateKey.generate().public_key()
        receipt = verify_zkp_payload(valid_proof, wrong_pub, predicates)
        assert receipt.overall_result is False

    def test_tampered_predicates_overall_false(self, valid_proof, public_key):
        """Mismatched original predicates → predicate check fails → overall False."""
        wrong_preds = [
            {"credential_type": "income", "operator": "gte", "value": 1}
        ]
        receipt = verify_zkp_payload(valid_proof, public_key, wrong_preds)
        assert receipt.overall_result is False

    def test_expired_proof_overall_false(self, public_key, predicates):
        """Expired proof → expiry check fails → overall False."""
        now = datetime.now(timezone.utc)
        past = now - timedelta(seconds=1)
        proof = ZKProofPayload(
            session_id="exp-session",
            predicate_hash=compute_predicate_hash(predicates),
            commitment="b" * 64,
            proof_signature="c" * 128,
            predicate_results=[
                PredicateResult(
                    credential_type=p["credential_type"],
                    operator=p["operator"],
                    threshold=p["value"],
                    satisfied=True,
                )
                for p in predicates
            ],
            nonce="d" * 64,
            issued_at=past - timedelta(hours=1),
            expires_at=past,
            vc_id="https://example.com/creds/exp",
        )
        receipt = verify_zkp_payload(proof, public_key, predicates)
        assert receipt.overall_result is False

    def test_always_returns_receipt_never_raises(self, public_key, predicates):
        """
        verify_zkp_payload must never raise — it always returns a receipt.
        A deliberately malformed proof (wrong commitment length) must still
        produce a receipt with overall_result=False.
        """
        now = datetime.now(timezone.utc)
        bad_proof = ZKProofPayload(
            session_id="bad-session",
            predicate_hash="a" * 64,
            commitment="SHORT",        # wrong — triggers commitment failure
            proof_signature="z" * 128, # invalid hex — triggers signature failure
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
            vc_id="https://example.com/creds/bad",
        )
        receipt = verify_zkp_payload(bad_proof, public_key, predicates)
        assert isinstance(receipt, VerificationReceipt)
        assert receipt.overall_result is False

    def test_failing_predicate_overall_false(self, private_key, vc_bundle):
        """
        Proof where a worker genuinely fails a threshold should produce
        overall_result=False (the amber failure state shown in the dashboard).
        """
        # Require credit score >= 800, but worker has 720
        failing_preds = [
            {"credential_type": "credit_score", "operator": "gte", "value": 800},
        ]
        proof = generate_proof(vc_bundle, failing_preds, "session-fail", private_key)
        pub = private_key.public_key()
        receipt = verify_zkp_payload(proof, pub, failing_preds)
        assert receipt.overall_result is False
        assert receipt.predicate_results[0].satisfied is False

    def test_receipt_proof_hash_display(self, valid_proof, public_key, predicates):
        receipt = verify_zkp_payload(valid_proof, public_key, predicates)
        assert len(receipt.proof_hash_display) == 12
        assert receipt.proof_hash_display == receipt.proof_signature[:12]


# ── Phase 4 — restricted_predicates on proof + receipt ────────────────────────


class TestPhase4RestrictedPredicates:
    def test_partial_proof_restricted_income(
        self, private_key, vc_bundle, predicates
    ):
        """Worker withholds income; proof covers platform_rating only."""
        proof = generate_proof(
            vc_bundle,
            predicates,
            "session-partial-001",
            private_key,
            restricted_predicates=["income"],
        )
        assert proof.restricted_predicates == ["income"]
        assert len(proof.predicate_results) == 1
        assert proof.predicate_results[0].credential_type == "platform_rating"

        pub = private_key.public_key()
        receipt = verify_zkp_payload(proof, pub, predicates)

        assert receipt.has_restrictions is True
        assert receipt.all_predicates_resolved is False
        assert "income" in receipt.restriction_notice.lower()
        assert len(receipt.predicate_results) == 2
        restricted_rows = [r for r in receipt.predicate_results if r.status == "RESTRICTED"]
        assert len(restricted_rows) == 1
        assert restricted_rows[0].satisfied is None
        assert restricted_rows[0].credential_type == "income"
        assert receipt.overall_result is True

    def test_restricted_does_not_fail_overall_when_allowed_pass(
        self, private_key, vc_bundle, predicates
    ):
        proof = generate_proof(
            vc_bundle,
            predicates,
            "session-partial-002",
            private_key,
            restricted_predicates=["income"],
        )
        pub = private_key.public_key()
        receipt = verify_zkp_payload(proof, pub, predicates)
        assert receipt.overall_result is True


# ── Task 3.2.2 + 3.2.3 — SessionManager ──────────────────────────────────────

class TestSessionManagerExtensions:
    def setup_method(self):
        # Fresh manager per test
        self.mgr = SessionManager()

    def test_store_and_retrieve_predicates(self):
        preds = [{"credential_type": "income", "operator": "gte", "value": 20000}]
        self.mgr.store_predicates("sess-001", preds)
        assert self.mgr.get_predicates("sess-001") == preds

    def test_get_predicates_unknown_session_returns_none(self):
        assert self.mgr.get_predicates("nonexistent-session") is None

    def test_predicates_overwrite(self):
        """Storing predicates twice for the same session replaces them."""
        self.mgr.store_predicates("sess-001", [{"credential_type": "income", "operator": "gte", "value": 20000}])
        new_preds = [{"credential_type": "kyc", "operator": "eq", "value": True}]
        self.mgr.store_predicates("sess-001", new_preds)
        assert self.mgr.get_predicates("sess-001") == new_preds

    def test_register_and_retrieve_vc_public_key(self):
        pub_hex = Ed25519PrivateKey.generate().public_key().public_bytes(
            Encoding.Raw, PublicFormat.Raw
        ).hex()
        self.mgr.register_vc_public_key("vc-001", pub_hex)
        assert self.mgr.get_vc_public_key("vc-001") == pub_hex

    def test_get_vc_public_key_unknown_returns_none(self):
        assert self.mgr.get_vc_public_key("nonexistent-vc") is None

    def test_different_sessions_isolated(self):
        """Predicate stores for different sessions must not bleed into each other."""
        preds_a = [{"credential_type": "income", "operator": "gte", "value": 20000}]
        preds_b = [{"credential_type": "kyc", "operator": "eq", "value": True}]
        self.mgr.store_predicates("sess-a", preds_a)
        self.mgr.store_predicates("sess-b", preds_b)
        assert self.mgr.get_predicates("sess-a") == preds_a
        assert self.mgr.get_predicates("sess-b") == preds_b


# ── public_key_from_hex round-trip ────────────────────────────────────────────

class TestPublicKeyFromHex:
    def test_round_trip(self, private_key):
        pub = private_key.public_key()
        hex_bytes = pub.public_bytes(Encoding.Raw, PublicFormat.Raw).hex()
        recovered = public_key_from_hex(hex_bytes)
        # Verify a signature with the recovered key to confirm it's the same key
        sig = private_key.sign(b"test message")
        recovered.verify(sig, b"test message")  # should not raise

    def test_wrong_hex_raises(self):
        with pytest.raises(Exception):
            public_key_from_hex("not_hex_at_all")

    def test_wrong_length_raises(self):
        with pytest.raises(Exception):
            public_key_from_hex("deadbeef")  # too short for Ed25519 public key
