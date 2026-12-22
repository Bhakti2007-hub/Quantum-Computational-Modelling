import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Archive,
  ArrowRight,
  BookOpen,
  Cpu,
  Hexagon,
  LineChart,
  RefreshCw,
  Server,
  Sigma,
  TriangleAlert,
} from 'lucide-react';
import { SpinLattice3D } from '../components/lattice/SpinLattice3D';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLab } from '../hooks/useLabContext';
import { generateLatticePreview } from '../utils/latticeGenerator';

const MODULE_LINKS = [
  {
    to: '/observatory',
    title: 'Spin Lattice Observatory',
    phase: 'Phase 1',
    desc: 'Interactive 3D Square, Triangular, Kagome, and Honeycomb lattices with site inspection.',
    icon: Hexagon,
    tone: 'lime' as const,
  },
  {
    to: '/hamiltonian',
    title: 'Hamiltonian Workbench',
    phase: 'Phase 1–2',
    desc: 'Ising & Heisenberg mathematical definitions, coupling controls, and backend validation.',
    icon: Sigma,
    tone: 'green' as const,
  },
  {
    to: '/frustration',
    title: 'Frustration Analysis',
    phase: 'Phase 1–2',
    desc: 'Competing bond geometry and single-plaquette triangular frustration explorer.',
    icon: TriangleAlert,
    tone: 'orange' as const,
  },
  {
    to: '/classical',
    title: 'Classical Simulation Lab',
    phase: 'Phase 3',
    desc: 'Metropolis Monte Carlo and simulated annealing workspace with seeded reproducibility.',
    icon: Activity,
    tone: 'muted' as const,
  },
  {
    to: '/quantum',
    title: 'Quantum Computing Lab',
    phase: 'Phase 4',
    desc: 'Qubit mapping, Pauli decomposition, parameterized circuit view, and VQE simulator plan.',
    icon: Cpu,
    tone: 'muted' as const,
  },
  {
    to: '/phase-diagram',
    title: 'Phase Diagram Explorer',
    phase: 'Phase 3',
    desc: 'Parameter sweep definitions for energy and magnetization versus temperature.',
    icon: LineChart,
    tone: 'muted' as const,
  },
  {
    to: '/archive',
    title: 'Experiment Archive',
    phase: 'Phase 5',
    desc: 'SQLite-backed experiment history, comparison, and export schema.',
    icon: Archive,
    tone: 'muted' as const,
  },
  {
    to: '/docs',
    title: 'Documentation & Notes',
    phase: 'Phase 1',
    desc: 'Mathematical background, sign conventions, computational limits, and references.',
    icon: BookOpen,
    tone: 'green' as const,
  },
];

