"""Phase 1 backend API tests."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_root_endpoint() -> None:
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["phase"] == 1
    assert data["health_url"] == "/api/health"


def test_health_endpoint() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["phase"] == 1
    assert "dependencies" in data
    assert "numpy" in data["dependencies"]
    assert "qiskit" in data["dependencies"]


def test_system_status_endpoint() -> None:
    response = client.get("/api/system/status")
    assert response.status_code == 200
    data = response.json()
    assert len(data["supported_models"]) == 2
    assert len(data["supported_lattices"]) == 4
    assert len(data["phases"]) == 5


def test_validate_config_frustrated_triangular_ising() -> None:
    response = client.post(
        "/api/system/validate-config",
        json={
            "model": "ising",
            "geometry": "triangular",
            "nx": 4,
            "ny": 4,
            "j_coupling": -1.0,
            "h_field": 0.0,
            "temperature": 1.2,
            "boundary": "open",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["estimated_site_count"] == 16
    assert data["frustration_expected"] is True


def test_validate_config_heisenberg_sign_convention() -> None:
    response = client.post(
        "/api/system/validate-config",
        json={
            "model": "heisenberg",
            "geometry": "kagome",
            "nx": 3,
            "ny": 3,
            "j_coupling": 1.0,
            "h_field": 0.5,
            "temperature": 1.0,
            "boundary": "periodic",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["estimated_site_count"] == 27
    assert data["frustration_expected"] is True
    assert any("Zeeman" in w for w in data["warnings"])


def test_validate_config_rejects_invalid_temperature() -> None:
    response = client.post(
        "/api/system/validate-config",
        json={
            "model": "ising",
            "geometry": "square",
            "nx": 4,
            "ny": 4,
            "j_coupling": 1.0,
            "h_field": 0.0,
            "temperature": -2.0,
            "boundary": "open",
        },
    )
    assert response.status_code == 422
