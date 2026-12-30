import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RainProps {
  count?: number;
  area?: { x1: number; x2: number; y: number; z1: number; z2: number };
}

/** مطر خارج النافذة: خطوط متساقطة تُعاد إلى الأعلى عند بلوغ الأرض. */
export function Rain({ count = 900, area = { x1: 4.2, x2: 11, y: 7, z1: -6, z2: 6 } }: RainProps) {
  const ref = useRef<THREE.LineSegments>(null);

  const data = useMemo(() => {
    const positions = new Float32Array(count * 6);
    const baseX = new Float32Array(count);
    const baseZ = new Float32Array(count);
    const y = new Float32Array(count);
    const speed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      baseX[i] = area.x1 + Math.random() * (area.x2 - area.x1);
      baseZ[i] = area.z1 + Math.random() * (area.z2 - area.z1);
      y[i] = Math.random() * area.y;
      speed[i] = 7 + Math.random() * 7;
    }
    return { positions, baseX, baseZ, y, speed };
  }, [count, area.x1, area.x2, area.y, area.z1, area.z2]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { positions, baseX, baseZ, y, speed } = data;
    for (let i = 0; i < count; i++) {
      y[i] -= speed[i] * dt;
      if (y[i] < 0) {
        y[i] = area.y;
        baseX[i] = area.x1 + Math.random() * (area.x2 - area.x1);
        baseZ[i] = area.z1 + Math.random() * (area.z2 - area.z1);
      }
      const slant = y[i] * 0.06;
      const o = i * 6;
      positions[o] = baseX[i] + slant;
      positions[o + 1] = y[i];
      positions[o + 2] = baseZ[i];
      positions[o + 3] = baseX[i] + slant + 0.02;
      positions[o + 4] = y[i] - 0.34;
      positions[o + 5] = baseZ[i];
    }
    const geo = ref.current?.geometry;
    if (geo) {
      const attr = geo.attributes.position as THREE.BufferAttribute;
      attr.needsUpdate = true;
    }
  });

  return (
    <lineSegments ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#b6cde4" transparent opacity={0.32} depthWrite={false} />
    </lineSegments>
  );
}
