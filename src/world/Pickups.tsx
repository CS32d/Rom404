import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { useInteraction } from '../interactions/interactionRegistry';
import { useT } from '../hooks/useT';
import { audio } from '../audio/AudioEngine';
import { ITEMS } from '../data/items';
import { ItemModel } from './ItemModel';
import { woodTexture } from './textures';

interface PickupDef {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  label?: string;
}

const PICKUPS: PickupDef[] = [
  { id: 'paper-note', position: [0.28, 0.462, 0.78], rotation: [-Math.PI / 2, 0, 0.4], scale: 0.95 },
  { id: 'photo-family', position: [-3.62, 1.44, -2.86], rotation: [-0.18, Math.PI / 2, 0] },
  { id: 'watch-broken', position: [-2.95, 0.03, -2.3], rotation: [-Math.PI / 2, 0, 0.6] },
  { id: 'key-small', position: [-0.42, 0.462, 1.06], rotation: [-Math.PI / 2, 0, 0.9], scale: 1.1 },
];

function Pickup({ def }: { def: PickupDef }) {
  const t = useT();
  const taken = useGameStore((s) => !!s.taken[def.id]);
  const openInspect = useGameStore((s) => s.openInspect);
  const item = ITEMS[def.id];
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current || taken) return;
    const time = state.clock.elapsedTime;
    group.current.position.y = def.position[1] + Math.sin(time * 1.4 + def.position[0]) * 0.0016;
  });

  useInteraction({
    id: `pickup-${def.id}`,
    position: [def.position[0], def.position[1] + 0.05, def.position[2]],
    radius: 2.1,
    label: `${t.interact.pickup} ${item.name}`,
    kind: 'pickup',
    enabled: !taken,
    run: () => {
      audio.click();
      openInspect(def.id, 'pickup');
    },
  });

  if (taken) return null;

  return (
    <group ref={group} position={def.position} rotation={def.rotation} scale={def.scale ?? 1}>
      <ItemModel model={item.model} />
      <mesh position={[0, -0.001, -0.01]}>
        <planeGeometry args={[0.24, 0.3]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** صندوق مقفل بسلسلة على رفّ المدفأة — لغز الساعة 3:07 */
function LockedBox() {
  const t = useT();
  const boxOpen = useGameStore((s) => s.boxOpen);
  const openLock = useGameStore((s) => s.openLock);
  const wood = useMemo(woodTexture, []);
  const lid = useRef<THREE.Group>(null);

  useInteraction({
    id: 'box',
    position: [-3.6, 1.43, -1.72],
    radius: 2.0,
    label: boxOpen ? t.interact.boxOpened : t.interact.box,
    kind: 'box',
    run: () => {
      audio.click();
      if (boxOpen) {
        useGameStore.getState().openInspect('letter-seven', 'view');
        return;
      }
      openLock();
    },
  });

  useFrame((_, delta) => {
    if (!lid.current) return;
    const target = boxOpen ? -1.15 : 0;
    lid.current.rotation.x += (target - lid.current.rotation.x) * Math.min(1, delta * 4);
  });

  return (
    <group position={[-3.6, 1.43, -1.72]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.16, 0.18]} />
        <meshStandardMaterial map={wood} color="#4a3423" roughness={0.72} />
      </mesh>
      <group ref={lid} position={[0, 0.08, -0.09]}>
        <mesh position={[0, 0.012, 0.09]} castShadow>
          <boxGeometry args={[0.26, 0.026, 0.18]} />
          <meshStandardMaterial map={wood} color="#5a4128" roughness={0.66} />
        </mesh>
      </group>
      {/* سلسلة */}
      {!boxOpen && (
        <>
          <mesh position={[0, 0.05, 0.095]}>
            <boxGeometry args={[0.2, 0.012, 0.012]} />
            <meshStandardMaterial color="#6b6156" metalness={0.8} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.02, 0.098]}>
            <torusGeometry args={[0.022, 0.006, 8, 18]} />
            <meshStandardMaterial color="#8d7038" metalness={0.85} roughness={0.35} />
          </mesh>
        </>
      )}
      {/* ثلاثة أقراص أرقام */}
      {[0.06, 0, -0.06].map((x, i) => (
        <mesh key={i} position={[x, -0.01, 0.093]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.017, 0.017, 0.014, 14]} />
          <meshStandardMaterial color="#9a8a6a" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

export function Pickups() {
  return (
    <>
      {PICKUPS.map((p) => (
        <Pickup key={p.id} def={p} />
      ))}
      <LockedBox />
    </>
  );
}
