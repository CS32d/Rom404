import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { ENDINGS } from '../data/endings';
import { Button } from './Button';
import { audio } from '../audio/AudioEngine';
import { EndingScene } from './EndingScene';

export function EndingOverlay() {
  const overlay = useGameStore((s) => s.overlay);
  const ending = useGameStore((s) => s.ending);
  const inventory = useGameStore((s) => s.inventory);
  const setEnding = useGameStore((s) => s.setEnding);
  const closeOverlay = useGameStore((s) => s.closeOverlay);
  const backToMenu = useGameStore((s) => s.backToMenu);

  useEffect(() => {
    if (overlay === 'ending' && ending !== 'none') audio.stinger('ending');
  }, [overlay, ending]);

  if (overlay !== 'ending') return null;

  const chosen = ending !== 'none' ? ENDINGS[ending] : null;
  const canLeave = inventory.includes('letter-seven') && inventory.includes('watch-broken');
  const canSilence =
    inventory.includes('letter-a') &&
    inventory.includes('letter-b') &&
    inventory.includes('letter-c') &&
    inventory.includes('photo-whole');

  if (chosen && ending !== 'none') {
    return <EndingScene id={ending} onDone={backToMenu} />;
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#04060a]/94 px-4 backdrop-blur-md fade-in" dir="rtl">
      <div className="panel w-full max-w-md rounded-sm p-6">
        <h2 className="text-center text-xl font-semibold text-bone">الباب الأخير</h2>
        <p className="mt-2 text-center text-[13px] leading-relaxed text-bone/50">
          الباب لا يُفتح بمفتاح. كل ما جمعته هو ما ستحمله معك من هنا.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            disabled={!canLeave}
            onClick={() => {
              audio.click();
              setEnding('leave');
            }}
            className={`rounded-sm border px-4 py-3 text-right transition-colors ${
              canLeave
                ? 'border-ember-400/60 bg-ember-500/10 text-bone hover:bg-ember-500/20'
                : 'border-bone/10 bg-black/20 text-bone/30'
            }`}
          >
            <span className="block text-[15px] font-semibold">افتح الباب واخرج</span>
            <span className="mt-0.5 block text-[11.5px] text-bone/40">
              {canLeave ? 'تحتاج: الرسالة السابعة + ساعة سليم' : 'ناقصك دليل. لن يُفتح بعد.'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              audio.click();
              setEnding('stay');
            }}
            className="rounded-sm border border-bone/15 bg-black/30 px-4 py-3 text-right text-bone/85 hover:border-bone/30"
          >
            <span className="block text-[15px] font-semibold">ارجع. البيت ينتظر</span>
            <span className="mt-0.5 block text-[11.5px] text-bone/40">تغلق الباب خلفك وتعود إلى الصالة.</span>
          </button>

          <button
            type="button"
            disabled={!canSilence}
            onClick={() => {
              audio.click();
              setEnding('silence');
            }}
            className={`rounded-sm border px-4 py-3 text-right transition-colors ${
              canSilence
                ? 'border-bone/25 bg-black/40 text-bone/90 hover:border-ember-400/50'
                : 'border-bone/10 bg-black/20 text-bone/30'
            }`}
          >
            <span className="block text-[15px] font-semibold">احرق الرسائل الثلاث</span>
            <span className="mt-0.5 block text-[11.5px] text-bone/40">
              {canSilence ? 'النار في المدفأة لسا فيها رماد.' : 'تحتاج الرسائل الثلاث كلها.'}
            </span>
          </button>
        </div>
        <Button variant="plain" className="mt-4 w-full" onClick={closeOverlay}>
          رجوع
        </Button>
      </div>
    </div>
  );
}
