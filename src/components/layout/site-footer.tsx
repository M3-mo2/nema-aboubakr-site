import Image from "next/image";
import Link from "next/link";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import { channel } from "@/lib/content";
import { localePath, otherLocale, t, type Locale } from "@/lib/i18n";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function SiteFooter({ locale }: { locale: Locale }) {
  return (
    <footer className="mt-20 border-t border-border/70 bg-card/60">
      <div className="section-shell grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Link
            href={localePath(locale)}
            className="flex items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Image
              src={channel.avatar}
              alt=""
              width={44}
              height={44}
              sizes="44px"
              className="size-11 rounded-full border border-border object-cover"
            />
            <span className="font-display text-xl font-bold">
              {t(locale, "site.name")}
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {t(locale, "site.tagline")}
          </p>
          <p className="mt-2 text-sm font-medium text-primary">
            {t(locale, "footer.made")}
          </p>
        </div>

        <div className="text-sm">
          <h2 className="font-display text-base font-bold">
            {t(locale, "common.channel")}
          </h2>
          <ul className="mt-3 space-y-2">
            <li>
              <Link
                href={localePath(locale, "/videos")}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t(locale, "nav.videos")}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, "/about")}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t(locale, "nav.about")}
              </Link>
            </li>
            <li>
              <a
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <YouTubeIcon className="size-4" />
                {t(locale, "footer.channel")}
              </a>
            </li>
          </ul>
        </div>

        <div className="text-sm">
          <h2 className="font-display text-base font-bold">
            {t(locale, "footer.language")} / {t(locale, "footer.theme")}
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <LanguageSwitch
              locale={locale}
              label={t(locale, "lang.switch")}
              targetLabel={t(locale, `lang.${otherLocale(locale)}`)}
              showLabel
            />
            <ThemeToggle label={t(locale, "theme.toggle")} showLabel />
          </div>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="section-shell flex flex-col items-start justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {t(locale, "site.name")}.{" "}
            {t(locale, "footer.rights")}
          </p>
          <p>{t(locale, "footer.made")}</p>
        </div>
      </div>
    </footer>
  );
}
