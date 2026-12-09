import Image from "next/image";
import Link from "next/link";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import channelData from "@/data/channel.json";
import { localePath, otherLocale, t, type Locale, type MessageKey } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { DesktopNav } from "@/components/layout/desktop-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { HeaderScroll } from "@/components/layout/header-scroll";

const channel = channelData;

const NAV: { key: MessageKey; path: string }[] = [
  { key: "nav.home", path: "" },
  { key: "nav.videos", path: "/videos" },
  { key: "nav.about", path: "/about" },
];

export function SiteHeader({ locale }: { locale: Locale }) {
  const target = otherLocale(locale);
  const nav = NAV.map((item) => ({
    label: t(locale, item.key),
    href: localePath(locale, item.path),
  }));

  return (
    <header
      data-testid="site-header"
      className="glass sticky top-0 z-50 border-x-0 border-t-0 border-b transition-[height] duration-300 ease-out h-16"
    >
      <HeaderScroll />
      <div className="section-shell flex h-full items-center justify-between gap-3">
        <Link
          href={localePath(locale)}
          className="flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Image
            src={channel.avatar}
            alt=""
            width={38}
            height={38}
            sizes="44px"
            quality={60}
            className="size-9 rounded-full border border-border object-cover"
          />
          <span className="font-display text-lg font-bold leading-none text-foreground">
            {t(locale, "site.name")}
          </span>
        </Link>

        <DesktopNav nav={nav} label={t(locale, "nav.menu")} />

        <div className="flex items-center gap-1.5">
          <LanguageSwitch
            locale={locale}
            label={`${t(locale, "lang.switch")}: ${t(locale, `lang.${target}`)}`}
            targetLabel={t(locale, `lang.${target}`)}
          />
          <ThemeToggle label={t(locale, "theme.toggle")} />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <a href={channel.url} target="_blank" rel="noopener noreferrer">
              <YouTubeIcon />
              {t(locale, "nav.subscribe")}
            </a>
          </Button>
          <MobileMenu
            nav={nav}
            menuLabel={t(locale, "nav.menu")}
            closeLabel={t(locale, "nav.close")}
            subscribeLabel={t(locale, "nav.subscribe")}
            channelUrl={channel.url}
          />
        </div>
      </div>
    </header>
  );
}
