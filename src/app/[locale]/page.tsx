import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { channel } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { isLocale, t, type Locale } from "@/lib/i18n";
import { Hero } from "@/components/sections/hero";
import { FeaturedVideos } from "@/components/sections/featured-videos";
import { LatestVideos } from "@/components/sections/latest-videos";
import { Story } from "@/components/sections/story";
import { Themes } from "@/components/sections/themes";
import { Voices } from "@/components/sections/voices";
import { SubscribeCta } from "@/components/sections/subscribe-cta";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "ar";
  return buildMetadata({
    locale,
    title: t(locale, "meta.home.title"),
    description: t(locale, "meta.home.description"),
    path: "",
    image: channel.banner,
  });
}

export default async function HomePage({ params }: PageProps) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: channel.name.en,
    alternateName: channel.name.ar,
    url: channel.url,
    image: channel.avatar,
    description: channel.descriptionEn,
    sameAs: [channel.url],
    interactionStatistic: {
      "@type": "InteractionCounter",
      interactionType: "https://schema.org/SubscribeAction",
      userInteractionCount: channel.subscribers,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Hero locale={locale} />
      <FeaturedVideos locale={locale} />
      <LatestVideos locale={locale} />
      <Story locale={locale} />
      <Themes locale={locale} />
      <Voices locale={locale} />
      <SubscribeCta locale={locale} />
    </>
  );
}
