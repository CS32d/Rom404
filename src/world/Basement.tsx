import { useMemo } from 'react';
import { ROOMS, STAIRS } from '../data/house';
import { RoomShell } from './RoomShell';
import { PropGroup, presets, type BoxSpec } from './kit';
import { useCollider } from '../game/useCollider';
import { useInteraction } from '../interactions/interactionRegistry';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { audio } from '../audio/AudioEngine';
import { ItemModel } from './ItemModel';
import { ITEMS } from '../data/items';

function Stairs() {
  const steps = 12;
  const dz = (STAIRS.zTop - STAIRS.zBottom) / steps;
  const dy = (STAIRS.yTop - STAIRS.yBottom) / steps;
  const width = STAIRS.maxX - STAIRS.minX;
  useCollider('stair-rail-w', { minX: STAIRS.minX - 0.2, maxX: STAIRS.minX, minZ: STAIRS.zBottom, maxZ: STAIRS.zTop, active: true });
  useCollider('stair-rail-e', { minX: STAIRS.maxX, maxX: STAIRS.maxX + 0.2, minZ: STAIRS.zBottom, maxZ: STAIRS.zTop, active: true });
  return (
    <group>
      {Array.from({ length: steps }).map((_, i) => {
        const z = STAIRS.zTop - dz * (i + 0.5);
        const y = STAIRS.yTop - dy * (i + 1);
        return (
          <mesh key={i} position={[(STAIRS.minX + STAIRS.maxX) / 2, y + 0.12, z]} receiveShadow castShadow>
            <boxGeometry args={[width, 0.24, Math.abs(dz) + 0.02]} />
            <meshStandardMaterial color="#3a3730" roughness={0.95} />
          </mesh>
        );
      })}
      {/* جدران الدرج */}
      <mesh position={[STAIRS.minX - 0.1, -1.2, (STAIRS.zTop + STAIRS.zBottom) / 2]} castShadow>
        <boxGeometry args={[0.16, 2.6, Math.abs(STAIRS.zTop - STAIRS.zBottom)]} />
        <meshStandardMaterial color="#332f29" roughness={1} />
      </mesh>
      <mesh position={[STAIRS.maxX + 0.1, -1.2, (STAIRS.zTop + STAIRS.zBottom) / 2]} castShadow>
        <boxGeometry args={[0.16, 2.6, Math.abs(STAIRS.zTop - STAIRS.zBottom)]} />
        <meshStandardMaterial color="#332f29" roughness={1} />
      </mesh>
      <mesh position={[-1.5, 0.9, -9.6]}>
        <sphereGeometry args={[0.04, 10, 8]} />
        <meshStandardMaterial color="#ffdca8" emissive="#ffb866" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      <pointLight position={[-1.5, 0.85, -9.6]} color="#e0a860" intensity={14} distance={7} decay={2} />
    </group>
  );
}

