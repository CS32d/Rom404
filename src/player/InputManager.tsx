import { useEffect } from 'react';
import { addLook } from '../game/input';
import { applyKeys, input, resetInput } from '../game/input';
import { useGameStore } from '../store/gameStore';
import { triggerActiveInteraction } from '../interactions/InteractionSystem';

const MOVE_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

/** يد التحكم: عصا يسار للحركة، عصا يمين للنظر، A تفاعل، B الحقيبة، Start إيقاف، RT ركض. */
function useGamepad() {
  useEffect(() => {
    let raf = 0;
    let prevA = false;
    let prevB = false;
    let prevStart = false;

    const poll = () => {
      raf = requestAnimationFrame(poll);
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (!pad) return;
      const gs = useGameStore.getState();
      const playing = gs.phase === 'playing' && gs.overlay === 'none' && !gs.focus;

      const dz = (v: number) => (Math.abs(v) < 0.18 ? 0 : v);
      const lx = dz(pad.axes[0] ?? 0);
      const ly = dz(pad.axes[1] ?? 0);
      const rx = dz(pad.axes[2] ?? 0);
      const ry = dz(pad.axes[3] ?? 0);

      input.stickRight = playing ? lx : 0;
      input.stickForward = playing ? -ly : 0;
      if (playing && (rx !== 0 || ry !== 0)) {
        const sens = gs.settings.mouseSensitivity * 14;
        addLook(rx * sens, ry * sens);
      }

      const pressed = (i: number) => Boolean(pad.buttons[i]?.pressed);
      input.run = pressed(7) || pressed(5) || input.run && false;

      if (pressed(0) && !prevA) {
        if (gs.overlay !== 'none') gs.closeOverlay();
        else if (gs.phase === 'playing') triggerActiveInteraction();
      }
      if (pressed(1) && !prevB) {
        if (gs.overlay === 'inventory') gs.closeInventory();
        else if (gs.phase === 'playing' && gs.overlay === 'none') gs.openInventory();
      }
      if (pressed(9) && !prevStart) {
        if (gs.phase === 'playing') gs.pause();
        else if (gs.phase === 'paused') gs.resume();
      }
      prevA = pressed(0);
      prevB = pressed(1);
      prevStart = pressed(9);
    };

    raf = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(raf);
  }, []);
}

export function InputManager() {
  useGamepad();
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const gs = useGameStore.getState();

      if (e.code === 'Escape') {
        if (gs.overlay !== 'none') {
          gs.closeOverlay();
          return;
        }
        if (gs.phase === 'phone') {
          gs.closePhone();
          return;
        }
        if (gs.focus) {
          gs.setFocus(null);
          return;
        }
        if (gs.phase === 'playing') {
          gs.pause();
          if (document.pointerLockElement) document.exitPointerLock();
        } else if (gs.phase === 'paused') {
          gs.resume();
        }
        return;
      }

      if (gs.phase !== 'playing') return;

      if (e.code === 'Tab') {
        e.preventDefault();
        if (gs.overlay === 'inventory') gs.closeInventory();
        else if (gs.overlay === 'none') gs.openInventory();
        return;
      }

      if (e.code === 'KeyE' || e.code === 'Space') {
        e.preventDefault();
        triggerActiveInteraction();
        return;
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        input.run = true;
        return;
      }
      if (MOVE_CODES.has(e.code)) {
        e.preventDefault();
        input.keys.add(e.code);
        applyKeys(input.keys);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        input.run = false;
        return;
      }
      if (MOVE_CODES.has(e.code)) {
        input.keys.delete(e.code);
        applyKeys(input.keys);
      }
    };

    const onBlur = () => resetInput();
    const onVisibility = () => {
      if (document.hidden) {
        resetInput();
        const gs = useGameStore.getState();
        if (gs.phase === 'playing') gs.pause();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return null;
}
