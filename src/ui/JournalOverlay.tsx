import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { JOURNAL, HINTS } from '../data/journal';
import { audio } from '../audio/AudioEngine';
import { Button } from './Button';

export function JournalOverlay() {
  const t = useT();
  const overlay = useGameStore((s) => s.overlay);
  const unlocked = useGameStore((s) => s.journal);
  const hintLevel = useGameStore((s) => s.hintLevel);
  const bumpHint = useGameStore((s) => s.bumpHint);
  const closeOverlay = useGameStore((s) => s.closeOverlay);

  if (overlay !== 'journal') return null;

  const entries = JOURNAL.filter((e) => unlocked.includes(e.id));
  const puzzles = Object.keys(HINTS);

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#05070a]/96 backdrop-blur-md fade-in" dir="rtl">
      <div className="flex items-center justify-between px-5 pt-5">
        <div>
          <p className="label-xs">دفتر الملاحظات</p>
          <p className="mt-0.5 text-xs text-bone/35">{entries.length} ملاحظة</p>
        </div>
        <button
          type="button"
          onClick={closeOverlay}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-bone/20 text-bone/60"
          aria-label={t.inventory.close}
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scroll-thin px-5 py-4">
        <div className="flex flex-col gap-2.5">
          {entries.map((e) => (
            <div key={e.id} className="rounded-sm border border-bone/10 bg-black/30 p-3.5">
              <p className="text-[14px] font-semibold text-bone/90">{e.title}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-bone/60">{e.body}</p>
            </div>
          ))}
        </div>

        <p className="label-xs mb-2 mt-6">التلميحات</p>
        <div className="flex flex-col gap-2">
          {puzzles.map((p) => {
            const lvl = hintLevel[p] ?? 0;
            const label =
              p === 'box'
                ? 'الصندوق والساعة'
                : p === 'kitchen'
                  ? 'درج المطبخ'
                  : p === 'cabinet'
                    ? 'خزانة الرسائل'
                    : 'الباب الأخير';
            return (
              <div key={p} className="rounded-sm border border-bone/10 bg-black/25 p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] text-bone/75">{label}</span>
                  <button
                    type="button"
                    onClick={() => {
                      audio.click();
                      bumpHint(p);
                    }}
                    disabled={lvl >= 3}
                    className={`rounded border px-2.5 py-1 text-[11px] ${
                      lvl >= 3
                        ? 'border-bone/10 text-bone/25'
                        : 'border-ember-400/50 text-ember-300 hover:bg-ember-500/10'
                    }`}
                  >
                    {lvl === 0 ? 'تلميح' : lvl >= 3 ? 'آخر درجة' : 'درجة أعمق'}
                  </button>
                </div>
                {lvl > 0 && <p className="mt-2 text-[12.5px] leading-relaxed text-bone/60">{HINTS[p][lvl - 1]}</p>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-bone/10 px-5 py-4">
        <Button full onClick={closeOverlay}>
          {t.inventory.close}
        </Button>
      </div>
    </div>
  );
}
