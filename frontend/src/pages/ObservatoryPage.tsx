import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FlipVertical,
  Play,
  RefreshCw,
  RotateCcw,
  Shuffle,
  TriangleAlert,
} from 'lucide-react';
import { SpinLattice3D } from '../components/lattice/SpinLattice3D';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLab } from '../hooks/useLabContext';
import type { LatticeGeometry, SpinPreset, Vec3 } from '../types/lab';
import {
  anglesFromVec,
  dotVec3,
  generateLatticePreview,
  normalizeVec3,
  vecFromAngles,
} from '../utils/latticeGenerator';

const GEOMETRY_OPTIONS: Array<{
  id: LatticeGeometry;
  label: string;
  coord: string;
  frustrated: boolean;
}> = [
  { id: 'square', label: 'Square', coord: 'z = 4', frustrated: false },
  { id: 'triangular', label: 'Triangular', coord: 'z = 6', frustrated: true },
  { id: 'kagome', label: 'Kagome', coord: 'z = 4', frustrated: true },
  { id: 'honeycomb', label: 'Honeycomb', coord: 'z = 3', frustrated: false },
];

const PRESET_OPTIONS: Array<{ id: SpinPreset; label: string }> = [
  { id: 'antiferromagnetic', label: 'Antiferromagnetic' },
  { id: 'ferromagnetic', label: 'Ferromagnetic' },
  { id: 'coplanar_120', label: '120° Coplanar Preview' },
  { id: 'seeded_random', label: 'Seeded Random' },
];

