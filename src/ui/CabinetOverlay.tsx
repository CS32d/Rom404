import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { ITEMS, LETTER_ORDER } from '../data/items';
import { audio } from '../audio/AudioEngine';
import { Button } from './Button';

export function CabinetOverlay() {
  const t = useT();
  const overlay = useGameStore((s) => s.overlay);
  const inventory = useGameStore((s) => s.inventory);
  const setFlag = useGameStore((s) => s.setFlag);
  const addJournal = useGameStore((s) => s.addJournal);
  const closeOverlay = useGameStore((s) => s.closeOverlay);
  const pushNotice = useGameStore((s) => s.pushNotice);
  const [slots, setSlots] = useState<Array<string | null>>([null, null, null]);

  if (overlay !== 'cabinet') return null;

  const held = LETTER_ORDER.filter((id) => inventory.includes(id));
  const used = slots.filter(Boolean) as string[];
  const available = held.filter((id) => !used.includes(id));

  const place = (id: string) => {
    const idx = slots.findIndex((s) => s === null);
    if (idx === -1) return;
    const next = [...slots];
    next[idx] = id;
    setSlots(next);
    audio.click();
  };

  const submit = () => {
    if (slots.some((s) => s === null)) {
      pushNotice('الخانات الثلاث لازم تمتلي.');
      return;
    }
    if (slots.join(',') === LETTER_ORDER.join(',')) {
      setFlag('cabinetSolved', true);
      addJournal('j-cabinet');
      audio.creak(true);
      audio.stinger('solve');
      useGameStore.getState().pushBeat('الرسائل رتّبت نفسها. الباب اللي تحت انفتح.');
      closeOverlay();
      pushNotice('انفتح قفل الغرفة 404.');
    } else {
      audio.click();
      setSlots([null, null, null]);
      pushNotice('الترتيب غلط. التواريخ على الأظرف هي الدليل.');
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#05070a]/95 px-5 py-6 backdrop-blur-md fade-in" dir="rtl">
      <div className="flex items-start justify-between">
        <div>
          <p className="label-xs">القبو</p>
          <h2 className="mt-1 text-xl font-semibold text-bone">خزانة الرسائل</h2>
          <p className="mt-1 max-w-md text-[13px] leading-relaxed text-bone/45">
            ثلاث رسائل بلا أدراج، وعشرون درجاً مرقّماً. رتّب الرسائل من الأقدم إلى الأحدث حسب تاريخ الختم.
          </p>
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

      <div className="mt-6 flex items-center justify-center gap-3">
        {slots.map((id, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              if (!id) return;
              const next = [...slots];
              next[i] = null;
              setSlots(next);
              audio.click();
            }}
            className={`flex h-24 w-32 flex-col items-center justify-center rounded-sm border text-center ${
              id ? 'border-ember-400/70 bg-ember-500/10' : 'border-dashed border-bone/20 bg-black/30'
            }`}
          >
            <span className="text-[10px] text-bone/30">خانة {i + 1}</span>
            <span className="mt-1 px-2 text-[12px] leading-tight text-bone/85">{id ? ITEMS[id].name : '—'}</span>
          </button>
        ))}
      </div>

      <div className="mt-8">
        <p className="label-xs mb-2">الرسائل في الحقيبة</p>
        <div className="flex flex-wrap gap-2">
          {available.length === 0 && <p className="text-[13px] text-bone/35">ما في رسائل متاحة.</p>}
          {available.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => place(id)}
              data-available={id}
              className="rounded-sm border border-bone/15 bg-black/40 px-3 py-2 text-[12.5px] text-bone/80"
            >
              {ITEMS[id].name}
            </button>
          ))}
        </div>
        {held.length < 3 && (
          <p className="mt-3 text-[12px] text-ember-300/80">ناقصك {3 - held.length} رسائل. ابحث في القبو.</p>
        )}
      </div>

      <div className="mt-auto flex gap-2.5 pt-6">
        <Button variant="primary" className="flex-1" onClick={submit}>
          رتّب
        </Button>
        <Button onClick={closeOverlay}>{t.inventory.close}</Button>
      </div>
    </div>
  );
}