/** القبو: أرشيف، خزانة أدراج، وحرارة بعيدة */
export function Basement() {
  const room = ROOMS.basement;
  const shelf = useMemo<BoxSpec[]>(() => presets.shelf(1.6, 0.35, 1.9, 4), []);
  const crate = useMemo<BoxSpec[]>(() => presets.crate(0.55, 0.5), []);
  const barrel = useMemo<BoxSpec[]>(() => presets.barrel(), []);
  const table = useMemo<BoxSpec[]>(() => presets.table(1.4, 0.8, 0.8), []);

  return (
    <group>
      <RoomShell room={room} />
      <Stairs />

      <PropGroup id="base-shelf1" at={[-3.0, 0, -13.4]} rot={Math.PI / 2} boxes={shelf} collider={{ w: 0.4, d: 1.65 }} y={-2.4} />
      <PropGroup id="base-shelf2" at={[-3.0, 0, -12.0]} rot={Math.PI / 2} boxes={shelf} collider={{ w: 0.4, d: 1.65 }} y={-2.4} />
      <PropGroup id="base-table" at={[0.4, 0, -12.6]} boxes={table} collider={{ w: 1.45, d: 0.85 }} y={-2.4} />
      <PropGroup id="base-crate1" at={[2.4, 0, -14.4]} boxes={crate} collider={{ w: 0.6, d: 0.6 }} y={-2.4} />
      <PropGroup id="base-crate2" at={[2.4, 0, -14.4]} boxes={crate} collider={{ w: 0.6, d: 0.6 }} y={-2.0} />
      <PropGroup id="base-barrel" at={[2.7, 0, -12.0]} boxes={barrel} collider={{ w: 0.58, d: 0.58 }} y={-2.4} />

      {/* الغلاية */}
      <group position={[-2.6, -2.4, -14.6]}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.4, 1.4, 16]} />
          <meshStandardMaterial color="#4a4238" roughness={0.7} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.5, 10]} />
          <meshStandardMaterial color="#6a5a48" metalness={0.6} roughness={0.5} />
        </mesh>
      </group>

      {/* خزانة الأدراج — لغز الرسائل */}
      <group position={[0.2, -2.4, -15.0]}>
        <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 1.5, 0.34]} />
          <meshStandardMaterial color="#3f2c1c" roughness={0.8} />
        </mesh>
        {Array.from({ length: 4 }).map((_, r) =>
          Array.from({ length: 5 }).map((_, c) => (
            <mesh key={`${r}-${c}`} position={[-0.72 + c * 0.36, 0.62 + r * 0.34, 0.18]} castShadow>
              <boxGeometry args={[0.3, 0.26, 0.03]} />
              <meshStandardMaterial color="#4d3826" roughness={0.7} />
            </mesh>
          )),
        )}
      </group>
      <ColliderBox id="base-cabinet" minX={-0.7} maxX={1.1} minZ={-15.2} maxZ={-14.8} />

      <Cabinet />
      <BasementLetters />

      {/* إضاءة القبو: لمبة واحدة ضعيفة */}
      <mesh position={[0.2, -0.35, -13.2]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshStandardMaterial color="#ffe2b4" emissive="#ffb45e" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh position={[0.2, -0.1, -13.2]}>
        <cylinderGeometry args={[0.006, 0.006, 0.5, 6]} />
        <meshStandardMaterial color="#1a1613" />
      </mesh>
      <pointLight position={[0.2, -0.45, -13.2]} color="#ffb877" intensity={26} distance={8} decay={2} />
    </group>
  );
}

const LETTER_SPOTS: Array<[string, number, number, number]> = [
  ['letter-a', -0.25, -12.5, 0.15],
  ['letter-b', 0.3, -12.62, -0.2],
  ['letter-c', 0.85, -12.48, 0.35],
];

function BasementLetters() {
  const t = useT();
  const taken = useGameStore((s) => s.taken);
  const openInspect = useGameStore((s) => s.openInspect);
  return (
    <>
      {LETTER_SPOTS.map(([id, x, z, rot]) => {
        const item = ITEMS[id];
        if (taken[id]) return null;
        return (
          <group key={id} position={[x, -2.372, z]} rotation={[-Math.PI / 2, 0, rot]}>
            <LetterPickup id={id} name={item.name} x={x} z={z} label={t.interact.pickup} onPick={() => openInspect(id, 'pickup')} />
          </group>
        );
      })}
    </>
  );
}

function LetterPickup({ id, name, x, z, label, onPick }: { id: string; name: string; x: number; z: number; label: string; onPick: () => void }) {
  useInteraction({
    id: `pickup-${id}`,
    position: [x, -2.3, z],
    radius: 2.0,
    label: `${label} ${name}`,
    kind: 'pickup',
    run: () => {
      audio.click();
      onPick();
    },
  });
  return <ItemModel model="envelope" />;
}

function Cabinet() {
  const t = useT();
  const solved = useGameStore((s) => s.cabinetSolved);
  useInteraction({
    id: 'letter-cabinet',
    position: [0.2, -1.3, -14.8],
    radius: 2.4,
    label: t.interact.cabinet,
    kind: 'box',
    run: () => {
      audio.click();
      useGameStore.setState({ overlay: 'cabinet' });
      useGameStore.getState().addJournal('j-cabinet');
    },
  });
  return (
    <mesh position={[0.2, -1.35, -14.78]}>
      <boxGeometry args={[1.2, 0.06, 0.02]} />
      <meshStandardMaterial color={solved ? '#8a7034' : '#3a2a1c'} metalness={solved ? 0.6 : 0.1} roughness={0.6} />
    </mesh>
  );
}

function ColliderBox({ id, minX, maxX, minZ, maxZ }: { id: string; minX: number; maxX: number; minZ: number; maxZ: number }) {
  useCollider(id, { minX, maxX, minZ, maxZ, active: true });
  return null;
}
