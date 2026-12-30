import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { boxFromCenter } from '../game/collision';
import { useCollider } from '../game/useCollider';
import { fabricTexture, rugTexture, woodTexture } from './textures';

const BOOK_COLORS = ['#5a2b26', '#2f3b33', '#3b3226', '#4a3a2a', '#26333d', '#5c4a2e', '#3a2a2e'];

export function Rug() {
  const tex = useMemo(rugTexture, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0.02]} position={[0.2, 0.008, 0.9]} receiveShadow>
      <planeGeometry args={[3.5, 2.7]} />
      <meshStandardMaterial map={tex} roughness={1} color="#b9a893" />
    </mesh>
  );
}

export function Sofa() {
  const tex = useMemo(() => fabricTexture('#4a3f35'), []);
  const woodTex = useMemo(woodTexture, []);
  const pos: [number, number, number] = [-3.1, 0, 0.2];
  useCollider('sofa', boxFromCenter(pos[0], pos[2], 1.0, 2.42));

  return (
    <group position={pos}>
      <mesh position={[0, 0.31, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.95, 0.3, 2.4]} />
        <meshStandardMaterial map={tex} roughness={0.95} color="#8a7d6c" />
      </mesh>
      <mesh position={[-0.37, 0.66, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 0.86, 2.4]} />
        <meshStandardMaterial map={tex} roughness={0.95} color="#8a7d6c" />
      </mesh>
      {[-1.09, 1.09].map((z, i) => (
        <mesh key={`arm-${i}`} position={[0, 0.56, z]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.36, 0.22]} />
          <meshStandardMaterial map={tex} roughness={0.95} color="#8a7d6c" />
        </mesh>
      ))}
      {[-0.52, 0.52].map((z, i) => (
        <mesh key={`seat-${i}`} position={[0.02, 0.48, z]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.14, 0.98]} />
          <meshStandardMaterial map={tex} roughness={1} color="#95897a" />
        </mesh>
      ))}
      {[-0.52, 0.52].map((z, i) => (
        <mesh key={`backc-${i}`} position={[-0.2, 0.72, z]} rotation={[0, 0, 0.12]} castShadow>
          <boxGeometry args={[0.16, 0.5, 0.94]} />
          <meshStandardMaterial map={tex} roughness={1} color="#8a7d6c" />
        </mesh>
      ))}
      {[
        [-0.35, 0.07, -1.08],
        [-0.35, 0.07, 1.08],
        [0.35, 0.07, -1.08],
        [0.35, 0.07, 1.08],
      ].map((p, i) => (
        <mesh key={`leg-${i}`} position={p as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.028, 0.022, 0.14, 8]} />
          <meshStandardMaterial map={woodTex} color="#4a3423" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function Armchair() {
  const tex = useMemo(() => fabricTexture('#4d3b33'), []);
  const pos: [number, number, number] = [2.35, 0, 1.85];
  useCollider('armchair', boxFromCenter(pos[0], pos[2], 1.0, 1.0));
  return (
    <group position={pos} rotation={[0, -0.6, 0]}>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.28, 0.9]} />
        <meshStandardMaterial map={tex} roughness={0.95} color="#8d7f70" />
      </mesh>
      <mesh position={[-0.34, 0.66, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.82, 0.9]} />
        <meshStandardMaterial map={tex} roughness={0.95} color="#8d7f70" />
      </mesh>
      {[-0.4, 0.4].map((z, i) => (
        <mesh key={i} position={[0, 0.54, z]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.32, 0.18]} />
          <meshStandardMaterial map={tex} roughness={0.95} color="#8d7f70" />
        </mesh>
      ))}
      <mesh position={[0.02, 0.46, 0]} castShadow>
        <boxGeometry args={[0.7, 0.13, 0.66]} />
        <meshStandardMaterial map={tex} roughness={1} color="#9a8c7c" />
      </mesh>
    </group>
  );
}

