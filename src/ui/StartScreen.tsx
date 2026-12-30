import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { audio } from '../audio/AudioEngine';
import { resetPlayerState } from '../player/playerState';
import { Button } from './Button';
import { SettingsPanel } from './SettingsPanel';
import { ControlsPanel } from './ControlsPanel';
import { SaveSlots } from './SaveSlots';

export function StartScreen() {
  const t = useT();
  const hasSave = useGameStore((s) => s.hasSave);
  const savedPosition = useGameStore((s) => s.savedPosition);
  const startGame = useGameStore((s) => s.startGame);
  const [view, setView] = useState<'main' | 'settings' | 'controls'>('main');
  const [confirmNew, setConfirmNew] = useState(false);

  const begin = (resume: boolean) => {
    audio.unlock();
    audio.startAmbience();
    if (resume && savedPosition) {
      resetPlayerState(savedPosition.x, savedPosition.z, savedPosition.yaw, savedPosition.pitch);
    } else {
      resetPlayerState();
    }
    startGame(resume);
  };

  const onStart = () => {
    if (hasSave) setConfirmNew(true);
    else begin(false);
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-5">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,7,10,0.55)_0%,rgba(5,7,10,0.94)_75%)]" />

      <div className="relative w-full max-w-md rise-in">
        {view === 'main' && !confirmNew && (
          <div className="flex flex-col items-center text-center">
            <p className="label-xs mb-6">{t.meta.genre}</p>
            <h1 className="font-display text-[clamp(3.2rem,11vw,5.2rem)] leading-none text-bone drop-shadow-[0_8px_30px_rgba(0,0,0,0.9)]">
              {t.meta.title}
            </h1>
            <div className="divider my-5 w-40" />
            <p className="mb-1 text-lg text-bone/75">{t.meta.subtitle}</p>
            <p className="mb-9 text-xs text-bone/35">{t.menu.hintStart}</p>

            <div className="flex w-full max-w-[280px] flex-col gap-2.5">
              <Button variant="primary" full onClick={onStart}>
                {hasSave ? t.menu.newGame : t.menu.start}
              </Button>
              {hasSave && (
                <Button full onClick={() => begin(true)}>
                  {t.menu.continue}
                </Button>
              )}
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <Button onClick={() => setView('settings')}>{t.menu.settings}</Button>
                <Button onClick={() => setView('controls')}>{t.menu.controls}</Button>
              </div>
            </div>

            <div className="mt-4 w-full max-w-[300px] text-right">
              <SaveSlots mode="load" />
            </div>

            <p className="mt-10 max-w-xs text-[11px] leading-relaxed text-bone/25">
              كل ما يقوله الهاتف مكتوب على الشاشة، ويمكن اللعب بصوت مكتوم.
            </p>
          </div>
        )}

        {confirmNew && (
          <div className="panel rounded-sm p-6">
            <p className="mb-5 text-center text-bone/90">{t.menu.confirmNewGame}</p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="primary"
                onClick={() => {
                  setConfirmNew(false);
                  begin(false);
                }}
              >
                {t.menu.yes}
              </Button>
              <Button onClick={() => setConfirmNew(false)}>{t.menu.no}</Button>
            </div>
          </div>
        )}

        {view !== 'main' && (
          <div className="panel max-h-[80vh] overflow-y-auto scroll-thin rounded-sm p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-bone">
                {view === 'settings' ? t.settings.title : t.controlsScreen.title}
              </h2>
              <Button variant="plain" className="!min-h-0 !px-3 !py-1 !text-xs" onClick={() => setView('main')}>
                {t.menu.back}
              </Button>
            </div>
            {view === 'settings' ? <SettingsPanel /> : <ControlsPanel />}
          </div>
        )}
      </div>
    </div>
  );
}
