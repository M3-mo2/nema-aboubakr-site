import { describe, expect, it } from "vitest";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import {
  dir,
  isLocale,
  localePath,
  otherLocale,
  t,
  themeMessageKey,
} from "@/lib/i18n";

describe("i18n dictionaries", () => {
  it("has exactly the same keys in ar and en", () => {
    const arKeys = Object.keys(ar).sort();
    const enKeys = Object.keys(en).sort();
    expect(enKeys).toEqual(arKeys);
  });

  it("has no empty strings in either language", () => {
    for (const dictionary of [ar, en]) {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(value.trim(), key).not.toBe("");
      }
    }
  });

  it("interpolates placeholders", () => {
    expect(t("ar", "videos.results", { count: 12 })).toBe("12 نتيجة");
    expect(t("en", "videos.results", { count: 12 })).toBe("12 results");
    expect(t("en", "meta.video.title", { title: "Test" })).toContain("Test");
  });

  it("routes locales with the right direction and paths", () => {
    expect(dir("ar")).toBe("rtl");
    expect(dir("en")).toBe("ltr");
    expect(otherLocale("ar")).toBe("en");
    expect(otherLocale("en")).toBe("ar");
    expect(isLocale("ar")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(localePath("ar", "/videos")).toBe("/ar/videos");
    expect(localePath("en", "")).toBe("/en");
  });

  it("maps every channel theme to a translated label", () => {
    expect(themeMessageKey("نظام الطيبات")).toBe("themes.tayibat");
    expect(themeMessageKey("وصفات شتوية")).toBe("themes.winter");
    expect(ar["themes.tayibat"]).toBe("نظام الطيبات");
    expect(en["themes.tayibat"]).toBe("Tayyibat system");
  });
});
