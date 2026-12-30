import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { audio } from '../audio/AudioEngine';
import { useT } from '../hooks/useT';
import { CALL_FIRST } from '../data/story';
import { Button } from './Button';

function PhoneGlyph({ pulsing }: { pulsing: boolean }) {
  return (
    <div
      className={`flex h-14 w-14 items-center justify-center rounded-full border border-ember-500/40 bg-ember-500/10 ${
        pulsing ? 'ring-shake' : ''
      }`}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6.5 3.5h2.2l1.6 4-2 1.3a11.5 11.5 0 0 0 5.9 5.9l1.3-2 4 1.6v2.2a2.5 2.5 0 0 1-2.7 2.5C10.4 18.4 5.6 13.6 4 6.2A2.5 2.5 0 0 1 6.5 3.5Z"
          stroke="#eab57d"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function PhoneOverlay() {
  const t = useT();
  const phase = useGameStore((s) => s.phase);
  const stage = useGameStore((s) => s.phoneStage);
  const index = useGameStore((s) => s.phoneLineIndex);
  const answer = useGameStore((s) => s.answerPhone);
  const decline = useGameStore((s) => s.declinePhone);
  const advance = useGameStore((s) => s.advancePhoneLine);
  const hangUp = useGameStore((s) => s.hangUp);
  const close = useGameStore((s) => s.closePhone);
  const subtitles = useGameStore((s) => s.settings.subtitles);

  const lines = CALL_FIRST.lines;
  const current = lines[Math.min(index, lines.length - 1)];

  // صوت المتصل: ملفات WAV حقيقية بالعربي. النص يبقى كترجمة تحت الصوت.
  useEffect(() => {
    if (phase !== 'phone' || stage !== 'inCall') return;
    if (current.speaker !== 'caller') return;
    const callerOrder = lines.filter((l) => l.speaker === 'caller').findIndex((l) => l === current);
    if (callerOrder >= 0) void audio.playVoice(`call-0${callerOrder + 1}`);
  }, [phase, stage, current, lines]);

  if (phase !== 'phone') return null;
  const line = lines[Math.min(index, lines.length - 1)];
  const speaker =
    line.speaker === 'caller'
      ? t.phone.callerLabel
      : line.speaker === 'player'
        ? t.phone.youLabel
        : t.phone.narrationLabel;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#04060a]/80 px-4 backdrop-blur-md fade-in">
      <div className="panel w-full max-w-lg rounded-sm p-6">
        {stage === 'incoming' && (
          <div className="flex flex-col items-center text-center">
            <PhoneGlyph pulsing />
            <p className="label-xs mt-5">{t.phone.incoming}</p>
            <p className="mt-1 text-2xl font-semibold text-bone">{t.phone.unknown}</p>
            <div className="mt-7 grid w-full grid-cols-2 gap-3">
              <Button variant="primary" onClick={answer}>
                {t.phone.answer}
              </Button>
              <Button onClick={decline}>{t.phone.decline}</Button>
            </div>
          </div>
        )}

        {stage === 'inCall' && (
          <div>
            <div className="mb-4 flex items-center gap-3 border-b border-bone/10 pb-3">
              <PhoneGlyph pulsing={false} />
              <div className="flex-1">
                <p className="text-sm font-semibold text-bone/90">{t.phone.unknown}</p>
                <p className="text-[11px] text-bone/35" dir="ltr">
                  {index + 1} / {lines.length}
                </p>
              </div>
            </div>

            <div className="min-h-[132px] rounded-sm border border-bone/10 bg-black/30 p-4">
              <p className="label-xs mb-2">{speaker}</p>
              <p
                className={`text-[17px] leading-relaxed ${
                  line.speaker === 'narration' ? 'text-bone/55 italic' : 'text-bone'
                }`}
              >
                {line.speaker === 'caller' && !subtitles ? '…' : line.text}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2.5">
              <Button variant="primary" className="flex-1" onClick={advance}>
                {index + 1 >= lines.length ? t.phone.finish : t.phone.next}
              </Button>
              <Button onClick={hangUp}>{t.phone.hangup}</Button>
            </div>
          </div>
        )}

        {stage === 'ended' && (
          <div className="flex flex-col items-center text-center">
            <p className="text-lg font-semibold text-bone/90">{t.phone.ended}</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-bone/45">{t.phone.afterCall}</p>
            <Button variant="primary" className="mt-6 w-full" onClick={close}>
              {t.phone.finish}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
