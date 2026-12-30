import { useMemo } from 'react';
import { ROOMS } from '../data/house';
import { RoomShell } from './RoomShell';
import { PropGroup, presets, type BoxSpec } from './kit';
import { BedroomDetails, WrongMirror } from './ExtraProps';

/** غرفة النوم: سرير، خزانة، مرآة، مسجّل كاسيت */
export function Bedroom() {
  const room = ROOMS.bedroom;
  const bed = useMemo<BoxSpec[]>(() => presets.bed(), []);
  const wardrobe = useMemo<BoxSpec[]>(() => presets.wardrobe(), []);
  const chair = useMemo<BoxSpec[]>(() => presets.chair(), []);
  const night: BoxSpec[] = useMemo(
    () => [
      { p: [0, 0.28, 0], s: [0.42, 0.56, 0.4], c: '#4f3a26', wood: true },
      { p: [0, 0.57, 0], s: [0.44, 0.03, 0.42], c: '#5d4630', wood: true },
    ],
    [],
  );

  return (
    <group>
      <RoomShell room={room} />

      <PropGroup id="bed-main" at={[0.55, 0, -7.15]} boxes={bed} collider={{ w: 1.05, d: 2.05 }} />
      <PropGroup id="bed-wardrobe" at={[1.95, 0, -4.85]} boxes={wardrobe} collider={{ w: 1.05, d: 0.6 }} />
      <PropGroup id="bed-night" at={[1.35, 0, -7.75]} boxes={night} collider={{ w: 0.46, d: 0.44 }} />
      <PropGroup id="bed-chair" at={[2.45, 0, -6.9]} rot={-Math.PI / 2} boxes={chair} collider={{ w: 0.45, d: 0.45 }} />

      {/* مسجّل كاسيت على الكومودينو */}
      <group position={[1.35, 0.6, -7.75]}>
        <mesh castShadow>
          <boxGeometry args={[0.34, 0.1, 0.22]} />
          <meshStandardMaterial color="#2a2723" roughness={0.5} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.055, -0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.18, 0.09]} />
          <meshStandardMaterial color="#0d0c0b" roughness={0.4} />
        </mesh>
        {[-0.07, 0.07].map((x, i) => (
          <mesh key={i} position={[x, 0.056, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.006, 12]} />
            <meshStandardMaterial color="#6a6156" metalness={0.4} roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0.1, 0.06, 0.06]}>
          <sphereGeometry args={[0.008, 8, 6]} />
          <meshStandardMaterial color="#3a1512" emissive="#ff5a2a" emissiveIntensity={0.8} toneMapped={false} />
        </mesh>
      </group>

      {/* المرآة التي لا تطابق */}
      <WrongMirror />
      <BedroomDetails />

      {/* مصباح غرفة النوم */}
      <mesh position={[1.1, 2.3, -6.4]}>
        <cylinderGeometry args={[0.008, 0.008, 0.3, 6]} />
        <meshStandardMaterial color="#1a1613" />
      </mesh>
      <mesh position={[1.1, 2.12, -6.4]}>
        <sphereGeometry args={[0.05, 12, 10]} />
        <meshStandardMaterial color="#ffe8c4" emissive="#ffbe73" emissiveIntensity={2.6} toneMapped={false} />
      </mesh>
      <pointLight position={[1.1, 2.0, -6.4]} color="#ffc78a" intensity={34} distance={8} decay={2} />
      <pointLight position={[2.6, 1.7, -6.6]} color="#7fa3cc" intensity={14} distance={7} decay={2} />
    </group>
  );
}
