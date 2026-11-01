from pydantic_settings import BaseSettings
from pathlib import Path

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./gigwallet.db"
    ED25519_PRIVATE_KEY_B64: str = "hLpMacHSjgSkGpsi0qg4xUAr+Dk9h1DLr4HKbRUmvEg="
    ISSUER_DID: str = "did:key:z6MkqFL5T2p8jW9kE7Z1pXy4vN8mR2dK"
    JWT_SECRET_KEY: str = "apnagig-dev-super-secret-jwt-key-2026"
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_PHONE_NUMBER: str = ""
    APP_ENV: str = "development"
    TELEGRAM_TOKEN: str = "dev_telegram_token"

    class Config:
        env_file = str(Path(__file__).parent.parent / ".env")
        extra = "ignore"

settings = Settings()

