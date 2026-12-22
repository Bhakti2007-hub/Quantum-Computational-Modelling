import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { LatticeBond, LatticeData, LatticeSite, ModelType, Vec3 } from '../../types/lab';
import { dotVec3, normalizeVec3 } from '../../utils/latticeGenerator';

interface SpinLattice3DProps {
  lattice: LatticeData;
  model: ModelType;
  jCoupling: number;
  selectedSiteId: number | null;
  onSelectSite?: (siteId: number) => void;
  showBonds?: boolean;
  highlightFrustration?: boolean;
  autoRotate?: boolean;
  resetSignal?: number;
  compact?: boolean;
}

function isBondOpposingPreference(
  a: LatticeSite,
  b: LatticeSite,
  model: ModelType,
  jCoupling: number,
): boolean | null {
  if (Math.abs(jCoupling) < 1e-6) return null;
  const alignment = dotVec3(normalizeVec3(a.spin), normalizeVec3(b.spin));
  if (Math.abs(alignment) < 0.05) return null;

  // Ising convention: H = -J sum s_i s_j -> J > 0 wants alignment > 0; J < 0 wants alignment < 0
  // Heisenberg convention: H = J sum S_i . S_j -> J > 0 wants alignment < 0; J < 0 wants alignment > 0
  const wantsParallel = model === 'ising' ? jCoupling > 0 : jCoupling < 0;
  return wantsParallel ? alignment < 0 : alignment > 0;
}

function getSpinColor(spin: Vec3): string {
  if (spin.y >= 0.25) return '#C8E84A'; // Electric Lime (up)
  if (spin.y <= -0.25) return '#EF8738'; // Research Orange (down)
  return '#E8EDE2'; // Neutral in-plane
}

interface SpinSiteMeshProps {
  site: LatticeSite;
  selected: boolean;
  isNeighborOfSelected: boolean;
  onSelect?: (id: number) => void;
}

const UP_VEC = new THREE.Vector3(0, 1, 0);

const SpinSiteMesh: React.FC<SpinSiteMeshProps> = ({
  site,
  selected,
  isNeighborOfSelected,
  onSelect,
}) => {
  const arrowGroupRef = useRef<THREE.Group>(null);
  const targetQuat = useMemo(() => {
    const dir = normalizeVec3(site.spin);
    const v = new THREE.Vector3(dir.x, dir.y, dir.z);
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(UP_VEC, v);
    return q;
  }, [site.spin.x, site.spin.y, site.spin.z]);

  useFrame((_, delta) => {
    if (!arrowGroupRef.current) return;
    const step = Math.min(1, delta * 10);
    arrowGroupRef.current.quaternion.slerp(targetQuat, step);
  });

  const spinColor = getSpinColor(site.spin);
  const atomColor = selected ? '#C8E84A' : isNeighborOfSelected ? '#75B843' : '#24432B';
  const emissive = selected ? '#75B843' : isNeighborOfSelected ? '#1E3A24' : '#000000';

  return (
    <group position={[site.position.x, site.position.y, site.position.z]}>
      {/* Atomic lattice site */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.(site.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[selected ? 0.21 : 0.16, 20, 20]} />
        <meshStandardMaterial
          color={atomColor}
          emissive={emissive}
          emissiveIntensity={selected ? 0.45 : 0.2}
          roughness={0.35}
          metalness={0.35}
        />
      </mesh>

      {/* Selection ring */}
      {selected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[0.28, 0.34, 32]} />
          <meshBasicMaterial color="#C8E84A" side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Directional magnetic spin vector */}
      <group ref={arrowGroupRef}>
        <mesh position={[0, 0.0, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.92, 12]} />
          <meshStandardMaterial color={spinColor} roughness={0.3} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <coneGeometry args={[0.115, 0.28, 16]} />
          <meshStandardMaterial color={spinColor} roughness={0.25} metalness={0.25} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <sphereGeometry args={[0.052, 10, 10]} />
          <meshStandardMaterial color={spinColor} roughness={0.4} metalness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

interface BondTubeProps {
  bond: LatticeBond;
  source: LatticeSite;
  target: LatticeSite;
  model: ModelType;
  jCoupling: number;
  highlightFrustration: boolean;
  touchesSelected: boolean;
}

const BondTube: React.FC<BondTubeProps> = ({
  source,
  target,
  model,
  jCoupling,
  highlightFrustration,
  touchesSelected,
}) => {
  const { midpoint, quaternion, length } = useMemo(() => {
    const start = new THREE.Vector3(source.position.x, source.position.y, source.position.z);
    const end = new THREE.Vector3(target.position.x, target.position.y, target.position.z);
    const diff = new THREE.Vector3().subVectors(end, start);
    const len = diff.length();
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const dir = diff.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(UP_VEC, dir);
    return { midpoint: mid, quaternion: quat, length: len };
  }, [source.position, target.position]);

  const opposing = highlightFrustration
    ? isBondOpposingPreference(source, target, model, jCoupling)
    : null;

  let color = '#354637';
  let opacity = 0.65;
  let radius = 0.022;

  if (opposing === true) {
    color = '#EF8738';
    opacity = 0.92;
    radius = touchesSelected ? 0.044 : 0.032;
  } else if (opposing === false) {
    color = '#75B843';
    opacity = 0.72;
    radius = touchesSelected ? 0.04 : 0.026;
  } else if (touchesSelected) {
    color = '#C8E84A';
    opacity = 0.9;
    radius = 0.038;
  }

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, length, 8]} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={opacity}
        roughness={0.55}
        metalness={0.1}
      />
    </mesh>
  );
};

