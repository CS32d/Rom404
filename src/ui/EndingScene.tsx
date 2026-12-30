import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { ENDINGS, type EndingId } from '../data/endings';
import { Button } from './Button';
import { audio } from '../audio/AudioEngine';

/**
 * النهاية كمشهد: شاشة سوداء، ثلاث لقطات تظهر واحدة بعد واحدة، بينها صمت.
 * الزر لا يظهر إلا بعد آخر لقطة — كي لا يقطع اللاعب المشهد بلا قصد.
 */
export function EndingScene({ id, onDone }: { id: EndingId; onDone: () => void }) {
  const ending = ENDINGS[id];
  const [step, setStep] = useState(0);
  const [fade, setFade] = useState(true);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    setStep(0);
    setFade(true);
    audio.stinger('ending');
    const beats = ending.beats;
    let t = 0;
    const push = (fn: () => void, delay: number) => {
      t += delay;
      timers.current.push(window.setTimeout(fn, t));
    };
    beats.forEach((_, i) => {
      push(() => setFade(false), 2600);
      if (i < beats.length - 1) {
        push(() => {
          setStep(i + 1);
          setFade(true);
          audio.creak(false);
        }, 900);
      }
    });
    push(() => setFade(true), 600);
    return () => {
      timers.current.forEach((x) => window.clearTimeout(x));
      timers.current = [];
    };
  }, [id, ending.beats]);

  const last = step >= ending.beats.length - 1;
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    if (!last) return;
    const t = window.setTimeout(() => setShowButton(true), 3200);
    return () => window.clearTimeout(t);
  }, [last]);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black px-6" dir="rtl">
      <div className="w-full max-w-xl text-center">
        <p
          className={`text-[11px] tracking-[0.3em] text-bone/25 transition-opacity duration-[1200ms] ${
            fade ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {ending.kicker}
        </p>
        <p
          className={`mt-8 min-h-[7rem] font-display text-[clamp(1.3rem,3.4vw,2rem)] leading-relaxed text-bone/90 transition-opacity duration-[1400ms] ${
            fade ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {ending.beats[step]}
        </p>
        <p
          className={`mt-10 text-sm text-bone/35 transition-opacity duration-[1400ms] ${
            showButton ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {ending.title}
        </p>
        <div className={`mt-8 transition-opacity duration-700 ${showButton ? 'opacity-100' : 'opacity-0'}`}>
          <Button variant="primary" className="w-full" onClick={onDone} disabled={!showButton}>
            العودة إلى القائمة
          </Button>
        </div>
        {!showButton && (
          <button
            type="button"
            onClick={() => {
              timers.current.forEach((x) => window.clearTimeout(x));
              setStep(ending.beats.length - 1);
              setShowButton(true);
              setFade(true);
            }}
            className="mt-10 text-[11px] text-bone/20 hover:text-bone/50"
          >
            تخطّي
          </button>
        )}
      </div>
    </div>
  );
}
