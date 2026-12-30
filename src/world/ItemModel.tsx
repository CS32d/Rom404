import { useMemo } from 'react';
import * as THREE from 'three';
import type { ItemModel as ItemModelKind } from '../data/items';
import { paperTexture, photoTexture } from './textures';

/** نماذج العناصر — تُستخدم في العالم وفي شاشة التفحّص. */
export function ItemModel({ model, detail = 1 }: { model: ItemModelKind; detail?: number }) {
  const paper = useMemo(paperTexture, []);
  const photo = useMemo(() => photoTexture(1), []);
  const metal = '#b08d4f';

  if (model === 'paper') {
    return (
      <mesh castShadow receiveShadow>
        <planeGeometry args={[0.19, 0.26]} />
        <meshStandardMaterial map={paper} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
    );
  }

  if (model === 'letter') {
    return (
      <group>
        <mesh castShadow>
          <boxGeometry args={[0.17, 0.23, 0.012]} />
          <meshStandardMaterial map={paper} color="#efe4c9" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0, 0.008]} rotation={[0, 0, 0.02]}>
          <planeGeometry args={[0.15, 0.2]} />
          <meshStandardMaterial map={paper} roughness={0.95} transparent opacity={0.9} />
        </mesh>
      </group>
    );
  }

  if (model === 'photo') {
    return (
      <group>
        <mesh castShadow>
          <boxGeometry args={[0.17, 0.21, 0.012]} />
          <meshStandardMaterial color="#5b4128" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.008]}>
          <planeGeometry args={[0.14, 0.18]} />
          <meshStandardMaterial map={photo} roughness={0.75} />
        </mesh>
      </group>
    );
  }

  if (model === 'watch') {
    return (
      <group>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.016, 28]} />
          <meshStandardMaterial color={metal} metalness={0.85} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0, 0.009]}>
          <circleGeometry args={[0.047, 28]} />
          <meshStandardMaterial color="#d8cfb8" roughness={0.6} />
        </mesh>
        <mesh position={[0.012, 0.006, 0.011]} rotation={[0, 0, -1.63]}>
          <boxGeometry args={[0.006, 0.032, 0.002]} />
          <meshStandardMaterial color="#171310" />
        </mesh>
        <mesh position={[0.002, -0.018, 0.011]} rotation={[0, 0, 0.42]}>
          <boxGeometry args={[0.004, 0.045, 0.002]} />
          <meshStandardMaterial color="#171310" />
        </mesh>
        <mesh position={[0, 0.085, 0]} castShadow>
          <boxGeometry args={[0.042, 0.12, 0.012]} />
          <meshStandardMaterial color="#2a1e16" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.085, 0]} castShadow>
          <boxGeometry args={[0.042, 0.12, 0.012]} />
          <meshStandardMaterial color="#2a1e16" roughness={0.8} />
        </mesh>
      </group>
    );
  }

  if (model === 'knife') {
    return (
      <group>
        <mesh castShadow position={[-0.02, 0, 0]}>
          <boxGeometry args={[0.2, 0.03, 0.006]} />
          <meshStandardMaterial color="#b9bec4" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh castShadow position={[0.115, 0, 0]}>
          <boxGeometry args={[0.09, 0.034, 0.014]} />
          <meshStandardMaterial color="#4a3423" roughness={0.85} />
        </mesh>
      </group>
    );
  }

  if (model === 'envelope') {
    return (
      <group>
        <mesh castShadow>
          <boxGeometry args={[0.18, 0.13, 0.008]} />
          <meshStandardMaterial map={paper} color="#e6d8b8" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.02, 0.005]}>
          <planeGeometry args={[0.16, 0.02]} />
          <meshStandardMaterial color="#8a2f22" roughness={0.9} />
        </mesh>
        <mesh position={[0.055, 0.035, 0.006]}>
          <planeGeometry args={[0.04, 0.03]} />
          <meshStandardMaterial color="#6b5a3a" roughness={0.9} />
        </mesh>
      </group>
    );
  }

  // مفتاح
  return (
    <group rotation={[0, 0, 0]}>
      <mesh castShadow position={[-0.03, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.006, 0.006, 0.14, 12]} />
        <meshStandardMaterial color={metal} metalness={0.9} roughness={0.28} />
      </mesh>
      <mesh castShadow position={[-0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.026, 0.006, 10, 22]} />
        <meshStandardMaterial color={metal} metalness={0.9} roughness={0.28} />
      </mesh>
      {[0.032, 0.048].map((x, i) => (
        <mesh key={i} castShadow position={[x, -0.018 - i * 0.004, 0]}>
          <boxGeometry args={[0.012, 0.026 + i * 0.008, 0.006]} />
          <meshStandardMaterial color={metal} metalness={0.9} roughness={0.28} />
        </mesh>
      ))}
      {detail > 1 && (
        <mesh position={[-0.1, 0.028, 0]} rotation={[0, 0, 0.4]}>
          <torusGeometry args={[0.014, 0.0025, 8, 16]} />
          <meshStandardMaterial color="#8a2424" roughness={0.9} />
        </mesh>
      )}
    </group>
  );
}
