"""Phase 1 REST API routes: health, system metadata, and config validation."""

import importlib.util
import platform
import time
from datetime import datetime, timezone
from typing import Dict, List

from fastapi import APIRouter

from app.core.config import get_settings
from app.core.registry import LATTICE_REGISTRY, MODEL_REGISTRY, PHASE_MATRIX
from app.schemas.system import (
    ConfigValidationRequest,
    ConfigValidationResponse,
    DependencyAvailability,
    HealthResponse,
    SystemStatusResponse,
)

router = APIRouter(prefix="/api", tags=["system"])

_START_TIME = time.monotonic()

_LATTICE_MAP: Dict[str, dict] = {item["id"]: item for item in LATTICE_REGISTRY}


def _has_package(name: str) -> bool:
    return importlib.util.find_spec(name) is not None


@router.get("/health", response_model=HealthResponse)
def get_health() -> HealthResponse:
    """Return service health status and runtime scientific package availability."""
    settings = get_settings()
    deps = DependencyAvailability(
        python_version=platform.python_version(),
        numpy=_has_package("numpy"),
        scipy=_has_package("scipy"),
        sqlalchemy=_has_package("sqlalchemy"),
        qiskit=_has_package("qiskit"),
        qiskit_aer=_has_package("qiskit_aer"),
    )
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        phase=settings.current_phase,
        environment=settings.backend_env,
        uptime_seconds=round(time.monotonic() - _START_TIME, 2),
        timestamp_utc=datetime.now(timezone.utc).isoformat(),
        dependencies=deps,
        note="Phase 1 foundation active. Computational physics engines are scheduled for Phases 2-5.",
    )


@router.get("/system/status", response_model=SystemStatusResponse)
def get_system_status() -> SystemStatusResponse:
    """Return metadata registries for supported models, lattices, and development phases."""
    settings = get_settings()
    return SystemStatusResponse(
        app_name=settings.app_name,
        version=settings.app_version,
        current_phase=settings.current_phase,
        supported_models=MODEL_REGISTRY,
        supported_lattices=LATTICE_REGISTRY,
        phases=PHASE_MATRIX,
        notice="All physical simulations run locally; no external quantum hardware is connected in Phase 1.",
    )


@router.get("/models")
def list_models() -> dict:
    """Return supported Hamiltonian model definitions and sign conventions."""
    return {"models": MODEL_REGISTRY}


@router.get("/lattices/metadata")
def list_lattice_metadata() -> dict:
    """Return structural metadata for all supported lattice geometries."""
    return {"lattices": LATTICE_REGISTRY}


@router.post("/system/validate-config", response_model=ConfigValidationResponse)
def validate_config(payload: ConfigValidationRequest) -> ConfigValidationResponse:
    """Validate an experimental configuration payload without executing a simulation."""
    lattice = _LATTICE_MAP[payload.geometry]
    basis_count = int(lattice["basis_sites_per_cell"])
    site_count = payload.nx * payload.ny * basis_count
    warnings: List[str] = []

    if payload.nx > lattice["max_dim"] or payload.ny > lattice["max_dim"]:
        warnings.append(
            f"Requested dimension ({payload.nx}x{payload.ny}) exceeds recommended interactive limit "
            f"({lattice['max_dim']}x{lattice['max_dim']}) for {lattice['name']}."
        )

    if payload.model == "ising":
        if payload.j_coupling > 0:
            regime = "Ferromagnetic (J > 0, Ising H = -J sum s_i s_j - h sum s_i)"
            frustration_expected = False
        elif payload.j_coupling < 0:
            regime = "Antiferromagnetic (J < 0, Ising H = -J sum s_i s_j - h sum s_i)"
            frustration_expected = bool(lattice["geometrically_frustrated_afm"])
        else:
            regime = "Non-interacting paramagnetic limit (J = 0)"
            frustration_expected = False
    else:
        if payload.h_field != 0:
            warnings.append(
                "Heisenberg model schema is defined as H = J sum S_i . S_j without a Zeeman field term; h will be ignored unless extended."
            )
        if payload.j_coupling > 0:
            regime = "Antiferromagnetic (J > 0, Heisenberg H = J sum S_i . S_j)"
            frustration_expected = bool(lattice["geometrically_frustrated_afm"])
        elif payload.j_coupling < 0:
            regime = "Ferromagnetic (J < 0, Heisenberg H = J sum S_i . S_j)"
            frustration_expected = False
        else:
            regime = "Non-interacting paramagnetic limit (J = 0)"
            frustration_expected = False

    if site_count > 100:
        warnings.append(
            f"Estimated {site_count} sites may be slow for interactive 3D rendering and Phase 3 sweeps on modest hardware."
        )

    return ConfigValidationResponse(
        valid=True,
        phase=1,
        normalized=payload,
        estimated_site_count=site_count,
        interaction_regime=regime,
        frustration_expected=frustration_expected,
        warnings=warnings,
        message="Configuration validated by backend (Phase 1). No energy or simulation calculation was executed.",
    )
