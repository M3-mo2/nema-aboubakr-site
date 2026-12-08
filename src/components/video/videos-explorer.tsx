"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import {
  channel,
  filterByTheme,
  searchVideos,
  type Video,
} from "@/lib/content";
import { themeMessageKey, t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { VideoCard } from "@/components/video/video-card";

const PAGE_SIZE = 24;

interface VideosExplorerProps {
  videos: Video[];
  locale: Locale;
  initialTheme?: string;
}

export function VideosExplorer({
  videos,
  locale,
  initialTheme = "",
}: VideosExplorerProps) {
  const themes = channel.themes;
  const [query, setQuery] = React.useState("");
  const [theme, setTheme] = React.useState(
    themes.includes(initialTheme) ? initialTheme : "",
  );
  const [visible, setVisible] = React.useState(PAGE_SIZE);

  const updateQuery = (value: string) => {
    setQuery(value);
    setVisible(PAGE_SIZE);
  };

  const updateTheme = (value: string) => {
    setTheme(value);
    setVisible(PAGE_SIZE);
  };

  const filtered = React.useMemo(() => {
    const byTheme = filterByTheme(theme, videos);
    return searchVideos(query, byTheme);
  }, [query, theme, videos]);

  const shown = filtered.slice(0, visible);
  const hasFilters = query.length > 0 || theme.length > 0;
  const channelSearch = `${channel.url}/search?query=${encodeURIComponent(
    query || theme || "",
  )}`;

  return (
    <div>
      <div className="rounded-[28px] border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] p-4 shadow-glass sm:p-6">
        <div className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="video-search"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              {t(locale, "videos.search.label")}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="video-search"
                data-testid="video-search"
                type="search"
                value={query}
                onChange={(event) => updateQuery(event.target.value)}
                placeholder={t(locale, "videos.search.placeholder")}
                className="h-12 w-full rounded-full border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] ps-11 pe-11 text-base text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => updateQuery("")}
                  aria-label={t(locale, "videos.search.clear")}
                  className="absolute end-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-foreground">
              {t(locale, "videos.filter.label")}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateTheme("")}
                aria-pressed={theme === ""}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                  theme === ""
                    ? "border-saffron bg-[color:var(--glass-highlight)] text-foreground ring-1 ring-saffron/40"
                    : "border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] text-foreground hover:bg-[color:var(--glass-highlight)]",
                )}
              >
                {t(locale, "videos.filter.all")}
              </button>
              {themes.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => updateTheme(item)}
                  aria-pressed={theme === item}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                    theme === item
                      ? "border-saffron bg-[color:var(--glass-highlight)] text-foreground ring-1 ring-saffron/40"
                      : "border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] text-foreground hover:bg-[color:var(--glass-highlight)]",
                  )}
                >
                  {t(locale, themeMessageKey(item))}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--glass-border)] pt-4">
            <p
              data-testid="result-count"
              data-count={filtered.length}
              aria-live="polite"
              className="text-sm font-medium text-muted-foreground"
            >
              {t(locale, "videos.results", { count: filtered.length })}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setTheme("");
                  setVisible(PAGE_SIZE);
                }}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {t(locale, "videos.clear")}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-[28px] border border-dashed border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] p-10 text-center">
          <h2 className="font-display text-2xl font-bold">
            {t(locale, "videos.empty.title")}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {t(locale, "videos.empty.body")}
          </p>
          <a
            href={channelSearch}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            {t(locale, "videos.empty.link")}
          </a>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((video) => (
              <VideoCard key={video.id} video={video} locale={locale} />
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <p className="text-sm text-muted-foreground">
              {t(locale, "videos.showing", {
                shown: shown.length,
                total: filtered.length,
              })}
            </p>
            {visible < filtered.length ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setVisible((value) => value + PAGE_SIZE)}
              >
                {t(locale, "videos.loadMore")}
              </Button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
