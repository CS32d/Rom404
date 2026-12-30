import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { playerState } from '../player/playerState';
import { Button } from './Button';
import { SettingsPanel } from './SettingsPanel';
import { ControlsPanel } from './ControlsPanel';
import { SaveSlots } from './SaveSlots';

export function PauseMenu() {
  const t = useT();
  const phase = useGameStore((s) => s.phase);
  const resume = useGameStore((s) => s.resume);
  const backToMenu = useGameStore((s) => s.backToMenu);
  const setSavedPosition = useGameStore((s) => s.setSavedPosition);
  const callLog = useGameStore((s) => s.callLog);
  const [view, setView] = useState<'menu' | 'settings' | 'controls'>('menu');

  useEffect(() => {
    if (phase !== 'paused') return;
    setSavedPosition({
      x: playerState.x,
      z: playerState.z,
      yaw: playerState.yaw,
      pitch: playerState.pitch,
    });
  }, [phase, setSavedPosition]);

  if (phase !== 'paused') return null;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#05070a]/85 px-4 backdrop-blur-sm fade-in">
      <div className="panel max-h-[88vh] w-full max-w-md overflow-y-auto scroll-thin rounded-sm p-6">
        {view === 'menu' && (
          <>
            <h2 className="text-center text-2xl font-semibold text-bone">{t.pause.title}</h2>
            <p className="mt-1 text-center text-xs text-bone/35">{t.pause.subtitle}</p>
            <div className="divider my-5" />
            <div className="flex flex-col gap-2.5">
              <Button variant="primary" full onClick={resume}>
                {t.menu.resume}
              </Button>
              <div className="grid grid-cols-2 gap-2.5">
                <Button onClick={() => setView('settings')}>{t.menu.settings}</Button>
                <Button onClick={() => setView('controls')}>{t.menu.controls}</Button>
              </div>
              <SaveSlots mode="save" />
              <Button variant="plain" full onClick={backToMenu}>
                {t.pause.returnToMenu}
              </Button>
            </div>

            {callLog.length > 0 && (
              <div className="mt-6 border-t border-bone/10 pt-4">
                <p className="label-xs mb-2">{t.phone.logTitle}</p>
                <ul className="flex flex-col gap-2">
                  {callLog.map((c) => (
                    <li key={c.id} className="rounded border border-bone/10 bg-black/25 px-3 py-2">
                      <p className="text-sm text-bone/85">{c.title}</p>
                      <p className="text-[11px] text-bone/35">
                        {new Date(c.at).toLocaleTimeString('ar-SY', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        · {c.answered ? t.phone.answered : t.phone.missed}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {view !== 'menu' && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-bone">
                {view === 'settings' ? t.settings.title : t.controlsScreen.title}
              </h2>
              <Button variant="plain" className="!min-h-0 !px-3 !py-1 !text-xs" onClick={() => setView('menu')}>
                {t.menu.back}
              </Button>
            </div>
            {view === 'settings' ? <SettingsPanel /> : <ControlsPanel />}
          </>
        )}
      </div>
    </div>
  );
}
