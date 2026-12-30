import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { useViewport } from '../hooks/useIsTouch';

/** تنبيه لطيف في الوضع العمودي على الهاتف — لا يمنع اللعب. */
export function RotateHint({ isTouch }: { isTouch: boolean }) {
  const t = useT();
  const { w, h } = useViewport();
  const dismissed = useGameStore((s) => s.rotateHintDismissed);
  const dismiss = useGameStore((s) => s.dismissRotateHint);
  const phase = useGameStore((s) => s.phase);

  if (!isTouch || dismissed || phase !== 'playing') return null;
  if (h <= w || h > 560) return null;

  return (
    <div className="pointer-events-auto absolute left-1/2 top-16 z-40 w-[min(88vw,340px)] -translate-x-1/2 rounded-sm border border-bone/15 bg-black/80 px-4 py-3 text-center backdrop-blur fade-in">
      <p className="text-sm font-semibold text-bone/90">{t.mobile.rotateTitle}</p>
      <p className="mt-1 text-[11px] leading-relaxed text-bone/45">{t.mobile.rotateBody}</p>
      <button type="button" onClick={dismiss} className="mt-2 text-[11px] text-ember-300 underline">
        {t.mobile.dismiss}
      </button>
    </div>
  );
}
