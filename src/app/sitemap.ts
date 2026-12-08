import type { MetadataRoute } from "next";
import { videos } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";
import { locales } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPaths = ["", "/videos", "/about"];
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: now,
        changeFrequency: path === "" ? "daily" : "weekly",
        priority: path === "" ? 1 : 0.8,
        alternates: {
          languages: {
            ar: `${SITE_URL}/ar${path}`,
            en: `${SITE_URL}/en${path}`,
          },
        },
      });
    }
  }

  for (const video of videos) {
    for (const locale of locales) {
      entries.push({
        url: `${SITE_URL}/${locale}/videos/${video.id}`,
        lastModified: video.published ? new Date(video.published) : now,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: {
            ar: `${SITE_URL}/ar/videos/${video.id}`,
            en: `${SITE_URL}/en/videos/${video.id}`,
          },
        },
      });
    }
  }

  return entries;
}
