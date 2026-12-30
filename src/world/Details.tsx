import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ROOM, WINDOW } from '../data/livingRoom';
import { STOPPED_CLOCK } from '../data/story';
import { paperTexture, photoTexture, rainGlassTexture, nightSkyTexture, curtainTexture, woodTexture } from './textures';
import { useGameStore } from '../store/gameStore';
import { audio } from '../audio/AudioEngine';
import { FocusPoint } from '../interactions/FocusPoint';

/* ------------------------------ ساعة الحائط ------------------------------ */
export function WallClock() {
  const woodTex = useMemo(woodTexture, []);
  const inventory = useGameStore((s) => s.inventory);
  const clockOpened = useGameStore((s) => s.clockOpened);
  const addJournal = useGameStore((s) => s.addJournal);
  const pushNotice = useGameStore((s) => s.pushNotice);
  const setFocus = useGameStore((s) => s.setFocus);
  const lid = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!lid.current) return;
    const target = clockOpened ? -1.1 : 0;
    lid.current.rotation.x += (target - lid.current.rotation.x) * Math.min(1, delta * 3.2);
  });
  const hourAngle = ((STOPPED_CLOCK.hour % 12) + STOPPED_CLOCK.minute / 60) * (Math.PI / 6);
  const minuteAngle = STOPPED_CLOCK.minute * (Math.PI / 30);

  return (
    <group position={[-3.66, 1.98, -2.35]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.27, 0.27, 0.07, 28]} />
        <meshStandardMaterial map={woodTex} color="#4a3423" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.038]}>
        <circleGeometry args={[0.235, 32]} />
        <meshStandardMaterial color="#cfc3a6" roughness={0.85} />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        const r = 0.2;
        return (
          <mesh key={i} position={[Math.sin(a) * r, Math.cos(a) * r, 0.042]} rotation={[0, 0, -a]}>
            <boxGeometry args={[0.008, i % 3 === 0 ? 0.032 : 0.018, 0.004]} />
            <meshStandardMaterial color="#1c1712" roughness={0.9} />
          </mesh>
        );
      })}
      <mesh position={[Math.sin(hourAngle) * 0.055, Math.cos(hourAngle) * 0.055, 0.048]} rotation={[0, 0, -hourAngle]}>
        <boxGeometry args={[0.016, 0.13, 0.005]} />
        <meshStandardMaterial color="#171310" roughness={0.8} />
      </mesh>
      <mesh position={[Math.sin(minuteAngle) * 0.08, Math.cos(minuteAngle) * 0.08, 0.052]} rotation={[0, 0, -minuteAngle]}>
        <boxGeometry args={[0.01, 0.185, 0.005]} />
        <meshStandardMaterial color="#171310" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.012, 10]} />
        <meshStandardMaterial color="#8a7034" metalness={0.7} roughness={0.4} />
      </mesh>
      <group ref={lid} position={[0, 0.235, 0.062]}>
        <mesh position={[0, -0.235, 0]}>
          <circleGeometry args={[0.235, 32]} />
          <meshStandardMaterial color="#dfe6ee" transparent opacity={0.06} roughness={0.1} />
        </mesh>
      </group>
      <mesh position={[0, -0.36, 0.02]}>
        <boxGeometry args={[0.012, 0.2, 0.008]} />
        <meshStandardMaterial color="#8a7034" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.47, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.012, 16]} />
        <meshStandardMaterial color="#8a7034" metalness={0.7} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * لغز الساعة الخامس: ساعة اليد + المفتاح الصغير يفتحان وجه الساعة،
 * ومنه تطلع «الصورة الكاملة» التي تحتاجها نهاية الرماد.
 */
