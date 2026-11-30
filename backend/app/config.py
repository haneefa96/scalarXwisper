"""Application settings loaded from environment variables only.

No secret is ever written to code, logs or API responses. Provider keys are
read here and reduced to booleans for the health endpoint, so an operator can
see whether a real provider is wired up without any value leaving the server.
"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Kavach API"
    app_version: str = "0.1.0"
    app_env: str = "development"
    log_level: str = "info"

    # Comma-separated list of browser origins allowed to call the API.
    cors_allow_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    stt_provider: str = "none"
    stt_api_key: str | None = None
    stt_model: str | None = None
    stt_base_url: str = "https://api.openai.com/v1"
    stt_timeout_seconds: float = 15.0
    max_audio_chunk_bytes: int = 256 * 1024

    analysis_provider: str = "rules"
    llm_base_url: str | None = None
    llm_model: str | None = None
    llm_api_key: str | None = None
    llm_reasoning_effort: str | None = None
    llm_timeout_seconds: float = 20.0

    supabase_url: str | None = None
    supabase_anon_key: str | None = None
    supabase_service_role_key: str | None = None

    alert_webhook_url: str | None = None
    alert_webhook_token: str | None = None

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_allow_origins.split(",") if origin.strip()]

    @property
    def stt_configured(self) -> bool:
        return self._has(self.stt_provider, self.stt_api_key)

    @property
    def analysis_configured(self) -> bool:
        return self._has(self.analysis_provider, self.llm_api_key)

    @property
    def supabase_configured(self) -> bool:
        return bool(self.supabase_url and self.supabase_anon_key)

    @property
    def alert_configured(self) -> bool:
        return bool(self.alert_webhook_url)

    @staticmethod
    def _has(provider: str | None, key: str | None) -> bool:
        return bool(provider) and provider.strip().lower() not in {"", "none"} and bool(key)


@lru_cache
def get_settings() -> Settings:
    return Settings()
