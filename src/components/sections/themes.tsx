import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { channel } from "@/lib/content";
import {
  localePath,
  t,
  themeMessageKey,
  type Locale,
} from "@/lib/i18n";
import { SectionHeading } from "@/components/sections/section-heading";

export function Themes({ locale }: { locale: Locale }) {
  return (
    <section className="section-shell py-16 sm:py-20">
      <SectionHeading
        eyebrow={t(locale, "section.themes.subtitle")}
        title={t(locale, "section.themes.title")}
      />
      <div className="flex flex-wrap gap-3">
        {channel.themes.map((theme) => (
          <Link
            key={theme}
            href={`${localePath(locale, "/videos")}?theme=${encodeURIComponent(
              theme,
            )}`}
            className="group inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-5 py-3 text-base font-medium text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-secondary/70 hover:shadow-warm"
          >
            {t(locale, themeMessageKey(theme))}
            <ArrowUpRight
              className="size-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