export function ClockFocus() {
  const inventory = useGameStore((s) => s.inventory);
  const clockOpened = useGameStore((s) => s.clockOpened);
  const addJournal = useGameStore((s) => s.addJournal);
  const pushNotice = useGameStore((s) => s.pushNotice);
  const setFocus = useGameStore((s) => s.setFocus);

  return (
    <FocusPoint
      id="clock"
      position={[-3.3, 1.95, -2.35]}
      captionKey="clock"
      label={clockOpened ? 'الساعة مفتوحة' : 'افحص الساعة'}
      onRun={(showCaption) => {
        if (clockOpened) {
          setFocus({ id: 'clock', caption: 'الوجه مفتوح. ما بقي فيه شي.' });
          return;
        }
        const hasWatch = inventory.includes('watch-broken');
        const hasKey = inventory.includes('key-small');
        if (!hasWatch || !hasKey) {
          showCaption();
          if (hasKey && !hasWatch) pushNotice('المفتاح وحده لا يكفي. محتاج شي رفيع يرفع الزجاج.');
          return;
        }
        useGameStore.setState((s) => ({
          clockOpened: true,
          inventory: [...s.inventory.filter((i) => i !== 'watch-broken' && i !== 'key-small'), 'photo-whole'],
          taken: { ...s.taken, 'photo-whole': true, 'watch-broken': true, 'key-small': true },
          heldItem: s.heldItem === 'watch-broken' || s.heldItem === 'key-small' ? null : s.heldItem,
        }));
        addJournal('j-clock');
        audio.creak(true);
        audio.stinger('solve');
        pushNotice('انفتح وجه الساعة. خلف الزجاج صورة مطوية.');
      }}
    />
  );
}

