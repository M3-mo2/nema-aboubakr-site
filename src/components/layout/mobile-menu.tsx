"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "@/components/ui/icons";
import { YouTubeIcon } from "@/components/ui/youtube-icon";

interface NavItem {
  label: string;
  href: string;
}

interface MobileMenuProps {
  nav: NavItem[];
  menuLabel: string;
  closeLabel: string;
  subscribeLabel: string;
  channelUrl: string;
}

function isActive(pathname: string, href: string, home: boolean): boolean {
  if (home) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileMenu({
  nav,
  menuLabel,
  closeLabel,
  subscribeLabel,
  channelUrl,
}: MobileMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);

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

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        data-testid="mobile-menu-toggle"
        className="inline-flex size-11 items-center justify-center rounded-full border border-border/80 bg-background/60 text-foreground md:hidden"
        aria-label={open ? closeLabel : menuLabel}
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

      {open ? (
        <div
          id="mobile-nav"
          ref={menuRef}
          data-testid="mobile-nav"
          className="absolute inset-x-0 top-full border-t border-border/70 bg-background shadow-warm md:hidden"
        >
          <nav aria-label={menuLabel} className="section-shell flex flex-col gap-1 py-4">
            {nav.map((item, index) => {
              const active = isActive(pathname, item.href, index === 0);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={[
                    "rounded-xl px-4 py-3 text-base font-medium",
                    active
                      ? "bg-secondary text-secondary-foreground"
                      : "text-foreground hover:bg-secondary/60",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href={channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-base font-medium text-primary-foreground"
            >
              <YouTubeIcon className="size-5" />
              {subscribeLabel}
            </a>
          </nav>
        </div>
      ) : null}
    </>
  );
}
