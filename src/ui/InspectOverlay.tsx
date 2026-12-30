import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { ITEMS } from '../data/items';
import { ItemModel } from '../world/ItemModel';
import { Button } from './Button';

function SpinningItem({ model, rot }: { model: string; rot: React.RefObject<{ yaw: number; pitch: number; dragging: boolean }> }) {
  const group = useRef<THREE.Group>(null);
  const current = useRef({ yaw: -0.3, pitch: 0.1 });

  useFrame((state, delta) => {
    const target = rot.current!;
    const k = 1 - Math.exp(-14 * Math.min(delta, 0.05));
    current.current.yaw += (target.yaw - current.current.yaw) * k;
    current.current.pitch += (target.pitch - current.current.pitch) * k;
    if (!target.dragging) current.current.yaw += delta * 0.18;
    if (group.current) {
      group.current.rotation.y = current.current.yaw;
      group.current.rotation.x = current.current.pitch;
    }
    void state;
  });

  return (
    <group ref={group} scale={1.35}>
      <ItemModel model={model as never} detail={2} />
    </group>
  );
}

export function InspectOverlay() {
  const t = useT();
  const overlay = useGameStore((s) => s.overlay);
  const inspect = useGameStore((s) => s.inspect);
  const takeItem = useGameStore((s) => s.takeItem);
  const closeInspect = useGameStore((s) => s.closeInspect);
  const has = useGameStore((s) => s.inventory);
  const [dragged, setDragged] = useState(false);
  const rot = useRef({ yaw: -0.3, pitch: 0.1, dragging: false });
  const last = useRef({ x: 0, y: 0 });

  if (overlay !== 'inspect' || !inspect) return null;
  const item = ITEMS[inspect.itemId];
  if (!item) return null;
  const owned = has.includes(item.id);

  const category =
    item.category === 'tool'
      ? t.inventory.categoryTool
      : item.category === 'document'
        ? t.inventory.categoryDocument
        : t.inventory.categoryEvidence;

  const onDown = (e: React.PointerEvent) => {
    rot.current.dragging = true;
    setDragged(true);
    last.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!rot.current.dragging) return;
    const dx = e.clientX - last.current.x;
    const dy = e.clientY - last.current.y;
    last.current = { x: e.clientX, y: e.clientY };
    rot.current.yaw += dx * 0.012;
    rot.current.pitch = Math.max(-1.1, Math.min(1.1, rot.current.pitch + dy * 0.01));
  };
  const onUp = () => {
    rot.current.dragging = false;
    setDragged(false);
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#05070a]/94 backdrop-blur-md fade-in" dir="rtl">
      <div className="flex items-start justify-between px-5 pt-4">
        <div>
          <p className="label-xs">{category}</p>
          <h2 className="mt-1 text-xl font-semibold text-bone">{item.name}</h2>
        </div>
        <button
          type="button"
          onClick={closeInspect}
          className="mt-1 flex h-9 w-9 items-center justify-center rounded-full border border-bone/20 text-bone/60"
          aria-label={t.inventory.close}
        >
          ✕
        </button>
      </div>

      <div
        className="relative flex-1 cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <Canvas camera={{ position: [0, 0, 0.62], fov: 34 }} dpr={[1, 2]} gl={{ antialias: true }}>
          <ambientLight intensity={1.1} color="#dfe4ee" />
          <directionalLight position={[0.8, 1.2, 1]} intensity={2.6} color="#ffe6c8" />
          <pointLight position={[-0.7, -0.4, 0.8]} intensity={1.4} color="#8fa6c9" />
          <SpinningItem model={item.model} rot={rot} />
        </Canvas>
        {!dragged && (
          <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] text-bone/25">
            اسحب لتدوير القطعة
          </p>
        )}
      </div>

      <div className="border-t border-bone/10 bg-black/40 px-5 py-4">
        <p className="max-w-2xl text-[14.5px] leading-relaxed text-bone/85">{item.description}</p>
        <div className="mt-4 flex items-center gap-2.5">
          {inspect.mode === 'pickup' && !owned ? (
            <Button variant="primary" className="flex-1" onClick={() => takeItem(item.id)}>
              {t.inventory.take}
            </Button>
          ) : (
            <Button variant="primary" className="flex-1" onClick={closeInspect}>
              {t.inventory.back}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
