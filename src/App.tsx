import { useEffect, useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA, PLAYER } from './game/constants';
import { SPAWN } from './data/livingRoom';
import { useGameStore } from './store/gameStore';
import { playerState } from './player/playerState';
import { useIsTouch, usePointerLocked } from './hooks/useIsTouch';
import { useLookControls } from './player/useLookControls';
import { Player } from './player/Player';
import { Hands } from './player/Hands';
import { InputManager } from './player/InputManager';
import { House } from './world/House';
import { InteractionSystem } from './interactions/InteractionSystem';
import { Director, AudioSync } from './game/Director';
import { Hud } from './ui/Hud';
import { TouchControls } from './ui/TouchControls';
import { StartScreen } from './ui/StartScreen';
import { PauseMenu } from './ui/PauseMenu';
import { PhoneOverlay } from './ui/PhoneOverlay';
import { VisitorOverlay } from './ui/VisitorOverlay';
import { RotateHint } from './ui/RotateHint';
import { InspectOverlay } from './ui/InspectOverlay';
import { InventoryOverlay } from './ui/InventoryOverlay';
import { LockOverlay } from './ui/LockOverlay';
import { CabinetOverlay } from './ui/CabinetOverlay';
import { EndingOverlay } from './ui/EndingOverlay';
import { JournalOverlay } from './ui/JournalOverlay';
import { BeatOverlay } from './ui/BeatOverlay';


/** هل المتصفح قادر على إنشاء سياق WebGL؟ إن لا، نعطي رسالة واضحة بدل شاشة سوداء. */
function detectWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl =
      c.getContext('webgl2') ||
      c.getContext('webgl') ||
      (c.getContext('experimental-webgl') as WebGLRenderingContext | null);
    return !!gl;
  } catch {
    return false;
  }
}

/** اتجاه الصفحة يتبع اللغة: عربي RTL، إنكليزي LTR. */
function DirectionSync() {
  const language = useGameStore((s) => s.settings.language);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);
  return null;
}

function NoWebGL() {
  const steps = [
    'كروم: افتح chrome://settings/system وشغّل «Use graphics acceleration when available».',
    'سكّر المتصفح كامل (Cmd+Q) وأعد فتحه.',
    'إذا بقيت المشكلة، افتح نفس الرابط على Safari أو Firefox.',
  ];
  return (
    <div
      dir="rtl"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99998,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: '#07080a',
        color: '#f0e6d8',
        fontFamily: 'Cairo, system-ui, sans-serif',
        lineHeight: 1.9,
      }}
    >
      <div style={{ maxWidth: 600, textAlign: 'right' }}>
        <div style={{ fontSize: 27, marginBottom: 10, color: '#eab57d' }}>المتصفح ما عم يشغّل الرسوميات</div>
        <p style={{ margin: '0 0 18px', fontSize: 15.5, color: '#cfc3b3' }}>
          اللعبة تحتاج WebGL ومتصفحك رفض إنشاءه. هذا إعداد بالمتصفح، مش عطل باللعبة.
        </p>
        {steps.map((t, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
            <span
              style={{
                flex: '0 0 auto',
                width: 24,
                height: 24,
                borderRadius: 12,
                background: '#eab57d',
                color: '#12100d',
                fontSize: 13,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 4,
              }}
            >
              {i + 1}
            </span>
            <span style={{ fontSize: 14.5, color: '#e6dccd' }}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const phase = useGameStore((s) => s.phase);
  const quality = useGameStore((s) => s.settings.quality);
  const isTouch = useIsTouch();
  const locked = usePointerLocked();
  const lookRef = useRef<HTMLDivElement>(null);
  const setSavedPosition = useGameStore((s) => s.setSavedPosition);
  const webgl = useMemo(detectWebGL, []);

  useLookControls(lookRef, isTouch);

  const overlay = useGameStore((s) => s.overlay);
  useEffect(() => {
    if (overlay !== 'none' && document.pointerLockElement) document.exitPointerLock();
  }, [overlay]);

  useEffect(() => {
    const save = () => {
      setSavedPosition({
        x: playerState.x,
        z: playerState.z,
        yaw: playerState.yaw,
        pitch: playerState.pitch,
      });
    };
    window.addEventListener('beforeunload', save);
    return () => window.removeEventListener('beforeunload', save);
  }, [setSavedPosition]);

  const playing = phase === 'playing';
  const dpr: [number, number] = quality === 'low' ? [0.7, 1] : quality === 'medium' ? [1, 1.6] : [1, 2];

  if (!webgl) return <NoWebGL />;

  return (
    <div className="app-root" dir="rtl">
      <Canvas
        shadows={quality !== 'low'}
        dpr={dpr}
        camera={{
          fov: CAMERA.fov,
          near: CAMERA.near,
          far: CAMERA.far,
          position: [SPAWN.x, PLAYER.eyeHeight, SPAWN.z],
        }}
        gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.32;
        }}
      >
        <House />
        <DirectionSync />
        <BeatOverlay />
        <Player />
        <Hands />
        <InteractionSystem />
        <Director />
      </Canvas>

      {/* سطح النظر: كامل الشاشة على الكمبيوتر، النصف الأيمن على الهاتف */}
      <div
        ref={lookRef}
        className="absolute z-10"
        style={{
          top: 0,
          bottom: 0,
          left: isTouch ? '45%' : 0,
          right: 0,
          pointerEvents: playing ? 'auto' : 'none',
          touchAction: 'none',
          cursor: playing ? (locked ? 'none' : 'crosshair') : 'default',
        }}
      />

      <div className="vignette" />
      <div className="grain" />

      <Hud isTouch={isTouch} />
      <TouchControls isTouch={isTouch} />
      <RotateHint isTouch={isTouch} />

      {phase === 'start' && <StartScreen />}
      <PauseMenu />
      <PhoneOverlay />
      <VisitorOverlay />
      <InspectOverlay />
      <InventoryOverlay />
      <LockOverlay />
      <CabinetOverlay />
      <EndingOverlay />
      <JournalOverlay />

      <InputManager />
      <AudioSync />
    </div>
  );
}
