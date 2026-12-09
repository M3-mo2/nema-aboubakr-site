import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Flame, Heart, Leaf } from "@/components/ui/icons";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import { channel, videos } from "@/lib/content";
import { buildMetadata, personStructuredData } from "@/lib/seo";
import {
  isLocale,
  localePath,
  t,
  themeMessageKey,
  type Locale,
  type MessageKey,
} from "@/lib/i18n";
import { Button } from "@/components/ui/button";

type PageProps = { params: Promise<{ locale: string }> };

const VALUES: {
  icon: typeof Flame;
  title: MessageKey;
  body: MessageKey;
}[] = [
  { icon: Flame, title: "story.value.nafas.title", body: "story.value.nafas.body" },
  {
    icon: Leaf,
    title: "story.value.simplicity.title",
    body: "story.value.simplicity.body",
  },
  {
    icon: Heart,
    title: "story.value.home.title",
    body: "story.value.home.body",
  },
];

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "ar";
  return buildMetadata({
    locale,
    title: t(locale, "meta.about.title"),
    description: t(locale, "meta.about.description"),
    path: "/about",
    image: channel.banner,
  });
}

export default async function AboutPage({ params }: PageProps) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const description =
    locale === "ar" ? channel.descriptionAr : channel.descriptionEn;
  const personJsonLd = personStructuredData();

  return (
    <div className="section-shell py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <header>
          <p className="eyebrow">{t(locale, "about.subtitle")}</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl">
            {t(locale, "about.title")}
          </h1>
          <p className="mt-3 font-display text-2xl font-bold text-primary">
            {t(locale, "site.tagline")}
          </p>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            {description}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <a href={channel.url} target="_blank" rel="noopener noreferrer">
                <YouTubeIcon />
                {t(locale, "nav.subscribe")}
              </a>
            </Button>
            <Button asChild variant="outline">
              <Link href={localePath(locale, "/videos")}>
                {t(locale, "nav.videos")}
              </Link>
            </Button>
          </div>
        </header>

        <div className="relative mx-auto w-full max-w-sm decor-contain">
          <div
            className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-saffron/40 via-primary/20 to-transparent blur-2xl"
            aria-hidden="true"
          />
          <div className="rounded-[2rem] border border-border/70 bg-card p-6 shadow-warm">
            <Image
              src={channel.banner}
              alt={channel.name[locale]}
              width={640}
              height={360}
              sizes="(max-width: 1024px) 100vw, 384px"
              className="aspect-video w-full rounded-2xl border border-border object-cover"
            />
            <div className="mt-5 flex items-center gap-3">
              <Image
                src={channel.avatar}
                alt=""
                width={56}
                height={56}
                sizes="56px"
                className="size-14 rounded-full border border-border object-cover"
              />
              <div>
                <p className="font-display text-lg font-bold text-foreground">
                  {channel.name[locale]}
                </p>
                <p className="text-sm text-muted-foreground" dir="ltr">
                  {channel.handle}
                </p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-secondary/60 p-2">
                <dd className="font-display text-lg font-bold tabular-nums" dir="ltr">
                  {channel.subscribersLabel}
                </dd>
                <dt className="text-xs text-muted-foreground">
                  {t(locale, "stats.subscribers")}
                </dt>
              </div>
              <div className="rounded-xl bg-secondary/60 p-2">
                <dd className="font-display text-lg font-bold tabular-nums" dir="ltr">
                  {channel.videoCount}
                </dd>
                <dt className="text-xs text-muted-foreground">
                  {t(locale, "stats.videos")}
                </dt>
              </div>
              <div className="rounded-xl bg-secondary/60 p-2">
                <dd className="font-display text-lg font-bold tabular-nums" dir="ltr">
                  {videos.length}
                </dd>
                <dt className="text-xs text-muted-foreground">
                  {t(locale, "stats.recipes")}
                </dt>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <section className="mt-16" aria-labelledby="values-title">
        <h2
          id="values-title"
          className="font-display text-3xl font-bold text-foreground sm:text-4xl"
        >
          {t(locale, "about.values.title")}
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-border/70 bg-card/70 p-6 shadow-sm"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-foreground">
                {t(locale, title)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(locale, body)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16" aria-labelledby="themes-title">
        <h2
          id="themes-title"
          className="font-display text-3xl font-bold text-foreground sm:text-4xl"
        >
          {t(locale, "about.themes.title")}
        </h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {channel.themes.map((theme) => (
            <Link
              key={theme}
              href={`${localePath(locale, "/videos")}?theme=${encodeURIComponent(
                theme,
              )}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium transition-colors hover:bg-secondary/70"
            >
              {t(locale, themeMessageKey(theme))}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-[2rem] bg-primary px-6 py-12 text-center text-primary-foreground shadow-lift sm:px-12">
        <h2 className="font-display text-3xl font-bold">
          {t(locale, "about.join")}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-primary-foreground/90">
          {t(locale, "section.cta.body")}
        </p>
        <div className="mt-6">
          <Button asChild size="lg" variant="accent">
            <a href={channel.url} target="_blank" rel="noopener noreferrer">
              <YouTubeIcon />
              {t(locale, "section.cta.button")}
            </a>
          </Button>
        </div>
      </section>
    </div>
  );
}
