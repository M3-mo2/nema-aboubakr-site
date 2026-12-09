import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import { channel } from "@/lib/content";
import { localePath, t, type Locale } from "@/lib/i18n";

export function SubscribeCta({ locale }: { locale: Locale }) {
  return (
    <section
      data-testid="subscribe-cta"
      className="section-shell py-16 sm:py-20 cv-auto"
    >
      <div
        data-testid="cta-surface"
        className="invitation-surface group relative overflow-hidden rounded-[2rem] shadow-lift decor-contain transition-transform duration-300 motion-safe:hover:-translate-y-px"
      >
        <div
          data-testid="cta-glow"
          aria-hidden="true"
          className="invitation-glow pointer-events-none absolute inset-0 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:translate-y-1.5"
        />
        <div
          className="paper-grain absolute inset-0 opacity-[0.18]"
          aria-hidden="true"
        />

        <div className="relative p-4 sm:p-7">
          <div
            data-testid="cta-card"
            className="relative rounded-3xl border border-border bg-card px-5 pb-8 pt-14 text-center shadow-lift sm:px-10 sm:pb-10 sm:pt-16"
          >
            <div className="absolute inset-x-0 top-0 flex justify-center">
              <div
                data-testid="cta-seal"
                className="invitation-seal flex size-[72px] -translate-y-[calc(50%-2px)] items-center justify-center rounded-full shadow-warm"
              >
                <span className="font-display text-2xl font-bold leading-none">
                  نعمة
                </span>
              </div>
            </div>

            <span className="inline-flex items-center rounded-full bg-saffron px-3 py-1 text-xs font-semibold text-[hsl(var(--invitation-ink))] ring-1 ring-[hsl(var(--invitation-ink)/0.2)]">
              {t(locale, "section.cta.eyebrow")}
            </span>

            <h2 className="mx-auto mt-4 max-w-md font-display text-[28px] font-bold leading-[1.25] text-foreground sm:text-[34px]">
              {t(locale, "section.cta.title")}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t(locale, "section.cta.body")}
            </p>

            <div className="mx-auto mt-6 flex w-full max-w-sm flex-col items-stretch gap-2">
              <a
                data-testid="cta-button"
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[hsl(var(--invitation-from))] px-6 text-sm font-semibold text-cream shadow-warm transition-colors hover:bg-[hsl(var(--invitation-to))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:w-auto sm:self-center"
              >
                <YouTubeIcon className="size-4" />
                {t(locale, "section.cta.button")}
              </a>
              <Link
                href={localePath(locale, "/videos")}
                className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {t(locale, "section.cta.secondary")}
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            </div>

            <div
              data-testid="cta-stats"
              className="mx-auto mt-6 flex w-full max-w-sm items-center justify-center gap-3 text-xs text-muted-foreground"
            >
              <Image
                src={channel.avatar}
                alt=""
                width={24}
                height={24}
                sizes="24px"
                loading="eager"
                className="size-6 shrink-0 rounded-full border border-border object-cover"
              />
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="font-semibold tabular-nums text-foreground"
                  dir="ltr"
                >
                  {channel.subscribersLabel}
                </span>
                {t(locale, "stats.subscribers")}
              </span>
              <span
                aria-hidden="true"
                className="h-4 w-px bg-border"
              />
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="font-semibold tabular-nums text-foreground"
                  dir="ltr"
                >
                  {channel.videoCount}
                </span>
                {t(locale, "stats.videos")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
