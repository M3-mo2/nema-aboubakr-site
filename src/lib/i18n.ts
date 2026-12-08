import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

/**
 * The Arabic dictionary is the source of truth for the key set. Assigning the
 * English dictionary to `typeof ar` means a missing English string is a
 * compile-time error.
 */
export const messages: Record<Locale, typeof ar> = { ar, en };

export type Messages = typeof ar;
export type MessageKey = keyof Messages;

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

type Vars = Record<string, string | number>;

export function t(locale: Locale, key: MessageKey, vars?: Vars): string {
  const template = messages[locale][key] ?? messages[defaultLocale][key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

export function dir(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function otherLocale(locale: Locale): Locale {
  return locale === "ar" ? "en" : "ar";
}

export function localePath(locale: Locale, path = ""): string {
  const clean = path === "/" ? "" : path;
  return `/${locale}${clean.startsWith("/") ? clean : `/${clean}`}`.replace(
    /\/$/,
    "",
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
