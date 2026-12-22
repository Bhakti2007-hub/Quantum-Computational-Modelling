"""Pydantic request and response schemas for Phase 1 API endpoints."""

from typing import Any, Dict, List, Literal

from pydantic import BaseModel, Field


LatticeGeometry = Literal["square", "triangular", "kagome", "honeycomb"]
ModelType = Literal["ising", "heisenberg"]
BoundaryCondition = Literal["open", "periodic"]


class DependencyAvailability(BaseModel):
    python_version: str
    numpy: bool
    scipy: bool
    sqlalchemy: bool
    qiskit: bool
    qiskit_aer: bool


class HealthResponse(BaseModel):
    status: Literal["ok"]
    service: str
    version: str
    phase: int
    environment: str
    uptime_seconds: float
    timestamp_utc: str
    dependencies: DependencyAvailability
    note: str


class SystemStatusResponse(BaseModel):
    app_name: str
    version: str
    current_phase: int
    supported_models: List[Dict[str, Any]]
    supported_lattices: List[Dict[str, Any]]
    phases: List[Dict[str, Any]]
    notice: str


class ConfigValidationRequest(BaseModel):
    model: ModelType = "ising"
    geometry: LatticeGeometry = "triangular"
    nx: int = Field(default=4, ge=2, le=8)
    ny: int = Field(default=4, ge=2, le=8)
    j_coupling: float = Field(default=-1.0, ge=-10.0, le=10.0)
    h_field: float = Field(default=0.0, ge=-10.0, le=10.0)
    temperature: float = Field(default=1.5, gt=0.0, le=20.0)
    boundary: BoundaryCondition = "open"


class ConfigValidationResponse(BaseModel):
    valid: bool
    phase: int
    normalized: ConfigValidationRequest
    estimated_site_count: int
    interaction_regime: str
    frustration_expected: bool
    warnings: List[str]
    message: str
