import { useMemo, useState } from 'react';
import { ROOMS } from '../data/house';
import { RoomShell } from './RoomShell';
import { PropGroup, presets, type BoxSpec } from './kit';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useInteraction } from '../interactions/interactionRegistry';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { audio } from '../audio/AudioEngine';
import { playerState } from '../player/playerState';
import { WrongClock404 } from './ExtraProps';
import * as THREE from 'three';

const PRESENCE_SPOTS: Array<[number, number, number]> = [
  [5.9, -2.4, -13.9],
  [4.4, -2.4, -14.2],
  [6.8, -2.4, -13.0],
];

function FinalDoor() {
  const t = useT();
  useInteraction({
    id: 'final-door',
    position: [7.4, -1.3, -13.2],
    radius: 2.6,
    label: t.interact.finalDoor,
    kind: 'box',
    run: () => {
      audio.click();
      useGameStore.setState({ overlay: 'ending' });
    },
  });
  return (
    <group position={[7.5, -2.4, -13.2]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 2.1, 0.08]} />
        <meshStandardMaterial color="#4a3423" roughness={0.75} />
      </mesh>
      <mesh position={[0.4, 1.0, 0.06]}>
        <sphereGeometry args={[0.04, 12, 10]} />
        <meshStandardMaterial color="#b08d4f" metalness={0.85} roughness={0.3} />
      </mesh>
    </group>
  );
}

function RoomTrigger() {
  const fired = useRef(false);
  const addJournal = useGameStore((s) => s.addJournal);
  useFrame(() => {
    if (fired.current) return;
    if (playerState.x > 3.6 && playerState.z < -11.2 && playerState.z > -14.6) {
      fired.current = true;
      addJournal('j-room404');
      useGameStore.getState().pushBeat('الغرفة 404 موجودة. وهي بانتظارك.');
      const [sx, , sz] = PRESENCE_SPOTS[0];
      const dx = sx - playerState.x;
      const dz = sz - playerState.z;
      const pan = (Math.cos(playerState.yaw) * dx - Math.sin(playerState.yaw) * dz) / Math.max(1, Math.hypot(dx, dz));
      audio.presenceCue(pan);
    }
  });
  return null;
}



/**
 * الشكل الذي يقف في الغرفة. لا يهجم — يختفي إذا اقتربت، ويظهر في مكان آخر.
 * الرعب في أنه ينتظر، لا في أنه يلحق بك.
 */
function Presence() {
  const spots = PRESENCE_SPOTS;
  const group = useRef<THREE.Group>(null);
  const index = useRef(0);
  const opacity = useRef(0.9);
  const [visible, setVisible] = useState(true);

  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const g = c.getContext('2d');
    if (g) {
      const grad = g.createLinearGradient(0, 256, 0, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0.98)');
      grad.addColorStop(0.72, 'rgba(0,0,0,0.92)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(64, 52, 26, 32, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(30, 96);
      g.quadraticCurveTo(64, 78, 98, 96);
      g.lineTo(92, 250);
      g.lineTo(36, 250);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(32, 100);
      g.lineTo(20, 205);
      g.lineTo(34, 208);
      g.lineTo(45, 108);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(96, 100);
      g.lineTo(108, 205);
      g.lineTo(94, 208);
      g.lineTo(83, 108);
      g.closePath();
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const [sx, , sz] = spots[index.current];
    const dist = Math.hypot(playerState.x - sx, playerState.z - sz);
    if (dist < 2.6) {
      opacity.current = Math.max(0, opacity.current - dt * 2.2);
      if (opacity.current <= 0.02 && visible) {
        setVisible(false);
        index.current = (index.current + 1) % spots.length;
        window.setTimeout(() => {
          opacity.current = 0;
          setVisible(true);
        }, 4200);
        audio.creak(false);
      }
    } else {
      opacity.current = Math.min(0.9, opacity.current + dt * 0.5);
    }
    if (group.current) {
      group.current.position.set(sx, -2.4, sz);
      group.current.visible = visible && opacity.current > 0.02;
      const dx = playerState.x - sx;
      const dz = playerState.z - sz;
      group.current.rotation.y = Math.atan2(dx, dz);
      const mesh = group.current.children[0] as THREE.Mesh | undefined;
      const mat = mesh?.material as THREE.MeshBasicMaterial | undefined;
      if (mat) mat.opacity = opacity.current;
    }
    void state;
  });

  return (
    <group ref={group} position={spots[0]}>
      <mesh position={[0, 0.98, 0]}>
        <planeGeometry args={[0.95, 1.95]} />
        <meshBasicMaterial map={texture} transparent opacity={0.9} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** باب يعيدك إلى نفس الغرفة — الغرفة 404 لا تسمح بالخروج. */
function LoopDoor() {
  const addJournal = useGameStore((s) => s.addJournal);
  const pushNotice = useGameStore((s) => s.pushNotice);
  useInteraction({
    id: 'loop-door',
    position: [4.2, -1.3, -11.2],
    radius: 2.2,
    label: 'ارجع من حيث أتيت',
    kind: 'door',
    run: () => {
      audio.click();
      audio.stinger('open');
      playerState.x = 4.5;
      playerState.z = -13.2;
      playerState.yaw = -Math.PI / 2;
      pushNotice('نفس الغرفة. نفس الطاولة. نفس الشيء الواقف.');
      addJournal('j-room404');
    },
  });
  return (
    <group position={[4.2, -2.4, -11.15]}>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.95, 2.1, 0.07]} />
        <meshStandardMaterial color="#3c2a1c" roughness={0.8} />
      </mesh>
    </group>
  );
}

