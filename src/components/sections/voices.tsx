import Link from "next/link";
import { Quote, ThumbsUp } from "lucide-react";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import { comments, featuredVideos } from "@/lib/content";
import { formatLikes, formatNumber } from "@/lib/format";
import { localePath, t, type Locale } from "@/lib/i18n";
import { SectionHeading } from "@/components/sections/section-heading";

export function Voices({ locale }: { locale: Locale }) {
  const topVideo = featuredVideos(undefined, 1)[0];

  return (
    <section className="border-y border-border/70 bg-card/50">
      <div className="section-shell py-16 sm:py-20">
        <SectionHeading
          eyebrow={t(locale, "section.voices.subtitle")}
          title={t(locale, "section.voices.title")}
        />

        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {comments.map((comment, index) => (
            <figure
              key={`${comment.author}-${index}`}
              className="mb-5 break-inside-avoid rounded-2xl border border-border/70 bg-background p-6 shadow-sm"
            >
              <Quote
                className="size-6 text-saffron rtl:-scale-x-100"
                aria-hidden="true"
              />
              <blockquote className="mt-3 text-base leading-relaxed text-foreground">
                {comment.text}
              </blockquote>
              <figcaption className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3 text-sm">
                <span className="font-medium text-muted-foreground" dir="ltr">
                  {comment.author}
                </span>
                <span
                  className="inline-flex items-center gap-1 text-muted-foreground"
                  aria-label={formatLikes(comment.likes, locale)}
                >
                  <ThumbsUp className="size-3.5" aria-hidden="true" />
                  <span className="tabular-nums">
                    {formatNumber(comment.likes)}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        {topVideo ? (
          <div className="mt-6">
            <Link
              href={localePath(locale, `/videos/${topVideo.id}`)}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary/70"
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
