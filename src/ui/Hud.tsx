import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { usePointerLocked } from '../hooks/useIsTouch';
import { playerState } from '../player/playerState';

export function Hud({ isTouch }: { isTouch: boolean }) {
  const t = useT();
  const phase = useGameStore((s) => s.phase);
  const focus = useGameStore((s) => s.focus);
  const active = useGameStore((s) => s.activeInteraction);
  const notice = useGameStore((s) => s.notice);
  const clearNotice = useGameStore((s) => s.clearNotice);
  const ringing = useGameStore((s) => s.phoneStage === 'ringing');
  const visitorKnocking = useGameStore((s) => s.visitorStage === 'knocking');
  const heardCall = useGameStore((s) => s.callLog.length > 0);
  const pause = useGameStore((s) => s.pause);
  const openInventory = useGameStore((s) => s.openInventory);
  const openJournal = () => useGameStore.setState({ overlay: 'journal' });
  const inventory = useGameStore((s) => s.inventory);
  const cabinetSolved = useGameStore((s) => s.cabinetSolved);
  const journal = useGameStore((s) => s.journal);
  const setSavedPosition = useGameStore((s) => s.setSavedPosition);
  const locked = usePointerLocked();

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => clearNotice(), 4600);
    return () => window.clearTimeout(id);
  }, [notice, clearNotice]);

  if (phase !== 'playing') return null;

  const objective = (() => {
    if (visitorKnocking) return t.hud.visitorKnocking;
    if (journal.includes('j-room404')) return 'الباب الأخير في الغرفة.';
    if (cabinetSolved) return 'ادخل الغرفة 404.';
    if (inventory.includes('key-basement')) return 'انزل القبو وافتح خزانة الرسائل.';
    if (inventory.includes('letter-seven')) return 'الباب السفلي مقفل. المفتاح في المطبخ.';
    if (inventory.includes('key-small')) return 'افتح الصندوق على رفّ المدفأة.';
    if (!heardCall) return t.hud.objective;
    return 'ابحث في الغرفة عن شيء يقودك للباب السفلي.';
  })();

  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      {/* زر الإيقاف */}
      <button
        type="button"
        onClick={() => {
          setSavedPosition({
            x: playerState.x,
            z: playerState.z,
            yaw: playerState.yaw,
            pitch: playerState.pitch,
          });
          pause();
          if (document.pointerLockElement) document.exitPointerLock();
        }}
        className="pointer-events-auto absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-bone/15 bg-black/35 text-bone/70 backdrop-blur transition-colors hover:border-ember-400/60 hover:text-bone"
        aria-label={t.pause.title}
      >
        <span className="text-[10px] font-bold tracking-widest">❚❚</span>
      </button>

      {/* الحقيبة */}
      <button
        type="button"
        onClick={() => openInventory()}
        className="pointer-events-auto absolute left-[62px] top-3 flex h-11 items-center gap-1.5 rounded-full border border-bone/15 bg-black/35 px-3 text-bone/70 backdrop-blur transition-colors hover:border-ember-400/60 hover:text-bone"
        aria-label={t.inventory.openHint}
      >
        <span className="text-[13px]">▤</span>
        <span className="text-[11px] font-semibold">{t.inventory.title}</span>
        {!isTouch && <span className="text-[9px] text-bone/35">TAB</span>}
      </button>

      <button
        type="button"
        onClick={openJournal}
        className="pointer-events-auto absolute left-[132px] top-3 flex h-11 items-center gap-1.5 rounded-full border border-bone/15 bg-black/35 px-3 text-bone/70 backdrop-blur transition-colors hover:border-ember-400/60 hover:text-bone"
        aria-label="دفتر الملاحظات"
      >
        <span className="text-[13px]">✎</span>
        <span className="text-[11px] font-semibold">الدفتر</span>
      </button>

      {/* الهدف */}
      <div className="absolute right-4 top-4 max-w-[62%] text-left sm:text-right" dir="rtl">
        <p className="label-xs">{t.hud.objectiveLabel}</p>
        <p className="mt-0.5 text-sm text-bone/70 drop-shadow">{objective}</p>
      </div>

      {/* مؤشر الرنين */}
      {ringing && (
        <div className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2 rounded-full border border-ember-500/40 bg-black/55 px-3.5 py-1.5 backdrop-blur fade-in">
          <span className="pulse-dot h-2 w-2 rounded-full bg-ember-400" />
          <span className="text-xs font-semibold text-ember-300">{t.hud.phoneRinging}</span>
        </div>
      )}

      {visitorKnocking && (
        <div className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2 rounded-full border border-bone/25 bg-black/70 px-3.5 py-1.5 backdrop-blur fade-in">
          <span className="pulse-dot h-2 w-2 rounded-full bg-bone/80" />
          <span className="text-xs font-semibold text-bone/85">{t.hud.visitorKnocking}</span>
        </div>
      )}

      {/* التصويب */}
      {!focus && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="crosshair" />
        </div>
      )}

      {/* تلميح النظر (كمبيوتر فقط) */}
      {!isTouch && !locked && !focus && (
        <div className="absolute bottom-[104px] left-1/2 -translate-x-1/2 text-[11px] text-bone/30 fade-in">
          {t.hud.clickToLook}
        </div>
      )}

      {/* وصف التفاعل */}
      {active && !focus && (
        <div className="absolute bottom-[244px] left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-sm border border-bone/15 bg-black/60 px-4 py-2 backdrop-blur fade-in sm:bottom-24">
          <span className="text-sm text-bone/90">{active.label}</span>
          {!isTouch && <span className="key-badge">{t.hud.interactKey}</span>}
        </div>
      )}

      {/* سطر التفحّص */}
      {focus && (
        <div className="absolute bottom-6 left-1/2 w-[min(92vw,640px)] -translate-x-1/2 fade-in">
          <div className="rounded-sm border border-bone/12 bg-black/70 px-5 py-4 backdrop-blur-md">
            <p className="text-center text-[15px] leading-relaxed text-bone/90">{focus.caption}</p>
            <p className="mt-2 text-center text-[11px] text-bone/30">
              {isTouch ? 'اضغط «تفاعل» للخروج' : t.hud.focusExit}
            </p>
          </div>
        </div>
      )}

      {/* تنبيه عابر */}
      {notice && !focus && (
        <div className="absolute bottom-[300px] left-1/2 -translate-x-1/2 rounded-sm border border-bone/10 bg-black/60 px-4 py-2 text-xs text-bone/70 backdrop-blur fade-in sm:bottom-16">
          {notice.text}
        </div>
      )}
    </div>
  );
}
