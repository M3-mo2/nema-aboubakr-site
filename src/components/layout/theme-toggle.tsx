"use client";

import * as React from "react";
import { Moon, Sun } from "@/components/ui/icons";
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
  const label = t(locale, "theme.toggle");

  const toggle = () => {
    const root = document.documentElement;
    const next = root.classList.contains("dark") ? "light" : "dark";
    root.classList.toggle("dark", next === "dark");
    root.style.colorScheme = next;
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      /* storage can be unavailable in private modes */
    }
  };

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      aria-label={label}
      title={label}
      onClick={toggle}
      className={cn(
        "glass-pill inline-flex h-11 min-w-11 items-center justify-center gap-2 px-3 text-sm font-medium text-foreground transition-colors hover:bg-[color:var(--glass-highlight)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        !showLabel && "w-11 px-0",
        className,
      )}
    >
      <Sun className="hidden size-4 dark:block" aria-hidden="true" />
      <Moon className="size-4 dark:hidden" aria-hidden="true" />
      {showLabel ? <span>{label}</span> : null}
    </button>
  );
}