export function CoffeeTable() {
  const woodTex = useMemo(woodTexture, []);
  const pos: [number, number, number] = [0.2, 0, 0.9];
  useCollider('coffee-table', boxFromCenter(pos[0], pos[2], 1.5, 0.82));
  return (
    <group position={pos}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.06, 0.8]} />
        <meshStandardMaterial map={woodTex} color="#6b4b2f" roughness={0.55} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <boxGeometry args={[1.3, 0.04, 0.62]} />
        <meshStandardMaterial map={woodTex} color="#5a3f28" roughness={0.7} />
      </mesh>
      {[
        [-0.66, 0.32],
        [0.66, 0.32],
        [-0.66, -0.32],
        [0.66, -0.32],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.2, z]} castShadow>
          <boxGeometry args={[0.07, 0.4, 0.07]} />
          <meshStandardMaterial map={woodTex} color="#553b25" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

export function SideTable() {
  const woodTex = useMemo(woodTexture, []);
  const pos: [number, number, number] = [3.06, 0, 0.52];
  useCollider('side-table', boxFromCenter(pos[0], pos[2], 0.6, 0.6));
  return (
    <group position={pos}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.045, 0.56]} />
        <meshStandardMaterial map={woodTex} color="#63452c" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.31, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.56, 10]} />
        <meshStandardMaterial map={woodTex} color="#553b25" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.05, 14]} />
        <meshStandardMaterial map={woodTex} color="#4b3320" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Books({
  instances,
}: {
  instances: Array<{ x: number; y: number; w: number; h: number; d: number; color: string; tilt: number; z: number }>;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const color = new THREE.Color();
    instances.forEach((b, i) => {
      q.setFromEuler(new THREE.Euler(0, 0, b.tilt));
      pos.set(b.x, b.y, b.z);
      scl.set(b.w, b.h, b.d);
      m.compose(pos, q, scl);
      mesh.setMatrixAt(i, m);
      color.set(b.color);
      mesh.setColorAt(i, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [instances]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, instances.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  );
}

export function Bookshelf() {
  const woodTex = useMemo(woodTexture, []);
  const pos: [number, number, number] = [2.4, 0, -3.38];
  useCollider('bookshelf', boxFromCenter(pos[0], pos[2], 1.52, 0.38));

  const books = useMemo(() => {
    const list: Array<{ x: number; y: number; w: number; h: number; d: number; color: string; tilt: number; z: number }> = [];
    let seed = 11;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const shelfY = [0.3, 0.74, 1.18, 1.62];
    for (const y of shelfY) {
      let x = -0.66;
      while (x < 0.6) {
        const w = 0.035 + rnd() * 0.035;
        const h = 0.2 + rnd() * 0.1;
        if (x + w > 0.66) break;
        list.push({
          x: x + w / 2,
          y: y + h / 2 + 0.02,
          w,
          h,
          d: 0.18 + rnd() * 0.04,
          color: BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)],
          tilt: rnd() > 0.92 ? 0.14 : 0,
          z: 0.02 + rnd() * 0.02,
        });
        x += w + 0.004;
      }
    }
    return list;
  }, []);

  return (
    <group position={pos}>
      <mesh position={[0, 1.06, -0.16]} castShadow receiveShadow>
        <boxGeometry args={[1.52, 2.12, 0.04]} />
        <meshStandardMaterial map={woodTex} color="#3f2c1c" roughness={0.85} />
      </mesh>
      {[-0.74, 0.74].map((x, i) => (
        <mesh key={`side-${i}`} position={[x, 1.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.05, 2.12, 0.36]} />
          <meshStandardMaterial map={woodTex} color="#4a3423" roughness={0.8} />
        </mesh>
      ))}
      {[0.28, 0.72, 1.16, 1.6, 2.04].map((y, i) => (
        <mesh key={`shelf-${i}`} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.46, 0.04, 0.34]} />
          <meshStandardMaterial map={woodTex} color="#4a3423" roughness={0.8} />
        </mesh>
      ))}
      <Books instances={books} />
    </group>
  );
}

