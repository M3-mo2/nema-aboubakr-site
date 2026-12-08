import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Quote, Sparkles } from "lucide-react";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import {
  channel,
  featuredVideos,
  videoTitle,
  videos,
} from "@/lib/content";
import { localePath, t, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MONTAGE_ROTATION = ["-rotate-3", "rotate-0", "rotate-3"];

export function Hero({ locale }: { locale: Locale }) {
  const stats = [
    {
      value: channel.subscribersLabel,
      label: t(locale, "stats.subscribers"),
    },
    {
      value: String(channel.videoCount),
      label: t(locale, "stats.videos"),
    },
    {
      value: String(videos.length),
      label: t(locale, "stats.recipes"),
    },
  ];

  const montage = featuredVideos(undefined, 3);
  const glassChip =
    "border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)]";

  return (
    <section
      data-testid="hero"
      className="relative overflow-hidden pb-8 pt-6 sm:pb-12 md:pb-16"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <Image
          data-testid="hero-banner"
          src={channel.banner}
          alt=""
          fill
          sizes="100vw"
          quality={45}
          loading="eager"
          aria-hidden="true"
          className="object-cover object-center opacity-60 dark:opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-background/75 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/70 via-background/20 to-transparent" />
      </div>

      <div className="section-shell relative z-10">
        <div className="glass-strong relative rounded-[34px] px-5 py-6 sm:px-8 sm:py-9 md:px-10 md:py-12">
          <div className="grid gap-8 md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-12">
            <div>
              <div className="-mt-12 flex items-center gap-4 sm:-mt-14 md:-mt-16">
                <Image
                  src={channel.avatar}
                  alt={channel.name[locale]}
                  width={80}
                  height={80}
                  className="size-20 shrink-0 rounded-full border-4 border-[color:var(--glass-highlight)] object-cover shadow-warm ring-2 ring-primary/30"
                />
                <div className="min-w-0">
                  <p
                    className="truncate text-sm font-medium text-muted-foreground"
                    dir="ltr"
                  >
                    {channel.handle}
                  </p>
                  <p className={cn("eyebrow mt-2", glassChip)}>
                    <Sparkles className="size-4" aria-hidden="true" />
                    {t(locale, "hero.eyebrow")}
                  </p>
                </div>
              </div>

              <h1 className="mt-4 text-balance font-display text-[clamp(34px,8vw,40px)] font-bold leading-[1.2] text-foreground sm:text-6xl">
                {channel.name[locale]}
              </h1>
              <p className="mt-1 font-display text-xl font-bold text-primary sm:mt-2 sm:text-3xl">
                {t(locale, "site.tagline")}
              </p>
              <p className="mt-3 max-w-xl text-pretty text-[17px] leading-relaxed text-muted-foreground sm:text-lg">
                {t(locale, "hero.promise")}
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
                <Button
                  asChild
                  size="lg"
                  className="w-full justify-center sm:w-auto"
                >
                  <Link href={localePath(locale, "/videos")}>
                    {t(locale, "hero.cta.primary")}
                    <ArrowRight
                      className="size-4 rtl:-scale-x-100"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full justify-center sm:w-auto"
                >
                  <a
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <YouTubeIcon />
                    {t(locale, "hero.cta.secondary")}
                  </a>
                </Button>
              </div>

              <dl
                className={cn(
                  "mt-5 grid grid-cols-3 overflow-hidden rounded-2xl sm:mt-6",
                  glassChip,
                )}
              >
                {stats.map((stat, index) => (
                  <div
                    key={stat.label}
                    className={cn(
                      "px-2 py-3 text-center",
                      index > 0 &&
                        "border-s border-[color:var(--glass-border)]",
                    )}
                  >
                    <dd className="font-display text-xl font-bold tabular-nums text-foreground sm:text-2xl">
                      {stat.value}
                    </dd>
                    <dt className="mt-0.5 text-[11px] leading-tight text-muted-foreground sm:text-xs">
                      {stat.label}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative mx-auto hidden w-full max-w-sm md:block">
              <figure
                className={cn(
                  "relative overflow-hidden rounded-[24px] p-6 shadow-glass",
                  glassChip,
                )}
              >
                <Quote
                  className="pointer-events-none absolute -top-2 start-2 size-24 text-saffron/20 rtl:-scale-x-100"
                  aria-hidden="true"
                />
                <blockquote className="relative max-w-[46ch] border-s-[3px] border-ember ps-4 font-body text-[22px] font-semibold leading-[1.6] text-foreground lg:text-[24px]">
                  {t(locale, "hero.quote")}
                </blockquote>
                <figcaption className="relative mt-5 flex items-center gap-3">
                  <Image
                    src={channel.avatar}
                    alt=""
                    width={40}
                    height={40}
                    className="size-10 rounded-full border border-[color:var(--glass-border)] object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {channel.name[locale]}
                    </p>
                    <p className="text-xs text-muted-foreground" dir="ltr">
                      {channel.handle}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        <div
          data-testid="hero-montage"
          className="mt-5 flex items-center sm:mt-6"
        >
          {montage.map((video, index) => (
            <Link
              key={video.id}
              href={localePath(locale, `/videos/${video.id}`)}
              aria-label={videoTitle(video, locale)}
              className={cn(
                "glass group relative block aspect-[4/3] w-[30%] max-w-32 rounded-[20px] p-1.5 transition-transform duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:z-10 hover:-translate-y-1 hover:rotate-0 focus-visible:z-10 focus-visible:rotate-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                index > 0 && "-ms-5",
                MONTAGE_ROTATION[index],
              )}
            >
              <span className="relative block h-full w-full overflow-hidden rounded-[14px] bg-muted">
                <Image
                  src={video.thumbnail}
                  alt=""
                  fill
                  sizes="128px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent"
                  aria-hidden="true"
                />
                <span className="absolute inset-x-2 bottom-1.5 line-clamp-2 text-[10px] font-medium leading-tight text-white">
                  {videoTitle(video, locale)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
