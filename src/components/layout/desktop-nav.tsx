"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  label: string;
  href: string;
}

export function DesktopNav({
  nav,
  label,
}: {
  nav: NavItem[];
  label: string;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="hidden items-center gap-1 md:flex">
      {nav.map((item, index) => {
        const active =
          index === 0
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className={[
              "rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary/70",
              active
                ? "bg-secondary text-secondary-foreground"
                : "text-foreground/80",
            ].join(" ")}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
