import { useEffect, type RefObject } from 'react';
import { addLook } from '../game/input';
import { playerState } from './playerState';
import { useGameStore } from '../store/gameStore';

function requestPointerLock(): void {
  const canvas = document.querySelector('canvas');
  if (!canvas) return;
  try {
    const result = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
    if (result && typeof result.catch === 'function') {
      result.catch(() => {
        /* بعض المتصفحات ترفض القفل — السحب بالماوس يبقى بديلاً */
      });
    }
  } catch {
    /* ignore */
  }
}

/**
 * النظر: قفل مؤشر على الكمبيوتر (مع سحب بديل إذا رُفض القفل)، ولمس على الهاتف.
 */
export function useLookControls(surfaceRef: RefObject<HTMLDivElement>, isTouch: boolean): void {
  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;

    let dragging = false;
    let lookId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const apply = (dx: number, dy: number) => {
      const s = useGameStore.getState().settings;
      if (isTouch) addLook(dx * s.touchSensitivity * 1.1, dy * s.touchSensitivity * 1.1);
      else addLook(dx * s.mouseSensitivity, dy * s.mouseSensitivity);
    };

    const onDown = (e: PointerEvent) => {
      const gs = useGameStore.getState();
      if (gs.phase !== 'playing' || gs.focus || gs.overlay !== 'none') return;
      if (isTouch) {
        if (lookId !== null) return;
        lookId = e.pointerId;
        lastX = e.clientX;
        lastY = e.clientY;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
        e.preventDefault();
      } else {
        dragging = true;
        if (!document.pointerLockElement) requestPointerLock();
      }
    };

    const onMove = (e: PointerEvent) => {
      const gs = useGameStore.getState();
      if (gs.phase !== 'playing' || gs.focus || gs.overlay !== 'none') return;
      if (isTouch) {
        if (e.pointerId !== lookId) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (Math.abs(dx) < 40 && Math.abs(dy) < 40) apply(dx, dy);
        e.preventDefault();
      } else if (document.pointerLockElement || dragging) {
        apply(e.movementX ?? 0, e.movementY ?? 0);
      }
    };

    const onUp = (e: PointerEvent) => {
      if (isTouch) {
        if (e.pointerId === lookId) {
          lookId = null;
          try {
            el.releasePointerCapture(e.pointerId);
          } catch {
            /* ignore */
          }
        }
      } else {
        dragging = false;
      }
    };

    const onLockChange = () => {
      playerState.pointerLocked = !!document.pointerLockElement;
    };

    const onContext = (e: Event) => e.preventDefault();

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('contextmenu', onContext);
    document.addEventListener('pointerlockchange', onLockChange);

    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('contextmenu', onContext);
      document.removeEventListener('pointerlockchange', onLockChange);
    };
  }, [surfaceRef, isTouch]);
}
