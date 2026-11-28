"""Health endpoint contract tests."""

import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import create_app


@pytest.fixture(autouse=True)
def _clear_settings_cache():
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


def test_health_reports_ok_without_providers(monkeypatch):
    for var in (
        "STT_PROVIDER",
        "STT_API_KEY",
        "ANALYSIS_PROVIDER",
        "LLM_API_KEY",
        "SUPABASE_URL",
        "SUPABASE_ANON_KEY",
    ):
        monkeypatch.delenv(var, raising=False)

    with TestClient(create_app()) as client:
        response = client.get("/api/v1/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["version"]
    assert body["providers"] == {
        "stt": "missing",
        "analysis": "missing",
        "supabase": "missing",
    }


def test_health_reports_configured_providers(monkeypatch):
    monkeypatch.setenv("STT_PROVIDER", "test-provider")
    monkeypatch.setenv("STT_API_KEY", "secret-stt-value")
    monkeypatch.setenv("ANALYSIS_PROVIDER", "llm")
    monkeypatch.setenv("LLM_API_KEY", "secret-llm-value")
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "anon-key")

    with TestClient(create_app()) as client:
        response = client.get("/api/v1/health")

    body = response.json()
    assert body["providers"] == {
        "stt": "configured",
        "analysis": "configured",
        "supabase": "configured",
    }
    # A provider key must never be echoed back to a client.
    assert "secret-stt-value" not in response.text
    assert "secret-llm-value" not in response.text
    assert "anon-key" not in response.text


def test_health_allows_the_documented_local_frontend_origin(monkeypatch):
    monkeypatch.delenv("CORS_ALLOW_ORIGINS", raising=False)

    with TestClient(create_app()) as client:
        response = client.get(
            "/api/v1/health",
            headers={"Origin": "http://localhost:5173"},
        )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"
