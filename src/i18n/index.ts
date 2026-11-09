/**
 * Minimal typed i18n. Each module declares its own bilingual message object with
 * `messages({ en, tr })`; the Turkish object must have exactly the same keys and value
 * kinds as the English one, so a missing translation is a type error.
 *
 * What is translated: UI text, documentation and learning content.
 * What is not: record contents (IDs, event types, field names, enum values, API
 * responses and stored event messages). Those are data contracts and stay in English.
 */
import { usePrefs } from "@/store/prefs";

export type Locale = "en" | "tr";
export const LOCALES: { value: Locale; label: string; short: string }[] = [
  { value: "en", label: "English", short: "EN" },
  { value: "tr", label: "Türkçe", short: "TR" },
];

type MessageValue = string | ((...args: never[]) => string) | readonly string[];
export type MessageShape = Record<string, MessageValue>;

/** Same keys as `T`; strings widen to `string`, functions keep their signature. */
export type Translation<T extends MessageShape> = {
  [K in keyof T]: T[K] extends string ? string : T[K] extends readonly string[] ? readonly string[] : T[K];
};

export type Messages<T extends MessageShape> = Record<Locale, Translation<T>>;

export function messages<T extends MessageShape>(m: { en: T; tr: Translation<T> }): Messages<T> {
  return m as Messages<T>;
}

/**
 * First-run language. Turkish is the course's primary language, and many learners run an
 * English-language OS, so the browser language is not a reliable signal. English stays one click away.
 */
export function defaultLocale(): Locale {
  return "tr";
}

/** Current locale outside React (store actions, toasts, lib helpers). */
export function getLocale(): Locale {
  return usePrefs.getState().settings.locale ?? defaultLocale();
}

export function useLocale(): Locale {
  return usePrefs((s) => s.settings.locale ?? defaultLocale());
}

export function setLocale(locale: Locale) {
  usePrefs.getState().updateSettings({ locale });
}

/** Messages for the current locale, for components. */
export function useMessages<T extends MessageShape>(m: Messages<T>): Translation<T> {
  return m[useLocale()];
}

/** Messages for the current locale, for non-component code. */
export function msg<T extends MessageShape>(m: Messages<T>): Translation<T> {
  return m[getLocale()];
}

/** Pick one of two strings by locale, for one-off text in non-component code. */
export function L(en: string, tr: string): string {
  return getLocale() === "tr" ? tr : en;
}

/** Pick a localized value from an overlay keyed by locale, falling back to English. */
export function pickLocalized<T>(locale: Locale, en: T, tr: Partial<T> | undefined): T {
  return locale === "tr" && tr ? { ...en, ...tr } : en;
}

const LOCALE_TAG: Record<Locale, string> = { en: "en-GB", tr: "tr-TR" };

/** Wall-clock date/time for saved sessions, results and autosave notes. */
export function fmtDateTime(iso: string | number | Date, locale: Locale = getLocale()): string {
  return new Date(iso).toLocaleString(LOCALE_TAG[locale]);
}

export function fmtDate(iso: string | number | Date, locale: Locale = getLocale()): string {
  return new Date(iso).toLocaleDateString(LOCALE_TAG[locale]);
}
