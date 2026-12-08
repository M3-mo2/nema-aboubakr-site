"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { dir, otherLocale, t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface LanguageSwitchProps {
  locale: Locale;
  showLabel?: boolean;
  className?: string;
}

export function LanguageSwitch({
  locale,
  showLabel = false,
  className,
}: LanguageSwitchProps) {
  const pathname = usePathname();
  const router = useRouter();
  const target = otherLocale(locale);

  const switchLocale = React.useCallback(() => {
    const rest = (pathname || `/${locale}`).replace(/^\/(ar|en)(?=\/|$)/, "");
    const search = typeof window !== "undefined" ? window.location.search : "";
    const next = `/${target}${rest}` || `/${target}`;
    document.cookie = `NEMA_LOCALE=${target}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = target;
    document.documentElement.dir = dir(target);
    router.push(`${next}${search}`);
  }, [locale, pathname, router, target]);

  return (
    <button
      type="button"
      data-testid="language-switch"
      onClick={switchLocale}
      aria-label={`${t(locale, "lang.switch")}: ${t(locale, `lang.${target}`)}`}
      title={t(locale, "lang.switch")}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-2 rounded-full border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] px-3 text-sm font-medium text-foreground transition-[transform,background-color] duration-[220ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:bg-[color:var(--glass-highlight)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        !showLabel && "w-9 px-0",
        className,
      )}
    >
      <Languages className="size-4" aria-hidden="true" />
      {showLabel ? <span>{t(locale, `lang.${target}`)}</span> : null}
    </button>
  );
}
