import fs from "node:fs";
import path from "node:path";
import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";

const videos = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "src/data/videos.json"), "utf8"),
) as { id: string; title: string; views: number | null }[];

const VIDEO_ID = videos[0].id;
const NO_VIEWS_VIDEO = videos.find(
  (video) => video.views == null && video.title.length >= 60,
)!;

const STATIC_ROUTES = [
  "/ar",
  "/en",
  "/ar/videos",
  "/en/videos",
  "/ar/about",
  "/en/about",
];

const ALL_ROUTES = [...STATIC_ROUTES, `/ar/videos/${VIDEO_ID}`, `/en/videos/${VIDEO_ID}`];

function watchConsole(page: Page): string[] {
  const messages: string[] = [];
  const push = (message: ConsoleMessage) => {
    if (message.type() === "error" || message.type() === "warning") {
      messages.push(`${message.type()}: ${message.text()}`);
    }
  };
  page.on("console", push);
  page.on("pageerror", (error) => messages.push(`pageerror: ${error.message}`));
  return messages;
}

async function loadAllLazyImages(page: Page) {
  await page.evaluate(async () => {
    const wait = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));
    // Sections use `content-visibility: auto`, so the document keeps growing
    // as it is scrolled. Walk to the bottom until the height stabilises.
    let previous = -1;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      window.scrollTo(0, document.body.scrollHeight);
      await wait(60);
      const height = document.body.scrollHeight;
      if (height === previous && attempt > 2) break;
      previous = height;
    }
    window.scrollTo(0, 0);
  });
  let pending: { src: string | null; complete: boolean; naturalWidth: number }[] =
    [];
  const deadline = Date.now() + 20_000;
  do {
    pending = await page.evaluate(() =>
      Array.from(document.images)
        .filter((image) => image.naturalWidth === 0)
        .map((image) => ({
          src: image.getAttribute("src"),
          complete: image.complete,
          naturalWidth: image.naturalWidth,
        })),
    );
    if (pending.length === 0) return;
    await page.waitForTimeout(250);
  } while (Date.now() < deadline);

  expect(pending, JSON.stringify(pending)).toEqual([]);
}

test.describe("routes, console and semantics", () => {
  for (const route of ALL_ROUTES) {
    test(`${route} is healthy`, async ({ page }) => {
      const messages = watchConsole(page);
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);

      const h1s = page.getByRole("heading", { level: 1 });
      await expect(h1s).toHaveCount(1);
      await expect(h1s).toBeVisible();
      expect(messages).toEqual([]);

      const html = page.locator("html");
      const locale = route.startsWith("/en") ? "en" : "ar";
      await expect(html).toHaveAttribute("lang", locale);
      await expect(html).toHaveAttribute(
        "dir",
        locale === "ar" ? "rtl" : "ltr",
      );

      const alternates = page.locator('link[rel="alternate"][hreflang]');
      expect(await alternates.count()).toBeGreaterThanOrEqual(3);
    });
  }

  test("unknown video renders the locale not-found page", async ({
    page,
    request,
  }) => {
    const response = await request.get("/ar/videos/does-not-exist", {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(404);

    await page.goto("/ar/videos/does-not-exist");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "الصفحة مش موجودة",
    );
  });

  test("heading order never skips and never repeats an h1", async ({ page }) => {
    for (const route of STATIC_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const levels = await page.evaluate(() =>
        Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).map(
          (heading) => Number(heading.tagName.slice(1)),
        ),
      );
      expect(levels.filter((level) => level === 1)).toHaveLength(1);
      for (let index = 1; index < levels.length; index += 1) {
        expect(levels[index] - levels[index - 1]).toBeLessThanOrEqual(1);
      }
    }
  });

  test("sitemap lists every locale route and video page", async ({
    request,
  }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    const xml = await response.text();
    const locations = xml.match(/<loc>/g) ?? [];
    expect(locations.length).toBeGreaterThan(100);
    expect(xml).toContain("/ar/videos/");
    expect(xml).toContain("/en/videos/");
    expect(xml).toContain("/ar/about");
    expect(xml).toContain("/en/about");

    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain("/sitemap.xml");
  });

  test("home, about and video pages expose valid structured data", async ({
    page,
  }) => {
    const expected: Record<string, string> = {
      "/ar": "Person",
      "/ar/about": "Person",
      [`/ar/videos/${VIDEO_ID}`]: "VideoObject",
    };

    for (const [route, type] of Object.entries(expected)) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const blocks = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll('script[type="application/ld+json"]'),
        ).map((element) => JSON.parse(element.textContent ?? "{}")),
      );
      expect(blocks.some((block) => block["@type"] === type)).toBe(true);
    }

    await page.goto(`/ar/videos/${VIDEO_ID}`, {
      waitUntil: "domcontentloaded",
    });
    const videoObject = await page.evaluate(() => {
      const block = Array.from(
        document.querySelectorAll('script[type="application/ld+json"]'),
      )
        .map((element) => JSON.parse(element.textContent ?? "{}"))
        .find((value) => value["@type"] === "VideoObject");
      return block ?? null;
    });
    expect(videoObject).toBeTruthy();
    for (const key of [
      "name",
      "description",
      "thumbnailUrl",
      "uploadDate",
      "duration",
      "embedUrl",
    ]) {
      expect(videoObject[key]).toBeTruthy();
    }
  });
});