interface CameraRigProps {
  resetSignal: number;
  autoRotate: boolean;
  compact: boolean;
}

const CameraRig: React.FC<CameraRigProps> = ({ resetSignal, autoRotate, compact }) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const prevSignal = useRef(resetSignal);

  useFrame(() => {
    if (prevSignal.current !== resetSignal) {
      prevSignal.current = resetSignal;
      const dist = compact ? 9.5 : 11.2;
      camera.position.set(dist * 0.68, dist * 0.62, dist * 0.72);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      autoRotate={autoRotate}
      autoRotateSpeed={0.65}
      minDistance={3.5}
      maxDistance={24}
      maxPolarAngle={Math.PI * 0.85}
    />
  );
};

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-forest-secondary p-6 text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-voltage-orange">
            WebGL Renderer Unavailable
          </p>
          <p className="mt-2 max-w-sm text-xs text-ink-muted">
            Interactive 3D rendering requires WebGL support in your browser. Lattice data and API
            controls remain functional.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export const SpinLattice3D: React.FC<SpinLattice3DProps> = ({
  lattice,
  model,
  jCoupling,
  selectedSiteId,
  onSelectSite,
  showBonds = true,
  highlightFrustration = true,
  autoRotate = false,
  resetSignal = 0,
  compact = false,
}) => {
  const [contextLost, setContextLost] = useState(false);

  const selectedNeighbors = useMemo(() => {
    if (selectedSiteId === null) return new Set<number>();
    const site = lattice.sites.find((s) => s.id === selectedSiteId);
    return new Set(site?.neighbors ?? []);
  }, [lattice.sites, selectedSiteId]);

  const initialPos: [number, number, number] = compact ? [6.4, 5.9, 6.8] : [7.6, 6.9, 8.1];

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-forest-secondary p-6 text-center">
        <p className="font-mono text-xs uppercase tracking-wider text-voltage-orange">
          WebGL Context Lost
        </p>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="mt-3 rounded border border-voltage-green px-3 py-1.5 font-mono text-xs text-voltage-lime hover:bg-forest-deep"
        >
          Reload Viewport
        </button>
      </div>
    );
  }

  return (
    <CanvasErrorBoundary>
      <div className="relative h-full w-full overflow-hidden rounded-md bg-forest-black">
        <Canvas
          camera={{ position: initialPos, fov: 40, near: 0.1, far: 100 }}
          dpr={[1, 2]}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
        >
          <color attach="background" args={['#111A13']} />
          <fog attach="fog" args={['#111A13', 18, 36]} />

          <ambientLight intensity={0.62} color="#E8EDE2" />
          <directionalLight position={[10, 14, 8]} intensity={1.05} color="#F0F3E9" />
          <directionalLight position={[-8, -6, -8]} intensity={0.35} color="#75B843" />

          <Grid
            position={[0, -0.78, 0]}
            args={[26, 26]}
            cellSize={1}
            cellThickness={0.5}
            cellColor="#24432B"
            sectionSize={4}
            sectionThickness={1}
            sectionColor="#354637"
            fadeDistance={24}
            fadeStrength={1.2}
          />

          <group>
            {showBonds &&
              lattice.bonds.map((bond) => {
                const source = lattice.sites[bond.source];
                const target = lattice.sites[bond.target];
                if (!source || !target) return null;
                const touchesSelected =
                  selectedSiteId !== null &&
                  (bond.source === selectedSiteId || bond.target === selectedSiteId);
                return (
                  <BondTube
                    key={bond.id}
                    bond={bond}
                    source={source}
                    target={target}
                    model={model}
                    jCoupling={jCoupling}
                    highlightFrustration={highlightFrustration}
                    touchesSelected={touchesSelected}
                  />
                );
              })}

            {lattice.sites.map((site) => (
              <SpinSiteMesh
                key={site.id}
                site={site}
                selected={site.id === selectedSiteId}
                isNeighborOfSelected={selectedNeighbors.has(site.id)}
                onSelect={onSelectSite}
              />
            ))}
          </group>

          <CameraRig resetSignal={resetSignal} autoRotate={autoRotate} compact={compact} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
};
