import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audio } from '../audio/AudioEngine';
import type { Quality } from '../store/gameStore';

interface LightingProps {
  quality: Quality;
}

/** وميض برق عابر كل 18–36 ثانية — لا يُستخدم كمؤثر رعب متكرر. */
function Lightning() {
  const light = useRef<THREE.DirectionalLight>(null);
  const timer = useRef(14);
  const flash = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    timer.current -= dt;
    if (timer.current <= 0) {
      timer.current = 18 + Math.random() * 18;
      flash.current = 1;
      audio.thunder();
    }
    if (flash.current > 0) {
      flash.current = Math.max(0, flash.current - dt * 2.6);
    }
    if (light.current) {
      const f = flash.current;
      const stutter = f > 0.6 ? 1 : f > 0.35 ? 0.35 : f;
      light.current.intensity = stutter * 22;
    }
  });

  return <directionalLight ref={light} position={[14, 9, -3]} color="#cfe0ff" intensity={0} />;
}

export function Lighting({ quality }: LightingProps) {
  const shadowSize = quality === 'high' ? 2048 : quality === 'medium' ? 1024 : 512;
  const shadows = quality !== 'low';

  return (
    <>
      <ambientLight intensity={2.4} color="#3d4a63" />
      <hemisphereLight args={['#2c3a52', '#120d08', 1.3]} />
      <fog attach="fog" args={['#070a0e', 7, 24]} />

      {/* مصباح السقف — الضوء الأساسي */}
      <spotLight
        position={[0, 2.42, 0.4]}
        target-position={[0, 0, 0.4]}
        color="#ffbb7d"
        intensity={110}
        distance={11}
        angle={1.32}
        penumbra={0.75}
        decay={2}
        castShadow={shadows}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-bias={-0.0009}
        shadow-normalBias={0.02}
      />
      <pointLight position={[0, 2.3, 0.4]} color="#ffb072" intensity={16} distance={8} decay={2} />

      {/* مصباح أرضي ضعيف */}
      <pointLight position={[3.55, 1.55, 2.9]} color="#ffc98a" intensity={14} distance={6} decay={2} />

      {/* لمبة الممر الخافتة */}
      <pointLight position={[-1.5, 2.15, -5.2]} color="#c9a06a" intensity={7} distance={5} decay={2} />

      <Lightning />
    </>
  );
}
