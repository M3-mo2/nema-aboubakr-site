"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  locale: Locale;
  showLabel?: boolean;
  className?: string;
}

export function ThemeToggle({
  locale,
  showLabel = false,
  className,
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const label = t(locale, "theme.toggle");

  const toggle = () => {
    const isDark =
      resolvedTheme === "dark" ||
      (resolvedTheme == null &&
        document.documentElement.classList.contains("dark"));
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      aria-label={label}
      title={label}
      onClick={toggle}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border/80 bg-background/60 px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        !showLabel && "w-10 px-0",
        className,
      )}
    >
      <Sun className="hidden size-4 dark:block" aria-hidden="true" />
      <Moon className="size-4 dark:hidden" aria-hidden="true" />
      {showLabel ? <span>{label}</span> : null}
    </button>
  );
}
