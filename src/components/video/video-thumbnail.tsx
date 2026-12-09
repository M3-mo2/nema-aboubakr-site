"use client";

import * as React from "react";
import Image, { type ImageProps } from "next/image";
import { videoThumbnailCandidates } from "@/lib/thumbs";
import { cn } from "@/lib/utils";

type VideoThumbnailProps = Omit<ImageProps, "src" | "alt"> & {
  src?: string | null;
  alt: string;
};

/**
 * Renders a video thumbnail and degrades gracefully instead of leaving a
 * broken `src` request behind. An empty/missing thumbnail renders the
 * placeholder immediately; a source that fails to load falls through the
 * candidate list before settling on the same placeholder.
 */
export function VideoThumbnail({
  src,
  alt,
  className,
  fill,
  ...props
}: VideoThumbnailProps) {
  const candidates = React.useMemo(
    () => videoThumbnailCandidates(src),
    [src],
  );
  const [index, setIndex] = React.useState(0);

  if (candidates.length === 0 || index >= candidates.length) {
    return (
      <span
        data-testid="thumbnail-placeholder"
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-secondary via-muted to-primary/20 text-primary",
          fill && "absolute inset-0",
          className,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-8 opacity-70"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M8 5.5v13a1 1 0 0 0 1.53.85l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5Z" />
        </svg>
      </span>
    );
  }

  return (
    <Image
      {...props}
      fill={fill}
      src={candidates[index]}
      alt={alt}
      className={className}
      onError={() => setIndex((value) => value + 1)}
    />
  );
}
