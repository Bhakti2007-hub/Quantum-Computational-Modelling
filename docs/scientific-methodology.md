# Scientific Methodology

## Supported Spin Models

### Classical Ising Model

$$H = -J \sum_{\langle i, j \rangle} s_i s_j - h \sum_i s_i, \quad s_i \in \{-1, +1\}$$

- `J > 0` favors **ferromagnetic** (parallel) nearest-neighbor alignment.
- `J < 0` favors **antiferromagnetic** (antiparallel) nearest-neighbor alignment.
- `h > 0` biases spins toward `+1`.
- Units are reduced dimensionless units with Boltzmann constant $k_B = 1$.

### Classical Heisenberg Model

$$H = J \sum_{\langle i, j \rangle} \mathbf{S}_i \cdot \mathbf{S}_j, \quad |\mathbf{S}_i| = 1$$

- `J > 0` favors **antiferromagnetic** (antiparallel) alignment.
- `J < 0` favors **ferromagnetic** (parallel) alignment.
- Note the intentional sign reversal relative to the Ising convention above.

## Supported Lattice Geometries

| Lattice | Coordination `z` | Basis Sites / Cell | Bipartite | AFM Frustrated |
|---|---:|---:|:---:|:---:|
| Square | 4 | 1 | Yes | No |
| Triangular | 6 | 1 | No | Yes |
| Kagome | 4 | 3 | No | Yes |
| Honeycomb | 3 | 2 | Yes | No |

## Phase 1 Integrity Policy

- Simulated results, mathematical approximations, and runtime status are strictly separated.
- No fabricated energies, magnetizations, convergence curves, or datasets are displayed.
- No claim of quantum advantage or novel material discovery is made.
