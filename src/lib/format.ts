import { t, type Locale } from "@/lib/i18n";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

export function formatViews(value: number, locale: Locale): string {
  return `${formatNumber(value)} ${t(locale, "video.views")}`;
}

export function formatLikes(value: number, locale: Locale): string {
  return t(locale, "voices.likes", { count: formatNumber(value) });
}

export function formatDuration(duration: string): string {
  const match = duration.trim().match(/^(\d+):([0-5]\d)$/);
  if (!match) return duration.trim();
  const minutes = Number(match[1]);
  const seconds = match[2];
  if (minutes < 60) return `${minutes}:${seconds}`;
  const hours = Math.floor(minutes / 60);
  const rest = String(minutes % 60).padStart(2, "0");
  return `${hours}:${rest}:${seconds}`;
}

export function formatDate(iso: string | null, locale: Locale): string {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
