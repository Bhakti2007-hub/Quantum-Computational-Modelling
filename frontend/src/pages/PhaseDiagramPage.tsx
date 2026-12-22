import React, { useState } from 'react';
import { CartesianGrid, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Download, Play } from 'lucide-react';
import { PhaseBanner } from '../components/shared/PhaseBanner';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLab } from '../hooks/useLabContext';

export const PhaseDiagramPage: React.FC = () => {
  const { config } = useLab();
  const [sweepParam, setSweepParam] = useState<'T' | 'h' | 'J'>('T');
  const [minVal, setMinVal] = useState(0.5);
  const [maxVal, setMaxVal] = useState(5.0);
  const [steps, setSteps] = useState(16);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-main">
            Phase Diagram Explorer
          </h2>
          <p className="text-xs text-ink-muted">
            Configure parameter sweeps to map energy, magnetization, and thermodynamic behavior
            across temperature and coupling regimes.
          </p>
        </div>
        <StatusBadge tone="orange" label="Sweep Engine: Phase 3" />
      </div>

      <PhaseBanner
        targetPhase={3}
        title="Parameter Sweeps & CSV Export Scheduled for Phase 3–5"
        description="Phases and transitions will only be labeled when supported by real simulation data from the backend engine."
      />

      <div className="lab-panel rounded-lg p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">
              Sweep Parameter
            </label>
            <select
              value={sweepParam}
              onChange={(e) => setSweepParam(e.target.value as 'T' | 'h' | 'J')}
              className="w-full rounded border border-forest-border bg-forest-secondary px-2.5 py-2 font-mono text-xs text-ink-main focus:border-voltage-lime focus:outline-none"
            >
              <option value="T">Temperature (T)</option>
              <option value="h">External Field (h)</option>
              <option value="J">Exchange Coupling (J)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Min</label>
            <input
              type="number"
              step={0.1}
              value={minVal}
              onChange={(e) => setMinVal(Number(e.target.value))}
              className="w-full rounded border border-forest-border bg-forest-secondary px-2.5 py-2 font-mono text-xs text-ink-main tabular-nums focus:border-voltage-lime focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Max</label>
            <input
              type="number"
              step={0.1}
              value={maxVal}
              onChange={(e) => setMaxVal(Number(e.target.value))}
              className="w-full rounded border border-forest-border bg-forest-secondary px-2.5 py-2 font-mono text-xs text-ink-main tabular-nums focus:border-voltage-lime focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-ink-muted">Steps</label>
            <input
              type="number"
              min={4}
              max={64}
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              className="w-full rounded border border-forest-border bg-forest-secondary px-2.5 py-2 font-mono text-xs text-ink-main tabular-nums focus:border-voltage-lime focus:outline-none"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              type="button"
              disabled
              className="flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded border border-forest-border bg-forest-secondary px-3 py-2 font-mono text-xs text-ink-muted opacity-70"
            >
              <Play className="h-3.5 w-3.5" /> Run Sweep
            </button>
            <button
              type="button"
              disabled
              title="No sweep dataset available to export yet"
              className="cursor-not-allowed rounded border border-forest-border bg-forest-secondary p-2 text-ink-muted opacity-50"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {[
          { title: `Energy vs ${sweepParam}`, yLabel: '⟨E⟩ / N' },
          { title: `Magnetization vs ${sweepParam}`, yLabel: '⟨|m|⟩' },
        ].map((chart) => (
          <div key={chart.title} className="lab-panel rounded-lg p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-ink-main">{chart.title}</h3>
              <span className="font-mono text-[10px] text-ink-muted">
                {config.model.toUpperCase()} · {config.geometry}
              </span>
            </div>
            <div className="relative h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[]}>
                  <CartesianGrid stroke="#354637" strokeDasharray="3 3" opacity={0.45} />
                  <XAxis stroke="#9EAC9B" fontSize={11} />
                  <YAxis stroke="#9EAC9B" fontSize={11} label={{ value: chart.yLabel, angle: -90, position: 'insideLeft', fill: '#9EAC9B', fontSize: 11 }} />
                </LineChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-forest-black/35">
                <span className="font-mono text-xs text-ink-muted">
                  No sweep data computed ({steps} points configured)
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
