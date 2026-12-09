import Image, { type ImageProps } from "next/image";
import { preferredThumbnail } from "@/lib/thumbs";
import { cn } from "@/lib/utils";

type VideoThumbnailProps = Omit<ImageProps, "src" | "alt"> & {
  src?: string | null;
  alt: string;
};

/**
 * Renders a video thumbnail through the Next.js image optimizer. YouTube's
 * always-present `hqdefault.jpg` is used instead of `maxresdefault.jpg`. The
 * parent reserves the aspect ratio, so no blur placeholder is needed: the
 * inline SVG blur Next generates for `placeholder="blur"` cost ~500 ms of
 * layout/paint under 4x CPU throttling on the home route.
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
      className={className}
    />
  );
}
