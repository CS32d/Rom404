import { useMemo } from 'react';
import * as THREE from 'three';
import { HALL, HALL_DOORWAY, ROOM, FRONT_DOORWAY, WINDOW } from '../data/livingRoom';
import { useCollider } from '../game/useCollider';
import { hallWallTexture, wallTexture, woodFloorTexture, woodTexture } from './textures';

interface Segment {
  id: string;
  pos: [number, number, number];
  size: [number, number, number];
  texture: 'room' | 'hall';
}

const T = ROOM.wallThickness;

function buildSegments(): Segment[] {
  const h = ROOM.height;
  const seg: Segment[] = [];
  const push = (
    id: string,
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number,
    texture: 'room' | 'hall' = 'room',
  ) => seg.push({ id, pos: [cx, cy, cz], size: [sx, sy, sz], texture });

  // الجدار الشمالي + فتحة باب الممر
  push('wall-n1', (ROOM.minX + HALL_DOORWAY.x1) / 2, h / 2, ROOM.minZ, HALL_DOORWAY.x1 - ROOM.minX, h, T);
  push('wall-n2', (HALL_DOORWAY.x2 + ROOM.maxX) / 2, h / 2, ROOM.minZ, ROOM.maxX - HALL_DOORWAY.x2, h, T);
  push(
    'wall-n-lintel',
    (HALL_DOORWAY.x1 + HALL_DOORWAY.x2) / 2,
    (HALL_DOORWAY.height + h) / 2,
    ROOM.minZ,
    HALL_DOORWAY.x2 - HALL_DOORWAY.x1,
    h - HALL_DOORWAY.height,
    T,
  );

  // الجدار الجنوبي + الباب الرئيسي
  push('wall-s1', (ROOM.minX + FRONT_DOORWAY.x1) / 2, h / 2, ROOM.maxZ, FRONT_DOORWAY.x1 - ROOM.minX, h, T);
  push('wall-s2', (FRONT_DOORWAY.x2 + ROOM.maxX) / 2, h / 2, ROOM.maxZ, ROOM.maxX - FRONT_DOORWAY.x2, h, T);
  push(
    'wall-s-lintel',
    (FRONT_DOORWAY.x1 + FRONT_DOORWAY.x2) / 2,
    (FRONT_DOORWAY.height + h) / 2,
    ROOM.maxZ,
    FRONT_DOORWAY.x2 - FRONT_DOORWAY.x1,
    h - FRONT_DOORWAY.height,
    T,
  );

  // الجدار الشرقي + النافذة
  push('wall-e1', ROOM.maxX, h / 2, (ROOM.minZ + WINDOW.z1) / 2, T, h, WINDOW.z1 - ROOM.minZ);
  push('wall-e2', ROOM.maxX, h / 2, (WINDOW.z2 + ROOM.maxZ) / 2, T, h, ROOM.maxZ - WINDOW.z2);
  push('wall-e-sill', ROOM.maxX, WINDOW.sill / 2, 0, T, WINDOW.sill, WINDOW.z2 - WINDOW.z1);
  push('wall-e-top', ROOM.maxX, (WINDOW.top + h) / 2, 0, T, h - WINDOW.top, WINDOW.z2 - WINDOW.z1);

  // الجدار الغربي
  push('wall-w', ROOM.minX, h / 2, (ROOM.minZ + ROOM.maxZ) / 2, T, h, ROOM.maxZ - ROOM.minZ);


  return seg;
}

function Wall({ seg }: { seg: Segment }) {
  const tex = seg.texture === 'hall' ? hallWallTexture() : wallTexture();
  const [x, y, z] = seg.pos;
  const [sx, sy, sz] = seg.size;
  // الأجزاء المرتفعة (عتبة الباب العلوية، أعلى النافذة) لا تُسجّل تصادماً:
  // التصادم ثنائي الأبعاد، ولو سُجّلت لسدّت فتحة الباب.
  const reachesFloor = y - sy / 2 < 1.6;
  useCollider(seg.id, {
    minX: x - sx / 2,
    maxX: x + sx / 2,
    minZ: z - sz / 2,
    maxZ: z + sz / 2,
    active: reachesFloor,
  });
  return (
    <mesh position={seg.pos} castShadow receiveShadow>
      <boxGeometry args={seg.size} />
      <meshStandardMaterial map={tex} roughness={0.96} metalness={0} color="#cfc6b8" />
    </mesh>
  );
}

