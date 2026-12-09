import { YouTubeIcon } from "@/components/ui/youtube-icon";
import { channel } from "@/lib/content";
import { t, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function SubscribeCta({ locale }: { locale: Locale }) {
  return (
    <section className="section-shell py-16 sm:py-20 cv-auto">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-primary px-6 py-14 text-center text-primary-foreground shadow-lift decor-contain sm:px-12 sm:py-20">
        <div
          className="paper-grain absolute inset-0 opacity-30"
          aria-hidden="true"
        />
        <div
          className="absolute -start-16 -top-16 size-64 rounded-full bg-saffron/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-20 -end-10 size-72 rounded-full bg-black/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
            {t(locale, "section.cta.title")}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-primary-foreground/90 sm:text-lg">
            {t(locale, "section.cta.body")}
          </p>
          <div className="mt-8">
            <Button asChild size="lg" variant="accent">
              <a href={channel.url} target="_blank" rel="noopener noreferrer">
                <YouTubeIcon />
                {t(locale, "section.cta.button")}
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
