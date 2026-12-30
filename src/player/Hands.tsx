import { useEffect, useMemo, useRef } from 'react';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { playerState } from './playerState';
import { ITEMS, type ItemModel as ItemModelKind } from '../data/items';
import { ItemModel } from '../world/ItemModel';

/**
 * يدان بالمنظور الأول + العنصر المحمول.
 * تُركّبان كابن للكاميرا حتى تتحركا مع النظر والمشي بلا حسابات إضافية.
 */
function Arm({
  side,
  sleeve,
  skin,
  squeeze = 1,
}: {
  side: -1 | 1;
  sleeve: string;
  skin: string;
  squeeze?: number;
}) {
  return (
    <group position={[0.23 * side * squeeze, -0.415, -0.5]} rotation={[0.5, -0.16 * side, 0.3 * side]}>
      {/* الساعد */}
      <mesh position={[0, -0.08, 0.15]} castShadow>
        <capsuleGeometry args={[0.041, 0.24, 4, 10]} />
        <meshStandardMaterial color={sleeve} roughness={0.95} emissive="#0d0a08" emissiveIntensity={1} />
      </mesh>
      {/* الكف */}
      <mesh position={[0, 0.02, -0.05]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[0.072, 0.036, 0.11]} />
        <meshStandardMaterial color={skin} roughness={0.85} emissive="#1a0f08" emissiveIntensity={1} />
      </mesh>
      {/* الأصابع */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-0.025 + i * 0.017, 0.026, -0.1]} rotation={[0.95, 0, 0]} castShadow>
          <capsuleGeometry args={[0.0075, 0.04, 3, 6]} />
          <meshStandardMaterial color={skin} roughness={0.85} emissive="#1a0f08" emissiveIntensity={1} />
        </mesh>
      ))}
      {/* الإبهام */}
      <mesh position={[0.036 * side, 0.02, -0.07]} rotation={[0.2, 0, 0.7 * side]} castShadow>
        <capsuleGeometry args={[0.009, 0.038, 3, 6]} />
        <meshStandardMaterial color={skin} roughness={0.85} emissive="#1a0f08" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

/** لكل نوع عنصر قبضة خاصة — السكين تُمسك رأسياً، الورقة تُقرأ. */
const CARRY: Record<ItemModelKind, { pos: [number, number, number]; rot: [number, number, number]; scale: number }> = {
  knife: { pos: [0.25, -0.22, -0.56], rot: [0.15, -0.3, 1.45], scale: 0.62 },
  letter: { pos: [0.24, -0.24, -0.55], rot: [0.12, -0.55, 0.12], scale: 0.52 },
  paper: { pos: [0.24, -0.24, -0.55], rot: [0.12, -0.55, 0.1], scale: 0.55 },
  photo: { pos: [0.24, -0.24, -0.55], rot: [0.08, -0.5, 0.06], scale: 0.55 },
  envelope: { pos: [0.24, -0.24, -0.55], rot: [0.1, -0.55, 0.1], scale: 0.55 },
  watch: { pos: [0.25, -0.25, -0.5], rot: [0.5, -0.5, 0.2], scale: 0.95 },
  key: { pos: [0.25, -0.24, -0.5], rot: [0.3, -0.6, 0.35], scale: 1.1 },
};

export function Hands() {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const size = useThree((s) => s.size);
  // على الجوال الطولي مجال النظر الأفقي أضيق بكثير: نضغط الإيدين نحو الوسط كي تبقى مرئية
  const squeeze = Math.max(0.42, Math.min(1, size.width / size.height));
  const held = useGameStore((s) => s.heldItem);
  const overlay = useGameStore((s) => s.overlay);
  const phase = useGameStore((s) => s.phase);
  const rig = useRef(new THREE.Group());
  const sway = useRef(0);
  const lift = useRef(0);
  const heldGroup = useRef<THREE.Group>(null);

  useEffect(() => {
    const g = rig.current;
    g.position.set(0, 0, 0);
    // كاميرا R3F ليست داخل المشهد افتراضياً؛ بلا هذا لا يُرسم أي ابن لها
    if (!camera.parent) scene.add(camera);
    camera.add(g);
    return () => {
      camera.remove(g);
    };
  }, [camera, scene]);

  const item = held ? ITEMS[held] : null;
  const skin = useMemo(() => '#8a6242', []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const g = rig.current;
    // تمايل خفيف مع المشي + تنفّس في الوقوف
    sway.current += dt * (playerState.speed > 0.2 ? 7.5 : 1.4);
    const walking = Math.min(1, playerState.speed / 2.0);
    const bobX = Math.sin(playerState.bobPhase * 0.5) * 0.011 * walking;
    const bobY = Math.cos(playerState.bobPhase) * 0.009 * walking + Math.sin(sway.current) * 0.0035;
    const hide = overlay !== 'none' || phase !== 'playing';
    lift.current += ((hide ? -0.5 : 0) - lift.current) * (1 - Math.exp(-8 * dt));
    g.position.set(bobX, bobY + lift.current, 0);
    g.rotation.z = Math.sin(playerState.bobPhase * 0.5) * 0.02 * walking;

    if (heldGroup.current) {
      heldGroup.current.rotation.z = Math.sin(sway.current * 0.7) * 0.06;
    }
  });

  const children = (
    <group>
      <Arm side={-1} sleeve="#2a2320" skin={skin} squeeze={squeeze} />
      <Arm side={1} sleeve="#2a2320" skin={skin} squeeze={squeeze} />
      {item ? (
        <group
          ref={heldGroup}
          position={[CARRY[item.model].pos[0] * squeeze, CARRY[item.model].pos[1], CARRY[item.model].pos[2]]}
          rotation={CARRY[item.model].rot}
          scale={CARRY[item.model].scale}
        >
          <ItemModel model={item.model} detail={1} />
        </group>
      ) : null}
      {/* ضوء خفيف ملتصق بالكاميرا: يكفي لقراءة اليد والعنصر بلا أن يبدّد العتمة */}
      <pointLight position={[0.15, -0.05, -0.35]} color="#ffd9b0" intensity={1.5} distance={1.4} decay={2} />
      {/* ظل خفيف أسفل الإطار يثقل الصورة */}
      <mesh position={[0, -0.42, -0.6]} rotation={[-0.4, 0, 0]}>
        <planeGeometry args={[1.1, 0.5]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  );

  return createPortal(children, rig.current);
}
