import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { audio } from '../audio/AudioEngine';
import { useInteraction } from './interactionRegistry';
import type { Dictionary } from '../data/localization';

export interface FocusPointProps {
  id: string;
  position: [number, number, number];
  captionKey: keyof Dictionary['focus'];
  label?: string;
  radius?: number;
  /** يسمح لنقطة التفحّص أن تفعل شيئاً غير إظهار السطر (مثلاً تحلّ لغزاً) */
  onRun?: (showCaption: () => void) => void;
}

/**
 * نقطة تفحّص: تقرّب الكاميرا من الشيء وتُظهر سطراً واحداً في الأسفل.
 * نوع تفاعل مختلف عن الأبواب والهاتف — لا نافذة نصية موحّدة.
 */
export function FocusPoint({ id, position, captionKey, label, radius = 2.2, onRun }: FocusPointProps) {
  const t = useT();
  const setFocus = useGameStore((s) => s.setFocus);

  useInteraction({
    id,
    position,
    radius,
    label: label ?? t.interact.inspect,
    kind: 'inspect',
    run: () => {
      audio.click();
      const showCaption = () => setFocus({ id, caption: t.focus[captionKey] });
      if (onRun) onRun(showCaption);
      else showCaption();
    },
  });

  return null;
}
