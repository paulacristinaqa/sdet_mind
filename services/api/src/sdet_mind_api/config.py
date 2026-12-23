from functools import lru_cache
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_prefix="SDET_MIND_",
        extra="ignore",
    )

    app_name: str = "SDET Mind API"
    environment: Literal["local", "test", "preview", "production"] = "local"
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"] = "INFO"
    database_url: SecretStr = SecretStr(
        "postgresql+asyncpg://sdet_mind:sdet_mind_local@localhost:5432/sdet_mind"
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()

