import os
import json
import hashlib
import base64
from cryptography.hazmat.primitives.kdf.scrypt import Scrypt
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def hash_phone(phone_number: str) -> str:
    """
    One-way hash of phone number for DB storage.
    We never store the raw phone number server-side.
    """
    return hashlib.sha256(
        f"gigwallet_phone_v1_{phone_number}".encode()
    ).hexdigest()


def derive_key_from_pin(phone_number: str, pin: str, salt: bytes) -> bytes:
    """
    Derives AES-256 key from phone + PIN using Scrypt KDF.
    This happens CLIENT-SIDE in real implementation.
    Shown here for backend demo/testing purposes.
    
    Parameters chosen for security vs mobile performance balance.
    """
    kdf = Scrypt(
        salt=salt,
        length=32,        # 256-bit key
        n=2**14,          # CPU cost (lower for mobile, raise for production)
        r=8,              # Memory cost
        p=1               # Parallelization
    )
    material = f"{phone_number}:{pin}".encode()
    return kdf.derive(material)


def encrypt_vcs(vcs: list[dict], aes_key: bytes) -> tuple[bytes, bytes]:
    """
    Encrypts list of VCs using AES-256-GCM.
    Returns (ciphertext, nonce) — both needed for decryption.
    
    AES-GCM provides both encryption AND integrity (AEAD).
    Any tampering with the ciphertext will cause decryption to fail.
    """
    nonce = os.urandom(12)  # 96-bit nonce — never reuse with same key
    aesgcm = AESGCM(aes_key)
    
    plaintext = json.dumps(vcs, separators=(',', ':')).encode()
    ciphertext = aesgcm.encrypt(nonce, plaintext, associated_data=None)
    
    # Store nonce prepended to ciphertext for convenience
    return nonce + ciphertext


def decrypt_vcs(encrypted_blob: bytes, aes_key: bytes) -> list[dict]:
    """
    Decrypts the blob back to list of VCs.
    Raises exception if key is wrong or data is tampered.
    """
    nonce = encrypted_blob[:12]
    ciphertext = encrypted_blob[12:]
    
    aesgcm = AESGCM(aes_key)
    plaintext = aesgcm.decrypt(nonce, ciphertext, associated_data=None)
    return json.loads(plaintext.decode())


def generate_salt() -> bytes:
    return os.urandom(32)  # 256-bit random salt


def hash_otp(otp: str) -> str:
    """SHA256 hash OTP before storing — sufficient for short-lived codes."""
    return hashlib.sha256(f"gigwallet_otp_{otp}".encode()).hexdigest()


def verify_otp_hash(otp: str, otp_hash: str) -> bool:
    return hash_otp(otp) == otp_hash