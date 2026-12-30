/**
 * بيانات القصة: نصوص المكالمات والتفاصيل. منفصلة تماماً عن مكوّنات العرض.
 * النبرة: لهجة سورية في الحوار الشفهي، فصحى في الوثائق (انظر GDD).
 */
import type { Dictionary } from './localization';

export type Speaker = 'caller' | 'player' | 'narration';

export interface CallLine {
  speaker: Speaker;
  text: string;
}

export interface CallScript {
  id: string;
  /** عنوان السجل، يظهر في سجل المكالمات */
  title: string;
  lines: CallLine[];
}

/** المكالمة الأولى — البذرة التي تفتح القصة كلها. */
export const CALL_FIRST: CallScript = {
  id: 'call-01',
  title: 'المكالمة الأولى',
  lines: [
    { speaker: 'narration', text: 'ترفع السماعة. لا شيء… ثم مطر بعيد، وتنفّس.' },
    { speaker: 'caller', text: 'آدم؟' },
    { speaker: 'narration', text: 'صمت. لا تجيب.' },
    { speaker: 'caller', text: 'ما تحكي… عادي. أنا بس بدي أسمع إنك بخير.' },
    { speaker: 'player', text: 'مين معي؟' },
    { speaker: 'caller', text: 'بتعرف مين. الساعة بالصالة لسا واقفة على 3:07؟' },
    { speaker: 'player', text: '…كيف بتعرف عن الساعة؟' },
    { speaker: 'caller', text: 'كنت مفكّر إنك رح ترجع قبل ما… خلص. ما تنسى الباب اللي تحت.' },
    { speaker: 'narration', text: 'ينقطع الخط. الغرفة تصير أهدى من قبل.' },
  ],
};

export const CALLS: Record<string, CallScript> = {
  [CALL_FIRST.id]: CALL_FIRST,
};

/** كل التفاصيل القابلة للتفحّص في غرفة المعيشة. المفتاح = مفتاح النص في ملف الترجمة. */
export type FocusDetailId =
  | 'clock'
  | 'photos'
  | 'papers'
  | 'fireplace'
  | 'window'
  | 'suitcase'
  | 'frontDoor'
  | 'hallDoorLocked'
  | 'phoneIdle'
  | 'lamp'
  | 'books';

export interface FocusDetail {
  id: FocusDetailId;
  captionKey: keyof Dictionary['focus'];
}

export const FOCUS_DETAILS: Record<FocusDetailId, FocusDetail> = {
  clock: { id: 'clock', captionKey: 'clock' },
  photos: { id: 'photos', captionKey: 'photos' },
  papers: { id: 'papers', captionKey: 'papers' },
  fireplace: { id: 'fireplace', captionKey: 'fireplace' },
  window: { id: 'window', captionKey: 'window' },
  suitcase: { id: 'suitcase', captionKey: 'suitcase' },
  frontDoor: { id: 'frontDoor', captionKey: 'frontDoor' },
  hallDoorLocked: { id: 'hallDoorLocked', captionKey: 'hallDoorLocked' },
  phoneIdle: { id: 'phoneIdle', captionKey: 'phoneIdle' },
  lamp: { id: 'lamp', captionKey: 'lamp' },
  books: { id: 'books', captionKey: 'books' },
};

/** ساعة الحائط: 3:07 — الوقت الذي توقّف فيه كل شيء. */
export const STOPPED_CLOCK = { hour: 3, minute: 7 } as const;
