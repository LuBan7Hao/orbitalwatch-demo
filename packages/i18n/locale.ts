import type { Locale } from './messages';

const STORAGE_KEY = 'orbitalwatch.locale';

function readInitialLocale(): Locale {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh-CN') return saved;
    }
  } catch {
    // Storage may be unavailable (private mode / non-browser test env); use default.
  }
  return 'zh-CN';
}

let current: Locale = readInitialLocale();
const listeners = new Set<() => void>();

function syncDocument(locale: Locale): void {
  try {
    if (typeof document !== 'undefined') document.documentElement.lang = locale;
  } catch {
    // No DOM in unit-test environments.
  }
}

syncDocument(current);

export function getLocale(): Locale {
  return current;
}

export function setLocale(locale: Locale): void {
  if (locale === current) return;
  current = locale;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Persistence is best-effort only.
  }
  syncDocument(locale);
  for (const listener of listeners) listener();
}

export function toggleLocale(): Locale {
  setLocale(current === 'zh-CN' ? 'en' : 'zh-CN');
  return current;
}

/** Subscribe to language changes; returns an unsubscribe function. */
export function onLocaleChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
