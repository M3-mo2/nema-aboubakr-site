import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDuration,
  formatLikes,
  formatNumber,
  formatViews,
} from "@/lib/format";

describe("format helpers", () => {
  it("formats numbers with grouping", () => {
    expect(formatNumber(29313)).toBe("29,313");
    expect(formatNumber(0)).toBe("0");
  });

  it("formats views with the locale label", () => {
    expect(formatViews(29313, "ar")).toBe("29,313 مشاهدة");
    expect(formatViews(29313, "en")).toBe("29,313 views");
  });

  it("formats likes", () => {
    expect(formatLikes(21, "ar")).toBe("21 إعجاب");
    expect(formatLikes(21, "en")).toBe("21 likes");
  });

  it("keeps valid durations and expands long ones", () => {
    expect(formatDuration("9:02")).toBe("9:02");
    expect(formatDuration("0:45")).toBe("0:45");
    expect(formatDuration("65:03")).toBe("1:05:03");
    expect(formatDuration(" 8:14 ")).toBe("8:14");
  });

  it("formats dates and handles missing ones", () => {
    expect(formatDate("2026-12-07", "en")).toContain("2026");
    expect(formatDate("2026-12-07", "en")).toContain("December");
    expect(formatDate(null, "ar")).toBe("");
  });
});
