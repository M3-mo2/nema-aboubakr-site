import Image, { type ImageProps } from "next/image";
import { preferredThumbnail } from "@/lib/thumbs";
import { BLUR_DATA_URL } from "@/lib/blur";
import { cn } from "@/lib/utils";

type VideoThumbnailProps = Omit<ImageProps, "src" | "alt"> & {
  src?: string | null;
  alt: string;
};

/**
 * Renders a video thumbnail through the Next.js image optimizer. YouTube's
 * always-present `hqdefault.jpg` is used instead of `maxresdefault.jpg`, and a
 * tiny inline blur placeholder covers the gap before the optimized image
 * arrives. This is a server component on every page except the video facade,
 * where it is only part of the click-to-play player.
 */
export function VideoThumbnail({
  src,
  alt,
  className,
  fill,
  quality = 60,
  ...props
}: VideoThumbnailProps) {
  const source = preferredThumbnail(src);

  if (!source) {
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
      src={source}
      alt={alt}
      quality={quality}
      placeholder="blur"
      blurDataURL={BLUR_DATA_URL}
      className={className}
    />
  );
}
