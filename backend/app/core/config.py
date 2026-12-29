import os
from functools import lru_cache
from dotenv import load_dotenv

load_dotenv()


class Settings:
    APP_NAME: str = "ClientPilot AI API"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "")
    CLIENTPILOT_ACCESS_PASSWORD: str = os.getenv(
        "CLIENTPILOT_ACCESS_PASSWORD",
        ""
    )
    CLIENTPILOT_ACCESS_PASSWORD: str = os.getenv(
        "CLIENTPILOT_ACCESS_PASSWORD",
        ""
    )
    SECRET_KEY: str = os.getenv("SECRET_KEY", "")
    GMAIL_TOKEN_ENCRYPTION_KEY: str = os.getenv(
        "GMAIL_TOKEN_ENCRYPTION_KEY",
        ""
    )
    GOOGLE_REDIRECT_URI: str = os.getenv(
        "GOOGLE_REDIRECT_URI",
        "https://clientpilot-ai-production.up.railway.app/api/gmail/oauth/callback",
    )
    GOOGLE_CLIENT_ID: str = os.getenv("GOOGLE_CLIENT_ID", "")
    GOOGLE_CLIENT_SECRET: str = os.getenv("GOOGLE_CLIENT_SECRET", "")
    PROSPEO_API_KEY: str = os.getenv("PROSPEO_API_KEY", "")
    FIRECRAWL_API_KEY: str = os.getenv("FIRECRAWL_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv(
        "OPENAI_MODEL",
        "gpt-6-luna"
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()