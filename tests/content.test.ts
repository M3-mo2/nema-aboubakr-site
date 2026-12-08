import { describe, expect, it } from "vitest";
import {
  comments,
  featuredVideos,
  filterByTheme,
  getVideo,
  latestVideos,
  normalizeArabic,
  relatedVideos,
  searchVideos,
  sortNewestFirst,
  themeList,
  videoMatchesTheme,
  videos,
} from "@/lib/content";

describe("content data", () => {
  it("loads all 79 videos from the channel export", () => {
    expect(videos).toHaveLength(79);
    expect(videos.every((video) => video.id && video.title)).toBe(true);
  });

  it("loads the real channel comments", () => {
    expect(comments).toHaveLength(11);
    expect(comments.every((comment) => comment.author && comment.text)).toBe(
      true,
    );
  });

  it("sorts videos newest first, with undated videos last", () => {
    const sorted = sortNewestFirst();
    const dated = sorted.filter((video) => video.published);
    for (let index = 1; index < dated.length; index += 1) {
      expect(dated[index - 1].published! >= dated[index].published!).toBe(true);
    }
    expect(sorted[0].published).toBe("2026-12-07");
    expect(sorted.at(-1)!.published).toBeNull();
    expect(sorted).toHaveLength(videos.length);
  });

  it("picks the three most-watched videos for the featured section", () => {
    const featured = featuredVideos();
    expect(featured).toHaveLength(3);
    expect(featured.map((video) => video.views)).toEqual([29313, 21062, 8097]);
    expect(featured[0].id).toBe("5UsuqpMzF70");
  });

  it("returns the 8 newest videos for the latest section", () => {
    const latest = latestVideos(8);
    expect(latest).toHaveLength(8);
    expect(latest[0].published).toBe("2026-12-07");
    expect(latest.every((video) => video.published)).toBe(true);
  });

  it("looks up a video and returns related videos without itself", () => {
    const video = getVideo("5UsuqpMzF70");
    expect(video?.title).toContain("الارز المكرمل");
    const related = relatedVideos("5UsuqpMzF70", 4);
    expect(related).toHaveLength(4);
    expect(related.some((item) => item.id === "5UsuqpMzF70")).toBe(false);
  });

  it("never exposes a fabricated view count", () => {
    const withoutViews = videos.filter((video) => video.views == null);
    expect(withoutViews.length).toBeGreaterThan(0);
    expect(withoutViews.every((video) => video.views === null)).toBe(true);
  });
});

describe("Arabic-aware search", () => {
  it("normalises alef, ya, ta marbuta and tashkeel", () => {
    expect(normalizeArabic("أحمد")).toBe(normalizeArabic("احمد"));
    expect(normalizeArabic("مكرّمَل")).toBe("مكرمل");
    expect(normalizeArabic("المكرَّم")).toBe("المكرم");
    expect(normalizeArabic("حلى")).toBe(normalizeArabic("حلي"));
    expect(normalizeArabic("حلوة")).toBe(normalizeArabic("حلوه"));
  });

  it("matches a search for مكرمل against titles with tashkeel", () => {
    const results = searchVideos("مكرمل");
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((video) => video.id === "5UsuqpMzF70")).toBe(true);
    expect(
      results.every((video) =>
        normalizeArabic(`${video.title} ${video.title_fallback}`).includes(
          "مكرمل",
        ),
      ),
    ).toBe(true);
  });

  it("matches a search for أحمد against titles written with احمد", () => {
    const seeds = [
      {
        ...videos[0],
        id: "seed",
        title: "وصفة احمد للطيبات",
        title_fallback: "Ahmed recipe",
      },
    ];
    expect(searchVideos("أحمد", seeds)).toHaveLength(1);
  });

  it("returns everything for an empty query", () => {
    expect(searchVideos("", videos)).toHaveLength(videos.length);
  });
});

describe("theme filter", () => {
  it("exposes every theme from the channel export", () => {
    expect(themeList()).toHaveLength(5);
    expect(themeList()).toContain("نظام الطيبات");
  });

  it("filters to matching videos for each theme", () => {
    for (const theme of themeList()) {
      const filtered = filterByTheme(theme, videos);
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.length).toBeLessThanOrEqual(videos.length);
      expect(filtered.every((video) => videoMatchesTheme(video, theme))).toBe(
        true,
      );
    }
  });

  it("returns every video when no theme is selected", () => {
    expect(filterByTheme("", videos)).toHaveLength(videos.length);
    expect(filterByTheme(null, videos)).toHaveLength(videos.length);
  });
});
