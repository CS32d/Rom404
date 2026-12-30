import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { playerState, resetPlayerState } from '../player/playerState';
import { audio } from '../audio/AudioEngine';
import { Button } from './Button';

const SLOTS = [1, 2, 3];

/**
 * ثلاث خانات حفظ. في القائمة تحمّل، وفي الإيقاف تحفظ.
 * الحفظ يخزّن موضع اللاعب أيضاً، فالمتابعة ترجعك حيث وقفت.
 */
export function SaveSlots({ mode, onDone }: { mode: 'load' | 'save'; onDone?: () => void }) {
  const t = useT();
  const [tick, setTick] = useState(0);
  const [flash, setFlash] = useState('');
  const saveToSlot = useGameStore((s) => s.saveToSlot);
  const loadSlot = useGameStore((s) => s.loadSlot);
  const deleteSlot = useGameStore((s) => s.deleteSlot);
  const slotInfo = useGameStore((s) => s.slotInfo);
  const startGame = useGameStore((s) => s.startGame);
  const resume = useGameStore((s) => s.resume);

  const doLoad = (n: number) => {
    audio.unlock();
    audio.startAmbience();
    const ok = loadSlot(n);
    if (!ok) return;
    const pos = useGameStore.getState().savedPosition;
    if (pos) resetPlayerState(pos.x, pos.z, pos.yaw, pos.pitch);
    else resetPlayerState();
    startGame(true);
    onDone?.();
  };

  const doSave = (n: number) => {
    const ok = saveToSlot(n, {
      x: playerState.x,
      z: playerState.z,
      yaw: playerState.yaw,
      pitch: playerState.pitch,
    });
    setFlash(ok ? `✓ ${t.menu.slotSaved}` : '✕');
    setTick((v) => v + 1);
    window.setTimeout(() => setFlash(''), 1800);
  };

  const doDelete = (n: number) => {
    deleteSlot(n);
    setTick((v) => v + 1);
  };

  void tick;

  return (
    <div className="mt-5 border-t border-bone/10 pt-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="label-xs">{t.menu.slots}</p>
        {flash && <p className="text-[11px] text-ember-300">{flash}</p>}
      </div>
      <div className="flex flex-col gap-2">
        {SLOTS.map((n) => {
          const info = slotInfo(n);
          const when = info.savedAt
            ? new Date(info.savedAt).toLocaleString('ar-SY', {
                hour: '2-digit',
                minute: '2-digit',
                day: '2-digit',
                month: '2-digit',
              })
            : '';
          return (
            <div
              key={n}
              className="flex items-center justify-between gap-2 rounded-sm border border-bone/10 bg-black/30 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-[12.5px] text-bone/85">
                  {t.menu.slot} {n}
                </p>
                <p className="truncate text-[10.5px] text-bone/35">
                  {info.exists ? `${when} · ${info.items} ${t.menu.slotItems}` : t.menu.slotEmpty}
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                {mode === 'load' ? (
                  <Button disabled={!info.exists} onClick={() => doLoad(n)}>
                    {t.menu.slotLoad}
                  </Button>
                ) : (
                  <Button onClick={() => doSave(n)}>{t.menu.slotSave}</Button>
                )}
                {info.exists && (
                  <Button variant="plain" onClick={() => doDelete(n)}>
                    {t.menu.slotDelete}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {mode === 'save' && (
        <button
          type="button"
          onClick={() => {
            resume();
            onDone?.();
          }}
          className="mt-2 w-full text-[11px] text-bone/35 hover:text-bone/60"
        >
          {t.menu.resume}
        </button>
      )}
    </div>
  );
}
