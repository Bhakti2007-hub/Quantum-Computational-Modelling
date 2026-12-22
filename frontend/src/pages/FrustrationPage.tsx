import React, { useState } from 'react';
import { PhaseBanner } from '../components/shared/PhaseBanner';
import { StatusBadge } from '../components/shared/StatusBadge';

type Spin = 1 | -1;

export const FrustrationPage: React.FC = () => {
  const [spins, setSpins] = useState<[Spin, Spin, Spin]>([1, -1, 1]);
  const [couplingSign, setCouplingSign] = useState<-1 | 1>(-1); // Ising: -1 = AFM, +1 = FM

  const toggleSpin = (index: 0 | 1 | 2) => {
    setSpins((prev) => {
      const next = [...prev] as [Spin, Spin, Spin];
      next[index] = next[index] === 1 ? -1 : 1;
      return next;
    });
  };

  // Ising Hamiltonian on a single triangular plaquette (h = 0):
  // H = -J * (s1*s2 + s2*s3 + s3*s1)
  const bonds: Array<{ i: 0 | 1 | 2; j: 0 | 1 | 2; label: string }> = [
    { i: 0, j: 1, label: 's₁·s₂' },
    { i: 1, j: 2, label: 's₂·s₃' },
    { i: 2, j: 0, label: 's₃·s₁' },
  ];

  const bondEnergies = bonds.map((b) => {
    const product = spins[b.i] * spins[b.j];
    const energy = -couplingSign * product;
    const satisfied = energy < 0;
    return { ...b, product, energy, satisfied };
  });

  const totalEnergy = bondEnergies.reduce((sum, b) => sum + b.energy, 0);
  const frustratedCount = bondEnergies.filter((b) => !b.satisfied).length;

  const coords: Array<{ x: number; y: number; name: string }> = [
    { x: 180, y: 46, name: 's₁' },
    { x: 64, y: 234, name: 's₂' },
    { x: 296, y: 234, name: 's₃' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-main">
            Geometric Frustration Analysis
          </h2>
          <p className="text-xs text-ink-muted">
            Interactive elementary triangular plaquette showing how odd-length loops prevent
            simultaneous satisfaction of antiferromagnetic Ising bonds.
          </p>
        </div>
        <StatusBadge
          tone={frustratedCount > 0 ? 'orange' : 'green'}
          label={frustratedCount > 0 ? `${frustratedCount} Unsatisfied Bond(s)` : 'Fully Satisfied'}
        />
      </div>

      <PhaseBanner
        targetPhase={2}
        title="Full Lattice Frustration Analysis Scheduled for Phase 2"
        description="This interactive 3-spin triangular plaquette computes exact Ising pair energies (H = −J ∑ sᵢsⱼ, h = 0). Automated multi-plaquette frustration indices across full Triangular and Kagome lattices arrive in Phase 2."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Interactive Triangle SVG */}
        <div className="lab-panel flex flex-col items-center rounded-lg p-5 lg:col-span-6">
          <div className="mb-3 flex w-full flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-ink-muted">Click any spin node to flip</span>
            <div className="flex rounded border border-forest-border bg-forest-secondary p-0.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setCouplingSign(-1)}
                className={`rounded px-2.5 py-1 transition-colors ${
                  couplingSign === -1
                    ? 'bg-voltage-orange/20 text-voltage-orange'
                    : 'text-ink-muted hover:text-ink-main'
                }`}
              >
                AFM (J = −1)
              </button>
              <button
                type="button"
                onClick={() => setCouplingSign(1)}
                className={`rounded px-2.5 py-1 transition-colors ${
                  couplingSign === 1
                    ? 'bg-voltage-green/20 text-voltage-lime'
                    : 'text-ink-muted hover:text-ink-main'
                }`}
              >
                FM (J = +1)
              </button>
            </div>
          </div>

          <svg viewBox="0 0 360 280" className="w-full max-w-[380px]">
            {/* Bonds */}
            {bondEnergies.map((b) => {
              const a = coords[b.i];
              const c = coords[b.j];
              const mx = (a.x + c.x) / 2;
              const my = (a.y + c.y) / 2;
              const stroke = b.satisfied ? '#75B843' : '#EF8738';
              return (
                <g key={b.label}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={c.x}
                    y2={c.y}
                    stroke={stroke}
                    strokeWidth={b.satisfied ? 3 : 4}
                    strokeDasharray={b.satisfied ? undefined : '7 5'}
                  />
                  <rect
                    x={mx - 34}
                    y={my - 12}
                    width={68}
                    height={24}
                    rx={4}
                    fill="#111A13"
                    stroke={stroke}
                    strokeWidth={1}
                  />
                  <text
                    x={mx}
                    y={my + 4}
                    textAnchor="middle"
                    fill={stroke}
                    fontSize={11}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    E = {b.energy > 0 ? `+${b.energy}` : b.energy}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {coords.map((pt, idx) => {
              const s = spins[idx as 0 | 1 | 2];
              const fill = s === 1 ? '#C8E84A' : '#EF8738';
              return (
                <g
                  key={pt.name}
                  className="cursor-pointer"
                  onClick={() => toggleSpin(idx as 0 | 1 | 2)}
                >
                  <circle cx={pt.x} cy={pt.y} r={24} fill="#202D22" stroke={fill} strokeWidth={2.5} />
                  <text
                    x={pt.x}
                    y={pt.y - 2}
                    textAnchor="middle"
                    fill={fill}
                    fontSize={15}
                    fontWeight={700}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {s === 1 ? '↑' : '↓'}
                  </text>
                  <text
                    x={pt.x}
                    y={pt.y + 13}
                    textAnchor="middle"
                    fill="#E8EDE2"
                    fontSize={10}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pt.name}={s === 1 ? '+1' : '−1'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Exact Local Energy Readout */}
        <div className="lab-panel flex flex-col justify-between rounded-lg p-5 lg:col-span-6">
          <div className="space-y-4">
            <h3 className="font-display text-sm font-semibold text-ink-main">
              Plaquette Energy Breakdown (Ising, h = 0)
            </h3>
            <div className="space-y-2 font-mono text-xs">
              {bondEnergies.map((b) => (
                <div
                  key={b.label}
                  className="flex items-center justify-between rounded border border-forest-border bg-forest-secondary px-3 py-2"
                >
                  <span className="text-ink-muted">{b.label} = {b.product > 0 ? '+1' : '−1'}</span>
                  <span className="tabular-nums text-ink-main">
                    −({couplingSign})({b.product}) = {b.energy > 0 ? `+${b.energy}` : b.energy}
                  </span>
                  <span className={b.satisfied ? 'text-voltage-green' : 'text-voltage-orange'}>
                    {b.satisfied ? 'SATISFIED' : 'FRUSTRATED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded border border-voltage-orange/40 bg-forest-black p-3.5 font-mono text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Total Plaquette Energy</span>
                <span className="font-semibold text-voltage-orange tabular-nums">
                  E = {totalEnergy > 0 ? `+${totalEnergy}` : totalEnergy} |J|
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-ink-muted">
                {couplingSign === -1
                  ? 'Minimum achievable AFM Ising energy on a single triangle is −1 |J| (6-fold degenerate). No configuration reaches −3 |J|.'
                  : 'Minimum achievable FM Ising energy on a single triangle is −3 |J| (all-up ↑↑↑ or all-down ↓↓↓).'}
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-forest-border pt-3 text-xs leading-relaxed text-ink-muted">
            <strong className="text-ink-main">Why frustration occurs:</strong> Around any closed loop
            of three antiferromagnetic Ising bonds, the product of all three pair alignments satisfies{' '}
            <code className="text-voltage-lime">(s₁s₂)(s₂s₃)(s₃s₁) = s₁²s₂²s₃² = +1</code>. Because
            three satisfied antiparallel bonds would require{' '}
            <code className="text-voltage-orange">(−1)³ = −1</code>, at least one bond must remain
            unsatisfied.
          </div>
        </div>
      </div>
    </div>
  );
};
