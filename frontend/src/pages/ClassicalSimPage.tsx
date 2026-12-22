import React, { useState } from 'react';
import {
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  LineChart,
} from 'recharts';
import { Play, ShieldAlert } from 'lucide-react';
import { PhaseBanner } from '../components/shared/PhaseBanner';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLab } from '../hooks/useLabContext';

export const ClassicalSimPage: React.FC = () => {
  const { config, updateConfig } = useLab();
  const [algorithm, setAlgorithm] = useState<'metropolis' | 'annealing'>('metropolis');
  const [sweeps, setSweeps] = useState(500);
  const [initMode, setInitMode] = useState<'random' | 'ordered'>('random');
  const [tStart, setTStart] = useState(4.0);
  const [tEnd, setTEnd] = useState(0.5);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-main">
            Classical Simulation Laboratory
          </h2>
          <p className="text-xs text-ink-muted">
            Metropolis Monte Carlo and Simulated Annealing configuration workspace for Ising and
            Heisenberg spin systems.
          </p>
        </div>
        <StatusBadge tone="orange" label="Solver Scheduled: Phase 3" />
      </div>

      <PhaseBanner
        targetPhase={3}
        title="Monte Carlo & Simulated Annealing Engines Pending (Phase 3)"
        description="Controls are wired to your active lab parameters and reproducible random seed. No synthetic or placeholder curves are plotted; charts will populate from actual backend iterations once Phase 3 is implemented."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lab-panel space-y-4 rounded-lg p-5 lg:col-span-4">
          <h3 className="font-display text-sm font-semibold text-ink-main">
            Simulation Parameters
          </h3>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAlgorithm('metropolis')}
              className={`rounded border px-3 py-2 font-mono text-[11px] transition-colors ${
                algorithm === 'metropolis'
                  ? 'border-voltage-lime/70 bg-forest-deep text-voltage-lime'
                  : 'border-forest-border bg-forest-secondary text-ink-muted hover:text-ink-main'
              }`}
            >
              Metropolis MC
            </button>
            <button
              type="button"
              onClick={() => setAlgorithm('annealing')}
              className={`rounded border px-3 py-2 font-mono text-[11px] transition-colors ${
                algorithm === 'annealing'
                  ? 'border-voltage-lime/70 bg-forest-deep text-voltage-lime'
                  : 'border-forest-border bg-forest-secondary text-ink-muted hover:text-ink-main'
              }`}
            >
              Simulated Annealing
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-ink-muted">
                Initial Spin State
              </label>
              <select
                value={initMode}
                onChange={(e) => setInitMode(e.target.value as 'random' | 'ordered')}
                className="w-full rounded border border-forest-border bg-forest-secondary px-3 py-2 font-mono text-xs text-ink-main focus:border-voltage-lime focus:outline-none"
              >
                <option value="random">Disordered (High-T Random)</option>
                <option value="ordered">Ordered (All Aligned)</option>
              </select>
            </div>

            {algorithm === 'metropolis' ? (
              <div>
                <div className="mb-1 flex justify-between font-mono text-[11px]">
                  <span className="text-ink-muted">Bath Temperature T</span>
                  <span className="text-voltage-lime tabular-nums">
                    {config.temperature.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={8}
                  step={0.05}
                  value={config.temperature}
                  onChange={(e) => updateConfig({ temperature: Number(e.target.value) })}
                  className="lab-slider"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-ink-muted">
                    T_start
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={20}
                    step={0.1}
                    value={tStart}
                    onChange={(e) => setTStart(Number(e.target.value))}
                    className="w-full rounded border border-forest-border bg-forest-secondary px-2.5 py-1.5 font-mono text-xs text-ink-main tabular-nums focus:border-voltage-lime focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-ink-muted">T_end</label>
                  <input
                    type="number"
                    min={0.01}
                    max={5}
                    step={0.05}
                    value={tEnd}
                    onChange={(e) => setTEnd(Number(e.target.value))}
                    className="w-full rounded border border-forest-border bg-forest-secondary px-2.5 py-1.5 font-mono text-xs text-ink-main tabular-nums focus:border-voltage-lime focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="mb-1 flex justify-between font-mono text-[11px]">
                <span className="text-ink-muted">Monte Carlo Sweeps</span>
                <span className="text-voltage-lime tabular-nums">{sweeps}</span>
              </div>
              <input
                type="range"
                min={50}
                max={5000}
                step={50}
                value={sweeps}
                onChange={(e) => setSweeps(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-ink-muted">
                Reproducible Random Seed
              </label>
              <input
                type="number"
                value={config.seed}
                onChange={(e) => updateConfig({ seed: Number(e.target.value) || 0 })}
                className="w-full rounded border border-forest-border bg-forest-secondary px-3 py-1.5 font-mono text-xs text-ink-main tabular-nums focus:border-voltage-lime focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            disabled
            title="Classical Monte Carlo solver activates in Phase 3"
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded border border-forest-border bg-forest-secondary px-3 py-2 font-mono text-xs text-ink-muted opacity-70"
          >
            <Play className="h-3.5 w-3.5" />
            Execute Simulation (Phase 3)
          </button>
        </div>

        <div className="space-y-4 lg:col-span-8">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Final Energy E/N', value: '—' },
              { label: 'Magnetization |m|', value: '—' },
              { label: 'Acceptance Ratio', value: '—' },
            ].map((stat) => (
              <div key={stat.label} className="lab-panel rounded-lg p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  {stat.label}
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-ink-muted tabular-nums">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          <div className="lab-panel rounded-lg p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-ink-main">
                Energy Convergence Trace
              </h3>
              <span className="font-mono text-[10px] text-ink-muted">No run data yet</span>
            </div>
            <div className="relative h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[]}>
                  <CartesianGrid stroke="#354637" strokeDasharray="3 3" opacity={0.45} />
                  <XAxis stroke="#9EAC9B" fontSize={11} label={{ value: 'Sweep', position: 'insideBottom', offset: -4, fill: '#9EAC9B', fontSize: 11 }} />
                  <YAxis stroke="#9EAC9B" fontSize={11} label={{ value: 'Energy / |J|', angle: -90, position: 'insideLeft', fill: '#9EAC9B', fontSize: 11 }} />
                  <Tooltip />
                </LineChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-forest-black/35 text-center">
                <ShieldAlert className="h-5 w-5 text-voltage-orange/80" />
                <p className="mt-1.5 font-mono text-xs text-ink-main">Awaiting Phase 3 Simulation Run</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  Active model: {config.model.toUpperCase()} · {config.geometry} ({config.nx}×{config.ny})
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
