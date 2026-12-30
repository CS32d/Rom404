import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from '../player/playerState';
import { useInteraction } from '../interactions/interactionRegistry';
import { useGameStore } from '../store/gameStore';
import { audio } from '../audio/AudioEngine';
import { woodTexture } from './textures';

/** صحون وكؤوس على طاولة المطبخ — التفاصيل هي اللي تخلي البيت بيتاً. */
export function KitchenDetails() {
  const porcelain = '#d8d2c4';
  return (
    <group>
      {[
        [-4.9, 0.79, -6.35],
        [-4.75, 0.79, -6.5],
        [-5.05, 0.79, -6.5],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.09, 0.018, 20]} />
          <meshStandardMaterial color={porcelain} roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[-4.6, 0.83, -6.2]} castShadow>
        <cylinderGeometry args={[0.04, 0.035, 0.09, 14]} />
        <meshStandardMaterial color={porcelain} roughness={0.5} />
      </mesh>
      {/* قدر على الموقد */}
      <mesh position={[-6.2, 1.02, -6.6]} castShadow>
        <cylinderGeometry args={[0.14, 0.12, 0.16, 18]} />
        <meshStandardMaterial color="#4c4a45" metalness={0.6} roughness={0.45} />
      </mesh>
      {/* منشفة على مقبض الفرن */}
      <mesh position={[-6.2, 0.78, -6.2]} rotation={[0.2, 0, 0]}>
        <planeGeometry args={[0.18, 0.26]} />
        <meshStandardMaterial color="#8a7f6d" roughness={1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** كومودينو وكتب وكرسي في غرفة النوم. */
export function BedroomDetails() {
  const wood = useMemo(woodTexture, []);
  return (
    <group>
      <group position={[1.35, 0, -5.15]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.46, 0.56, 0.4]} />
          <meshStandardMaterial map={wood} color="#3a2a1d" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.58, 0]} castShadow>
          <boxGeometry args={[0.5, 0.04, 0.44]} />
          <meshStandardMaterial map={wood} color="#453224" roughness={0.75} />
        </mesh>
        {/* كتب متراكمة */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0.02 * i, 0.63 + i * 0.045, 0]} rotation={[0, 0.2 * i, 0]} castShadow>
            <boxGeometry args={[0.22, 0.04, 0.16]} />
            <meshStandardMaterial color={i === 1 ? '#5c3a2a' : '#2f3b2c'} roughness={0.9} />
          </mesh>
        ))}
        {/* كأس ماء */}
        <mesh position={[-0.14, 0.66, 0.08]} castShadow>
          <cylinderGeometry args={[0.032, 0.028, 0.09, 12]} />
          <meshStandardMaterial color="#cfd8d2" transparent opacity={0.55} roughness={0.2} />
        </mesh>
      </group>
      {/* كرسي عند المكتب */}
      <group position={[2.5, 0, -6.9]} rotation={[0, -0.6, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.05, 0.42]} />
          <meshStandardMaterial map={wood} color="#3d2b1e" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.75, -0.19]} castShadow>
          <boxGeometry args={[0.42, 0.55, 0.05]} />
          <meshStandardMaterial map={wood} color="#3d2b1e" roughness={0.8} />
        </mesh>
        {[
          [-0.17, -0.17],
          [0.17, -0.17],
          [-0.17, 0.17],
          [0.17, 0.17],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.22, z]} castShadow>
            <boxGeometry args={[0.04, 0.44, 0.04]} />
            <meshStandardMaterial color="#2b1d14" roughness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * المرآة التي لا تطابق: فيها شيء واقف خلفك، ما يكون في الغرفة.
 * يظهر فقط إذا وقفت أمامها.
 */
export function WrongMirror() {
  const addJournal = useGameStore((s) => s.addJournal);
  const [near, setNear] = useState(false);
  const ghost = useRef<THREE.Mesh>(null);
  const seen = useRef(false);
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const g = c.getContext('2d');
    if (g) {
      g.fillStyle = 'rgba(6,6,10,0.96)';
      g.beginPath();
      g.ellipse(32, 26, 12, 15, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(16, 46);
      g.quadraticCurveTo(32, 38, 48, 46);
      g.lineTo(46, 124);
      g.lineTo(18, 124);
      g.closePath();
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  useInteraction({
    id: 'wrong-mirror',
    position: [-0.3, 1.45, -5.6],
    radius: 1.9,
    label: 'انظر في المرآة',
    kind: 'inspect',
    run: () => {
      audio.creak(false);
      addJournal('j-mirror');
      useGameStore.getState().setFocus({
        id: 'wrong-mirror',
        caption: 'المرآة تعكس الغرفة. لكن فيها شخصاً واقفاً خلفك، ولا أحد في الغرفة.',
      });
    },
  });

  useFrame(() => {
    const d = Math.hypot(playerState.x + 0.3, playerState.z + 5.6);
    const isNear = d < 2.2;
    if (isNear !== near) setNear(isNear);
    if (ghost.current) {
      const mat = ghost.current.material as THREE.MeshBasicMaterial;
      const target = isNear ? 0.85 : 0;
      mat.opacity += (target - mat.opacity) * 0.08;
      ghost.current.visible = mat.opacity > 0.02;
    }
    if (isNear && !seen.current) {
      seen.current = true;
      addJournal('j-mirror');
    }
  });

  return (
    <group position={[-0.32, 1.45, -5.6]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.6, 0.9, 0.04]} />
        <meshStandardMaterial color="#3d2a1b" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.5, 0.8]} />
        <meshStandardMaterial color="#7f93a5" metalness={0.95} roughness={0.12} />
      </mesh>
      <mesh ref={ghost} position={[0.02, -0.06, 0.038]}>
        <planeGeometry args={[0.26, 0.52]} />
        <meshBasicMaterial map={texture} transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** ساعة الغرفة 404: تشير إلى 3:07، وعقاربها ترجع للخلف كلما نظرت. */
export function WrongClock404() {
  const minute = useRef<THREE.Group>(null);
  const addJournal = useGameStore((s) => s.addJournal);

  useInteraction({
    id: 'clock-404',
    position: [7.45, -0.4, -13.0],
    radius: 2.0,
    label: 'الساعة هنا أيضاً',
    kind: 'inspect',
    run: () => {
      audio.creak(false);
      addJournal('j-clock404');
      useGameStore.getState().setFocus({
        id: 'clock-404',
        caption: 'الساعة نفسها. 3:07. لكن العقرب يتحرك — للخلف. ثانية، ثانية.',
      });
    },
  });

  useFrame((_, delta) => {
    if (minute.current) minute.current.rotation.z += delta * 0.05;
  });

  return (
    <group position={[7.5, -0.4, -13.0]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.06, 24]} />
        <meshStandardMaterial color="#3b2a1c" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0, 0.032]}>
        <circleGeometry args={[0.205, 28]} />
        <meshStandardMaterial color="#cfc3a6" roughness={0.85} />
      </mesh>
      <group position={[0, 0, 0.04]} rotation={[0, 0, -0.52]}>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.014, 0.11, 0.004]} />
          <meshStandardMaterial color="#171310" roughness={0.8} />
        </mesh>
      </group>
      <group ref={minute} position={[0, 0, 0.044]} rotation={[0, 0, -0.73]}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.009, 0.17, 0.004]} />
          <meshStandardMaterial color="#171310" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}
