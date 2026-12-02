import el from './el.json';
import en from './en.json';

export const locales = ['el', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'el';

/** RTL locales stay listed here so adding Hebrew later is one-line + one json. */
export const rtlLocales: Locale[] = [];

export const dict: Record<Locale, Record<string, string>> = { el, en };

export function t(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  let s = dict[locale]?.[key] ?? dict[defaultLocale]?.[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export function dir(locale: Locale): 'ltr' | 'rtl' {
  return rtlLocales.includes(locale) ? 'rtl' : 'ltr';
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'el' ? 'en' : 'el';
}
