import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import {
  defaultLocale,
  dir,
  isLocale,
  localePath,
  locales,
  otherLocale,
  type Locale,
} from "@/lib/locale";

export { defaultLocale, dir, isLocale, localePath, locales, otherLocale };
export type { Locale };

/**
 * The Arabic dictionary is the source of truth for the key set. Assigning the
 * English dictionary to `typeof ar` means a missing English string is a
 * compile-time error.
 */
export const messages: Record<Locale, typeof ar> = { ar, en };

export type Messages = typeof ar;
export type MessageKey = keyof Messages;

type Vars = Record<string, string | number>;

export function t(locale: Locale, key: MessageKey, vars?: Vars): string {
  const template = messages[locale][key] ?? messages[defaultLocale][key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

const THEME_MESSAGE_KEYS: Record<string, MessageKey> = {
  "نظام الطيبات": "themes.tayibat",
  "حلويات بدون فرن": "themes.noOven",
  "بدون حليب ولا كريمة": "themes.noMilk",
  "أكل بيتي": "themes.homeFood",
  "وصفات شتوية": "themes.winter",
};

export function themeMessageKey(theme: string): MessageKey {
  return THEME_MESSAGE_KEYS[theme] ?? "themes.tayibat";
}
