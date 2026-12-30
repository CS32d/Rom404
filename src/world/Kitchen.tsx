import { useMemo } from 'react';
import { ROOMS } from '../data/house';
import { RoomShell } from './RoomShell';
import { PropGroup, presets, type BoxSpec } from './kit';
import { useCollider } from '../game/useCollider';
import { boxFromCenter } from '../game/collision';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { useInteraction } from '../interactions/interactionRegistry';
import { useT } from '../hooks/useT';
import { KitchenDetails } from './ExtraProps';
import { audio } from '../audio/AudioEngine';
import { ItemModel } from './ItemModel';

/** المطبخ: أدراج، حوض، مدفأة غاز، طاولة، وملاحظة على الثلاجة */
export function Kitchen() {
  const room = ROOMS.kitchen;
  const b = room.bounds;

  // الجدار الشمالي: حوض ثم رخام
  const counterSpecs = useMemo<BoxSpec[]>(() => presets.counter(2.1, 0.62, 0.9), []);
  const sinkSpecs = useMemo<BoxSpec[]>(() => presets.sinkUnit(1.35, 0.62, 0.9), []);
  const stoveSpecs = useMemo<BoxSpec[]>(() => presets.stove(0.9, 0.62, 0.9), []);
  const tableSpecs = useMemo<BoxSpec[]>(() => presets.table(1.1, 0.78, 0.76), []);
  const chairSpecs = useMemo<BoxSpec[]>(() => presets.chair(), []);
  const cabSpecs = useMemo<BoxSpec[]>(() => presets.cabinet(1.1, 0.5, 0.92), []);

  return (
    <group>
      <RoomShell room={room} />

      <PropGroup id="kit-sink" at={[-6.05, 0, -8.26]} boxes={sinkSpecs} collider={{ w: 1.4, d: 0.66 }} />
      <PropGroup id="kit-counter" at={[-4.2, 0, -8.26]} boxes={counterSpecs} collider={{ w: 2.15, d: 0.66 }} />
      <PropGroup id="kit-stove" at={[-6.5, 0, -6.7]} rot={Math.PI / 2} boxes={stoveSpecs} collider={{ w: 0.66, d: 0.95 }} />
      <PropGroup id="kit-table" at={[-4.5, 0, -6.1]} boxes={tableSpecs} collider={{ w: 1.15, d: 0.82 }} />
      <PropGroup id="kit-chair1" at={[-4.5, 0, -5.35]} rot={Math.PI} boxes={chairSpecs} collider={{ w: 0.45, d: 0.45 }} />
      <PropGroup id="kit-chair2" at={[-3.75, 0, -6.1]} rot={-Math.PI / 2} boxes={chairSpecs} collider={{ w: 0.45, d: 0.45 }} />
      <PropGroup id="kit-cabinet" at={[-5.4, 0, -4.62]} boxes={cabSpecs} collider={{ w: 1.15, d: 0.55 }} />

      {/* ثلاجة */}
      <PropGroup
        id="kit-fridge"
        at={[-3.0, 0, -7.9]}
        boxes={[
          { p: [0, 0.85, 0], s: [0.7, 1.7, 0.66], c: '#8f9088', m: 0.35 },
          { p: [0, 1.15, 0.34], s: [0.66, 0.02, 0.01], c: '#3a3a38' },
          { p: [0.28, 1.3, 0.35], s: [0.03, 0.4, 0.03], c: '#c9c4b8', m: 0.6 },
        ]}
        collider={{ w: 0.75, d: 0.7 }}
      />

      {/* قدور معلّقة */}
      {[-5.6, -5.0, -4.4].map((x, i) => (
        <mesh key={i} position={[x, 1.95 + i * 0.05, -8.32]} castShadow>
          <cylinderGeometry args={[0.11, 0.09, 0.13, 14]} />
          <meshStandardMaterial color="#4a4a4c" metalness={0.75} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[-5.0, 2.28, -8.32]}>
        <boxGeometry args={[1.6, 0.03, 0.03]} />
        <meshStandardMaterial color="#6a6a6c" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* ضوء المطبخ */}
      <mesh position={[-4.6, 2.5, -6.2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.4, 6]} />
        <meshStandardMaterial color="#1a1613" />
      </mesh>
      <mesh position={[-4.6, 2.28, -6.2]}>
        <sphereGeometry args={[0.055, 12, 10]} />
        <meshStandardMaterial color="#fff3d8" emissive="#ffcf8a" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <pointLight position={[-4.6, 2.2, -6.2]} color="#ffcf9a" intensity={42} distance={9} decay={2} />

      {/* نافذة المطبخ: ضوء بارد */}
      <pointLight position={[-5.4, 1.9, -8.1]} color="#7fa3cc" intensity={16} distance={7} decay={2} />

      <KitchenDrawer />
      <KitchenDetails />
      <KnifePickup />

      <VoidGuard minX={b.minX} maxX={b.maxX} minZ={b.minZ} maxZ={b.maxZ} />
    </group>
  );
}

/** درج مسدود — يحتاج السكين */
function KitchenDrawer() {
  const t = useT();
  const open = useGameStore((s) => s.kitchenDrawerOpen);
  const setFlag = useGameStore((s) => s.setFlag);
  const inventory = useGameStore((s) => s.inventory);
  const addJournal = useGameStore((s) => s.addJournal);
  const setFocus = useGameStore((s) => s.setFocus);
  const pushNotice = useGameStore((s) => s.pushNotice);
  const drawer = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!drawer.current) return;
    const target = open ? 0.34 : 0;
    drawer.current.position.z += (target - drawer.current.position.z) * Math.min(1, delta * 5);
  });

  useInteraction({
    id: 'kitchen-drawer',
    position: [-5.4, 0.65, -4.9],
    radius: 2.1,
    label: open ? t.interact.inspect : t.interact.drawer,
    kind: 'box',
    run: () => {
      audio.click();
      if (open) {
        setFocus({ id: 'kitchen-drawer', caption: 'الدرج مفتوح. ما بقي فيه شي.' });
        return;
      }
      if (!inventory.includes('knife-kitchen')) {
        pushNotice('الدرج مسدود بشيء معدني. محتاج شي رفيع.');
        addJournal('j-kitchen');
        return;
      }
      setFlag('kitchenDrawerOpen', true);
      useGameStore.setState((s) => ({
        inventory: [...s.inventory, ...['note-drawer', 'key-basement'].filter((i) => !s.inventory.includes(i))],
        taken: { ...s.taken, 'note-drawer': true, 'key-basement': true },
      }));
      addJournal('j-kitchen');
      audio.creak(true);
      audio.stinger('solve');
      pushNotice('انفتح الدرج. فيه ورقة ومفتاح كبير.');
    },
  });

  return (
    <group position={[-5.4, 0, -4.36]}>
      <group ref={drawer}>
        <mesh position={[0, 0.52, 0.02]} castShadow>
          <boxGeometry args={[0.86, 0.2, 0.5]} />
          <meshStandardMaterial color="#5d4630" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.52, 0.27]}>
          <boxGeometry args={[0.16, 0.03, 0.03]} />
          <meshStandardMaterial color="#9a8a6a" metalness={0.7} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/** السكين على طاولة المطبخ */
function KnifePickup() {
  const t = useT();
  const taken = useGameStore((s) => !!s.taken['knife-kitchen']);
  const openInspect = useGameStore((s) => s.openInspect);
  useInteraction({
    id: 'pickup-knife-kitchen',
    position: [-4.4, 0.8, -6.1],
    radius: 2.0,
    label: `${t.interact.pickup} سكين مطبخ`,
    kind: 'pickup',
    enabled: !taken,
    run: () => {
      audio.click();
      openInspect('knife-kitchen', 'pickup');
    },
  });
  if (taken) return null;
  return (
    <group position={[-4.4, 0.79, -6.1]} rotation={[0, 0.7, 0]} scale={0.9}>
      <ItemModel model="knife" />
    </group>
  );
}

function VoidGuard({ minX, maxX, minZ, maxZ }: { minX: number; maxX: number; minZ: number; maxZ: number }) {
  useCollider('kitchen-void', { ...boxFromCenter(0, 0, 0, 0), active: false });
  void minX;
  void maxX;
  void minZ;
  void maxZ;
  return null;
}
