import Link from "next/link";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import { comments, featuredVideos } from "@/lib/content";
import { formatLikes, formatNumber } from "@/lib/format";
import { localePath, t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/sections/section-heading";

const AVATAR_TINTS = [
  "bg-primary/15 text-primary",
  "bg-saffron/25 text-primary",
  "bg-secondary text-secondary-foreground",
  "bg-ember/15 text-primary",
  "bg-saffron/15 text-primary",
];

function tintForHandle(handle: string): string {
  let hash = 0;
  for (let index = 0; index < handle.length; index += 1) {
    hash = (hash * 31 + handle.charCodeAt(index)) >>> 0;
  }
  return AVATAR_TINTS[hash % AVATAR_TINTS.length];
}

function initialForHandle(handle: string): string {
  return handle.replace(/^@/, "").trim().charAt(0).toUpperCase() || "?";
}

export function Voices({ locale }: { locale: Locale }) {
  const topVideo = featuredVideos(undefined, 1)[0];

  return (
    <section className="relative border-y border-border/40">
      <div className="section-shell py-16 sm:py-20">
        <SectionHeading
          eyebrow={t(locale, "section.voices.subtitle")}
          title={t(locale, "section.voices.title")}
        />

        <div
          data-testid="voices-strip"
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:block sm:columns-2 sm:gap-5 sm:overflow-visible sm:pb-0 lg:columns-3"
        >
          {comments.map((comment, index) => (
            <figure
              key={`${comment.author}-${index}`}
              className={cn(
                "glass voice-card group relative w-[82%] shrink-0 snap-start break-inside-avoid overflow-hidden rounded-[28px] p-5 transition-[transform,box-shadow] duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:shadow-warm sm:mb-5 sm:w-auto",
              )}
            >
              <svg
                viewBox="0 0 32 32"
                className="pointer-events-none absolute end-3 top-16 size-16 text-saffron/20 blur-[0.5px]"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M12.6 6.4C8.4 9 6 12.4 6 16.5c0 3.6 2.1 6.1 5.2 6.1 2.7 0 4.7-2 4.7-4.6 0-2.5-1.7-4.3-4-4.3-.4 0-.8.1-1.1.2.5-2.1 2.1-4.1 4.2-5.5l-2.4-2Zm12.2 0C20.6 9 18.2 12.4 18.2 16.5c0 3.6 2.1 6.1 5.2 6.1 2.7 0 4.7-2 4.7-4.6 0-2.5-1.7-4.3-4-4.3-.4 0-.8.1-1.1.2.5-2.1 2.1-4.1 4.2-5.5l-2.4-2Z"
                />
              </svg>

              <header className="relative flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                    tintForHandle(comment.author),
                  )}
                  aria-hidden="true"
                >
                  {initialForHandle(comment.author)}
                </span>
                <div className="min-w-0">
                  <p
                    className="truncate font-mono text-[13px] font-medium text-foreground"
                    dir="ltr"
                  >
                    {comment.author}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-background/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    <YouTubeIcon className="size-3 text-primary" />
                    {t(locale, "common.youtube")}
                  </span>
                </div>
              </header>

              <blockquote className="relative z-10 mt-4 line-clamp-6 text-[15px] leading-relaxed text-foreground/90 sm:text-base">
                {comment.text}
              </blockquote>

              <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-background/70 px-2.5 py-1 text-xs font-medium text-muted-foreground ring-1 ring-border/60"
                  aria-label={formatLikes(comment.likes, locale)}
                >
                  <span className="text-primary" aria-hidden="true">
                    ♥
                  </span>
                  <span className="tabular-nums">
                    {formatNumber(comment.likes)}
                  </span>
                </span>
              </div>
            </figure>
          ))}
        </div>

        {topVideo ? (
          <div className="mt-6">
            <Link
              href={localePath(locale, `/videos/${topVideo.id}`)}
              className="inline-flex items-center gap-2 rounded-full border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] px-4 py-2 text-sm font-medium text-foreground transition-[transform,background-color] duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:bg-[color:var(--glass-highlight)]"
            >
              <YouTubeIcon className="size-4 text-primary" />
              {t(locale, "section.voices.link")}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
