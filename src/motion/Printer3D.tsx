import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {useVideoConfig} from 'remotion';
import {NL} from './brand';

/**
 * El monograma NL de Next Layer impreso capa por capa, en 3D de verdad
 * (three.js). Cada capa es la sección horizontal de las letras N y L, así que se
 * ven las líneas de capa como en una pieza FDM. La capa en curso la va trazando
 * la boquilla y sale naranja (caliente); las de abajo se enfrían a azul.
 */

const H = 2; // alto de las letras
const W_STROKE = 0.5;
const N_WIDTH = 1.6;
const L_WIDTH = 1.25;
const GAP = 0.22;
const DEPTH = 0.62;
export const LAYERS = 44;
const LAYER_H = H / LAYERS;
const DIAG_T = 0.26;
const TOTAL_W = N_WIDTH + GAP + L_WIDTH;
const X0 = -TOTAL_W / 2;

type Interval = [number, number];

const merge = (list: Interval[]): Interval[] => {
  const s = [...list].sort((a, b) => a[0] - b[0]);
  const out: Interval[] = [];
  for (const it of s) {
    const last = out[out.length - 1];
    if (last && it[0] <= last[1]) last[1] = Math.max(last[1], it[1]);
    else out.push([it[0], it[1]]);
  }
  return out;
};

/** Intervalos en x de la capa a la altura y (0..H). */
const slice = (y: number): Interval[] => {
  const n: Interval[] = [
    [0, W_STROKE],
    [N_WIDTH - W_STROKE, N_WIDTH],
  ];
  const xl = (N_WIDTH - W_STROKE - DIAG_T) * (1 - y / H);
  n.push([xl, xl + W_STROKE + DIAG_T]);
  const lx = N_WIDTH + GAP;
  const l: Interval[] = [[lx, lx + W_STROKE]];
  if (y < W_STROKE * 0.92) l.push([lx, lx + L_WIDTH]);
  return [...merge(n), ...merge(l)].map(([a, b]) => [a + X0, b + X0]);
};

const SLICES = Array.from({length: LAYERS}, (_, i) => slice((i + 0.5) * LAYER_H));

const BLUE = new THREE.Color(NL.azul);
const HOT = new THREE.Color(NL.naranjo);

const CameraRig: React.FC<{angle: number; elevation: number; distance: number; shake: number; lookY: number}> = ({
  angle,
  elevation,
  distance,
  shake,
  lookY,
}) => {
  const camera = useThree((s) => s.camera);
  const x = Math.sin(angle) * distance * Math.cos(elevation);
  const z = Math.cos(angle) * distance * Math.cos(elevation);
  const y = Math.sin(elevation) * distance + lookY;
  camera.position.set(x + shake * 0.9, y + shake * 0.5, z);
  camera.lookAt(shake * 0.4, lookY, 0);
  camera.updateProjectionMatrix();
  return null;
};

export type Printer3DProps = {
  /** 0..1: cuánto de la pieza está impreso. */
  progress: number;
  /** Ángulo de cámara en radianes (órbita). */
  angle: number;
  elevation?: number;
  distance?: number;
  /** Capa desde la que se corre la pieza (falla de "layer shift"). */
  shiftFrom?: number;
  /** Cuánto se corre (unidades de escena). */
  shift?: number;
  shake?: number;
  nozzle?: boolean;
  /** 0..1: brillo de terminado que barre la pieza. */
  shine?: number;
  /** Tinte de alerta para la falla (0..1). */
  alarm?: number;
  lookY?: number;
  scale?: number;
};

