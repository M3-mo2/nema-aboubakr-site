import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { channel, videos } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { isLocale, t, type Locale } from "@/lib/i18n";
import { VideosExplorer } from "@/components/video/videos-explorer";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ theme?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "ar";
  return buildMetadata({
    locale,
    title: t(locale, "meta.videos.title"),
    description: t(locale, "meta.videos.description"),
    path: "/videos",
    image: channel.banner,
  });
}

export default async function VideosPage({ params, searchParams }: PageProps) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const { theme } = await searchParams;
  const initialTheme = typeof theme === "string" ? theme : "";

  return (
    <div className="section-shell py-12 sm:py-16">
      <header className="mb-8 max-w-2xl">
        <h1 className="font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl">
          {t(locale, "videos.title")}
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {t(locale, "videos.subtitle")}
        </p>
      </header>
      <VideosExplorer
        videos={videos}
        locale={locale}
        initialTheme={initialTheme}
      />
    </div>
  );
}
