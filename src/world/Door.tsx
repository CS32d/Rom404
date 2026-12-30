import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { setObb } from '../game/collision';
import { useInteraction } from '../interactions/interactionRegistry';
import { useGameStore } from '../store/gameStore';
import { audio } from '../audio/AudioEngine';
import { woodTexture } from './textures';

const THICK = 0.07;

/**
 * صندوق تصادم الدفّة كمستطيل مائل حول المفصلة.
 * التصادم في إطار الباب المحلي يمنع «الصندوق الكبير» الذي يحجز اللاعب أثناء الدوران.
 */
function panelObb(hinge: [number, number, number], rot: number, width: number) {
  const cs = Math.cos(rot);
  const sn = Math.sin(rot);
  const halfW = width / 2;
  return {
    cx: hinge[0] + halfW * cs,
    cz: hinge[2] - halfW * sn,
    halfW,
    halfD: THICK / 2,
    rot,
  };
}

export interface DoorProps {
  id: string;
  hinge: [number, number, number];
  baseRotation: number;
  width: number;
  height: number;
  openAngle: number;
  locked?: boolean;
  labelOpen: string;
  labelClose: string;
  labelLocked: string;
  onLocked?: () => void;
  /** يحتاج هذا العنصر في الحقيبة ليُفتح */
  requires?: string;
}

export function Door({
  id,
  hinge,
  baseRotation,
  width,
  height,
  openAngle,
  locked = false,
  labelOpen,
  labelClose,
  labelLocked,
  onLocked,
  requires,
}: DoorProps) {
  const group = useRef<THREE.Group>(null);
  const open = useGameStore((s) => !!s.doors[id]);
  const setDoor = useGameStore((s) => s.setDoor);
  const tex = useMemo(woodTexture, []);
  const angle = useRef(0);
  const rattle = useRef(0);
  const hold = useRef(0);
  const lastTarget = useRef(0);

  const hasRequired = useGameStore((s) => (requires ? s.inventory.includes(requires) : true));
  const blocked = locked || (requires ? !hasRequired : false);
  const target = !blocked && open ? openAngle : 0;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // تردّد: الباب لا يستجيب فوراً، يمهل نصف لمحة قبل أن يدور
    if (target !== lastTarget.current) {
      lastTarget.current = target;
      hold.current = target !== 0 ? 0.26 : 0.1;
    }
    if (hold.current > 0) {
      hold.current = Math.max(0, hold.current - dt);
      if (rattle.current > 0) rattle.current = Math.max(0, rattle.current - dt);
      const rotHold = baseRotation + angle.current + (rattle.current > 0 ? Math.sin(rattle.current * 46) * 0.02 * rattle.current : 0);
      if (group.current) group.current.rotation.y = rotHold;
      return;
    }

    const next = angle.current + (target - angle.current) * (1 - Math.exp(-5.4 * dt));
    angle.current = Math.abs(target - next) < 0.0015 ? target : next;

    if (rattle.current > 0) rattle.current = Math.max(0, rattle.current - dt);

    const shake = rattle.current > 0 ? Math.sin(rattle.current * 46) * 0.02 * rattle.current : 0;
    const rot = baseRotation + angle.current + shake;
    if (group.current) group.current.rotation.y = rot;

    setObb(`door-panel-${id}`, panelObb(hinge, rot, width));
  });

  useInteraction({
    id: `door-${id}`,
    position: [
      hinge[0] + Math.cos(baseRotation) * (width / 2),
      1.15,
      hinge[2] - Math.sin(baseRotation) * (width / 2),
    ],
    radius: 2.0,
    label: blocked ? labelLocked : open ? labelClose : labelOpen,
    kind: 'door',
    run: () => {
      if (blocked) {
        rattle.current = 0.45;
        audio.click();
        onLocked?.();
        return;
      }
      audio.creak(!open);
      if (!open) audio.stinger('open');
      setDoor(id, !open);
    },
  });

  const knobX = width - 0.14;

  return (
    <group ref={group} position={hinge} rotation={[0, baseRotation, 0]}>
      <mesh position={[width / 2, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, THICK]} />
        <meshStandardMaterial map={tex} color="#5c4632" roughness={0.78} metalness={0.02} />
      </mesh>
      {[0.42, 1.42].map((y, i) => (
        <mesh key={`panel-a-${i}`} position={[width / 2, y + 0.18, THICK / 2 + 0.008]}>
          <boxGeometry args={[width * 0.62, height * 0.32, 0.012]} />
          <meshStandardMaterial map={tex} color="#4d3a28" roughness={0.85} />
        </mesh>
      ))}
      {[0.42, 1.42].map((y, i) => (
        <mesh key={`panel-b-${i}`} position={[width / 2, y + 0.18, -THICK / 2 - 0.008]}>
          <boxGeometry args={[width * 0.62, height * 0.32, 0.012]} />
          <meshStandardMaterial map={tex} color="#4d3a28" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[knobX, 1.02, THICK / 2 + 0.03]} castShadow>
        <sphereGeometry args={[0.035, 14, 12]} />
        <meshStandardMaterial color="#b08d4f" metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh position={[knobX, 1.02, THICK / 2 + 0.012]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.03, 10]} />
        <meshStandardMaterial color="#8d7038" metalness={0.8} roughness={0.4} />
      </mesh>
      {[0.35, 1.35].map((y, i) => (
        <mesh key={`hinge-${i}`} position={[0.02, y + 0.18, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.12, 8]} />
          <meshStandardMaterial color="#7a6134" metalness={0.7} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}
