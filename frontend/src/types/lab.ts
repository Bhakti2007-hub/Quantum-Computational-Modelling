export type LatticeGeometry = 'square' | 'triangular' | 'kagome' | 'honeycomb';
export type ModelType = 'ising' | 'heisenberg';
export type BoundaryCondition = 'open' | 'periodic';
export type SpinPreset = 'ferromagnetic' | 'antiferromagnetic' | 'coplanar_120' | 'seeded_random';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface LatticeSite {
  id: number;
  position: Vec3;
  spin: Vec3;
  cellX: number;
  cellY: number;
  sublattice: number;
  neighbors: number[];
}

export interface LatticeBond {
  id: string;
  source: number;
  target: number;
  distance: number;
}

export interface LatticeData {
  geometry: LatticeGeometry;
  nx: number;
  ny: number;
  sites: LatticeSite[];
  bonds: LatticeBond[];
  coordinationTarget: number;
  bipartite: boolean;
  geometricallyFrustratedAfm: boolean;
}

export interface DependencyAvailability {
  python_version: string;
  numpy: boolean;
  scipy: boolean;
  sqlalchemy: boolean;
  qiskit: boolean;
  qiskit_aer: boolean;
}

export interface HealthResponse {
  status: 'ok';
  service: string;
  version: string;
  phase: number;
  environment: string;
  uptime_seconds: number;
  timestamp_utc: string;
  dependencies: DependencyAvailability;
  note: string;
}

export interface ModelParameterSpec {
  symbol: string;
  name: string;
  default: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  description: string;
}

export interface ModelMetadata {
  id: ModelType;
  name: string;
  equation: string;
  spin_space: string;
  sign_convention: string;
  parameters: ModelParameterSpec[];
  status: string;
}

export interface LatticeMetadata {
  id: LatticeGeometry;
  name: string;
  coordination_number: number;
  basis_sites_per_cell: number;
  bipartite: boolean;
  geometrically_frustrated_afm: boolean;
  description: string;
  default_nx: number;
  default_ny: number;
  max_dim: number;
}

export interface PhaseInfo {
  phase: number;
  name: string;
  status: 'active' | 'planned' | 'complete';
  summary: string;
}

export interface SystemStatusResponse {
  app_name: string;
  version: string;
  current_phase: number;
  supported_models: ModelMetadata[];
  supported_lattices: LatticeMetadata[];
  phases: PhaseInfo[];
  notice: string;
}

export interface ConfigValidationRequest {
  model: ModelType;
  geometry: LatticeGeometry;
  nx: number;
  ny: number;
  j_coupling: number;
  h_field: number;
  temperature: number;
  boundary: BoundaryCondition;
}

export interface ConfigValidationResponse {
  valid: boolean;
  phase: number;
  normalized: ConfigValidationRequest;
  estimated_site_count: number;
  interaction_regime: string;
  frustration_expected: boolean;
  warnings: string[];
  message: string;
}

export interface LabConfigState extends ConfigValidationRequest {
  preset: SpinPreset;
  seed: number;
}