/** الغرفة 404: ورشة الأب. كل ما يخصّ الابن محفوظ هنا. */
export function Room404() {
  const room = ROOMS.room404;
  const bench = useMemo<BoxSpec[]>(() => presets.table(1.9, 0.75, 0.82), []);
  const shelf = useMemo<BoxSpec[]>(() => presets.shelf(1.5, 0.32, 1.8, 3), []);
  const crate = useMemo<BoxSpec[]>(() => presets.crate(0.5, 0.42), []);
  const chair = useMemo<BoxSpec[]>(() => presets.chair(), []);

  return (
    <group>
      <RoomShell room={room} />

      <PropGroup id="r404-bench" at={[5.5, 0, -13.6]} boxes={bench} collider={{ w: 1.95, d: 0.8 }} y={-2.4} />
      <PropGroup id="r404-shelf" at={[4.6, 0, -11.55]} boxes={shelf} collider={{ w: 1.55, d: 0.36 }} y={-2.4} />
      <PropGroup id="r404-crate1" at={[6.9, 0, -11.6]} boxes={crate} collider={{ w: 0.55, d: 0.55 }} y={-2.4} />
      <PropGroup id="r404-crate2" at={[6.9, 0, -11.6]} boxes={crate} collider={{ w: 0.55, d: 0.55 }} y={-1.98} />
      <PropGroup id="r404-chair" at={[4.9, 0, -12.9]} rot={0.6} boxes={chair} collider={{ w: 0.45, d: 0.45 }} y={-2.4} />

      <FinalDoor />
      <RoomTrigger />
      <Presence />
      <WrongClock404 />
      <LoopDoor />

      <group position={[5.5, -1.58, -13.6]}>
        {[
          [-0.5, 0.06, 0.05, 0.24, 0.12, 0.16],
          [0.1, 0.05, -0.1, 0.18, 0.1, 0.1],
          [0.55, 0.03, 0.1, 0.3, 0.06, 0.2],
        ].map((p, i) => (
          <mesh key={i} position={[p[0], p[1], p[2]]} castShadow>
            <boxGeometry args={[p[3], p[4], p[5]]} />
            <meshStandardMaterial color={i === 0 ? '#5a4a38' : i === 1 ? '#6a5a48' : '#4a3a2a'} roughness={0.8} />
          </mesh>
        ))}
      </group>

      <mesh position={[5.9, -1.75, -13.5]}>
        <cylinderGeometry args={[0.09, 0.12, 0.12, 12]} />
        <meshStandardMaterial color="#5a4a38" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[5.9, -1.62, -13.5]}>
        <sphereGeometry args={[0.05, 12, 10]} />
        <meshStandardMaterial color="#ffeccb" emissive="#ffc074" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <pointLight position={[5.9, -1.5, -13.5]} color="#ffb877" intensity={26} distance={6} decay={2} />
      <pointLight position={[5.0, -1.1, -11.9]} color="#ffd0a0" intensity={16} distance={7} decay={2} />
      <pointLight position={[7.0, -1.2, -13.0]} color="#e8b98a" intensity={12} distance={6} decay={2} />
    </group>
  );
}
