import type { Metadata } from "next";
import { localePath, type Locale } from "@/lib/i18n";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

interface SeoInput {
  locale: Locale;
  title: string;
  description: string;
  path?: string;
  type?: "website" | "article";
  image?: string;
}

export function buildMetadata({
  locale,
  title,
  description,
  path = "",
  type = "website",
  image,
}: SeoInput): Metadata {
  const canonical = `${SITE_URL}${localePath(locale, path)}`;
  const languages = {
    ar: `${SITE_URL}${localePath("ar", path)}`,
    en: `${SITE_URL}${localePath("en", path)}`,
    "x-default": `${SITE_URL}${localePath("ar", path)}`,
  };

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Nema Aboubakr",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      type,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}
