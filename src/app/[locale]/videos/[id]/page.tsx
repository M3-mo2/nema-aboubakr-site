import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Eye } from "@/components/ui/icons";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import {
  channel,
  getVideo,
  relatedVideos,
  videoTitle,
  videos,
} from "@/lib/content";
import { formatDate, formatDuration, formatViews } from "@/lib/format";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import { isLocale, locales, localePath, t, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { VideoCard } from "@/components/video/video-card";
import { VideoFacade } from "@/components/video/video-facade";

type PageProps = { params: Promise<{ locale: string; id: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    videos.map((video) => ({ locale, id: video.id })),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : "ar";
  const video = getVideo(id);
  if (!video) return {};
  const title = videoTitle(video, locale);
  return buildMetadata({
    locale,
    title: t(locale, "meta.video.title", { title }),
    description: t(locale, "meta.video.description", { title }),
    path: `/videos/${id}`,
    type: "article",
    image: video.thumbnail,
  });
}

function durationToIso(duration: string): string | undefined {
  const parts = duration.split(":").map((part) => Number(part));
  if (parts.some((part) => Number.isNaN(part))) return undefined;
  if (parts.length === 2) return `PT${parts[0]}M${parts[1]}S`;
  if (parts.length === 3) {
    return `PT${parts[0]}H${parts[1]}M${parts[2]}S`;
  }
  return undefined;
}

export default async function VideoPage({ params }: PageProps) {
  const { locale: raw, id } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const video = getVideo(id);
  if (!video) notFound();

  const title = videoTitle(video, locale);
  const related = relatedVideos(video.id, 4);
  const description =
    locale === "ar" ? channel.descriptionAr : channel.descriptionEn;

  const videoJsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: title,
    description,
    thumbnailUrl: [video.thumbnail],
    uploadDate: video.published ?? channel.joined,
    duration: durationToIso(video.duration),
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    url: `${SITE_URL}${localePath(locale, `/videos/${video.id}`)}`,
    author: {
      "@type": "Person",
      name: channel.name.en,
      alternateName: channel.name.ar,
      url: channel.url,
    },
    ...(video.views != null
      ? {
          interactionStatistic: {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/WatchAction",
            userInteractionCount: video.views,
          },
        }
      : {}),
  };

  return (
    <div className="section-shell py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />

      <Link
        href={localePath(locale, "/videos")}
        data-testid="video-back"
        className="inline-flex min-h-11 items-center gap-2 rounded-full px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        {t(locale, "video.back")}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.6fr_0.9fr]">
        <div>
          <h1 className="font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl">
            {title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {video.published ? (
              <time dateTime={video.published}>
                {formatDate(video.published, locale)}
              </time>
            ) : null}
            {video.views != null ? (
              <span className="inline-flex items-center gap-1">
                <Eye className="size-4" aria-hidden="true" />
                {formatViews(video.views, locale)}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <Clock className="size-4" aria-hidden="true" />
              {formatDuration(video.duration)}
            </span>
          </div>

          <div className="mt-6">
            <VideoFacade video={video} locale={locale} />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={video.url} target="_blank" rel="noopener noreferrer">
                <YouTubeIcon />
                {t(locale, "video.watch")}
              </a>
            </Button>
          </div>

          <section className="mt-8 rounded-2xl border border-border/70 bg-card/70 p-6">
            <div className="flex items-center gap-3">
              <Image
                src={channel.avatar}
                alt={channel.name[locale]}
                width={44}
                height={44}
                sizes="44px"
                className="size-11 rounded-full border border-border object-cover"
              />
              <div>
                <p className="font-semibold text-foreground">
                  {channel.name[locale]}
                </p>
                <p className="text-sm text-muted-foreground" dir="ltr">
                  {channel.handle}
                </p>
              </div>
            </div>
            <h2 className="mt-5 font-display text-lg font-bold text-foreground">
              {t(locale, "video.description")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </section>
        </div>

        <aside aria-labelledby="related-title">
          <h2
            id="related-title"
            className="font-display text-2xl font-bold text-foreground"
          >
            {t(locale, "video.related")}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {related.map((item) => (
              <VideoCard key={item.id} video={item} locale={locale} />
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
