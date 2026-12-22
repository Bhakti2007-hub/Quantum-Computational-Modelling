import React, { useEffect } from 'react';
import { CheckCircle2, RefreshCw, TriangleAlert } from 'lucide-react';
import { PhaseBanner } from '../components/shared/PhaseBanner';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLab } from '../hooks/useLabContext';
import type { BoundaryCondition, LatticeGeometry, ModelType } from '../types/lab';

export const HamiltonianPage: React.FC = () => {
  const {
    config,
    updateConfig,
    lastValidation,
    validating,
    validationError,
    runConfigValidation,
    backendOnline,
  } = useLab();

  // Trigger backend validation on mount when online
  useEffect(() => {
    if (backendOnline && !lastValidation && !validating) {
      void runConfigValidation();
    }
  }, [backendOnline, lastValidation, validating, runConfigValidation]);

  const parameterGlossary = [
    {
      symbol: 'J',
      title: 'Exchange Interaction',
      text: 'Sets energy cost of parallel vs antiparallel neighbors. Watch sign conventions carefully: Ising uses −J Σ sᵢsⱼ while Heisenberg here uses +J Σ Sᵢ·Sⱼ.',
    },
    {
      symbol: 'h',
      title: 'External Magnetic Field',
      text: 'Longitudinal Zeeman field favoring spin alignment with the +z/+y quantization axis in the Ising model.',
    },
    {
      symbol: 'T',
      title: 'Temperature (kB = 1)',
      text: 'Controls thermal fluctuations relative to exchange coupling |J|. Units are dimensionless reduced energy.',
    },
    {
      symbol: 'BC',
      title: 'Boundary Conditions',
      text: 'Open boundaries leave edge sites under-coordinated; periodic boundaries wrap lattice edges onto a torus to reduce finite-size surface effects.',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-main">
            Hamiltonian Workbench
          </h2>
          <p className="text-xs text-ink-muted">
            Select a spin model, adjust physical parameters, and validate configurations against the
            FastAPI backend registry.
          </p>
        </div>
        <StatusBadge tone="deep" label="Dimensionless Units (kB = 1)" />
      </div>

      <PhaseBanner
        targetPhase={2}
        title="Backend Energy Calculation Pending (Phase 2)"
        description="Parameter definitions and live API validation are active now. Exact Hamiltonian evaluation, local bond energies, and magnetization calculations will be computed by the Python engine in Phase 2."
      />

      {/* Model Selector Cards */}
      <div className="grid gap-4 lg:grid-cols-2">
        {(
          [
            {
              id: 'ising' as ModelType,
              name: 'Ising Model',
              eq: 'H = −J ∑⟨i,j⟩ sᵢ sⱼ − h ∑ᵢ sᵢ',
              space: 'Discrete scalar spins sᵢ ∈ {−1, +1}',
              conv: 'J > 0: Ferromagnetic · J < 0: Antiferromagnetic · h > 0 favors sᵢ = +1',
            },
            {
              id: 'heisenberg' as ModelType,
              name: 'Classical Heisenberg Model',
              eq: 'H = J ∑⟨i,j⟩ Sᵢ · Sⱼ',
              space: 'Unit 3D vector spins Sᵢ ∈ S² (|Sᵢ| = 1)',
              conv: 'J > 0: Antiferromagnetic · J < 0: Ferromagnetic (note opposite sign vs Ising)',
            },
          ] as const
        ).map((m) => {
          const active = config.model === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => updateConfig({ model: m.id })}
              className={`lab-panel rounded-lg p-5 text-left transition-colors ${
                active ? 'border-voltage-lime/80 bg-forest-deep/65' : 'hover:border-voltage-green/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-ink-main">{m.name}</h3>
                <StatusBadge tone={active ? 'lime' : 'muted'} label={active ? 'Active' : 'Select'} />
              </div>
              <div className="mt-3 rounded border border-forest-border bg-forest-black px-3.5 py-2.5 font-mono text-sm text-voltage-orange sm:text-base">
                {m.eq}
              </div>
              <p className="mt-2.5 font-mono text-[11px] text-ink-main/90">{m.space}</p>
              <p className="mt-1 text-xs text-ink-muted">{m.conv}</p>
            </button>
          );
        })}
      </div>

      {/* Controls + Validation Result */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lab-panel space-y-4 rounded-lg p-5 lg:col-span-7">
          <h3 className="font-display text-sm font-semibold text-ink-main">
            Hamiltonian Parameter Controls
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] text-ink-muted">
                Lattice Geometry
              </label>
              <select
                value={config.geometry}
                onChange={(e) => updateConfig({ geometry: e.target.value as LatticeGeometry })}
                className="w-full rounded border border-forest-border bg-forest-secondary px-3 py-2 font-mono text-xs text-ink-main focus:border-voltage-lime focus:outline-none"
              >
                <option value="square">Square (z = 4)</option>
                <option value="triangular">Triangular (z = 6)</option>
                <option value="kagome">Kagome (z = 4, 3-site basis)</option>
                <option value="honeycomb">Honeycomb (z = 3, 2-site basis)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] text-ink-muted">
                Boundary Conditions
              </label>
              <select
                value={config.boundary}
                onChange={(e) => updateConfig({ boundary: e.target.value as BoundaryCondition })}
                className="w-full rounded border border-forest-border bg-forest-secondary px-3 py-2 font-mono text-xs text-ink-main focus:border-voltage-lime focus:outline-none"
              >
                <option value="open">Open Boundaries (OBC)</option>
                <option value="periodic">Periodic Boundaries (PBC)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex justify-between font-mono text-xs">
                <span className="text-ink-muted">Exchange Coupling J</span>
                <span className="text-voltage-orange tabular-nums">{config.j_coupling.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-5}
                max={5}
                step={0.1}
                value={config.j_coupling}
                onChange={(e) => updateConfig({ j_coupling: Number(e.target.value) })}
                className="lab-slider"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between font-mono text-xs">
                <span className="text-ink-muted">External Field h</span>
                <span
                  className={`tabular-nums ${config.model === 'heisenberg' ? 'text-ink-muted' : 'text-voltage-lime'}`}
                >
                  {config.h_field.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-5}
                max={5}
                step={0.1}
                disabled={config.model === 'heisenberg'}
                value={config.h_field}
                onChange={(e) => updateConfig({ h_field: Number(e.target.value) })}
                className="lab-slider disabled:opacity-40"
              />
              {config.model === 'heisenberg' && (
                <p className="mt-1 font-mono text-[10px] text-ink-muted">
                  Standard Heisenberg form H = J Σ Sᵢ·Sⱼ omits Zeeman term h.
                </p>
              )}
            </div>

            <div>
              <div className="mb-1 flex justify-between font-mono text-xs">
                <span className="text-ink-muted">Temperature T</span>
                <span className="text-voltage-lime tabular-nums">{config.temperature.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={10}
                step={0.05}
                value={config.temperature}
                onChange={(e) => updateConfig({ temperature: Number(e.target.value) })}
                className="lab-slider"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between font-mono text-xs">
                <span className="text-ink-muted">Lattice Size (Nx = Ny)</span>
                <span className="text-voltage-lime tabular-nums">
                  {config.nx} × {config.ny}
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={8}
                step={1}
                value={config.nx}
                onChange={(e) =>
                  updateConfig({ nx: Number(e.target.value), ny: Number(e.target.value) })
                }
                className="lab-slider"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-forest-border pt-4">
            <button
              type="button"
              disabled={validating}
              onClick={() => void runConfigValidation()}
              className="inline-flex items-center gap-2 rounded border border-voltage-lime/60 bg-forest-deep px-4 py-2 font-mono text-xs font-medium text-voltage-lime hover:bg-voltage-green/25 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${validating ? 'animate-spin' : ''}`} />
              {validating ? 'Validating...' : 'Validate Configuration'}
            </button>
            <span className="font-mono text-[11px] text-ink-muted">
              POST /api/system/validate-config
            </span>
          </div>
        </div>

        {/* Backend Validation Readout */}
        <div className="lab-panel flex flex-col justify-between rounded-lg p-5 lg:col-span-5">
          <div>
            <h3 className="font-display text-sm font-semibold text-ink-main">
              Backend Validation Readout
            </h3>
            {validationError ? (
              <div className="mt-3 rounded border border-voltage-orange/50 bg-forest-secondary p-3 font-mono text-xs text-voltage-orange">
                {validationError}
              </div>
            ) : lastValidation ? (
              <div className="mt-3 space-y-3 font-mono text-xs">
                <div className="flex items-center gap-2 text-voltage-lime">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Schema valid (Phase {lastValidation.phase})</span>
                </div>
                <div className="rounded border border-forest-border bg-forest-secondary p-3 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Estimated sites</span>
                    <span className="text-ink-main tabular-nums">
                      {lastValidation.estimated_site_count}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Geometric frustration</span>
                    <span
                      className={
                        lastValidation.frustration_expected
                          ? 'text-voltage-orange'
                          : 'text-voltage-green'
                      }
                    >
                      {lastValidation.frustration_expected ? 'EXPECTED' : 'UNFRUSTRATED'}
                    </span>
                  </div>
                  <div className="pt-1 text-[11px] text-ink-muted">
                    {lastValidation.interaction_regime}
                  </div>
                </div>
                {lastValidation.warnings.length > 0 && (
                  <div className="space-y-1.5">
                    {lastValidation.warnings.map((w, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 rounded border border-voltage-orange/40 bg-forest-secondary px-2.5 py-2 text-[11px] text-voltage-orange"
                      >
                        <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-[11px] leading-relaxed text-ink-muted">
                  {lastValidation.message}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-xs text-ink-muted">
                Click &ldquo;Validate Configuration&rdquo; to send parameters to FastAPI and inspect
                regime metadata and boundary warnings.
              </p>
            )}
          </div>

          <div className="mt-4 rounded border border-forest-border bg-forest-black px-3 py-2.5 font-mono text-[11px] text-ink-muted">
            Computed Energy E: <span className="text-ink-main">Awaiting Phase 2 solver</span>
          </div>
        </div>
      </div>

      {/* Parameter Glossary */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {parameterGlossary.map((item) => (
          <div key={item.symbol} className="lab-panel-sunken rounded-md p-3.5">
            <div className="flex items-center gap-2">
              <span className="rounded border border-voltage-green/40 bg-forest-deep px-1.5 py-0.5 font-mono text-[11px] text-voltage-lime">
                {item.symbol}
              </span>
              <span className="text-xs font-semibold text-ink-main">{item.title}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
