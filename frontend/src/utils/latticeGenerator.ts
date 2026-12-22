import type { LatticeBond, LatticeData, LatticeGeometry, LatticeSite, SpinPreset, Vec3 } from '../types/lab';

/**
 * Deterministic mulberry32 PRNG for reproducible Phase 1 geometry previews.
 * Note: Full backend physics, Hamiltonian energy calculation, and statistical
 * Monte Carlo simulation are scheduled for Phases 2 and 3.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeVec3(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-8) {
    return { x: 0, y: 1, z: 0 };
  }
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function dotVec3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function vecFromAngles(thetaDeg: number, phiDeg: number): Vec3 {
  const theta = (thetaDeg * Math.PI) / 180;
  const phi = (phiDeg * Math.PI) / 180;
  return normalizeVec3({
    x: Math.sin(theta) * Math.cos(phi),
    y: Math.cos(theta),
    z: Math.sin(theta) * Math.sin(phi),
  });
}

export function anglesFromVec(v: Vec3): { thetaDeg: number; phiDeg: number } {
  const n = normalizeVec3(v);
  const clampedY = Math.max(-1, Math.min(1, n.y));
  const thetaDeg = (Math.acos(clampedY) * 180) / Math.PI;
  let phiDeg = (Math.atan2(n.z, n.x) * 180) / Math.PI;
  if (phiDeg < 0) phiDeg += 360;
  return { thetaDeg, phiDeg };
}

function buildSpinForSite(
  geometry: LatticeGeometry,
  cellX: number,
  cellY: number,
  sublattice: number,
  preset: SpinPreset,
  rng: () => number,
): Vec3 {
  if (preset === 'ferromagnetic') {
    return { x: 0, y: 1, z: 0 };
  }

  if (preset === 'antiferromagnetic') {
    if (geometry === 'honeycomb') {
      return sublattice === 0 ? { x: 0, y: 1, z: 0 } : { x: 0, y: -1, z: 0 };
    }
    if (geometry === 'kagome') {
      const s = sublattice === 0 ? 1 : -1;
      return { x: 0, y: s, z: 0 };
    }
    const sign = (cellX + cellY) % 2 === 0 ? 1 : -1;
    return { x: 0, y: sign, z: 0 };
  }

  if (preset === 'coplanar_120') {
    let idx = 0;
    if (geometry === 'triangular') {
      idx = (cellX + 2 * cellY) % 3;
    } else if (geometry === 'kagome') {
      idx = sublattice % 3;
    } else if (geometry === 'honeycomb') {
      idx = (cellX + cellY + sublattice) % 3;
    } else {
      idx = (cellX + cellY) % 3;
    }
    const angle = (idx * 2 * Math.PI) / 3;
    return normalizeVec3({ x: Math.cos(angle), y: Math.sin(angle) * 0.28, z: Math.sin(angle) });
  }

  // seeded_random unit vector on S^2
  const z = 2 * rng() - 1;
  const phi = 2 * Math.PI * rng();
  const r = Math.sqrt(Math.max(0, 1 - z * z));
  return normalizeVec3({ x: r * Math.cos(phi), y: z, z: r * Math.sin(phi) });
}

function centerPositions(sites: LatticeSite[]): void {
  if (sites.length === 0) return;
  let cx = 0;
  let cz = 0;
  for (const site of sites) {
    cx += site.position.x;
    cz += site.position.z;
  }
  cx /= sites.length;
  cz /= sites.length;
  for (const site of sites) {
    site.position.x -= cx;
    site.position.z -= cz;
  }
}

export function generateLatticePreview(
  geometry: LatticeGeometry,
  nx: number,
  ny: number,
  preset: SpinPreset = 'antiferromagnetic',
  seed = 42,
): LatticeData {
  const rng = mulberry32(seed);
  const sites: LatticeSite[] = [];
  const bonds: LatticeBond[] = [];

  let spacing = 1.45;
  let bondCutoff = 1.55;
  let coordinationTarget = 4;
  let bipartite = true;
  let geometricallyFrustratedAfm = false;

  if (geometry === 'square') {
    spacing = 1.55;
    bondCutoff = spacing * 1.12;
    coordinationTarget = 4;
    bipartite = true;
    geometricallyFrustratedAfm = false;

    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        sites.push({
          id: sites.length,
          position: { x: i * spacing, y: 0, z: j * spacing },
          spin: buildSpinForSite(geometry, i, j, 0, preset, rng),
          cellX: i,
          cellY: j,
          sublattice: 0,
          neighbors: [],
        });
      }
    }
  } else if (geometry === 'triangular') {
    spacing = 1.65;
    bondCutoff = spacing * 1.12;
    coordinationTarget = 6;
    bipartite = false;
    geometricallyFrustratedAfm = true;

    const a1x = spacing;
    const a2x = spacing * 0.5;
    const a2z = spacing * (Math.sqrt(3) / 2);

    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        sites.push({
          id: sites.length,
          position: { x: i * a1x + j * a2x, y: 0, z: j * a2z },
          spin: buildSpinForSite(geometry, i, j, 0, preset, rng),
          cellX: i,
          cellY: j,
          sublattice: 0,
          neighbors: [],
        });
      }
    }
  } else if (geometry === 'kagome') {
    const a = 2.6;
    const nnDist = a * 0.5;
    bondCutoff = nnDist * 1.14;
    coordinationTarget = 4;
    bipartite = false;
    geometricallyFrustratedAfm = true;

    const a1x = a;
    const a2x = a * 0.5;
    const a2z = a * (Math.sqrt(3) / 2);
    const basis: Array<[number, number]> = [
      [0, 0],
      [0.5 * a1x, 0],
      [0.5 * a2x, 0.5 * a2z],
    ];

    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const ox = i * a1x + j * a2x;
        const oz = j * a2z;
        basis.forEach(([bx, bz], sub) => {
          sites.push({
            id: sites.length,
            position: { x: ox + bx, y: 0, z: oz + bz },
            spin: buildSpinForSite(geometry, i, j, sub, preset, rng),
            cellX: i,
            cellY: j,
            sublattice: sub,
            neighbors: [],
          });
        });
      }
    }
  } else {
    // honeycomb
    const bondLen = 1.15;
    const a = bondLen * Math.sqrt(3);
    bondCutoff = bondLen * 1.14;
    coordinationTarget = 3;
    bipartite = true;
    geometricallyFrustratedAfm = false;

    const a1x = a;
    const a2x = a * 0.5;
    const a2z = a * (Math.sqrt(3) / 2);
    const basis: Array<[number, number]> = [
      [0, 0],
      [0, bondLen],
    ];

    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const ox = i * a1x + j * a2x;
        const oz = j * a2z;
        basis.forEach(([bx, bz], sub) => {
          sites.push({
            id: sites.length,
            position: { x: ox + bx, y: 0, z: oz + bz },
            spin: buildSpinForSite(geometry, i, j, sub, preset, rng),
            cellX: i,
            cellY: j,
            sublattice: sub,
            neighbors: [],
          });
        });
      }
    }
  }

  centerPositions(sites);

  // Build nearest-neighbor graph from exact Euclidean spacing
  for (let i = 0; i < sites.length; i++) {
    for (let j = i + 1; j < sites.length; j++) {
      const dx = sites[i].position.x - sites[j].position.x;
      const dy = sites[i].position.y - sites[j].position.y;
      const dz = sites[i].position.z - sites[j].position.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 0.05 && dist <= bondCutoff) {
        sites[i].neighbors.push(j);
        sites[j].neighbors.push(i);
        bonds.push({
          id: `${i}-${j}`,
          source: i,
          target: j,
          distance: Number(dist.toFixed(3)),
        });
      }
    }
  }

  return {
    geometry,
    nx,
    ny,
    sites,
    bonds,
    coordinationTarget,
    bipartite,
    geometricallyFrustratedAfm,
  };
}
