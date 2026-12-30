import { useGameStore, type VisitorDecision } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { audio } from '../audio/AudioEngine';
import { Button } from './Button';

export function VisitorOverlay() {
  const t = useT();
  const overlay = useGameStore((s) => s.overlay);
  const progress = useGameStore((s) => s.visitorProgress);
  const stage = useGameStore((s) => s.visitorStage);
  const cluesFound = useGameStore((s) => s.visitorClues);
  const revealClue = useGameStore((s) => s.revealVisitorClue);
  const resolveVisitor = useGameStore((s) => s.resolveVisitor);
  const closeOverlay = useGameStore((s) => s.closeOverlay);

  if (overlay !== 'visitor' || stage !== 'observing') return null;

  const visitor =
    progress === 0
      ? {
          title: t.visitor.firstTitle,
          intro: t.visitor.firstIntro,
          checks: [
            [t.visitor.firstCheck1, t.visitor.firstEvidence1],
            [t.visitor.firstCheck2, t.visitor.firstEvidence2],
            [t.visitor.firstCheck3, t.visitor.firstEvidence3],
          ],
        }
      : {
          title: t.visitor.secondTitle,
          intro: t.visitor.secondIntro,
          checks: [
            [t.visitor.secondCheck1, t.visitor.secondEvidence1],
            [t.visitor.secondCheck2, t.visitor.secondEvidence2],
            [t.visitor.secondCheck3, t.visitor.secondEvidence3],
          ],
        };

  const decide = (decision: VisitorDecision) => {
    resolveVisitor(decision);
    const result =
      progress === 0
        ? decision === 'answer'
          ? t.visitor.firstAnswerResult
          : t.visitor.firstRefuseResult
        : decision === 'answer'
          ? t.visitor.secondAnswerResult
          : t.visitor.secondRefuseResult;
    audio.creak(decision === 'answer');
    useGameStore.getState().pushNotice(result);
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#04060a]/90 px-4 py-5 backdrop-blur-md fade-in" dir="rtl">
      <section
        className="panel max-h-full w-full max-w-lg overflow-y-auto scroll-thin rounded-sm p-5 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visitor-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="label-xs">{t.visitor.title}</p>
            <h2 id="visitor-title" className="mt-1 text-xl font-semibold text-bone">
              {visitor.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeOverlay}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-bone/20 text-bone/60"
            aria-label={t.inventory.close}
          >
            ✕
          </button>
        </div>

        <p className="mt-5 rounded-sm border border-bone/10 bg-black/30 p-4 text-[15px] leading-relaxed text-bone/85">
          {visitor.intro}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <p className="label-xs">{t.visitor.evidencePrompt}</p>
          <p className="text-xs text-bone/45" dir="ltr">
            {cluesFound.length} / {visitor.checks.length}
          </p>
        </div>

        <div className="mt-3 flex flex-col gap-2">
          {visitor.checks.map(([label, evidence], index) => {
            const found = cluesFound.includes(index);
            return (
              <div key={label} className="rounded-sm border border-bone/10 bg-black/25 p-3">
                <Button
                  full
                  disabled={found}
                  onClick={() => {
                    audio.click();
                    revealClue(index);
                  }}
                  className="justify-start text-right"
                >
                  {found ? '✓ ' : `${index + 1}. `}
                  {label}
                </Button>
                {found && <p className="mt-2 px-1 text-[13px] leading-relaxed text-bone/65">{evidence}</p>}
              </div>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button variant="primary" disabled={cluesFound.length < visitor.checks.length} onClick={() => decide('answer')}>
            {t.visitor.answer}
          </Button>
          <Button disabled={cluesFound.length < visitor.checks.length} onClick={() => decide('refuse')}>
            {t.visitor.refuse}
          </Button>
        </div>
      </section>
    </div>
  );
}
