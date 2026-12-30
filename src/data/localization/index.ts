import { ar, type Dictionary } from './ar';
import { en } from './en';

export type Locale = 'ar' | 'en';

export const dictionaries: Record<Locale, Dictionary> = { ar, en };

/** العربية هي الأصل؛ الإنجليزية ترجمة. */
export const DEFAULT_LOCALE: Locale = 'ar';

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale] ?? ar;
}

export type { Dictionary };
