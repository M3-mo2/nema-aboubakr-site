import { featuredVideos } from "@/lib/content";
import { t, type Locale } from "@/lib/i18n";
import { SectionHeading } from "@/components/sections/section-heading";
import { VideoCard } from "@/components/video/video-card";

export function FeaturedVideos({ locale }: { locale: Locale }) {
  const featured = featuredVideos();

  return (
    <section className="section-shell py-16 sm:py-20">
      <SectionHeading
        eyebrow={t(locale, "section.featured.subtitle")}
        title={t(locale, "section.featured.title")}
      />
      <div className="grid gap-6 md:grid-cols-3">
        {featured.map((video, index) => (
          <VideoCard
            key={video.id}
            video={video}
            locale={locale}
            priority={index === 0}
            className="h-full"
          />
        ))}
      </div>
    </section>
  );
}
