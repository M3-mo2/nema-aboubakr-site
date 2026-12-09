import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { channel, videos } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { isLocale, t, type Locale } from "@/lib/i18n";

const VideosExplorer = dynamic(() =>
  import("@/components/video/videos-explorer").then(
    (module) => module.VideosExplorer,
  ),
);

type PageProps = {
  params: Promise<{ locale: string }>;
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

export default async function VideosPage({ params }: PageProps) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;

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
        themes={channel.themes}
        channelUrl={channel.url}
      />
    </div>
  );
}
