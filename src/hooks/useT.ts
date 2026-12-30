import { getDictionary } from '../data/localization';
import { useGameStore } from '../store/gameStore';

/** نصوص الواجهة بلغة اللاعب المختارة. كل النصوص تمر من هنا. */
export function useT() {
  const language = useGameStore((s) => s.settings.language);
  return getDictionary(language);
}
