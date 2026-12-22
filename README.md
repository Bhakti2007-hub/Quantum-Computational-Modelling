# Quantum Computational Modelling of Frustrated Magnetic Materials and Spin Systems

An independent academic research and engineering platform for investigating magnetic spin systems, geometric frustration, Ising and Heisenberg Hamiltonians, classical statistical mechanics, and local quantum-simulation approaches.

> **Current Build Status:** **Phase 1 — Foundation and Design**
> Interactive 3D lattice preview, Forest Voltage design system, all 9 module workspaces, FastAPI health/metadata/configuration-validation API, and Phase 1 tests are implemented. Backend physics solvers, Monte Carlo/annealing engines, VQE integration, and SQLite persistence are scheduled for Phases 2–5.

## 1. Visual Identity — Forest Voltage

| Token | Hex | Role |
|---|---|---|
| Forest Black | `#111A13` | Primary laboratory background |
| Secondary Background | `#19231B` | Sidebar and sunken panels |
| Elevated Surface | `#202D22` | Cards and control surfaces |
| Deep Forest | `#24432B` | Active states and instrument panels |
| Computational Green | `#75B843` | Satisfied bonds and primary accents |
| Electric Lime | `#C8E84A` | Highlights, active indicators, telemetry |
| Research Orange | `#EF8738` | Energy emphasis, frustrated/competing bonds |
| Light Surface | `#F0F3E9` | High-contrast documentation accents |
| Main Text | `#E8EDE2` | Primary foreground typography |
| Muted Text | `#9EAC9B` | Secondary labels and captions |
| Borders | `#354637` | Hairline structural grid borders |

## 2. Scientific Motivation & Models

- **Ising Model:** `H = −J ∑⟨i,j⟩ sᵢsⱼ − h ∑ᵢ sᵢ` (`sᵢ ∈ {−1, +1}`; `J > 0` FM, `J < 0` AFM)
- **Classical Heisenberg Model:** `H = J ∑⟨i,j⟩ Sᵢ · Sⱼ` (`|Sᵢ| = 1`; `J > 0` AFM, `J < 0` FM)
- **Lattice Geometries:** Square (`z = 4`), Triangular (`z = 6`), Kagome (`z = 4`, 3-site basis), Honeycomb (`z = 3`, 2-site basis)

No quantum hardware is connected in Phase 1, and no claim of quantum advantage or novel material discovery is made.

## 3. Repository Structure

```text
.
├── frontend/                  # React + TypeScript + Vite + Tailwind + Three.js/R3F
│   ├── src/components/        # layout, lattice (SpinLattice3D), shared UI
│   ├── src/hooks/             # LabContext (shared config + live backend telemetry)
│   ├── src/pages/             # All 9 application pages
│   ├── src/services/          # Typed FastAPI client
│   ├── src/types/             # Shared TypeScript definitions
│   └── src/utils/             # Deterministic 4-lattice 3D geometry generator
├── backend/                   # Python + FastAPI + Pydantic + NumPy
│   ├── app/api/               # /api/health, /api/system/status, /api/system/validate-config
│   ├── app/core/              # Settings, model/lattice registries, phase matrix
│   ├── app/schemas/           # Pydantic schemas
│   ├── app/models|services|simulations|quantum|storage/  # Reserved for Phases 2-5
│   ├── tests/                 # Phase 1 pytest API tests
│   └── requirements.txt
├── docs/
│   ├── architecture.md
│   ├── scientific-methodology.md
│   └── screenshots/           # Populate with actual screenshots after running
├── .env.example
├── .gitignore
└── README.md
```

## 4. Running Locally (Windows PowerShell)

### Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`

### Frontend (Vite + React)

Open a second PowerShell terminal:

```powershell
cd frontend
npm install
npm run dev
```

Application URL: `http://127.0.0.1:5173`

## 5. Testing (Phase 1)

```powershell
# Backend API tests
cd backend
.\.venv\Scripts\Activate.ps1
pytest

# Frontend typecheck & production build
cd frontend
npm run typecheck
npm run build
```

## 6. API Endpoints (Phase 1)

- `GET /` — Service banner
- `GET /api/health` — Health status, uptime, Python/NumPy/SciPy/SQLAlchemy/Qiskit availability
- `GET /api/system/status` — Model registry, lattice registry, phase matrix
- `GET /api/models` — Supported Hamiltonian definitions & sign conventions
- `GET /api/lattices/metadata` — Supported lattice topology metadata
- `POST /api/system/validate-config` — Validates model, geometry, dimensions, `J`, `h`, `T`, boundary conditions

## 7. Screenshots

Screenshots will be placed in `docs/screenshots/` once captured from a live running instance. No placeholder or fabricated images are committed.

## 8. Research References

- Nature Reviews Materials — https://www.nature.com/natrevmats/
- APS Physical Review — https://journals.aps.org/
- IBM Quantum Learning — https://quantum.cloud.ibm.com/learning
- Qiskit Documentation — https://docs.quantum.ibm.com/
- arXiv — https://arxiv.org/

## 9. Limitations & Roadmap

- Phase 1 computes only geometry preview coordinates and single-plaquette Ising bond arithmetic; full backend Hamiltonian/energy/magnetization solvers begin in **Phase 2**.
- Classical Monte Carlo & Simulated Annealing begin in **Phase 3**.
- Optional Qiskit local VQE simulation begins in **Phase 4**.
- SQLite persistence, archive comparisons, and export begin in **Phase 5**.

## 10. Author

Independent academic research and engineering project. Not an official collaboration with any university, laboratory, or research organization.