test.describe("images and accessibility", () => {
  test("every image is loaded and has an explicit alt decision", async ({
    page,
  }) => {
    for (const route of ["/ar", "/ar/videos"]) {
      await page.goto(route, { waitUntil: "networkidle" });
      await loadAllLazyImages(page);

      const audit = await page.evaluate(() =>
        Array.from(document.images).map((image) => ({
          src: image.getAttribute("src"),
          hasAlt: image.hasAttribute("alt"),
          naturalWidth: image.naturalWidth,
          currentSrc: image.currentSrc,
        })),
      );
      expect(audit.length).toBeGreaterThan(0);
      for (const image of audit) {
        expect(image.hasAlt).toBe(true);
        expect(image.src).not.toBe("");
        expect(image.currentSrc).not.toBe("");
        expect(image.naturalWidth).toBeGreaterThan(0);
      }
    }
  });

  test("video cards label the link, not the decorative thumbnail", async ({
    page,
  }) => {
    await page.goto("/ar/videos", { waitUntil: "networkidle" });
    const cards = page.getByTestId("video-card");
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);

    for (let index = 0; index < Math.min(count, 8); index += 1) {
      const card = cards.nth(index);
      const linkName = await card.locator("a").first().evaluate((element) => {
        const labelled = element.getAttribute("aria-label")?.trim();
        if (labelled) return labelled;
        return (element.textContent ?? "").trim();
      });
      expect(linkName.length).toBeGreaterThan(3);

      const image = card.locator("img").first();
      if ((await image.count()) > 0) {
        await expect(image).toHaveAttribute("alt", "");
      }
    }
  });

  test("icon-only controls are at least 44 by 44", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ar", { waitUntil: "networkidle" });

    for (const testId of [
      "theme-toggle",
      "language-switch",
      "mobile-menu-toggle",
    ]) {
      const box = await page.getByTestId(testId).first().boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }

    await page.goto("/ar/videos", { waitUntil: "networkidle" });
    await page.getByTestId("video-search").fill("بيتزا");
    const clear = await page.getByTestId("video-search-clear").boundingBox();
    expect(clear).not.toBeNull();
    expect(clear!.width).toBeGreaterThanOrEqual(44);
    expect(clear!.height).toBeGreaterThanOrEqual(44);

    await page.goto(`/ar/videos/${VIDEO_ID}`, { waitUntil: "networkidle" });
    const back = await page.getByTestId("video-back").boundingBox();
    expect(back).not.toBeNull();
    expect(back!.height).toBeGreaterThanOrEqual(44);
  });

  test("mobile menu traps focus and Escape returns to the trigger", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ar", { waitUntil: "networkidle" });

    const toggle = page.getByTestId("mobile-menu-toggle");
    await toggle.click();
    const menu = page.getByTestId("mobile-nav");
    await expect(menu).toBeVisible();

    await expect
      .poll(() =>
        page.evaluate(() => {
          const active = document.activeElement;
          const panel = document.querySelector('[data-testid="mobile-nav"]');
          return Boolean(active && panel && panel.contains(active));
        }),
      )
      .toBe(true);

    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(toggle).toBeFocused();
  });
});

