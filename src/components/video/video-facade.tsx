"use client";

import * as React from "react";
import { Play } from "@/components/ui/icons";
import { videoTitle, type Video } from "@/lib/video";
import { t, type Locale } from "@/lib/i18n";
import { VideoThumbnail } from "@/components/video/video-thumbnail";

interface VideoFacadeProps {
  video: Video;
  locale: Locale;
}

export function VideoFacade({ video, locale }: VideoFacadeProps) {
  const [active, setActive] = React.useState(false);
  const title = videoTitle(video, locale);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-black shadow-lift">
      {active ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <>
          <VideoThumbnail
            src={video.thumbnail}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
            quality={60}
            fetchPriority="high"
            priority
            className="object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/10"
            aria-hidden="true"
          />
          <button
            type="button"
            data-testid="embed-play"
            onClick={() => setActive(true)}
            aria-label={`${t(locale, "video.play")}: ${title}`}
            className="group absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <span className="inline-flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-warm transition-transform duration-300 group-hover:scale-110">
              <Play className="size-8 rtl:-scale-x-100" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-black/60 px-4 py-1.5 text-sm font-medium">
              {t(locale, "video.play")}
            </span>
          </button>
        </>
      )}
    </div>
  );
}
