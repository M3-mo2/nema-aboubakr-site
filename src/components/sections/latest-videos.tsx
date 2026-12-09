import { latestVideos } from "@/lib/content";
import { localePath, t, type Locale } from "@/lib/i18n";
import { SectionHeading } from "@/components/sections/section-heading";
import { VideoGrid } from "@/components/video/video-grid";

export function LatestVideos({ locale }: { locale: Locale }) {
  const latest = latestVideos(8);

  return (
    <section className="section-shell py-16 sm:py-20 cv-auto">
      <SectionHeading
        eyebrow={t(locale, "section.latest.subtitle")}
        title={t(locale, "section.latest.title")}
        action={{
          label: t(locale, "section.latest.all"),
          href: localePath(locale, "/videos"),
        }}
      />
      <VideoGrid videos={latest} locale={locale} />
    </section>
  );
}
