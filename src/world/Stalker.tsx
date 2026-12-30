import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from '../player/playerState';
import { audio } from '../audio/AudioEngine';

/**
 * الشكل الذي يقف في نهاية الممر أو زاوية القبو.
 * لا يتحرك ولا يهجم: يظهر ما دمت لا تنظر إليه مباشرة، ويختفي إذا حدّقت فيه.
 * القاعدة القديمة: الشيء اللي بتشوفه بوضوح ما بيبقى.
 */
export function Stalker({
  spots,
  minDistance = 3.2,
  maxDistance = 12,
}: {
  spots: Array<[number, number, number]>;
  minDistance?: number;
  maxDistance?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const opacity = useRef(0);
  const index = useRef(0);

  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const g = c.getContext('2d');
    if (g) {
      const grad = g.createLinearGradient(0, 128, 0, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0.98)');
      grad.addColorStop(0.75, 'rgba(0,0,0,0.9)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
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

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const [sx, sy, sz] = spots[index.current];
    const wasVisible = opacity.current > 0.15;
    const dx = playerState.x - sx;
    const dz = playerState.z - sz;
    const dist = Math.hypot(dx, dz);
    const eye = playerState.groundY + 1.62;
    const dy = sy + 1.0 - eye;
    const len = Math.hypot(dx, dy, dz) || 1;
    const cp = Math.cos(playerState.pitch);
    const fx = -Math.sin(playerState.yaw) * cp;
    const fy = Math.sin(playerState.pitch);
    const fz = -Math.cos(playerState.yaw) * cp;
    const dot = (-dx * fx + -dy * fy + -dz * fz) / len;

    const inRange = dist > minDistance && dist < maxDistance;
    const staredAt = dot > 0.93;
    const target = inRange && !staredAt ? 0.8 : 0;
    opacity.current += (target - opacity.current) * Math.min(1, dt * 2.4);

    if (!wasVisible && opacity.current > 0.15) {
      const toX = sx - playerState.x;
      const toZ = sz - playerState.z;
      const pan = (Math.cos(playerState.yaw) * toX - Math.sin(playerState.yaw) * toZ) / Math.max(dist, 1);
      audio.presenceCue(pan);
    }

    if (group.current) {
      group.current.position.set(sx, sy, sz);
      const mesh = group.current.children[0] as THREE.Mesh | undefined;
      const mat = mesh?.material as THREE.MeshBasicMaterial | undefined;
      if (mat) mat.opacity = opacity.current;
      group.current.visible = opacity.current > 0.02;
      group.current.rotation.y = Math.atan2(playerState.x - sx, playerState.z - sz);
    }

    // إذا اختفى بسبب التحديق، يظهر في مكان آخر بعد فترة
    if (target === 0 && opacity.current < 0.05 && Math.random() < dt * 0.08) {
      index.current = (index.current + 1) % spots.length;
    }
  });

  return (
    <group ref={group} position={spots[0]}>
      <mesh position={[0, 0.95, 0]}>
        <planeGeometry args={[0.9, 1.9]} />
        <meshBasicMaterial map={texture} transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