export const CommandCenterPage: React.FC = () => {
  const { config, health, systemStatus, backendOnline, backendError, latencyMs, refreshBackend } =
    useLab();

  const previewLattice = useMemo(
    () => generateLatticePreview(config.geometry, 3, 3, config.preset, config.seed),
    [config.geometry, config.preset, config.seed],
  );

  const activeModelMeta = systemStatus?.supported_models.find((m) => m.id === config.model);

  return (
    <div className="space-y-6">
      {/* Hero / Scientific Mandate Strip */}
      <section className="lab-panel relative overflow-hidden rounded-lg p-5 lg:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="lime" label="Computational Spin Laboratory" dot />
              <StatusBadge tone="deep" label="Phase 1 — Foundation & Design" />
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink-main lg:text-3xl">
              Quantum Computational Modelling of Frustrated Magnetic Materials and Spin Systems
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              An independent academic research platform for investigating geometrically frustrated
              interaction networks, Ising and Heisenberg Hamiltonians, classical statistical
              mechanics, and variational quantum simulation formulations. Simulated outputs,
              analytical approximations, and runtime status are strictly separated.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
              to="/observatory"
              className="inline-flex items-center gap-2 rounded-md border border-voltage-lime/60 bg-forest-deep px-4 py-2 text-xs font-semibold text-voltage-lime transition-colors hover:bg-voltage-green/25"
            >
              Open Spin Observatory
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/hamiltonian"
              className="inline-flex items-center gap-2 rounded-md border border-forest-border bg-forest-secondary px-4 py-2 text-xs font-medium text-ink-main transition-colors hover:border-voltage-green/60 hover:text-voltage-lime"
            >
              Configure Hamiltonian
            </Link>
          </div>
        </div>
      </section>

      {/* Primary Telemetry Row */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="lab-panel rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Backend Service
            </span>
            <Server className="h-4 w-4 text-voltage-green" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-display text-lg font-semibold text-ink-main">
              {backendOnline ? 'Online' : 'Unreachable'}
            </span>
            <span className="font-mono text-xs text-voltage-lime tabular-nums">
              {latencyMs !== null && backendOnline ? `${latencyMs} ms` : '—'}
            </span>
          </div>
          <p className="mt-1 truncate font-mono text-[11px] text-ink-muted">
            {health
              ? `Python ${health.dependencies.python_version} · NumPy ${health.dependencies.numpy ? 'OK' : 'Missing'}`
              : backendError ?? 'Start FastAPI on port 8000'}
          </p>
        </div>

        <div className="lab-panel rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Active Physical Model
            </span>
            <Sigma className="h-4 w-4 text-voltage-orange" />
          </div>
          <div className="mt-2 font-display text-lg font-semibold capitalize text-ink-main">
            {config.model} Model
          </div>
          <p className="mt-1 truncate font-mono text-[11px] text-voltage-orange">
            {activeModelMeta?.equation ??
              (config.model === 'ising'
                ? 'H = -J sum_{<i,j>} s_i s_j - h sum_i s_i'
                : 'H = J sum_{<i,j>} S_i . S_j')}
          </p>
        </div>

        <div className="lab-panel rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Lattice Configuration
            </span>
            <Hexagon className="h-4 w-4 text-voltage-lime" />
          </div>
          <div className="mt-2 font-display text-lg font-semibold capitalize text-ink-main">
            {config.geometry} ({config.nx}×{config.ny})
          </div>
          <p className="mt-1 font-mono text-[11px] text-ink-muted tabular-nums">
            J = {config.j_coupling.toFixed(2)} · h = {config.h_field.toFixed(2)} · T ={' '}
            {config.temperature.toFixed(2)}
          </p>
        </div>

        <div className="lab-panel rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Ground-State Energy
            </span>
            <Activity className="h-4 w-4 text-ink-muted" />
          </div>
          <div className="mt-2 font-mono text-lg font-semibold text-ink-muted tabular-nums">
            Pending Phase 2
          </div>
          <p className="mt-1 text-[11px] text-ink-muted">
            No fabricated values displayed prior to solver engine.
          </p>
        </div>
      </section>

      {/* Main Split: 3D Preview + System/Phase Telemetry */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="lab-panel flex flex-col rounded-lg p-4 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-ink-main">
                Active Lattice Geometry Preview
              </h3>
              <p className="text-xs text-ink-muted">
                Drag to rotate, scroll to zoom. Live preview mirrors selected geometry ({config.geometry}).
              </p>
            </div>
            <Link
              to="/observatory"
              className="font-mono text-[11px] text-voltage-lime hover:underline"
            >
              Expand Observatory →
            </Link>
          </div>
          <div className="h-[320px] w-full overflow-hidden rounded border border-forest-border">
            <SpinLattice3D
              lattice={previewLattice}
              model={config.model}
              jCoupling={config.j_coupling}
              selectedSiteId={null}
              highlightFrustration
              autoRotate
              compact
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
            <span>
              Preview sites: <strong className="text-ink-main">{previewLattice.sites.length}</strong>{' '}
              · Bonds: <strong className="text-ink-main">{previewLattice.bonds.length}</strong>
            </span>
            <span className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-voltage-green" /> Satisfied bond
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-voltage-orange" /> Competing bond
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Runtime Package Status */}
          <div className="lab-panel rounded-lg p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-ink-main">
                Runtime Environment Check
              </h3>
              <button
                type="button"
                onClick={() => void refreshBackend()}
                className="inline-flex items-center gap-1.5 rounded border border-forest-border px-2 py-1 font-mono text-[10px] text-ink-muted hover:border-voltage-green hover:text-voltage-lime"
              >
                <RefreshCw className="h-3 w-3" />
                Probe
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              {[
                { label: 'NumPy', ok: health?.dependencies.numpy },
                { label: 'SciPy (Ph 2–3)', ok: health?.dependencies.scipy },
                { label: 'SQLAlchemy (Ph 5)', ok: health?.dependencies.sqlalchemy },
                { label: 'Qiskit (Ph 4)', ok: health?.dependencies.qiskit },
              ].map((dep) => (
                <div
                  key={dep.label}
                  className="flex items-center justify-between rounded border border-forest-border bg-forest-secondary px-2.5 py-1.5"
                >
                  <span className="text-ink-muted">{dep.label}</span>
                  <span className={dep.ok ? 'text-voltage-lime' : 'text-voltage-orange'}>
                    {health ? (dep.ok ? 'READY' : 'ABSENT') : '—'}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] leading-relaxed text-ink-muted">
              {systemStatus?.notice ??
                'Start the FastAPI backend to inspect live runtime capabilities and model registries.'}
            </p>
          </div>

          {/* Implementation Phase Roadmap */}
          <div className="lab-panel flex-1 rounded-lg p-4">
            <h3 className="mb-3 font-display text-sm font-semibold text-ink-main">
              Phased Engineering Roadmap
            </h3>
            <div className="space-y-2">
              {(
                systemStatus?.phases ?? [
                  { phase: 1, name: 'Foundation and Design', status: 'active', summary: '' },
                  { phase: 2, name: 'Scientific Computing Engine', status: 'planned', summary: '' },
                  { phase: 3, name: 'Classical Simulation Lab', status: 'planned', summary: '' },
                  { phase: 4, name: 'Quantum Computing Lab', status: 'planned', summary: '' },
                  { phase: 5, name: 'Persistence and Finalization', status: 'planned', summary: '' },
                ]
              ).map((phase) => (
                <div
                  key={phase.phase}
                  className={`flex items-center justify-between rounded border px-3 py-2 text-xs ${
                    phase.status === 'active'
                      ? 'border-voltage-green/60 bg-forest-deep/70 text-ink-main'
                      : 'border-forest-border bg-forest-secondary/60 text-ink-muted'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[10px] text-voltage-lime">P{phase.phase}</span>
                    <span className="font-medium">{phase.name}</span>
                  </div>
                  <StatusBadge
                    tone={phase.status === 'active' ? 'lime' : 'muted'}
                    label={phase.status}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Module Quick Access Grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-ink-muted">
            Laboratory Modules
          </h3>
          <span className="font-mono text-[11px] text-ink-muted">9 integrated workspaces</span>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {MODULE_LINKS.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="lab-panel group flex flex-col justify-between rounded-lg p-4 transition-colors hover:border-voltage-green/70"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4 text-voltage-green transition-colors group-hover:text-voltage-lime" />
                    <StatusBadge tone={mod.tone} label={mod.phase} />
                  </div>
                  <h4 className="mt-3 font-display text-sm font-semibold text-ink-main group-hover:text-voltage-lime">
                    {mod.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{mod.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Honest Experiment Archive Empty State */}
      <section className="lab-panel rounded-lg p-5">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-sm font-semibold text-ink-main">
              Recent Experiment History
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              No saved simulation runs yet. SQLite persistence and real experiment execution unlock
              in Phases 3–5.
            </p>
          </div>
          <Link
            to="/archive"
            className="rounded border border-forest-border px-3 py-1.5 font-mono text-[11px] text-ink-muted transition-colors hover:border-voltage-green hover:text-voltage-lime"
          >
            Inspect Archive Schema
          </Link>
        </div>
      </section>
    </div>
  );
};
