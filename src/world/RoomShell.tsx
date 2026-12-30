import { useMemo } from 'react';
import * as THREE from 'three';
import type { Bounds, Opening, RoomDef, Side } from '../data/house';
import { useCollider } from '../game/useCollider';
import { concreteTexture, hallWallTexture, stoneTexture, tileTexture, wallTexture, woodFloorTexture, woodTexture } from './textures';

const T = 0.16;

interface Seg {
  id: string;
  pos: [number, number, number];
  size: [number, number, number];
  collide: boolean;
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h) % 7;
}

function wallSegments(room: RoomDef): Seg[] {
  const b = room.bounds;
  const baseY = b.y ?? 0;
  const h = b.height;
  const inset = 0.0025 * (hash(room.id) + 1);
  const segs: Seg[] = [];

  const build = (side: Side) => {
    const isX = side === 'north' || side === 'south';
    const start = isX ? b.minX : b.minZ;
    const end = isX ? b.maxX : b.maxZ;
    const fixed = side === 'north' ? b.minZ : side === 'south' ? b.maxZ : side === 'east' ? b.maxX : b.minX;
    const dirSign = side === 'north' || side === 'west' ? 1 : -1;
    const pos = fixed + dirSign * inset;
    const ops = room.openings.filter((o) => o.side === side).sort((a, c) => a.a - c.a);
    let cursor = start;
    const push = (a: number, c: number, y0: number, y1: number, suffix: string) => {
      const w = c - a;
      if (w <= 0.001 || y1 - y0 <= 0.001) return;
      const cy = baseY + (y0 + y1) / 2;
      const posArr: [number, number, number] = isX ? [(a + c) / 2, cy, pos] : [pos, cy, (a + c) / 2];
      const sizeArr: [number, number, number] = isX ? [w, y1 - y0, T] : [T, y1 - y0, w];
      segs.push({ id: `${room.id}-${side}-${suffix}`, pos: posArr, size: sizeArr, collide: y0 < 1.5 });
    };
    for (const o of ops) {
      push(cursor, o.a, 0, h, `a${o.a}`);
      const bottom = o.bottom ?? 0;
      if (bottom > 0) push(o.a, o.b, 0, bottom, `sill${o.a}`);
      push(o.a, o.b, o.top, h, `top${o.a}`);
      cursor = o.b;
    }
    push(cursor, end, 0, h, 'end');
  };

  (['north', 'south', 'east', 'west'] as Side[]).forEach(build);
  return segs;
}

function SegMesh({ seg, tex }: { seg: Seg; tex: THREE.Texture }) {
  useCollider(seg.id, {
    minX: seg.pos[0] - seg.size[0] / 2,
    maxX: seg.pos[0] + seg.size[0] / 2,
    minZ: seg.pos[2] - seg.size[2] / 2,
    maxZ: seg.pos[2] + seg.size[2] / 2,
    active: seg.collide,
  });
  return (
    <mesh position={seg.pos} castShadow receiveShadow>
      <boxGeometry args={seg.size} />
      <meshStandardMaterial map={tex} roughness={0.96} color="#c9c0b2" />
    </mesh>
  );
}

export function RoomShell({ room }: { room: RoomDef }) {
  const segs = useMemo(() => wallSegments(room), [room]);
  const b: Bounds = room.bounds;
  const baseY = b.y ?? 0;

  const floorTex = useMemo(() => {
    if (room.floor === 'tile') return tileTexture();
    if (room.floor === 'stone') return stoneTexture();
    if (room.floor === 'concrete') return concreteTexture();
    return woodFloorTexture();
  }, [room.floor]);

  const wallTex = useMemo(() => {
    if (room.wall === 'tile') return tileTexture();
    if (room.wall === 'stone') return stoneTexture();
    if (room.wall === 'wood') return woodTexture();
    if (room.wall === 'plaster' && room.id !== 'living') return hallWallTexture();
    return wallTexture();
  }, [room.wall, room.id]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(b.minX + b.maxX) / 2, baseY + 0.001, (b.minZ + b.maxZ) / 2]} receiveShadow>
        <planeGeometry args={[b.maxX - b.minX, b.maxZ - b.minZ]} />
        <meshStandardMaterial map={floorTex} roughness={0.85} color="#b9b0a2" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[(b.minX + b.maxX) / 2, baseY + b.height, (b.minZ + b.maxZ) / 2]} receiveShadow>
        <planeGeometry args={[b.maxX - b.minX, b.maxZ - b.minZ]} />
        <meshStandardMaterial color="#2e2b26" roughness={1} />
      </mesh>
      {segs.map((s) => (
        <SegMesh key={s.id} seg={s} tex={wallTex} />
      ))}
    </group>
  );
}

/** إطار خشبي حول فتحة باب */
export function Frame({ side, a, b, top, y = 0 }: { side: Side; a: number; b: number; top: number; y?: number }) {
  const tex = useMemo(woodTexture, []);
  const w = 0.08;
  const mid = (a + b) / 2;
  const horizontal = side === 'north' || side === 'south';
  const thickness = T + 0.05;
  const parts: Array<{ pos: [number, number, number]; size: [number, number, number] }> = horizontal
    ? [
        { pos: [a - w / 2, y + top / 2, 0], size: [w, top + w, thickness] },
        { pos: [b + w / 2, y + top / 2, 0], size: [w, top + w, thickness] },
        { pos: [mid, y + top + w / 2, 0], size: [b - a + w * 2, w, thickness] },
      ]
    : [
        { pos: [0, y + top / 2, a - w / 2], size: [thickness, top + w, w] },
        { pos: [0, y + top / 2, b + w / 2], size: [thickness, top + w, w] },
        { pos: [0, y + top + w / 2, mid], size: [thickness, w, b - a + w * 2] },
      ];
  return (
    <group>
      {parts.map((p, i) => (
        <mesh key={i} position={p.pos} castShadow receiveShadow>
          <boxGeometry args={p.size} />
          <meshStandardMaterial map={tex} color="#5b4632" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function openingCenter(room: RoomDef, o: Opening): [number, number, number] {
  const b = room.bounds;
  const y = (b.y ?? 0) + o.top / 2;
  if (o.side === 'north') return [(o.a + o.b) / 2, y, b.minZ];
  if (o.side === 'south') return [(o.a + o.b) / 2, y, b.maxZ];
  if (o.side === 'east') return [b.maxX, y, (o.a + o.b) / 2];
  return [b.minX, y, (o.a + o.b) / 2];
}
