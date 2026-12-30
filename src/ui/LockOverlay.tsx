import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { audio } from '../audio/AudioEngine';
import { Button } from './Button';

function Wheel({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={() => {
          audio.click();
          onChange((value + 1) % 10);
        }}
        className="flex h-10 w-14 items-center justify-center rounded-sm border border-bone/15 bg-black/40 text-bone/70"
        aria-label="أعلى"
      >
        ▲
      </button>
      <div className="flex h-16 w-14 items-center justify-center rounded-sm border border-ember-400/50 bg-ember-500/10 font-mono text-3xl text-bone">
        {value}
      </div>
      <button
        type="button"
        onClick={() => {
          audio.click();
          onChange((value + 9) % 10);
        }}
        className="flex h-10 w-14 items-center justify-center rounded-sm border border-bone/15 bg-black/40 text-bone/70"
        aria-label="أسفل"
      >
        ▼
      </button>
    </div>
  );
}

export function LockOverlay() {
  const t = useT();
  const overlay = useGameStore((s) => s.overlay);
  const inventory = useGameStore((s) => s.inventory);
  const result = useGameStore((s) => s.lastCodeResult);
  const tryBoxCode = useGameStore((s) => s.tryBoxCode);
  const closeLock = useGameStore((s) => s.closeLock);
  const openInspect = useGameStore((s) => s.openInspect);
  const [digits, setDigits] = useState([0, 0, 0]);

  const solved = result === 'ok';

  // الخطّافات قبل أي return مبكر — وإلا انكسر ترتيب الخطّافات في React
  useEffect(() => {
    if (solved) audio.stinger('solve');
  }, [solved]);

  if (overlay !== 'lock') return null;
  const hasKey = inventory.includes('key-small');

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#05070a]/92 px-4 backdrop-blur-md fade-in" dir="rtl">
      <div className="panel w-full max-w-md rounded-sm p-6">
        <h2 className="text-center text-xl font-semibold text-bone">{t.lock.title}</h2>
        <p className="mt-2 text-center text-[13px] leading-relaxed text-bone/50">{t.lock.body}</p>

        <div className="mt-6 flex items-start justify-center gap-3" dir="ltr">
          {digits.map((d, i) => (
            <Wheel
              key={i}
              value={d}
              onChange={(v) => {
                const next = [...digits];
                next[i] = v;
                setDigits(next);
                useGameStore.setState({ lastCodeResult: null });
              }}
            />
          ))}
        </div>

        <div className="mt-5 min-h-[42px] text-center text-[13px] leading-relaxed">
          {!hasKey && <p className="text-ember-300/90">{t.lock.needKey}</p>}
          {hasKey && result === 'wrong' && <p className="text-bone/60">{t.lock.wrong}</p>}
          {hasKey && solved && <p className="text-ember-300">{t.lock.ok}</p>}
          {hasKey && !result && <p className="text-bone/25">{t.lock.hint}</p>}
        </div>

        <div className="mt-4 flex gap-2.5">
          {solved ? (
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => {
                closeLock();
                openInspect('letter-seven', 'view');
              }}
            >
              {t.lock.takeLetter}
            </Button>
          ) : (
            <Button
              variant="primary"
              className="flex-1"
              disabled={!hasKey}
              onClick={() => tryBoxCode(digits.join(''))}
            >
              {t.lock.open}
            </Button>
          )}
          <Button onClick={closeLock}>{t.inventory.close}</Button>
        </div>
      </div>
    </div>
  );
}
