import { useMemo } from 'react';
import * as THREE from 'three';
import { boxFromCenter } from '../game/collision';
import { useCollider } from '../game/useCollider';
import { fabricTexture, woodTexture } from './textures';

export interface BoxSpec {
  p: [number, number, number];
  s: [number, number, number];
  c: string;
  m?: number;
  r?: [number, number, number];
  wood?: boolean;
  fabric?: boolean;
}

interface PropGroupProps {
  id: string;
  at: [number, number, number];
  rot?: number;
  boxes: BoxSpec[];
  /** صندوق تصادم حول القطعة (نصف الأبعاد) */
  collider?: { w: number; d: number };
  y?: number;
}

/** قطعة أثاث مركّبة من صناديق — خفيفة وقابلة لإعادة الاستخدام */
export function PropGroup({ id, at, rot = 0, boxes, collider, y = 0 }: PropGroupProps) {
  const wood = useMemo(woodTexture, []);
  const fabric = useMemo(() => fabricTexture('#4a3f35'), []);
  const box = collider
    ? { ...boxFromCenter(at[0], at[2], collider.w, collider.d), active: true }
    : { minX: 0, maxX: 0, minZ: 0, maxZ: 0, active: false };
  useCollider(id, box);
  return (
    <group position={[at[0], y, at[2]]} rotation={[0, rot, 0]}>
      {boxes.map((b, i) => (
        <mesh key={i} position={b.p} rotation={b.r ?? [0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={b.s} />
          <meshStandardMaterial
            map={b.wood ? wood : b.fabric ? fabric : undefined}
            color={b.c}
            roughness={b.m ? 0.4 : 0.85}
            metalness={b.m ?? 0}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------ قطع جاهزة ------------------------------ */
export const presets = {
  table: (w = 1.2, d = 0.7, h = 0.75): BoxSpec[] => [
    { p: [0, h, 0], s: [w, 0.06, d], c: '#6b4b2f', wood: true },
    { p: [-w / 2 + 0.06, h / 2, -d / 2 + 0.06], s: [0.07, h, 0.07], c: '#553b25', wood: true },
    { p: [w / 2 - 0.06, h / 2, -d / 2 + 0.06], s: [0.07, h, 0.07], c: '#553b25', wood: true },
    { p: [-w / 2 + 0.06, h / 2, d / 2 - 0.06], s: [0.07, h, 0.07], c: '#553b25', wood: true },
    { p: [w / 2 - 0.06, h / 2, d / 2 - 0.06], s: [0.07, h, 0.07], c: '#553b25', wood: true },
  ],
  chair: (): BoxSpec[] => [
    { p: [0, 0.45, 0], s: [0.42, 0.05, 0.42], c: '#5a4128', wood: true },
    { p: [0, 0.72, -0.18], s: [0.42, 0.5, 0.05], c: '#5a4128', wood: true },
    { p: [-0.17, 0.22, -0.17], s: [0.05, 0.45, 0.05], c: '#4a3423', wood: true },
    { p: [0.17, 0.22, -0.17], s: [0.05, 0.45, 0.05], c: '#4a3423', wood: true },
    { p: [-0.17, 0.22, 0.17], s: [0.05, 0.45, 0.05], c: '#4a3423', wood: true },
    { p: [0.17, 0.22, 0.17], s: [0.05, 0.45, 0.05], c: '#4a3423', wood: true },
  ],
  cabinet: (w = 1, d = 0.5, h = 0.9): BoxSpec[] => [
    { p: [0, h / 2, 0], s: [w, h, d], c: '#4f3a26', wood: true },
    { p: [0, h / 2, d / 2 + 0.005], s: [w * 0.46, h * 0.8, 0.02], c: '#5d4630', wood: true },
    { p: [w * 0.24, h / 2, d / 2 + 0.02], s: [0.03, 0.06, 0.02], c: '#9a8a6a', m: 0.7 },
  ],
  shelf: (w = 1.4, d = 0.32, h = 1.9, levels = 4): BoxSpec[] => {
    const out: BoxSpec[] = [
      { p: [-w / 2, h / 2, 0], s: [0.05, h, d], c: '#4a3423', wood: true },
      { p: [w / 2, h / 2, 0], s: [0.05, h, d], c: '#4a3423', wood: true },
      { p: [0, h / 2, -d / 2 + 0.02], s: [w, h, 0.03], c: '#3f2c1c', wood: true },
    ];
    for (let i = 0; i < levels; i++) {
      out.push({ p: [0, 0.15 + (i * (h - 0.3)) / (levels - 1), 0], s: [w, 0.04, d], c: '#4a3423', wood: true });
    }
    return out;
  },
  crate: (s = 0.5, h = 0.45): BoxSpec[] => [
    { p: [0, h / 2, 0], s: [s, h, s], c: '#5b4632', wood: true },
    { p: [0, h - 0.02, 0], s: [s + 0.02, 0.04, s + 0.02], c: '#4a3a2a', wood: true },
  ],
  barrel: (): BoxSpec[] => [
    { p: [0, 0.42, 0], s: [0.52, 0.84, 0.52], c: '#3a3a3a', m: 0.5 },
    { p: [0, 0.62, 0], s: [0.56, 0.05, 0.56], c: '#4a4a4a', m: 0.6 },
    { p: [0, 0.22, 0], s: [0.56, 0.05, 0.56], c: '#4a4a4a', m: 0.6 },
  ],
  bed: (): BoxSpec[] => [
    { p: [0, 0.22, 0], s: [1.0, 0.3, 2.0], c: '#4a3f35', wood: true },
    { p: [0, 0.42, 0], s: [0.98, 0.16, 1.98], c: '#8d8073', fabric: true },
    { p: [0, 0.5, -0.75], s: [0.9, 0.14, 0.42], c: '#b8ada0', fabric: true },
    { p: [0, 0.62, -1.0], s: [1.0, 0.6, 0.06], c: '#4a3423', wood: true },
  ],
  wardrobe: (): BoxSpec[] => [
    { p: [0, 1.0, 0], s: [1.0, 2.0, 0.55], c: '#4f3a26', wood: true },
    { p: [0, 1.0, 0.28], s: [0.96, 1.9, 0.02], c: '#5d4630', wood: true },
    { p: [0.02, 1.0, 0.3], s: [0.02, 1.9, 0.01], c: '#2a1e14' },
    { p: [0.1, 1.0, 0.31], s: [0.03, 0.1, 0.02], c: '#9a8a6a', m: 0.7 },
  ],
  sinkUnit: (w = 1.6, d = 0.6, h = 0.88): BoxSpec[] => [
    { p: [0, h / 2, 0], s: [w, h, d], c: '#4a3f35', wood: true },
    { p: [0, h + 0.02, 0], s: [w + 0.04, 0.05, d + 0.04], c: '#6a6560' },
    { p: [0, h + 0.03, 0], s: [0.5, 0.04, 0.38], c: '#8a8a8a', m: 0.8 },
    { p: [0, h + 0.18, -0.22], s: [0.04, 0.3, 0.04], c: '#9a9a9a', m: 0.9 },
  ],
  stove: (w = 0.9, d = 0.6, h = 0.88): BoxSpec[] => [
    { p: [0, h / 2, 0], s: [w, h, d], c: '#3a3a3c', m: 0.4 },
    { p: [0, h + 0.02, 0], s: [w + 0.03, 0.04, d + 0.03], c: '#2a2a2c', m: 0.5 },
    { p: [-0.2, h + 0.03, 0], s: [0.18, 0.02, 0.18], c: '#1a1a1c' },
    { p: [0.2, h + 0.03, 0], s: [0.18, 0.02, 0.18], c: '#1a1a1c' },
    { p: [0, h * 0.6, d / 2 + 0.005], s: [w * 0.8, 0.3, 0.01], c: '#1a1a1c' },
  ],
  counter: (w = 2.0, d = 0.6, h = 0.88): BoxSpec[] => [
    { p: [0, h / 2, 0], s: [w, h, d], c: '#4a3f35', wood: true },
    { p: [0, h + 0.02, 0], s: [w + 0.04, 0.05, d + 0.04], c: '#6a6560' },
  ],
};