/* ------------------------------ صور عائلية ------------------------------ */
export function PhotoWall() {
  const woodTex = useMemo(woodTexture, []);
  const frames = [
    { x: -0.42, y: 1.72, w: 0.32, h: 0.4, v: 0 },
    { x: 0.02, y: 1.62, w: 0.38, h: 0.46, v: 1 },
    { x: 0.5, y: 1.74, w: 0.3, h: 0.38, v: 2 },
  ];
  return (
    <group position={[0, 0, ROOM.minZ + 0.1]}>
      {frames.map((f, i) => {
        const tex = photoTexture(f.v);
        return (
          <group key={i} position={[f.x, f.y, 0]} rotation={[0, 0, (i - 1) * 0.02]}>
            <mesh castShadow>
              <boxGeometry args={[f.w, f.h, 0.025]} />
              <meshStandardMaterial map={woodTex} color="#5b4128" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.014]}>
              <planeGeometry args={[f.w * 0.82, f.h * 0.82]} />
              <meshStandardMaterial map={tex} roughness={0.75} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------ أوراق على الطاولة ------------------------------ */
export function TablePapers() {
  const paper = useMemo(paperTexture, []);
  const sheets = [
    { x: -0.28, z: 0.02, r: 0.16, s: 1 },
    { x: -0.12, z: 0.06, r: -0.34, s: 0.95 },
    { x: 0.34, z: -0.06, r: 0.62, s: 0.9 },
  ];
  return (
    <group position={[0.2, 0.455, 0.9]}>
      {sheets.map((s, i) => (
        <mesh key={i} position={[s.x, i * 0.002, s.z]} rotation={[-Math.PI / 2, 0, s.r]} receiveShadow>
          <planeGeometry args={[0.21 * s.s, 0.29 * s.s]} />
          <meshStandardMaterial map={paper} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0.46, 0.045, 0.18]} castShadow>
        <cylinderGeometry args={[0.042, 0.034, 0.09, 14]} />
        <meshStandardMaterial color="#cfc7b6" roughness={0.55} />
      </mesh>
      <mesh position={[0.46, 0.088, 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.036, 14]} />
        <meshStandardMaterial color="#241a12" roughness={0.4} />
      </mesh>
    </group>
  );
}

/* ------------------------------ شنطة السفر ------------------------------ */
export function Suitcase() {
  const woodTex = useMemo(woodTexture, []);
  return (
    <group position={[2.06, 0, 3.24]} rotation={[0, -0.14, 0]}>
      <mesh position={[0, 0.31, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.62, 0.24]} />
        <meshStandardMaterial map={woodTex} color="#5b4632" roughness={0.75} />
      </mesh>
      {[0.12, 0.5].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <boxGeometry args={[0.47, 0.04, 0.25]} />
          <meshStandardMaterial color="#3a2a1a" roughness={0.8} metalness={0.15} />
        </mesh>
      ))}
      <mesh position={[0, 0.64, 0]}>
        <torusGeometry args={[0.06, 0.012, 6, 14, Math.PI]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.7} />
      </mesh>
      <mesh position={[0.23, 0.31, 0.02]}>
        <boxGeometry args={[0.02, 0.1, 0.06]} />
        <meshStandardMaterial color="#8a7034" metalness={0.7} roughness={0.4} />
      </mesh>
    </group>
  );
}

/* ------------------------------ النافذة ------------------------------ */
export function WindowUnit({ quality }: { quality: 'low' | 'medium' | 'high' }) {
  const glassTex = useMemo(rainGlassTexture, []);
  const nightTex = useMemo(nightSkyTexture, []);
  const curtainTex = useMemo(curtainTexture, []);
  const woodTex = useMemo(woodTexture, []);
  const x = WINDOW.x - 0.1;
  const w = WINDOW.z2 - WINDOW.z1;
  const h = WINDOW.top - WINDOW.sill;
  const cy = (WINDOW.sill + WINDOW.top) / 2;

  return (
    <group>
      <group position={[x, 0, 0]}>
        {[
          { pos: [0, WINDOW.top + 0.04, 0] as [number, number, number], size: [0.14, 0.08, w + 0.16] as [number, number, number] },
          { pos: [0, WINDOW.sill - 0.04, 0] as [number, number, number], size: [0.14, 0.08, w + 0.16] as [number, number, number] },
          { pos: [0, cy, WINDOW.z1 - 0.04] as [number, number, number], size: [0.14, h + 0.16, 0.08] as [number, number, number] },
          { pos: [0, cy, WINDOW.z2 + 0.04] as [number, number, number], size: [0.14, h + 0.16, 0.08] as [number, number, number] },
          { pos: [0, cy, 0] as [number, number, number], size: [0.1, h, 0.05] as [number, number, number] },
          { pos: [0, cy, 0] as [number, number, number], size: [0.1, 0.05, w] as [number, number, number] },
        ].map((b, i) => (
          <mesh key={i} position={b.pos} castShadow receiveShadow>
            <boxGeometry args={b.size} />
            <meshStandardMaterial map={woodTex} color="#4f3a26" roughness={0.8} />
          </mesh>
        ))}
      </group>
      <mesh position={[x - 0.06, WINDOW.sill - 0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.28, 0.05, w + 0.3]} />
        <meshStandardMaterial map={woodTex} color="#5a4128" roughness={0.7} />
      </mesh>
      <mesh position={[x + 0.02, cy, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color="#8fa6bb" transparent opacity={0.12} roughness={0.05} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[x + 0.01, cy, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={glassTex} transparent opacity={0.5} roughness={0.2} depthWrite={false} />
      </mesh>
      <mesh position={[x + 3.4, 2.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[18, 10]} />
        <meshBasicMaterial map={nightTex} toneMapped={false} />
      </mesh>
      {[
        { z: WINDOW.z1 - 0.42 },
        { z: WINDOW.z2 + 0.42 },
      ].map((c, i) => (
        <mesh key={i} position={[x - 0.16, 1.62, c.z]} rotation={[0, -Math.PI / 2, 0]} castShadow>
          <planeGeometry args={[0.72, 1.7]} />
          <meshStandardMaterial map={curtainTex} roughness={0.95} side={THREE.DoubleSide} color="#8d7a63" />
        </mesh>
      ))}
      <WindowLight quality={quality} />
    </group>
  );
}

function WindowLight({ quality }: { quality: 'low' | 'medium' | 'high' }) {
  const ref = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.intensity = 9 + Math.sin(t * 0.7) * 0.9;
  });
  return (
    <pointLight
      ref={ref}
      position={[WINDOW.x - 0.5, 1.9, 0]}
      color="#7fa3cc"
      intensity={9}
      distance={9}
      decay={2}
      castShadow={quality === 'high'}
    />
  );
}

/* ------------------------------ غبار في الهواء ------------------------------ */
export function DustMotes({ count = 200 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 7.4;
      arr[i * 3 + 1] = 0.2 + Math.random() * 2.4;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 6.8;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] = positions[i * 3 + 1] + Math.sin(t * 0.25 + i) * 0.12;
      arr[i * 3] = positions[i * 3] + Math.sin(t * 0.16 + i * 1.7) * 0.1;
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffe6bd" size={0.014} sizeAttenuation transparent opacity={0.4} depthWrite={false} />
    </points>
  );
}
