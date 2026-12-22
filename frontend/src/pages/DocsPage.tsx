import React from 'react';
import { ExternalLink } from 'lucide-react';
import { StatusBadge } from '../components/shared/StatusBadge';

const SECTIONS = [
  {
    id: 'spin-systems',
    title: 'Magnetic Spin Systems & Geometric Frustration',
    body: 'In crystalline magnetic solids, atomic magnetic moments are modeled as interacting spins localized on lattice sites. When antiferromagnetic exchange interactions compete on non-bipartite geometries containing odd-length loops—such as triangular or kagome lattices—no spin configuration can simultaneously minimize every pairwise interaction energy. This phenomenon, known as geometric frustration, produces large ground-state degeneracies and rich low-temperature physics.',
  },
  {
    id: 'ising',
    title: 'Ising Model & Sign Convention',
    body: 'The classical Ising Hamiltonian used throughout this laboratory is H = −J ∑⟨i,j⟩ sᵢsⱼ − h ∑ᵢsᵢ, where sᵢ ∈ {−1, +1} and ⟨i,j⟩ denotes unique nearest-neighbor pairs. Under this convention, J > 0 favors ferromagnetic (parallel) alignment, J < 0 favors antiferromagnetic (antiparallel) alignment, and h > 0 biases spins toward +1. Reduced units set kB = 1.',
  },
  {
    id: 'heisenberg',
    title: 'Heisenberg Model & Sign Convention',
    body: 'The isotropic classical Heisenberg Hamiltonian implemented here is H = J ∑⟨i,j⟩ Sᵢ · Sⱼ, where each spin Sᵢ is a three-component unit vector (|Sᵢ| = 1). Note carefully the reversed sign convention relative to the Ising model: J > 0 favors antiferromagnetic alignment while J < 0 favors ferromagnetic alignment.',
  },
  {
    id: 'classical-mc',
    title: 'Classical Monte Carlo & Simulated Annealing (Phase 3)',
    body: 'Metropolis Monte Carlo samples configurations from the Boltzmann distribution P(C) ∝ exp(−E(C) / T). Proposed spin updates are accepted with probability min(1, exp(−ΔE / T)). Simulated annealing systematically lowers T along a cooling schedule to escape shallow local energy minima. Reproducible pseudorandom seeds ensure deterministic reruns.',
  },
  {
    id: 'quantum-vqe',
    title: 'Quantum Formulation & VQE (Phase 4)',
    body: 'Spin Hamiltonians map directly to multi-qubit Pauli operators (e.g., ZᵢZⱼ for classical Ising couplings, and XᵢXⱼ + YᵢYⱼ + ZᵢZⱼ for isotropic quantum Heisenberg interactions). The Variational Quantum Eigensolver (VQE) pairs a parameterized quantum circuit with a classical optimizer to estimate minimum energy eigenvalues. This project targets local simulators only and makes no claim of quantum advantage.',
  },
  {
    id: 'limitations',
    title: 'Computational Limitations & Scientific Honesty',
    body: 'This platform is an independent academic research engineering project. Classical simulations run on finite lattices with limited sweep counts; finite-size effects and critical slowing down affect estimates near phase transitions. Small-system exact verification tests will be added in Phase 2. Phase 1 strictly displays geometry previews, live API health checks, and schema validation—no fabricated energies or datasets.',
  },
];

const REFERENCES = [
  {
    name: 'Nature Reviews Materials',
    url: 'https://www.nature.com/natrevmats/',
    note: 'Review literature on quantum and frustrated magnetic materials.',
  },
  {
    name: 'APS Physical Review',
    url: 'https://journals.aps.org/',
    note: 'Foundational condensed matter and statistical physics journals.',
  },
  {
    name: 'IBM Quantum Learning',
    url: 'https://quantum.cloud.ibm.com/learning',
    note: 'Structured courses on quantum circuits, Hamiltonians, and variational algorithms.',
  },
  {
    name: 'Qiskit Documentation',
    url: 'https://docs.quantum.ibm.com/',
    note: 'Official API reference for optional Phase 4 local quantum simulation.',
  },
  {
    name: 'arXiv',
    url: 'https://arxiv.org/',
    note: 'Open-access preprints in condensed matter (cond-mat) and quantum physics (quant-ph).',
  },
];

export const DocsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-main">
            Documentation & Research Notes
          </h2>
          <p className="text-xs text-ink-muted">
            Mathematical definitions, sign conventions, computational scope, and primary reference
            sources.
          </p>
        </div>
        <StatusBadge tone="green" label="Independent Academic Project" />
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="lab-panel sticky top-20 rounded-lg p-4">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Contents
            </div>
            <ul className="space-y-1.5 text-xs">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="block rounded px-2 py-1 text-ink-muted transition-colors hover:bg-forest-secondary hover:text-voltage-lime"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#references"
                  className="block rounded px-2 py-1 text-ink-muted transition-colors hover:bg-forest-secondary hover:text-voltage-lime"
                >
                  Research References
                </a>
              </li>
            </ul>
          </div>
        </aside>

        <div className="space-y-4 lg:col-span-9">
          {SECTIONS.map((s) => (
            <article key={s.id} id={s.id} className="lab-panel scroll-mt-20 rounded-lg p-5">
              <h3 className="font-display text-base font-semibold text-ink-main">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.body}</p>
            </article>
          ))}

          <article id="references" className="lab-panel scroll-mt-20 rounded-lg p-5">
            <h3 className="font-display text-base font-semibold text-ink-main">
              Research References
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              General authoritative sources guiding this project&apos;s methodology. No fabricated
              citations or unpublished datasets are included.
            </p>
            <div className="mt-4 divide-y divide-forest-border rounded border border-forest-border bg-forest-secondary">
              {REFERENCES.map((ref) => (
                <div
                  key={ref.url}
                  className="flex flex-col justify-between gap-2 p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-sm font-medium text-ink-main">{ref.name}</div>
                    <div className="text-xs text-ink-muted">{ref.note}</div>
                  </div>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs text-voltage-lime hover:underline"
                  >
                    Visit <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
