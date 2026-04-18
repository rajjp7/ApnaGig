import random
import string
from datetime import datetime, timezone, timedelta
from app.config import settings


def generate_otp(length: int = 6) -> str:
    return ''.join(random.choices(string.digits, k=length))


def send_otp(phone_number: str, otp: str) -> bool:
    """
    Sends OTP via Twilio SMS.
    In demo mode (APP_ENV=demo), just prints to console.
    """
    if settings.APP_ENV in ("development", "demo"):
        print(f"\n{'='*40}")
        print(f"[DEMO OTP] Phone: {phone_number}")
        print(f"[DEMO OTP] Code: {otp}")
        print(f"{'='*40}\n")
        return True
    
    try:
        from twilio.rest import Client
        client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        client.messages.create(
            body=f"Your GigWallet verification code: {otp}. Valid for 10 minutes.",
            from_=settings.TWILIO_PHONE_NUMBER,
            to=phone_number
        )
        return True
    except Exception as e:
        print(f"SMS failed: {e}")
        return False


def otp_expiry() -> datetime:
    return datetime.now(timezone.utc) + timedelta(minutes=10)