export function Fireplace() {
  const woodTex = useMemo(woodTexture, []);
  const stone = '#39352f';
  const light = useRef<THREE.PointLight>(null);
  const ember = useRef<THREE.MeshStandardMaterial>(null);
  const pos: [number, number, number] = [-3.72, 0, -2.35];
  useCollider('fireplace', boxFromCenter(pos[0], pos[2], 0.6, 1.8));

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (light.current) {
      light.current.intensity = 12 + Math.sin(t * 7.3) * 1.8 + Math.sin(t * 17.1) * 1.1;
    }
    if (ember.current) {
      ember.current.emissiveIntensity = 1.1 + Math.sin(t * 5.2) * 0.35;
    }
  });

  return (
    <group position={pos}>
      <mesh position={[0.05, 0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.75, 0.12, 1.85]} />
        <meshStandardMaterial color="#2c2924" roughness={0.95} />
      </mesh>
      {[-0.82, 0.82].map((z, i) => (
        <mesh key={`pil-${i}`} position={[0, 0.62, z]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 1.24, 0.2]} />
          <meshStandardMaterial color={stone} roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.13, 1.86]} />
        <meshStandardMaterial map={woodTex} color="#4a3423" roughness={0.75} />
      </mesh>
      <mesh position={[-0.06, 0.62, 0]} receiveShadow>
        <boxGeometry args={[0.3, 1.0, 1.46]} />
        <meshStandardMaterial color="#0b0908" roughness={1} />
      </mesh>
      <mesh position={[-0.17, 0.16, 0]}>
        <boxGeometry args={[0.12, 0.1, 1.1]} />
        <meshStandardMaterial ref={ember} color="#2a1208" emissive="#ff5a14" emissiveIntensity={1.1} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[-0.3, 0.45, 0]} color="#ff7a2a" intensity={12} distance={7} decay={2} />
      <mesh position={[0.02, 1.42, -0.5]} castShadow>
        <boxGeometry args={[0.28, 0.16, 0.22]} />
        <meshStandardMaterial map={woodTex} color="#3d2a1b" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function CeilingLamp() {
  return (
    <group position={[0, 0, 0.4]}>
      <mesh position={[0, 2.68, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.26, 6]} />
        <meshStandardMaterial color="#1a1613" />
      </mesh>
      <mesh position={[0, 2.5, 0]} castShadow>
        <coneGeometry args={[0.3, 0.26, 18, 1, true]} />
        <meshStandardMaterial
          color="#d8c9a8"
          roughness={0.85}
          side={THREE.DoubleSide}
          emissive="#3a2a14"
          emissiveIntensity={0.35}
        />
      </mesh>
      <mesh position={[0, 2.44, 0]}>
        <sphereGeometry args={[0.045, 12, 10]} />
        <meshStandardMaterial color="#fff0d0" emissive="#ffcf8a" emissiveIntensity={3} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function FloorLamp() {
  const pos: [number, number, number] = [3.55, 0, 2.9];
  useCollider('floor-lamp', boxFromCenter(pos[0], pos[2], 0.45, 0.45));
  return (
    <group position={pos}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 0.04, 14]} />
        <meshStandardMaterial color="#2b2620" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.022, 1.56, 8]} />
        <meshStandardMaterial color="#3a3229" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 1.62, 0]} castShadow>
        <coneGeometry args={[0.2, 0.26, 16, 1, true]} />
        <meshStandardMaterial
          color="#c9b795"
          roughness={0.9}
          side={THREE.DoubleSide}
          emissive="#2e2110"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <sphereGeometry args={[0.04, 10, 8]} />
        <meshStandardMaterial color="#ffe9c6" emissive="#ffbe73" emissiveIntensity={2.4} toneMapped={false} />
      </mesh>
    </group>
  );
}
