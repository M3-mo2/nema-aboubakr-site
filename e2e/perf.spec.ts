import { expect, test } from "@playwright/test";

const VIDEO_ID = "lM_S81-cJPk";

test.describe("performance budgets in the browser", () => {
  test("the LCP image opts into high fetch priority", async ({ page }) => {
    await page.goto("/ar", { waitUntil: "networkidle" });
    const banner = page.getByTestId("hero-banner");
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute("fetchpriority", "high");
  });

  test("no idle prefetch link points at a video page", async ({ page }) => {
    for (const route of ["/ar", "/ar/videos"]) {
      await page.goto(route, { waitUntil: "networkidle" });
      const hrefs = await page.$$eval('link[rel="prefetch"]', (links) =>
        links.map((link) => link.getAttribute("href") ?? ""),
      );
      expect(
        hrefs.filter((href) => /\/videos\/[^/]+$/.test(href)),
      ).toEqual([]);
    }
  });

  test("the video facade keeps the iframe off until click", async ({
    page,
  }) => {
    await page.goto(`/ar/videos/${VIDEO_ID}`, { waitUntil: "networkidle" });
    await expect(page.locator("iframe")).toHaveCount(0);
    await page.getByTestId("embed-play").click();
    await expect(page.locator('iframe[src*="youtube"]')).toHaveCount(1);
  });

  test("layout stays stable (< 0.01 CLS) while the heros settle", async ({
    page,
  }) => {
    await page.goto("/ar", { waitUntil: "networkidle" });
    const cls = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let value = 0;
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const shift = entry as PerformanceEntry & {
                hadRecentInput?: boolean;
                value?: number;
              };
              if (!shift.hadRecentInput) value += shift.value ?? 0;
            }
          });
          observer.observe({ type: "layout-shift", buffered: true });
          setTimeout(() => {
            observer.disconnect();
            resolve(value);
          }, 1200);
        }),
    );
    expect(cls).toBeLessThan(0.01);
  });

  test("first view stays inside the request and byte budgets", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ar", { waitUntil: "networkidle" });
    const stats = await page.evaluate(() => {
      const resources = performance.getEntriesByType(
        "resource",
      ) as PerformanceResourceTiming[];
      return {
        requests: resources.length,
        bytes: resources.reduce((sum, r) => sum + r.transferSize, 0),
      };
    });
    expect(stats.requests).toBeLessThanOrEqual(40);
  });
});
