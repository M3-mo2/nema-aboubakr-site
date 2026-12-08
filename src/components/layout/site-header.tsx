"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { YouTubeIcon } from "@/components/ui/youtube-icon";
import channelData from "@/data/channel.json";
import { localePath, t, type Locale, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const channel = channelData;

const NAV: { key: MessageKey; path: string }[] = [
  { key: "nav.home", path: "" },
  { key: "nav.videos", path: "/videos" },
  { key: "nav.about", path: "/about" },
];

const controlPill =
  "inline-flex h-9 items-center justify-center gap-2 rounded-full border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] text-sm font-medium text-foreground transition-[transform,background-color] duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:bg-[color:var(--glass-highlight)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function SiteHeader({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (path: string) => {
    const href = localePath(locale, path);
    if (!path) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      data-testid="site-header"
      className={cn(
        "glass-strong sticky top-3 z-50 mx-3 rounded-[999px] transition-[height,box-shadow] duration-[400ms] ease-[cubic-bezier(.2,.8,.2,1)] md:top-0 md:mx-0 md:rounded-none",
        scrolled ? "h-[52px] shadow-lift" : "h-16",
      )}
    >
      <div className="section-shell flex h-full items-center justify-between gap-3">
        <Link
          href={localePath(locale)}
          className="inline-flex h-9 items-center gap-2.5 rounded-full ps-1 pe-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Image
            src={channel.avatar}
            alt=""
            width={38}
            height={38}
            className="size-8 rounded-full border border-[color:var(--glass-border)] object-cover"
          />
          <span className="font-display text-lg font-bold leading-none text-foreground">
            {t(locale, "site.name")}
          </span>
        </Link>

        <nav
          aria-label={t(locale, "nav.menu")}
          className="hidden items-center gap-1 md:flex"
        >
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={localePath(locale, item.path)}
              aria-current={isActive(item.path) ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center rounded-full px-4 text-sm font-medium transition-[background-color,transform] duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5",
                isActive(item.path)
                  ? "bg-[color:var(--glass-highlight)] text-foreground ring-1 ring-[color:var(--glass-border)]"
                  : "text-foreground/80 hover:bg-[color:var(--glass-bg)]",
              )}
            >
              {t(locale, item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <LanguageSwitch locale={locale} />
          <ThemeToggle locale={locale} />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <a href={channel.url} target="_blank" rel="noopener noreferrer">
              <YouTubeIcon />
              {t(locale, "nav.subscribe")}
            </a>
          </Button>
          <button
            type="button"
            className={cn(controlPill, "w-9 px-0 md:hidden")}
            aria-label={t(locale, open ? "nav.close" : "nav.menu")}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className="absolute inset-x-0 top-full mt-2 rounded-3xl border border-[color:var(--glass-border)] bg-[color:var(--glass-strong-bg)] p-2 shadow-glass md:hidden"
        >
          <nav
            aria-label={t(locale, "nav.menu")}
            className="flex flex-col gap-1"
          >
            {NAV.map((item) => (
              <Link
                key={item.key}
                href={localePath(locale, item.path)}
                aria-current={isActive(item.path) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-2xl px-4 py-3 text-base font-medium transition-colors",
                  isActive(item.path)
                    ? "bg-[color:var(--glass-highlight)] text-foreground"
                    : "text-foreground hover:bg-[color:var(--glass-bg)]",
                )}
              >
                {t(locale, item.key)}
              </Link>
            ))}
            <a
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-3 text-base font-medium text-primary-foreground"
            >
              <YouTubeIcon className="size-5" />
              {t(locale, "nav.subscribe")}
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
