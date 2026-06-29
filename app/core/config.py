from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "local"
    app_name: str = "Compliance Document Review Platform"
    api_host: str = "0.0.0.0"
    api_port: int = 8000

    database_url: str = "postgresql+asyncpg://compliance:compliance@postgres:5432/compliance"
    redis_url: str = "redis://redis:6379/0"
    qdrant_url: str = "http://vector-db:6333"
    qdrant_collection: str = "document_chunks"

    openai_api_key: str = "replace-me"
    upload_dir: Path = Field(default=Path("/app/storage/uploads"))
    max_upload_mb: int = 25


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
