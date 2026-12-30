import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

/**
 * لقطة سينمائية قصيرة: سطر واحد على سواد، ثلاثة ثوانٍ، ثم يرجع اللعب.
 * لا توقف اللعبة — تُغطّي الصورة فقط، والوقت يمشي.
 */
export function BeatOverlay() {
  const beat = useGameStore((s) => s.beat);
  const clearBeat = useGameStore((s) => s.clearBeat);

  useEffect(() => {
    if (!beat) return;
    const id = window.setTimeout(() => clearBeat(), 4200);
    return () => window.clearTimeout(id);
  }, [beat, clearBeat]);

  if (!beat) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-black/70 fade-in" dir="rtl">
      <p className="max-w-lg px-8 text-center font-display text-[clamp(1.1rem,2.6vw,1.6rem)] leading-relaxed text-bone/85">
        {beat}
      </p>
    </div>
  );
}
