import Image from "next/image";
import Link from "next/link";
import { Eye, Play } from "lucide-react";
import {
  videoTitle,
  type Video,
} from "@/lib/content";
import { formatDate, formatDuration, formatViews } from "@/lib/format";
import { localePath, t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface VideoCardProps {
  video: Video;
  locale: Locale;
  priority?: boolean;
  featured?: boolean;
  className?: string;
}

const chip =
  "inline-flex items-center gap-1 rounded-full border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] px-2.5 py-1 text-xs font-medium text-foreground tabular-nums";

export function VideoCard({
  video,
  locale,
  priority = false,
  featured = false,
  className,
}: VideoCardProps) {
  const title = videoTitle(video, locale);
  const href = localePath(locale, `/videos/${video.id}`);
  const shadow =
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_14px_30px_-12px_rgb(58_32_16/0.5)]";

  if (featured) {
    return (
      <article
        data-testid="video-card"
        className={cn(
          "glass group relative h-full rounded-[28px] p-[18px] transition-[transform,box-shadow] duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1 hover:shadow-lift focus-within:-translate-y-1 focus-within:shadow-lift",
          className,
        )}
      >
        <Link
          href={href}
          className="block h-full rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="relative h-full min-h-[26rem] overflow-hidden rounded-[20px] bg-muted">
            <Image
              src={video.thumbnail}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              priority={priority}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              aria-hidden="true"
            />
            <span className={cn("absolute bottom-3 start-3", chip)}>
              {formatDuration(video.duration)}
            </span>
            <span
              className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-[220ms] group-hover:opacity-100 group-focus-within:opacity-100"
              aria-hidden="true"
            >
              <span
                className={cn(
                  "inline-flex size-14 items-center justify-center rounded-full border border-white/60 bg-white/65 text-primary transition-transform duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.06] dark:bg-white/20",
                  shadow,
                )}
              >
                <Play className="size-6 translate-x-0 rtl:-scale-x-100" />
              </span>
            </span>
            <div className="absolute inset-x-2 bottom-2 rounded-[18px] border border-white/25 bg-black/35 p-4 text-white shadow-lg">
              <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug">
                {title}
              </h3>
              {video.views != null ? (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-xs font-medium tabular-nums">
                  <Eye className="size-3.5" aria-hidden="true" />
                  {formatViews(video.views, locale)}
                </span>
              ) : null}
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article
      data-testid="video-card"
      className={cn(
        "glass group relative h-full rounded-[28px] p-[18px] transition-[transform,box-shadow] duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1 hover:shadow-lift focus-within:-translate-y-1 focus-within:shadow-lift",
        className,
      )}
    >
      <Link
        href={href}
        className="block rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-video overflow-hidden rounded-[20px] bg-muted">
          <Image
            src={video.thumbnail}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent"
            aria-hidden="true"
          />
          <span className={cn("absolute bottom-3 start-3", chip)}>
            {formatDuration(video.duration)}
          </span>
          <span
            className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-[220ms] group-hover:opacity-100 group-focus-within:opacity-100"
            aria-hidden="true"
          >
            <span
              className={cn(
                "inline-flex size-14 items-center justify-center rounded-full border border-white/60 bg-white/65 text-primary transition-transform duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.06] dark:bg-white/20",
                shadow,
              )}
            >
              <Play className="size-6 translate-x-0 rtl:-scale-x-100" />
            </span>
          </span>
        </div>
        <div className="space-y-2 px-1 pb-1 pt-3">
          <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-foreground">
            {title}
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {video.views != null ? (
              <span className={chip}>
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
      </Link>
    </article>
  );
}
