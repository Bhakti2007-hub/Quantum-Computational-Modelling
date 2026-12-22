import React, { useState } from 'react';
import { Cpu } from 'lucide-react';
import { PhaseBanner } from '../components/shared/PhaseBanner';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLab } from '../hooks/useLabContext';

export const QuantumLabPage: React.FC = () => {
  const { health } = useLab();
  const [ansatzDepth, setAnsatzDepth] = useState(2);
  const [optimizer, setOptimizer] = useState<'COBYLA' | 'SLSQP' | 'SPSA'>('COBYLA');
  const [shots, setShots] = useState(1024);

  const qiskitReady = Boolean(health?.dependencies.qiskit);
  const aerReady = Boolean(health?.dependencies.qiskit_aer);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-main">
            Quantum Computing Laboratory
          </h2>
          <p className="text-xs text-ink-muted">
            Qubit Hamiltonian mappings, Pauli operator representations, parameterized ansatz
            schematics, and local VQE experiment planning.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge
            tone={qiskitReady ? 'green' : 'orange'}
            label={qiskitReady ? 'Qiskit Detected' : 'Qiskit Not Installed'}
            dot
          />
          <StatusBadge tone="muted" label="Local Simulator Only" />
        </div>
      </div>

      <PhaseBanner
        targetPhase={4}
        title="Qubit Mapping & VQE Execution Scheduled for Phase 4"
        description="No quantum hardware is connected and no quantum advantage is claimed. Phase 4 will integrate local Qiskit/statevector simulation (or an explicitly labeled quantum-inspired fallback if Qiskit is absent)."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lab-panel space-y-4 rounded-lg p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-voltage-lime" />
            <h3 className="font-display text-sm font-semibold text-ink-main">
              VQE Experiment Configuration
            </h3>
          </div>

          <div className="rounded border border-forest-border bg-forest-secondary p-3 font-mono text-[11px] space-y-1.5">
            <div className="flex justify-between">
              <span className="text-ink-muted">Runtime Qiskit</span>
              <span className={qiskitReady ? 'text-voltage-lime' : 'text-voltage-orange'}>
                {qiskitReady ? 'AVAILABLE' : 'ABSENT (Phase 4 optional)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Runtime Qiskit Aer</span>
              <span className={aerReady ? 'text-voltage-lime' : 'text-voltage-orange'}>
                {aerReady ? 'AVAILABLE' : 'ABSENT (Phase 4 optional)'}
              </span>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between font-mono text-[11px]">
              <span className="text-ink-muted">Ansatz Layers (p)</span>
              <span className="text-voltage-lime tabular-nums">{ansatzDepth}</span>
            </div>
            <input
              type="range"
              min={1}
              max={4}
              value={ansatzDepth}
              onChange={(e) => setAnsatzDepth(Number(e.target.value))}
              className="lab-slider"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] text-ink-muted">
              Classical Optimizer
            </label>
            <select
              value={optimizer}
              onChange={(e) => setOptimizer(e.target.value as 'COBYLA' | 'SLSQP' | 'SPSA')}
              className="w-full rounded border border-forest-border bg-forest-secondary px-3 py-2 font-mono text-xs text-ink-main focus:border-voltage-lime focus:outline-none"
            >
              <option value="COBYLA">COBYLA (derivative-free)</option>
              <option value="SLSQP">SLSQP (gradient-based)</option>
              <option value="SPSA">SPSA (stochastic perturbation)</option>
            </select>
          </div>

          <div>
            <div className="mb-1 flex justify-between font-mono text-[11px]">
              <span className="text-ink-muted">Measurement Shots</span>
              <span className="text-voltage-lime tabular-nums">{shots}</span>
            </div>
            <input
              type="range"
              min={128}
              max={4096}
              step={128}
              value={shots}
              onChange={(e) => setShots(Number(e.target.value))}
              className="lab-slider"
            />
          </div>

          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded border border-forest-border bg-forest-secondary px-3 py-2 font-mono text-xs text-ink-muted opacity-70"
          >
            Run VQE Simulator (Phase 4)
          </button>
        </div>

        <div className="space-y-5 lg:col-span-7">
          {/* Pauli Mapping Reference Card */}
          <div className="lab-panel rounded-lg p-5">
            <h3 className="font-display text-sm font-semibold text-ink-main">
              Spin-to-Qubit Pauli Representation (Reference Form)
            </h3>
            <div className="mt-3 space-y-2.5 font-mono text-xs">
              <div className="rounded border border-forest-border bg-forest-black p-3">
                <div className="text-[10px] uppercase tracking-wider text-ink-muted">
                  Classical Ising → Diagonal Pauli Z Hamiltonian
                </div>
                <div className="mt-1 text-voltage-orange">
                  Ĥ_Ising = −J ∑⟨i,j⟩ Zᵢ Zⱼ − h ∑ᵢ Zᵢ
                </div>
              </div>
              <div className="rounded border border-forest-border bg-forest-black p-3">
                <div className="text-[10px] uppercase tracking-wider text-ink-muted">
                  Quantum Heisenberg → Isotropic Pauli Exchange
                </div>
                <div className="mt-1 text-voltage-lime">
                  Ĥ_Heis = J ∑⟨i,j⟩ (XᵢXⱼ + YᵢYⱼ + ZᵢZⱼ)
                </div>
              </div>
            </div>
          </div>

          {/* Hardware-Efficient Ansatz Schematic */}
          <div className="lab-panel rounded-lg p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-ink-main">
                Parameterized Ansatz Schematic (3-Qubit Triangular Cell)
              </h3>
              <span className="font-mono text-[10px] text-ink-muted">
                {ansatzDepth} entangling layer(s)
              </span>
            </div>
            <div className="overflow-x-auto rounded border border-forest-border bg-forest-black p-4">
              <svg
                viewBox={`0 0 ${140 + ansatzDepth * 130} 150`}
                className="h-36 w-full min-w-[380px]"
              >
                {[0, 1, 2].map((q) => {
                  const y = 30 + q * 45;
                  return (
                    <g key={q}>
                      <text
                        x={10}
                        y={y + 4}
                        fill="#9EAC9B"
                        fontSize={11}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        q{q} |0⟩
                      </text>
                      <line
                        x1={56}
                        y1={y}
                        x2={120 + ansatzDepth * 130}
                        y2={y}
                        stroke="#354637"
                        strokeWidth={1.5}
                      />
                    </g>
                  );
                })}

                {Array.from({ length: ansatzDepth }).map((_, layer) => {
                  const lx = 78 + layer * 130;
                  return (
                    <g key={layer}>
                      {[0, 1, 2].map((q) => {
                        const y = 30 + q * 45;
                        return (
                          <g key={q}>
                            <rect
                              x={lx}
                              y={y - 13}
                              width={44}
                              height={26}
                              rx={3}
                              fill="#24432B"
                              stroke="#75B843"
                            />
                            <text
                              x={lx + 22}
                              y={y + 4}
                              textAnchor="middle"
                              fill="#C8E84A"
                              fontSize={10}
                              fontFamily="JetBrains Mono, monospace"
                            >
                              Ry(θ)
                            </text>
                          </g>
                        );
                      })}
                      {/* CNOT q0 -> q1 */}
                      <line x1={lx + 68} y1={30} x2={lx + 68} y2={75} stroke="#EF8738" strokeWidth={1.5} />
                      <circle cx={lx + 68} cy={30} r={4} fill="#EF8738" />
                      <circle cx={lx + 68} cy={75} r={8} fill="none" stroke="#EF8738" strokeWidth={1.5} />
                      <line x1={lx + 60} y1={75} x2={lx + 76} y2={75} stroke="#EF8738" strokeWidth={1.5} />

                      {/* CNOT q1 -> q2 */}
                      <line x1={lx + 96} y1={75} x2={lx + 96} y2={120} stroke="#EF8738" strokeWidth={1.5} />
                      <circle cx={lx + 96} cy={75} r={4} fill="#EF8738" />
                      <circle cx={lx + 96} cy={120} r={8} fill="none" stroke="#EF8738" strokeWidth={1.5} />
                      <line x1={lx + 88} y1={120} x2={lx + 104} y2={120} stroke="#EF8738" strokeWidth={1.5} />
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="mt-2.5 text-[11px] text-ink-muted">
              Schematic illustration only. Actual parameterized quantum circuits and expectation
              value evaluation via {optimizer} ({shots} shots) are queued for Phase 4.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
