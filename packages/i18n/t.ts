import { dictionaries, en, type Locale, type MessageKey } from './messages';
import { getLocale } from './locale';

export type TranslateParams = Record<string, string | number>;

/**
 * Translate a message key into the active locale, interpolating named `{param}` placeholders.
 * Unknown keys fall back to the English dictionary (or the key itself as a last resort).
 */
export function t(key: MessageKey, params?: TranslateParams, locale?: Locale): string {
  const active = locale ?? getLocale();
  const table = dictionaries[active] ?? en;
  let template: string = table[key] ?? en[key] ?? key;
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      template = template.replaceAll(`{${name}}`, String(value));
    }
  }
  return template;
}

export { type MessageKey, type Locale };
