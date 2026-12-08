import type { Video } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { VideoCard } from "@/components/video/video-card";

interface VideoGridProps {
  videos: Video[];
  locale: Locale;
  columns?: 3 | 4;
  priorityCount?: number;
  className?: string;
}

export function VideoGrid({
  videos,
  locale,
  columns = 4,
  priorityCount = 0,
  className,
}: VideoGridProps) {
  return (
    <div
      className={cn(
        "grid gap-5 sm:grid-cols-2",
        columns === 4 ? "lg:grid-cols-3 xl:grid-cols-4" : "lg:grid-cols-3",
        className,
      )}
    >
      {videos.map((video, index) => (
        <VideoCard
          key={video.id}
          video={video}
          locale={locale}
          priority={index < priorityCount}
        />
      ))}
    </div>
  );
}
