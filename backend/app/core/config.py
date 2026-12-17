"""Application configuration validated via Pydantic Settings."""

from functools import lru_cache
from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings for Project Andromeda backend."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "ANDROMEDA 30"
    app_version: str = "0.1.0"
    app_env: Literal["development", "test", "production"] = "development"
    debug: bool = False

    database_url: str = "sqlite+aiosqlite:///./andromeda_dev.db"

    jwt_secret_key: str = "dev-only-insecure-change-before-production-32bytes"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    data_encryption_key: str | None = None
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # Metaphor AI Provider Adapter configuration (strictly server-side)
    metaphor_default_provider: str = "metaphor-dev-stub"
    metaphor_openai_base_url: str | None = None
    metaphor_openai_api_key: str | None = None
    metaphor_model_name: str = "gpt-4o-mini"
    gemini_api_key: str | None = None
    gemini_model_name: str = "gemini-2.5-flash"

    @field_validator("access_token_expire_minutes")
    @classmethod
    def validate_token_ttl(cls, value: int) -> int:
        if value < 5 or value > 1440:
            raise ValueError("ACCESS_TOKEN_EXPIRE_MINUTES must be between 5 and 1440.")
        return value

    @model_validator(mode="after")
    def validate_production_secrets(self) -> "Settings":
        if self.app_env == "production":
            if (
                not self.jwt_secret_key
                or self.jwt_secret_key.startswith("dev-only")
                or len(self.jwt_secret_key) < 32
            ):
                raise ValueError(
                    "Production deployment requires a strong JWT_SECRET_KEY (>= 32 chars)."
                )
        return self


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
