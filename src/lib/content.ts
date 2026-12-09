import channelData from "@/data/channel.json";
import commentsData from "@/data/comments.json";
import videosData from "@/data/videos.json";
import {
  featuredVideos as featuredVideosOf,
  filterByTheme as filterByThemeOf,
  latestVideos as latestVideosOf,
  relatedVideos as relatedVideosOf,
  searchVideos as searchVideosOf,
  sortNewestFirst as sortNewestFirstOf,
  videoMatchesTheme,
  normalizeArabic,
  videoTitle,
  type Channel,
  type Comment,
  type Video,
} from "@/lib/video";

export type { Channel, Comment, Video };

export const channel = channelData as Channel;
export const videos = videosData as Video[];
export const comments = commentsData as Comment[];

export function sortNewestFirst(list: readonly Video[] = videos): Video[] {
  return sortNewestFirstOf(list);
}

export function featuredVideos(
  list: readonly Video[] = videos,
  count = 3,
): Video[] {
  return featuredVideosOf(list, count);
}

export function latestVideos(count = 8, list: readonly Video[] = videos): Video[] {
  return latestVideosOf(count, list);
}

export function getVideo(id: string): Video | undefined {
  return videos.find((video) => video.id === id);
}

export function relatedVideos(id: string, count = 4): Video[] {
  return relatedVideosOf(id, count, videos);
}

export function getCommentVideo(): Video | undefined {
  return featuredVideos(videos, 1)[0];
}

export function filterByTheme(
  theme: string | null | undefined,
  list: readonly Video[] = videos,
): Video[] {
  return filterByThemeOf(theme, list);
}

export function searchVideos(
  query: string,
  list: readonly Video[] = videos,
): Video[] {
  return searchVideosOf(query, list);
}

export function themeList(): string[] {
  return channel.themes;
}

export { normalizeArabic, videoMatchesTheme, videoTitle };