/** إطار خشبي حول فتحة باب */
function DoorFrame({
  x1,
  x2,
  z,
  height,
  flip = false,
}: {
  x1: number;
  x2: number;
  z: number;
  height: number;
  flip?: boolean;
}) {
  const tex = useMemo(woodTexture, []);
  const w = 0.09;
  const dir = flip ? -1 : 1;
  return (
    <group position={[0, 0, z]}>
      <mesh position={[x1 - w / 2, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, height + w, T + 0.06]} />
        <meshStandardMaterial map={tex} color="#6b5138" roughness={0.85} />
      </mesh>
      <mesh position={[x2 + w / 2, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, height + w, T + 0.06]} />
        <meshStandardMaterial map={tex} color="#6b5138" roughness={0.85} />
      </mesh>
      <mesh position={[(x1 + x2) / 2, height + w / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[x2 - x1 + w * 2, w, T + 0.06]} />
        <meshStandardMaterial map={tex} color="#6b5138" roughness={0.85} />
      </mesh>
      <mesh position={[(x1 + x2) / 2, height / 2, dir * (T / 2 + 0.03)]} receiveShadow>
        <boxGeometry args={[x2 - x1, height, 0.05]} />
        <meshStandardMaterial color="#1a1410" roughness={1} />
      </mesh>
    </group>
  );
}

export function RoomShell() {
  const floorTex = useMemo(woodFloorTexture, []);
  const woodTex = useMemo(woodTexture, []);
  const segments = useMemo(buildSegments, []);

  return (
    <group>
      {/* الأرضية */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM.maxX - ROOM.minX, ROOM.maxZ - ROOM.minZ]} />
        <meshStandardMaterial map={floorTex} roughness={0.72} metalness={0.02} color="#c8bda9" />
      </mesh>
      {/* السقف */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, 0]} receiveShadow>
        <planeGeometry args={[ROOM.maxX - ROOM.minX, ROOM.maxZ - ROOM.minZ]} />
        <meshStandardMaterial color="#3a352e" roughness={1} />
      </mesh>

      {segments.map((s) => (
        <Wall key={s.id} seg={s} />
      ))}

      {/* ألواح الحوائط */}
      {[
        { pos: [0, 0.06, ROOM.minZ + T / 2 + 0.02] as [number, number, number], args: [ROOM.maxX - ROOM.minX, 0.12, 0.04] as [number, number, number] },
        { pos: [0, 0.06, ROOM.maxZ - T / 2 - 0.02] as [number, number, number], args: [ROOM.maxX - ROOM.minX, 0.12, 0.04] as [number, number, number] },
        { pos: [ROOM.maxX - T / 2 - 0.02, 0.06, 0] as [number, number, number], args: [0.04, 0.12, ROOM.maxZ - ROOM.minZ] as [number, number, number] },
        { pos: [ROOM.minX + T / 2 + 0.02, 0.06, 0] as [number, number, number], args: [0.04, 0.12, ROOM.maxZ - ROOM.minZ] as [number, number, number] },
      ].map((b, i) => (
        <mesh key={`base-${i}`} position={b.pos} receiveShadow>
          <boxGeometry args={b.args} />
          <meshStandardMaterial map={woodTex} color="#4a3826" roughness={0.8} />
        </mesh>
      ))}

      <DoorFrame x1={HALL_DOORWAY.x1} x2={HALL_DOORWAY.x2} z={ROOM.minZ} height={HALL_DOORWAY.height} />
      <DoorFrame x1={FRONT_DOORWAY.x1} x2={FRONT_DOORWAY.x2} z={ROOM.maxZ} height={FRONT_DOORWAY.height} flip />
    </group>
  );
}
