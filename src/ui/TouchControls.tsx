import { useRef, useState } from 'react';
import { input } from '../game/input';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { triggerActiveInteraction } from '../interactions/InteractionSystem';

function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const activeId = useRef<number | null>(null);
  const center = useRef({ x: 0, y: 0 });
  const radius = useRef(52);

  const setKnob = (dx: number, dy: number) => {
    if (knob.current) knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  const apply = (clientX: number, clientY: number) => {
    let dx = clientX - center.current.x;
    let dy = clientY - center.current.y;
    const len = Math.hypot(dx, dy);
    const max = radius.current;
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    setKnob(dx, dy);
    const nx = dx / max;
    const ny = dy / max;
    const dead = 0.14;
    input.stickRight = Math.abs(nx) < dead ? 0 : nx;
    input.stickForward = Math.abs(ny) < dead ? 0 : -ny;
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeId.current !== null || !base.current) return;
    const r = base.current.getBoundingClientRect();
    center.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    radius.current = r.width * 0.34;
    activeId.current = e.pointerId;
    try {
      base.current.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    apply(e.clientX, e.clientY);
    e.preventDefault();
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeId.current !== e.pointerId) return;
    apply(e.clientX, e.clientY);
    e.preventDefault();
  };

  const release = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeId.current !== e.pointerId) return;
    activeId.current = null;
    input.stickRight = 0;
    input.stickForward = 0;
    setKnob(0, 0);
  };

  return (
    <div
      ref={base}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={release}
      onPointerCancel={release}
      className="pointer-events-auto absolute bottom-5 left-4 flex h-[136px] w-[136px] items-center justify-center rounded-full border border-bone/15 bg-black/25 backdrop-blur-[2px]"
      style={{ touchAction: 'none' }}
      aria-label="عصا الحركة"
    >
      <div className="absolute h-[92px] w-[92px] rounded-full border border-bone/8" />
      <div
        ref={knob}
        className="h-[52px] w-[52px] rounded-full border border-bone/30 bg-bone/15 shadow-[0_0_18px_rgba(0,0,0,0.6)]"
        style={{ transition: 'transform 40ms linear' }}
      />
    </div>
  );
}

export function TouchControls({ isTouch }: { isTouch: boolean }) {
  const t = useT();
  const phase = useGameStore((s) => s.phase);
  const active = useGameStore((s) => s.activeInteraction);
  const [runOn, setRunOn] = useState(false);

  if (!isTouch || phase !== 'playing') return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 select-none">
      <Joystick />

      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          triggerActiveInteraction();
        }}
        data-dim={!active}
        className="touch-btn pointer-events-auto absolute bottom-9 right-5 h-[86px] w-[86px] text-[13px]"
        aria-label={t.mobile.interact}
      >
        <span className="flex flex-col items-center leading-tight">
          <span className="text-[17px]">✦</span>
          <span>{t.mobile.interact}</span>
        </span>
      </button>

      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          input.run = true;
          setRunOn(true);
        }}
        onPointerUp={() => {
          input.run = false;
          setRunOn(false);
        }}
        onPointerLeave={() => {
          input.run = false;
          setRunOn(false);
        }}
        onPointerCancel={() => {
          input.run = false;
          setRunOn(false);
        }}
        className={`touch-btn pointer-events-auto absolute bottom-[124px] right-[104px] h-[62px] w-[62px] text-[13px] ${
          runOn ? '!bg-ember-500/40' : ''
        }`}
        aria-label={t.mobile.run}
      >
        {t.mobile.run}
      </button>
    </div>
  );
}