test.describe("video facade", () => {
  test("loads the iframe only on click without autoplay", async ({ page }) => {
    await page.goto(`/ar/videos/${VIDEO_ID}`, { waitUntil: "networkidle" });
    await expect(page.locator("iframe")).toHaveCount(0);

    await page.getByTestId("embed-play").click();
    const iframe = page.locator("iframe");
    await expect(iframe).toBeVisible();
    await expect(iframe).toHaveAttribute("title", /.+/);
    expect(await iframe.getAttribute("allowfullscreen")).not.toBeNull();

    const src = (await iframe.getAttribute("src")) ?? "";
    expect(src).toContain("youtube");
    expect(src).not.toContain("autoplay=1");
  });
});

test.describe("videos search", () => {
  test("handles empty, short, normalised and quoted queries", async ({
    page,
  }) => {
    await page.goto("/ar/videos", { waitUntil: "networkidle" });
    const input = page.getByTestId("video-search");
    const count = page.getByTestId("result-count");
    const cards = page.getByTestId("video-card");
    const total = Number(await count.getAttribute("data-count"));
    expect(total).toBeGreaterThan(0);

    const readCount = async () => Number(await count.getAttribute("data-count"));
    const expectCardsMatch = async () => {
      const value = await readCount();
      await expect(cards).toHaveCount(Math.min(value, 24));
    };

    await input.fill("ب");
    expect(await readCount()).toBeGreaterThan(0);
    await expectCardsMatch();

    await input.fill("مكرّمَل");
    const withTashkeel = await readCount();
    expect(withTashkeel).toBeGreaterThan(0);
    await expectCardsMatch();

    await input.fill("مكرمل");
    expect(await readCount()).toBe(withTashkeel);

    await input.fill("بيتزا'");
    expect(await readCount()).toBeGreaterThanOrEqual(0);
    await expectCardsMatch();

    await input.fill("zzzz-no-such-recipe");
    expect(await readCount()).toBe(0);
    await expect(cards).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "مفيش نتائج مطابقة" }),
    ).toBeVisible();

    await page.getByTestId("video-search-clear").click();
    expect(await readCount()).toBe(total);
  });
});

test.describe("responsive layout", () => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`no horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ["/ar", "/ar/videos"]) {
        await page.goto(route, { waitUntil: "networkidle" });
        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(metrics.scrollWidth).toBeLessThanOrEqual(
          metrics.clientWidth + 1,
        );
      }
    });
  }

  test("long titles and videos without views do not break the layout", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/ar/videos/${NO_VIEWS_VIDEO.id}`, {
      waitUntil: "networkidle",
    });
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible();
    expect((await h1.textContent())?.length ?? 0).toBeGreaterThanOrEqual(60);

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
  });

  test("renders on a slow 3G profile", async ({ page, context }) => {
    test.setTimeout(90_000);
    const client = await context.newCDPSession(page);
    await client.send("Network.enable");
    await client.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 400,
      downloadThroughput: (400 * 1024) / 8,
      uploadThroughput: (400 * 1024) / 8,
    });

    await page.goto("/ar", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({
      timeout: 30_000,
    });
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
  });
});

test("English mirror uses LTR with logical navigation and LTR numbers", async ({
  page,
}) => {
  await page.goto("/en", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

  const handle = page.locator("text=@nema.aboubakr").first();
  await expect(handle).toHaveAttribute("dir", "ltr");

  const stats = page.getByTestId("hero-stats").locator("dd");
  const directions = await stats.evaluateAll((elements) =>
    elements.map((element) => getComputedStyle(element).direction),
  );
  expect(directions.every((direction) => direction === "ltr")).toBe(true);
});
