import { safeGet, safeSet } from '../storage';
import { de, en, type StringKey } from './strings';

export type Lang = 'de' | 'en';
export type { StringKey };

const STORAGE_KEY = 'nest.lang';
const lists: Record<Lang, Record<StringKey, string>> = { en, de };
const listeners = new Set<(lang: Lang) => void>();
let current: Lang = 'en';

export function detectLang(navigatorLanguage: string | undefined): Lang {
  return navigatorLanguage?.toLowerCase().startsWith('de') ? 'de' : 'en';
}

export function initLang(navigatorLanguage: string | undefined): Lang {
  const stored = safeGet(STORAGE_KEY);
  current = stored === 'de' || stored === 'en' ? stored : detectLang(navigatorLanguage);
  return current;
}

export function getLang(): Lang {
  return current;
}

export function setLang(lang: Lang): void {
  if (lang === current) return;
  current = lang;
  safeSet(STORAGE_KEY, lang);
  for (const cb of [...listeners]) cb(lang);
}

export function onLangChange(cb: (lang: Lang) => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function t(key: StringKey): string {
  return lists[current][key];
}
