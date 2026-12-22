"""FastAPI application entry point for the Spin Materials Laboratory backend."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.system import router as system_router
from app.core.config import get_settings


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Scientific computing API for Quantum Computational Modelling of "
            "Frustrated Magnetic Materials and Spin Systems. Currently serving Phase 1 "
            "foundation, health, metadata registries, and configuration validation."
        ),
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(system_router)

    @app.get("/", tags=["root"])
    def root() -> dict:
        return {
            "service": settings.app_name,
            "version": settings.app_version,
            "phase": settings.current_phase,
            "docs_url": "/docs",
            "health_url": "/api/health",
        }

    return app


app = create_app()