export const ObservatoryPage: React.FC = () => {
  const {
    config,
    updateConfig,
    lastValidation,
    validating,
    validationError,
    runConfigValidation,
    latencyMs,
  } = useLab();

  const [showBonds, setShowBonds] = useState(true);
  const [highlightFrustration, setHighlightFrustration] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(0);
  const [spinOverrides, setSpinOverrides] = useState<Record<number, Vec3>>({});

  // Regenerate lattice whenever geometry, dimensions, preset, or seed change
  const baseLattice = useMemo(
    () =>
      generateLatticePreview(config.geometry, config.nx, config.ny, config.preset, config.seed),
    [config.geometry, config.nx, config.ny, config.preset, config.seed],
  );

  // Clear per-site manual overrides when topology or preset changes
  useEffect(() => {
    setSpinOverrides({});
    setSelectedSiteId(0);
  }, [config.geometry, config.nx, config.ny, config.preset, config.seed]);

  const lattice = useMemo(() => {
    const sites = baseLattice.sites.map((site) =>
      spinOverrides[site.id] ? { ...site, spin: spinOverrides[site.id] } : site,
    );
    return { ...baseLattice, sites };
  }, [baseLattice, spinOverrides]);

  const selectedSite = useMemo(
    () => (selectedSiteId !== null ? lattice.sites[selectedSiteId] ?? null : null),
    [lattice.sites, selectedSiteId],
  );

  const selectedAngles = selectedSite ? anglesFromVec(selectedSite.spin) : { thetaDeg: 0, phiDeg: 0 };

  const competingBondCount = useMemo(() => {
    if (Math.abs(config.j_coupling) < 1e-6) return 0;
    const wantsParallel = config.model === 'ising' ? config.j_coupling > 0 : config.j_coupling < 0;
    let count = 0;
    for (const bond of lattice.bonds) {
      const a = lattice.sites[bond.source];
      const b = lattice.sites[bond.target];
      if (!a || !b) continue;
      const dot = dotVec3(normalizeVec3(a.spin), normalizeVec3(b.spin));
      if (Math.abs(dot) < 0.05) continue;
      if (wantsParallel ? dot < 0 : dot > 0) count++;
    }
    return count;
  }, [lattice, config.model, config.j_coupling]);

  const handleFlipSelected = () => {
    if (!selectedSite) return;
    setSpinOverrides((prev) => ({
      ...prev,
      [selectedSite.id]: {
        x: -selectedSite.spin.x,
        y: -selectedSite.spin.y,
        z: -selectedSite.spin.z,
      },
    }));
  };

  const handleAngleChange = (thetaDeg: number, phiDeg: number) => {
    if (!selectedSite) return;
    setSpinOverrides((prev) => ({
      ...prev,
      [selectedSite.id]: vecFromAngles(thetaDeg, phiDeg),
    }));
  };

  const handleRegenerateSeed = () => {
    const nextSeed = Math.floor(Math.random() * 9999) + 1;
    updateConfig({ seed: nextSeed, preset: 'seeded_random' });
  };

  const maxDim = config.geometry === 'kagome' ? 5 : config.geometry === 'honeycomb' ? 5 : 6;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-main">
            Interactive 3D Spin Lattice Observatory
          </h2>
          <p className="text-xs text-ink-muted">
            Phase 1 geometry preview: click any atomic site to inspect coordinates, neighbor bonds,
            and rotate its spin vector in real time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone="lime" label={`${lattice.sites.length} Sites`} />
          <StatusBadge tone="deep" label={`${lattice.bonds.length} Bonds`} />
          <StatusBadge
            tone={competingBondCount > 0 ? 'orange' : 'green'}
            label={`${competingBondCount} Competing`}
          />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {/* Left Control Rail */}
        <div className="lab-panel space-y-4 rounded-lg p-4 xl:col-span-3">
          <div>
            <label className="mb-2 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Lattice Geometry
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {GEOMETRY_OPTIONS.map((opt) => {
                const active = config.geometry === opt.id;
                const safeNx = Math.min(config.nx, opt.id === 'kagome' ? 4 : 6);
                const safeNy = Math.min(config.ny, opt.id === 'kagome' ? 4 : 6);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateConfig({ geometry: opt.id, nx: safeNx, ny: safeNy })}
                    className={`rounded border px-2.5 py-2 text-left transition-colors ${
                      active
                        ? 'border-voltage-lime/70 bg-forest-deep text-voltage-lime'
                        : 'border-forest-border bg-forest-secondary text-ink-muted hover:border-voltage-green/50 hover:text-ink-main'
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] opacity-80">
                      <span>{opt.coord}</span>
                      {opt.frustrated && <span className="text-voltage-orange">FRU</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 border-t border-forest-border pt-3">
            <div>
              <div className="mb-1 flex justify-between font-mono text-[11px]">
                <span className="text-ink-muted">Cells X (Nx)</span>
                <span className="text-voltage-lime tabular-nums">{Math.min(config.nx, maxDim)}</span>
              </div>
              <input
                type="range"
                min={2}
                max={maxDim}
                value={Math.min(config.nx, maxDim)}
                onChange={(e) => updateConfig({ nx: Number(e.target.value) })}
                className="lab-slider"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between font-mono text-[11px]">
                <span className="text-ink-muted">Cells Y (Ny)</span>
                <span className="text-voltage-lime tabular-nums">{Math.min(config.ny, maxDim)}</span>
              </div>
              <input
                type="range"
                min={2}
                max={maxDim}
                value={Math.min(config.ny, maxDim)}
                onChange={(e) => updateConfig({ ny: Number(e.target.value) })}
                className="lab-slider"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between font-mono text-[11px]">
                <span className="text-ink-muted">Exchange Coupling J</span>
                <span
                  className={`tabular-nums ${config.j_coupling < 0 ? 'text-voltage-orange' : 'text-voltage-lime'}`}
                >
                  {config.j_coupling.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.1}
                value={config.j_coupling}
                onChange={(e) => updateConfig({ j_coupling: Number(e.target.value) })}
                className="lab-slider"
              />
              <p className="mt-1 font-mono text-[10px] text-ink-muted">
                {config.model === 'ising'
                  ? config.j_coupling < 0
                    ? 'Ising AFM (antiparallel favored)'
                    : config.j_coupling > 0
                      ? 'Ising FM (parallel favored)'
                      : 'Uncoupled (J = 0)'
                  : config.j_coupling > 0
                    ? 'Heisenberg AFM (antiparallel favored)'
                    : config.j_coupling < 0
                      ? 'Heisenberg FM (parallel favored)'
                      : 'Uncoupled (J = 0)'}
              </p>
            </div>
          </div>

          <div className="border-t border-forest-border pt-3">
            <label className="mb-2 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Spin Configuration Preset
            </label>
            <select
              value={config.preset}
              onChange={(e) => updateConfig({ preset: e.target.value as SpinPreset })}
              className="w-full rounded border border-forest-border bg-forest-secondary px-2.5 py-2 font-mono text-xs text-ink-main focus:border-voltage-lime focus:outline-none"
            >
              {PRESET_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleRegenerateSeed}
                className="inline-flex items-center justify-center gap-1.5 rounded border border-forest-border bg-forest-secondary px-2.5 py-1.5 font-mono text-[11px] text-ink-main hover:border-voltage-green hover:text-voltage-lime"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={() => {
                  setSpinOverrides({});
                  setResetSignal((s) => s + 1);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded border border-forest-border bg-forest-secondary px-2.5 py-1.5 font-mono text-[11px] text-ink-main hover:border-voltage-green hover:text-voltage-lime"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset View
              </button>
            </div>
          </div>

          <div className="space-y-2 border-t border-forest-border pt-3">
            <label className="flex cursor-pointer items-center justify-between text-xs text-ink-muted hover:text-ink-main">
              <span className="flex items-center gap-2">
                <Eye className="h-3.5 w-3.5" /> Nearest-Neighbor Bonds
              </span>
              <input
                type="checkbox"
                checked={showBonds}
                onChange={(e) => setShowBonds(e.target.checked)}
                className="accent-voltage-lime"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between text-xs text-ink-muted hover:text-ink-main">
              <span className="flex items-center gap-2">
                <TriangleAlert className="h-3.5 w-3.5" /> Competing Bond Highlight
              </span>
              <input
                type="checkbox"
                checked={highlightFrustration}
                onChange={(e) => setHighlightFrustration(e.target.checked)}
                className="accent-voltage-orange"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between text-xs text-ink-muted hover:text-ink-main">
              <span className="flex items-center gap-2">
                <Play className="h-3.5 w-3.5" /> Auto-Rotate Camera
              </span>
              <input
                type="checkbox"
                checked={autoRotate}
                onChange={(e) => setAutoRotate(e.target.checked)}
                className="accent-voltage-lime"
              />
            </label>
          </div>

          <div className="border-t border-forest-border pt-3">
            <button
              type="button"
              disabled={validating}
              onClick={() => void runConfigValidation()}
              className="flex w-full items-center justify-center gap-2 rounded border border-voltage-green/70 bg-forest-deep px-3 py-2 font-mono text-xs font-medium text-voltage-lime transition-colors hover:bg-voltage-green/25 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${validating ? 'animate-spin' : ''}`} />
              {validating ? 'Validating...' : 'Validate Config via API'}
            </button>
            {validationError && (
              <p className="mt-2 font-mono text-[10px] text-voltage-orange">{validationError}</p>
            )}
            {lastValidation && !validationError && (
              <div className="mt-2 rounded border border-voltage-green/35 bg-forest-secondary p-2 font-mono text-[10px] text-ink-muted">
                <div className="flex items-center justify-between text-voltage-lime">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Validated
                  </span>
                  {latencyMs !== null && <span>{latencyMs} ms</span>}
                </div>
                <p className="mt-1">Sites: {lastValidation.estimated_site_count}</p>
              </div>
            )}
          </div>
        </div>

        {/* Center 3D Viewport */}
        <div className="lab-panel flex flex-col overflow-hidden rounded-lg xl:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest-border bg-forest-secondary px-3.5 py-2 font-mono text-[11px] text-ink-muted">
            <span>
              VIEWPORT · <strong className="uppercase text-ink-main">{config.geometry}</strong> ·
              MODEL: <strong className="uppercase text-voltage-lime">{config.model}</strong> · SEED:{' '}
              {config.seed}
            </span>
            <span>Drag: Orbit · Scroll: Zoom · Click Site: Inspect</span>
          </div>
          <div className="h-[460px] w-full xl:h-[580px]">
            <SpinLattice3D
              lattice={lattice}
              model={config.model}
              jCoupling={config.j_coupling}
              selectedSiteId={selectedSiteId}
              onSelectSite={setSelectedSiteId}
              showBonds={showBonds}
              highlightFrustration={highlightFrustration}
              autoRotate={autoRotate}
              resetSignal={resetSignal}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-forest-border bg-forest-secondary px-3.5 py-2 font-mono text-[10px] text-ink-muted">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-voltage-lime" /> Spin +y
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-voltage-orange" /> Spin −y / Competing bond
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-voltage-green" /> Satisfied bond
              </span>
            </div>
            <span>Geometric preview — full energy engine in Phase 2</span>
          </div>
        </div>

        {/* Right Site Inspector Rail */}
        <div className="lab-panel space-y-4 rounded-lg p-4 xl:col-span-3">
          <div className="flex items-center justify-between border-b border-forest-border pb-2.5">
            <h3 className="font-display text-sm font-semibold text-ink-main">Atom Inspector</h3>
            <StatusBadge
              tone={selectedSite ? 'lime' : 'muted'}
              label={selectedSite ? `Site #${selectedSite.id}` : 'None'}
            />
          </div>

          {selectedSite ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="rounded border border-forest-border bg-forest-secondary p-2">
                  <div className="text-[10px] text-ink-muted">Unit Cell</div>
                  <div className="mt-0.5 text-ink-main tabular-nums">
                    ({selectedSite.cellX}, {selectedSite.cellY})
                  </div>
                </div>
                <div className="rounded border border-forest-border bg-forest-secondary p-2">
                  <div className="text-[10px] text-ink-muted">Sublattice</div>
                  <div className="mt-0.5 text-ink-main tabular-nums">b = {selectedSite.sublattice}</div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Coordinates (Å normalized)
                </div>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px] tabular-nums">
                  {(['x', 'y', 'z'] as const).map((axis) => (
                    <div
                      key={axis}
                      className="rounded border border-forest-border bg-forest-secondary px-2 py-1.5"
                    >
                      <span className="text-ink-muted">{axis}: </span>
                      <span className="text-ink-main">{selectedSite.position[axis].toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Spin Vector Components
                </div>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px] tabular-nums">
                  {(['x', 'y', 'z'] as const).map((axis) => (
                    <div
                      key={axis}
                      className="rounded border border-forest-border bg-forest-secondary px-2 py-1.5"
                    >
                      <span className="text-ink-muted">S{axis}: </span>
                      <span className="text-voltage-lime">{selectedSite.spin[axis].toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-forest-border pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    Orient Selected Spin
                  </span>
                  <button
                    type="button"
                    onClick={handleFlipSelected}
                    className="inline-flex items-center gap-1 rounded border border-voltage-orange/50 bg-forest-secondary px-2 py-1 font-mono text-[10px] text-voltage-orange hover:bg-voltage-orange/15"
                  >
                    <FlipVertical className="h-3 w-3" /> Flip (−S)
                  </button>
                </div>
                <div>
                  <div className="mb-1 flex justify-between font-mono text-[11px]">
                    <span className="text-ink-muted">Polar θ</span>
                    <span className="text-ink-main tabular-nums">
                      {selectedAngles.thetaDeg.toFixed(0)}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={180}
                    value={selectedAngles.thetaDeg}
                    onChange={(e) => handleAngleChange(Number(e.target.value), selectedAngles.phiDeg)}
                    className="lab-slider"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between font-mono text-[11px]">
                    <span className="text-ink-muted">Azimuth φ</span>
                    <span className="text-ink-main tabular-nums">
                      {selectedAngles.phiDeg.toFixed(0)}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={selectedAngles.phiDeg}
                    onChange={(e) => handleAngleChange(selectedAngles.thetaDeg, Number(e.target.value))}
                    className="lab-slider"
                  />
                </div>
              </div>

              <div className="border-t border-forest-border pt-3">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  <span>Nearest Neighbors</span>
                  <span>z = {selectedSite.neighbors.length}</span>
                </div>
                <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
                  {selectedSite.neighbors.map((nbId) => {
                    const nb = lattice.sites[nbId];
                    if (!nb) return null;
                    const dot = dotVec3(normalizeVec3(selectedSite.spin), normalizeVec3(nb.spin));
                    const wantsParallel =
                      config.model === 'ising' ? config.j_coupling > 0 : config.j_coupling < 0;
                    const opposing =
                      Math.abs(config.j_coupling) >= 1e-6 &&
                      Math.abs(dot) >= 0.05 &&
                      (wantsParallel ? dot < 0 : dot > 0);
                    return (
                      <button
                        key={nbId}
                        type="button"
                        onClick={() => setSelectedSiteId(nbId)}
                        className="flex w-full items-center justify-between rounded border border-forest-border bg-forest-secondary px-2.5 py-1.5 font-mono text-[11px] hover:border-voltage-green/60"
                      >
                        <span className="text-ink-main">Site #{nbId}</span>
                        <span className="tabular-nums text-ink-muted">S·S = {dot.toFixed(2)}</span>
                        <span
                          className={
                            opposing ? 'text-voltage-orange' : 'text-voltage-green'
                          }
                        >
                          {opposing ? 'OPP' : 'SAT'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-ink-muted">
              Click any atomic site sphere in the 3D viewport to inspect its coordinates, spin
              vector, and nearest-neighbor couplings.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