const Scene: React.FC<Printer3DProps> = ({
  progress,
  angle,
  elevation = 0.42,
  distance = 10,
  shiftFrom = 9999,
  shift = 0,
  shake = 0,
  nozzle = true,
  shine = -1,
  alarm = 0,
  lookY = 0.15,
  scale = 1,
}) => {
  const exact = Math.max(0, Math.min(1, progress)) * LAYERS;
  const current = Math.min(LAYERS - 1, Math.floor(exact));
  const frac = progress >= 1 ? 1 : exact - current;

  const plateGrid = useMemo(() => {
    const g = new THREE.GridHelper(7, 28, NL.azul, '#0b3a9e');
    (g.material as THREE.Material).transparent = true;
    (g.material as THREE.Material).opacity = 0.55;
    return g;
  }, []);

  const meshes: React.ReactNode[] = [];
  let nozzleX = X0;
  for (let i = 0; i <= current; i++) {
    const intervals = SLICES[i];
    const y = i * LAYER_H - H / 2 + LAYER_H / 2;
    const dx = i >= shiftFrom ? shift : 0;
    // Recién impresa = naranjo; se enfría en ~6 capas.
    const age = current - i + (1 - frac);
    const heat = progress >= 1 ? 0 : Math.max(0, 1 - age / 6);
    const color = BLUE.clone().lerp(HOT, heat);
    if (alarm > 0 && i >= shiftFrom) color.lerp(HOT, alarm * 0.7);
    const shineAmt = shine < 0 ? 0 : Math.max(0, 1 - Math.abs(i / LAYERS - shine) * 7);
    const emissive = HOT.clone().multiplyScalar(heat * 0.9).add(new THREE.Color('#9fd3ff').multiplyScalar(shineAmt * 0.8));
    const minX = intervals[0][0];
    const maxX = intervals[intervals.length - 1][1];
    const limit = i === current ? minX + (maxX - minX) * frac : Infinity;
    if (i === current) nozzleX = limit;
    intervals.forEach(([a, b], k) => {
      const bb = Math.min(b, limit);
      if (bb <= a) return;
      const w = bb - a;
      meshes.push(
        <mesh key={`${i}-${k}`} position={[a + w / 2 + dx, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[w, LAYER_H * 0.84, DEPTH]} />
          <meshStandardMaterial color={color} emissive={emissive} roughness={0.38} metalness={0.08} />
        </mesh>,
      );
    });
  }

  const topY = (current + 1) * LAYER_H - H / 2;
  const nozzleZ = Math.sin(exact * 9) * DEPTH * 0.35;
  const showNozzle = nozzle && progress < 1;

  return (
    <>
      <CameraRig angle={angle} elevation={elevation} distance={distance} shake={shake} lookY={lookY} />
      <fog attach="fog" args={['#010b2e', 15, 28]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#bfe3ff', '#011D62', 0.8]} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} castShadow />
      <directionalLight position={[-5, 2, -3]} intensity={1.1} color={NL.azul} />
      <pointLight position={[nozzleX, topY + 0.3, nozzleZ + 0.6]} intensity={showNozzle ? 6 : 0} distance={2.5} color={NL.naranjo} />
      <group scale={scale}>
        {meshes}
        {/* cama de impresión */}
        <mesh position={[0, -H / 2 - 0.06, 0]} receiveShadow>
          <boxGeometry args={[4.6, 0.1, 2.2]} />
          <meshStandardMaterial color="#0a1a4a" roughness={0.6} metalness={0.3} />
        </mesh>
        <primitive object={plateGrid} position={[0, -H / 2 - 0.005, 0]} />
        {showNozzle ? (
          <group position={[nozzleX, topY + 0.02, nozzleZ]}>
            {/* punta */}
            <mesh position={[0, 0.12, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.09, 0.22, 24]} />
              <meshStandardMaterial color="#d9a441" metalness={0.9} roughness={0.25} />
            </mesh>
            {/* bloque calefactor */}
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.42, 0.36, 0.36]} />
              <meshStandardMaterial color={NL.naranjo} emissive={NL.naranjo} emissiveIntensity={0.35} roughness={0.4} />
            </mesh>
            {/* disipador */}
            {[0, 1, 2, 3, 4].map((k) => (
              <mesh key={k} position={[0, 0.7 + k * 0.08, 0]}>
                <boxGeometry args={[0.5, 0.04, 0.44]} />
                <meshStandardMaterial color="#c9d3e6" metalness={0.8} roughness={0.3} />
              </mesh>
            ))}
            {/* hilo que baja */}
            <mesh position={[0, 2.2, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 2.6, 12]} />
              <meshStandardMaterial color={NL.azul} />
            </mesh>
          </group>
        ) : null}
      </group>
    </>
  );
};

export const Printer3D: React.FC<Printer3DProps> = (props) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{alpha: true, antialias: true}} camera={{fov: 34, position: [0, 2, 7]}}>
      <Scene {...props} />
    </ThreeCanvas>
  );
};
