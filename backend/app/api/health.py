"""Health endpoint.

Reports only that the service is alive and whether real providers are
configured. It never reports a risk result and never returns a secret value.
"""

from fastapi import APIRouter

from app.config import get_settings

router = APIRouter(tags=["health"])


@router.get("/health")
def health() -> dict[str, object]:
    settings = get_settings()
    return {
        "status": "ok",
        "version": settings.app_version,
        "environment": settings.app_env,
        "providers": {
            "stt": "configured" if settings.stt_configured else "missing",
            "analysis": "configured" if settings.analysis_configured else "missing",
            "supabase": "configured" if settings.supabase_configured else "missing",
        },
    }
