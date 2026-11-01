import base64
import json
import hashlib
from datetime import datetime, timezone
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
from app.config import settings
import uuid


def _load_private_key() -> Ed25519PrivateKey:
    raw = base64.b64decode(settings.ED25519_PRIVATE_KEY_B64)
    return Ed25519PrivateKey.from_private_bytes(raw)


def _get_public_key_multibase() -> str:
    """Returns public key in multibase (z-prefix = base58btc) for DID document."""
    private_key = _load_private_key()
    pub_bytes = private_key.public_key().public_bytes(Encoding.Raw, PublicFormat.Raw)
    # z prefix = base58btc in multibase
    import base58
    return "z" + base58.b58encode(pub_bytes).decode()


def sign_vc(credential_subject: dict, worker_did: str) -> dict:
    """
    Creates a W3C-compliant Verifiable Credential.
    Signs the document with Ed25519.
    Returns the complete signed VC as a dict.
    """
    private_key = _load_private_key()
    
    now = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    vc_id = f"https://yourproject.com/credentials/{uuid.uuid4()}"

    # Build the unsigned VC
    vc = {
        "@context": [
            "https://www.w3.org/2018/credentials/v1",
            "https://w3id.org/security/suites/ed25519-2020/v1",
            "https://yourproject.com/contexts/gigworker/v1"  # your custom context
        ],
        "id": vc_id,
        "type": ["VerifiableCredential", "GigWorkerReputationCredential"],
        "issuer": settings.ISSUER_DID,
        "issuanceDate": now,
        "expirationDate": _add_months(now, 3),  # 3-month validity
        "credentialStatus": {
            "id": f"https://yourproject.com/status/{uuid.uuid4()}",
            "type": "RevocationList2020Status",
            "revocationListIndex": "42",
            "revocationListCredential": "https://yourproject.com/revocation/list/1"
        },
        "credentialSubject": {
            "id": worker_did,
            **credential_subject
        }
    }

    # Create proof — sign canonical JSON representation
    # For hackathon: sign SHA256 of sorted JSON
    canonical = json.dumps(vc, sort_keys=True, separators=(',', ':')).encode()
    doc_hash = hashlib.sha256(canonical).digest()
    signature = private_key.sign(doc_hash)
    proof_value = "z" + base64.b64encode(signature).decode()

    vc["proof"] = {
        "type": "Ed25519Signature2020",
        "created": now,
        "proofPurpose": "assertionMethod",
        "verificationMethod": f"{settings.ISSUER_DID}#keys-1",
        "proofValue": proof_value
    }

    return vc


def verify_vc(vc: dict) -> bool:
    """Verify a VC's signature — used by bank/recruiter verification endpoint."""
    proof = vc.get("proof")
    if not proof or not isinstance(proof, dict) or "proofValue" not in proof:
        return False
    try:
        vc_copy = {k: v for k, v in vc.items() if k != "proof"}
        canonical = json.dumps(vc_copy, sort_keys=True, separators=(',', ':')).encode()
        doc_hash = hashlib.sha256(canonical).digest()

        proof_val = proof["proofValue"]
        b64_val = proof_val[1:] if proof_val.startswith("z") else proof_val
        sig_bytes = base64.b64decode(b64_val)
        
        private_key = _load_private_key()
        pub_key = private_key.public_key()
        pub_key.verify(sig_bytes, doc_hash)
        return True
    except Exception:
        return False



def _add_months(iso_date: str, months: int) -> str:
    from dateutil.relativedelta import relativedelta
    dt = datetime.fromisoformat(iso_date.replace("Z", "+00:00"))
    return (dt + relativedelta(months=months)).isoformat().replace("+00:00", "Z")
