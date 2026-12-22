# Architecture — Quantum Computational Modelling of Frustrated Magnetic Materials

## High-Level Design

This platform separates user interface rendering, interactive 3D geometry preview, REST API orchestration, and computational physics modules into clean layers.

```text
React + TypeScript + Vite Frontend (port 5173)
  ├── Forest Voltage Design System (Tailwind CSS)
  ├── 9 Research Module Routes (React Router)
  ├── 3D Spin Lattice Observatory (Three.js / React Three Fiber / Drei)
  └── Typed API Client (services/api.ts)
           │
           │ HTTP / JSON (CORS + Vite /api dev proxy)
           ▼
FastAPI Backend (port 8000)
  ├── app/core/        Settings, model & lattice registries, phase matrix
  ├── app/schemas/     Pydantic v2 request/response contracts
  ├── app/api/         REST endpoints (/api/health, /api/system/*, /api/models, /api/lattices/metadata)
  ├── app/services/    (Phase 2+) Experiment orchestration
  ├── app/simulations/ (Phase 2-3) Lattice generation, Hamiltonians, Monte Carlo, annealing
  ├── app/quantum/     (Phase 4) Spin-to-qubit mapping, Pauli operators, VQE simulator
  └── app/storage/     (Phase 5) SQLAlchemy + SQLite experiment persistence
```

## Phase Status

- **Phase 1 (Active):** Project foundation, Forest Voltage design system, all 9 application module routes, interactive 3D lattice preview (Square, Triangular, Kagome, Honeycomb), FastAPI health/metadata/validation endpoints, Phase 1 pytest suite.
- **Phase 2 (Planned):** Backend lattice generator, Ising & Heisenberg energy calculations, magnetization, frustration analysis, unit tests.
- **Phase 3 (Planned):** Metropolis Monte Carlo, simulated annealing, convergence curves, parameter sweeps.
- **Phase 4 (Planned):** Qubit mapping, Pauli decomposition, parameterized circuit visualization, optional Qiskit VQE local simulator.
- **Phase 5 (Planned):** SQLite experiment archive, run comparison, export, full verification and screenshots.
