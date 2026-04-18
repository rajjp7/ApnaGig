from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    ED25519_PRIVATE_KEY_B64: str
    ISSUER_DID: str
    JWT_SECRET_KEY: str
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_PHONE_NUMBER: str = ""
    APP_ENV: str = "development"
    TELEGRAM_TOKEN: str

    class Config:
        env_file = ".env"

settings = Settings()
