import React, { useState } from 'react';
import { Database, Search } from 'lucide-react';
import { PhaseBanner } from '../components/shared/PhaseBanner';
import { StatusBadge } from '../components/shared/StatusBadge';

export const ArchivePage: React.FC = () => {
  const [query, setQuery] = useState('');

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-main">Experiment Archive</h2>
          <p className="text-xs text-ink-muted">
            Persistent metadata registry for comparing, exporting, and revisiting simulation runs.
          </p>
        </div>
        <StatusBadge tone="orange" label="SQLite Storage: Phase 5" />
      </div>

      <PhaseBanner
        targetPhase={5}
        title="Experiment Persistence Activates in Phase 5"
        description="SQLAlchemy + SQLite storage, run comparison overlays, JSON/CSV export, and deletion controls will connect to this exact archive schema in Phase 5."
      />

      <div className="lab-panel overflow-hidden rounded-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-border bg-forest-secondary px-4 py-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter experiments (Phase 5)..."
              className="w-full rounded border border-forest-border bg-forest-black py-1.5 pl-8 pr-3 font-mono text-xs text-ink-main placeholder:text-ink-muted/70 focus:border-voltage-lime focus:outline-none"
            />
          </div>
          <span className="font-mono text-[11px] text-ink-muted">0 records stored</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="border-b border-forest-border bg-forest-secondary/60 text-[10px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3">Experiment</th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Model</th>
                <th className="px-4 py-3">Lattice</th>
                <th className="px-4 py-3">Algorithm</th>
                <th className="px-4 py-3">Energy</th>
                <th className="px-4 py-3">Magnetization</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={8} className="px-4 py-14 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Database className="h-6 w-6 text-ink-muted/70" />
                    <p className="font-display text-sm font-medium text-ink-main">
                      No Archived Experiments Yet
                    </p>
                    <p className="max-w-md font-sans text-xs text-ink-muted">
                      {query
                        ? `No records match "${query}". `
                        : ''}
                      Once Phases 3–5 are enabled, saved Monte Carlo, Simulated Annealing, and VQE
                      simulator runs will appear here for side-by-side comparison and export.
                    </p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
