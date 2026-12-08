import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Quote, Sparkles } from "lucide-react";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import { channel, videos } from "@/lib/content";
import { localePath, t, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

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

  return (
    <section
      data-testid="hero"
      className="relative overflow-hidden border-b border-border/70"
    >
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-br from-secondary/70 via-background to-background"
          aria-hidden="true"
        />
        <Image
          src={channel.banner}
          alt=""
          fill
          sizes="100vw"
          quality={45}
          loading="lazy"
          aria-hidden="true"
          className="hidden object-cover object-center opacity-25 md:block dark:opacity-20"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/85 to-background"
          aria-hidden="true"
        />
      </div>

      <div className="section-shell grid gap-12 py-16 md:grid-cols-[1.15fr_0.85fr] md:items-center md:py-24">
        <div>
          <p className="eyebrow">
            <Sparkles className="size-4" aria-hidden="true" />
            {t(locale, "hero.eyebrow")}
          </p>

          <div className="mt-6 flex items-center gap-4">
            <Image
              src={channel.avatar}
              alt={channel.name[locale]}
              width={72}
              height={72}
              className="size-[72px] rounded-full border-2 border-background object-cover shadow-warm ring-2 ring-primary/25"
            />
            <p className="text-sm font-medium text-muted-foreground" dir="ltr">
              {channel.handle}
            </p>
          </div>

          <h1 className="mt-5 font-display text-5xl font-bold leading-[1.1] text-foreground sm:text-6xl">
            {channel.name[locale]}
          </h1>
          <p className="mt-2 font-display text-2xl font-bold text-primary sm:text-3xl">
            {t(locale, "site.tagline")}
          </p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {t(locale, "hero.promise")}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={localePath(locale, "/videos")}>
                {t(locale, "hero.cta.primary")}
                <ArrowRight
                  className="size-4 rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={channel.url} target="_blank" rel="noopener noreferrer">
                <YouTubeIcon />
                {t(locale, "hero.cta.secondary")}
              </a>
            </Button>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border/70 bg-card/75 p-3 text-center shadow-sm backdrop-blur"
              >
                <dd className="font-display text-2xl font-bold tabular-nums text-foreground">
                  {stat.value}
                </dd>
                <dt className="mt-0.5 text-xs leading-tight text-muted-foreground">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-sm">
          <div
            className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-saffron/40 via-primary/20 to-transparent blur-2xl"
            aria-hidden="true"
          />
          <figure className="rounded-[2rem] border border-border/70 bg-card/85 p-7 shadow-warm backdrop-blur">
            <Quote
              className="size-9 text-saffron rtl:-scale-x-100"
              aria-hidden="true"
            />
            <blockquote className="mt-4 font-display text-2xl font-bold leading-snug text-foreground">
              «السر مش في المقادير، السر في النَفَس»
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <Image
                src={channel.avatar}
                alt=""
                width={40}
                height={40}
                className="size-10 rounded-full border border-border object-cover"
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
    </section>
  );
}
