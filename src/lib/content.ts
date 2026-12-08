import channelData from "@/data/channel.json";
import commentsData from "@/data/comments.json";
import videosData from "@/data/videos.json";

export interface Channel {
  name: { ar: string; en: string };
  handle: string;
  channelId: string;
  url: string;
  subscribers: number;
  subscribersLabel: string;
  videoCount: number;
  joined: string;
  avatar: string;
  banner: string;
  descriptionAr: string;
  descriptionEn: string;
  themes: string[];
}

export interface Video {
  id: string;
  title: string;
  title_fallback: string;
  duration: string;
  published: string | null;
  views: number | null;
  thumbnail: string;
  url: string;
}

export interface Comment {
  author: string;
  likes: number;
  text: string;
}

export const channel = channelData as Channel;
export const videos = videosData as Video[];
export const comments = commentsData as Comment[];

/**
 * Newest first. Videos without a publish date keep their relative order and
 * sink below dated videos so the list is always deterministic.
 */
export function sortNewestFirst(list: readonly Video[] = videos): Video[] {
  return [...list].sort((a, b) => {
    if (a.published && b.published) return b.published.localeCompare(a.published);
    if (a.published) return -1;
    if (b.published) return 1;
    return 0;
  });
}

export function featuredVideos(
  list: readonly Video[] = videos,
  count = 3,
): Video[] {
  return [...list]
    .filter((video): video is Video & { views: number } => video.views != null)
    .sort((a, b) => b.views - a.views)
    .slice(0, count);
}

export function latestVideos(count = 8, list: readonly Video[] = videos): Video[] {
  return sortNewestFirst(list).slice(0, count);
}

export function getVideo(id: string): Video | undefined {
  return videos.find((video) => video.id === id);
}

export function videoTitle(video: Video, locale: "ar" | "en"): string {
  if (locale === "en" && video.title_fallback) return video.title_fallback;
  return video.title;
}

export function relatedVideos(id: string, count = 4): Video[] {
  return sortNewestFirst(videos.filter((video) => video.id !== id)).slice(0, count);
}

export function getCommentVideo(): Video | undefined {
  return featuredVideos(videos, 1)[0];
}

/**
 * Normalises Arabic text for search: strips tashkeel and tatweel, unifies
 * alef/ya/ta-marbuta variants, removes punctuation and lowercases Latin text.
 */
export function normalizeArabic(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/_/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

const THEME_KEYWORDS: Record<string, string[]> = {
  "نظام الطيبات": [
    "طيبات",
    "tayibat",
    "taybat",
    "tayyibat",
    "tayebat",
  ],
  "حلويات بدون فرن": [
    "حلى",
    "حلويات",
    "تحليه",
    "حلو",
    "dessert",
    "pudding",
    "sweet",
    "cake",
    "no oven",
  ],
  "بدون حليب ولا كريمة": [
    "حليب",
    "كريمه",
    "قشطه",
    "كريمي",
    "milk",
    "cream",
    "dairy",
  ],
  "أكل بيتي": [
    "بيتي",
    "بيت",
    "اكل",
    "home",
    "homemade",
    "comfort",
    "family",
    "lunch",
    "dinner",
  ],
  "وصفات شتوية": ["شتو", "شتاء", "دفء", "winter", "cozy", "warm"],
};

function titleText(video: Video): string {
  return normalizeArabic(`${video.title} ${video.title_fallback ?? ""}`);
}

export function videoMatchesTheme(video: Video, theme: string): boolean {
  if (!theme) return true;
  const haystack = titleText(video);
  const keywords = THEME_KEYWORDS[theme];
  if (!keywords) return haystack.includes(normalizeArabic(theme));
  return keywords.some((keyword) => haystack.includes(normalizeArabic(keyword)));
}

export function filterByTheme(
  theme: string | null | undefined,
  list: readonly Video[] = videos,
): Video[] {
  if (!theme) return [...list];
  return list.filter((video) => videoMatchesTheme(video, theme));
}

export function searchVideos(
  query: string,
  list: readonly Video[] = videos,
): Video[] {
  const needle = normalizeArabic(query);
  if (!needle) return [...list];
  return list.filter((video) => titleText(video).includes(needle));
}

export function themeList(): string[] {
  return channel.themes;
}
