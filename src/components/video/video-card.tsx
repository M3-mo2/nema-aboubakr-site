import { Eye, Play } from "@/components/ui/icons";
import { videoTitle, type Video } from "@/lib/video";
import { formatDate, formatDuration, formatViews } from "@/lib/format";
import { localePath, t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { VideoThumbnail } from "@/components/video/video-thumbnail";
import { IntentLink } from "@/components/video/intent-link";

interface VideoCardProps {
  video: Video;
  locale: Locale;
  priority?: boolean;
  className?: string;
}

export function VideoCard({
  video,
  locale,
  priority = false,
  className,
}: VideoCardProps) {
  const title = videoTitle(video, locale);
  const href = localePath(locale, `/videos/${video.id}`);

  return (
    <article
      data-testid="video-card"
      className={cn(
        "group overflow-hidden rounded-2xl border border-border/70 bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lift focus-within:-translate-y-1 focus-within:shadow-lift",
        className,
      )}
    >
      <IntentLink
        href={href}
        aria-label={title}
        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-video overflow-hidden bg-muted">
          <VideoThumbnail
            src={video.thumbnail}
            alt=""
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw"
            quality={60}
            priority={priority}
            loading={priority ? "eager" : "lazy"}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent"
            aria-hidden="true"
          />
          <span dir="ltr" className="glass-pill absolute bottom-3 start-3 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-foreground tabular-nums">
            {formatDuration(video.duration)}
          </span>
          <span
            className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
            aria-hidden="true"
          >
            <span className="glass inline-flex size-14 items-center justify-center rounded-full border-white/60 bg-white/70 text-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.85),inset_0_0_18px_rgb(255_255_255/0.5)] transition-transform duration-300 group-hover:scale-[1.06] dark:border-white/20 dark:bg-white/20">
              <Play className="size-6 translate-x-0 rtl:-scale-x-100" />
            </span>
          </span>
        </div>
        <div data-testid="video-card-body" className="space-y-2 p-4">
          <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-foreground">
            {title}
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {video.views != null ? (
              <span dir="ltr" className="glass-pill inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium tabular-nums">
                <Eye className="size-3.5" aria-hidden="true" />
                {formatViews(video.views, locale)}
              </span>
            ) : null}
            {video.published ? (
              <time dateTime={video.published}>
                {formatDate(video.published, locale)}
              </time>
            ) : null}
            <span className="sr-only">
              {t(locale, "video.duration")}: {formatDuration(video.duration)}
            </span>
          </div>
        </div>
      </IntentLink>
    </article>
  );
}
