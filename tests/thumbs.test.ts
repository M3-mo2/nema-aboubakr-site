import { describe, expect, it } from "vitest";
import { videoThumbnailCandidates } from "@/lib/thumbs";

describe("video thumbnail candidates", () => {
  it("returns no source for an empty thumbnail so a placeholder is rendered", () => {
    expect(videoThumbnailCandidates(undefined)).toEqual([]);
    expect(videoThumbnailCandidates("")).toEqual([]);
    expect(videoThumbnailCandidates("   ")).toEqual([]);
  });

  it("tries the original source before the guaranteed YouTube sizes", () => {
    const candidates = videoThumbnailCandidates(
      "https://i.ytimg.com/vi/abc_123/maxresdefault.jpg",
    );
    expect(candidates[0]).toBe(
      "https://i.ytimg.com/vi/abc_123/maxresdefault.jpg",
    );
    expect(candidates).toContain("https://i.ytimg.com/vi/abc_123/mqdefault.jpg");
    expect(candidates).toContain("https://i.ytimg.com/vi/abc_123/hqdefault.jpg");
  });

  it("does not duplicate the source when it is already a fallback size", () => {
    const candidates = videoThumbnailCandidates(
      "https://i.ytimg.com/vi/abc/mqdefault.jpg",
    );
    expect(candidates).toHaveLength(2);
    expect(new Set(candidates).size).toBe(candidates.length);
  });

  it("leaves non-YouTube sources untouched", () => {
    expect(videoThumbnailCandidates("https://example.com/a.jpg")).toEqual([
      "https://example.com/a.jpg",
    ]);
  });
});
