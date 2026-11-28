"""Kavach FastAPI application entrypoint."""

import logging
from contextlib import asynccontextmanager
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.health import router as health_router
from app.config import get_settings


def _configure_logging(level: str) -> None:
    logging.basicConfig(
        level=level.upper(),
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    logger = logging.getLogger("kavach.startup")
    logger.info("app_version=%s env=%s", settings.app_version, settings.app_env)
    # Provider presence only - never log key values.
    logger.info(
        "providers stt=%s analysis=%s supabase=%s",
        "configured" if settings.stt_configured else "missing",
        "configured" if settings.analysis_configured else "missing",
        "configured" if settings.supabase_configured else "missing",
    )
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    _configure_logging(settings.log_level)

    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Accept"],
    )

    app.include_router(health_router, prefix="/api/v1")

    return app


app = create_app()
