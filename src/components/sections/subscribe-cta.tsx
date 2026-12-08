import { YouTubeIcon } from "@/components/ui/youtube-icon";
import { channel } from "@/lib/content";
import { t, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function SubscribeCta({ locale }: { locale: Locale }) {
  return (
    <section className="relative overflow-hidden py-16 sm:py-20">
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(135deg,var(--mesh-b),var(--mesh-c)_55%,var(--mesh-a))] opacity-80"
        aria-hidden="true"
      />
      <div
        className="absolute -start-16 top-0 -z-10 size-64 rounded-full bg-saffron/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 -end-10 -z-10 size-72 rounded-full bg-primary/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="section-shell">
        <div className="glass relative overflow-hidden rounded-[34px] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl">
              {t(locale, "section.cta.title")}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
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
      </div>
    </section>
  );
}
