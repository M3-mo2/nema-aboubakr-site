"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "@/components/ui/icons";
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

export function SiteHeader({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const panel = menuRef.current;
    if (!panel) return;

    const focusable = () =>
      Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

    focusable()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const isActive = (path: string) => {
    const href = localePath(locale, path);
    if (!path) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      data-testid="site-header"
      className={cn(
        "glass sticky top-0 z-50 border-x-0 border-t-0 border-b transition-[height] duration-300 ease-out",
        scrolled ? "h-[52px]" : "h-16",
      )}
    >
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
            className="size-9 rounded-full border border-border object-cover"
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
                "rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary/70",
                isActive(item.path)
                  ? "bg-secondary text-secondary-foreground"
                  : "text-foreground/80",
              )}
            >
              {t(locale, item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <LanguageSwitch locale={locale} />
          <ThemeToggle locale={locale} />
          <Button
            asChild
            size="sm"
            className="hidden sm:inline-flex"
          >
            <a
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <YouTubeIcon />
              {t(locale, "nav.subscribe")}
            </a>
          </Button>
          <button
            ref={toggleRef}
            type="button"
            data-testid="mobile-menu-toggle"
            className="inline-flex size-11 items-center justify-center rounded-full border border-border/80 bg-background/60 text-foreground md:hidden"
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
          ref={menuRef}
          data-testid="mobile-nav"
          className="absolute inset-x-0 top-full border-t border-border/70 bg-background shadow-warm md:hidden"
        >
          <nav
            aria-label={t(locale, "nav.menu")}
            className="section-shell flex flex-col gap-1 py-4"
          >
            {NAV.map((item) => (
              <Link
                key={item.key}
                href={localePath(locale, item.path)}
                aria-current={isActive(item.path) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-xl px-4 py-3 text-base font-medium",
                  isActive(item.path)
                    ? "bg-secondary text-secondary-foreground"
                    : "text-foreground hover:bg-secondary/60",
                )}
              >
                {t(locale, item.key)}
              </Link>
            ))}
            <a
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-base font-medium text-primary-foreground"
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
