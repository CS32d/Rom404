import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PHONE_POSITION } from '../data/livingRoom';
import { FOCUS_DETAILS } from '../data/story';
import { useInteraction } from '../interactions/interactionRegistry';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { audio } from '../audio/AudioEngine';

export function Phone() {
  const t = useT();
  const stage = useGameStore((s) => s.phoneStage);
  const setFocus = useGameStore((s) => s.setFocus);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const body = useRef<THREE.Group>(null);

  const ringing = stage === 'ringing';

  const cordCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.1, 0.02, 0.08),
        new THREE.Vector3(-0.2, 0.01, 0.16),
        new THREE.Vector3(-0.26, 0.0, 0.06),
        new THREE.Vector3(-0.22, 0.005, -0.06),
        new THREE.Vector3(-0.12, 0.02, -0.1),
      ]),
    [],
  );

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (led.current) {
      led.current.emissiveIntensity = ringing ? 1.2 + Math.sin(time * 9) * 1.1 : 0.06;
    }
    if (body.current) {
      if (ringing) {
        body.current.rotation.z = Math.sin(time * 32) * 0.004;
        body.current.position.y = Math.sin(time * 26) * 0.0015;
      } else {
        body.current.rotation.z = 0;
        body.current.position.y = 0;
      }
    }
  });

  useInteraction({
    id: 'phone',
    position: PHONE_POSITION,
    radius: 2.0,
    label: ringing ? t.interact.phoneAnswer : t.interact.inspect,
    kind: 'phone',
    run: () => {
      audio.click();
      if (ringing) {
        audio.stopRing();
        useGameStore.setState({ phoneStage: 'incoming', phase: 'phone', focus: null });
      } else {
        setFocus({ id: 'phoneIdle', caption: t.focus[FOCUS_DETAILS.phoneIdle.captionKey] });
      }
    },
  });

  return (
    <group ref={body} position={PHONE_POSITION} rotation={[0, -Math.PI / 2 + 0.35, 0]}>
      <mesh castShadow receiveShadow position={[0, 0.028, 0]}>
        <boxGeometry args={[0.23, 0.055, 0.25]} />
        <meshStandardMaterial color="#1a1512" roughness={0.42} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.058, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.062, 0.062, 0.008, 24]} />
        <meshStandardMaterial color="#2b231d" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.064, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.05, 0.005, 6, 24]} />
        <meshStandardMaterial color="#6b5a45" metalness={0.3} roughness={0.6} />
      </mesh>
      <group position={[0, 0.085, -0.005]}>
        <mesh castShadow>
          <boxGeometry args={[0.2, 0.028, 0.05]} />
          <meshStandardMaterial color="#171310" roughness={0.38} />
        </mesh>
        {[-0.085, 0.085].map((x, i) => (
          <mesh key={i} position={[x, 0.006, 0]} castShadow>
            <cylinderGeometry args={[0.036, 0.032, 0.038, 16]} />
            <meshStandardMaterial color="#171310" roughness={0.38} />
          </mesh>
        ))}
      </group>
      <mesh>
        <tubeGeometry args={[cordCurve, 24, 0.006, 6, false]} />
        <meshStandardMaterial color="#141110" roughness={0.7} />
      </mesh>
      <mesh position={[0.09, 0.062, 0.1]}>
        <sphereGeometry args={[0.011, 10, 8]} />
        <meshStandardMaterial
          ref={led}
          color="#4a1512"
          emissive="#ff3b2f"
          emissiveIntensity={0.06}
          toneMapped={false}
        />
      </mesh>
      {ringing && <pointLight position={[0.09, 0.09, 0.1]} color="#ff3b2f" intensity={0.35} distance={0.9} />}
    </group>
  );
}
