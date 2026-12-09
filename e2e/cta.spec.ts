import { expect, test } from "@playwright/test";

const GRATITUDE_AUTHORS = [
  "@abeeralzain3901",
  "@LeilaLily-w4b",
  "@smahsmah2528",
  "@asd_allh",
  "@AmalAbdallah-ss6jn",
  "@badrashraf3329",
  "@mero1-r9s",
  "@savourysweet",
  "@OmarEslam-nf3jv",
];

const REMOVED_AUTHORS = ["@rosihm3319", "@AHMEDNABAWY-n8z"];

test("voices section shows only the gratitude allowlist", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ar", { waitUntil: "networkidle" });

  const strip = page.getByTestId("voices-strip");
  await strip.scrollIntoViewIfNeeded();
  const cards = strip.locator("figure");
  await expect(cards).toHaveCount(GRATITUDE_AUTHORS.length);

  const authors = (await cards.locator("header p").allTextContents()).map(
    (author) => author.trim(),
  );
  expect(authors).toEqual(GRATITUDE_AUTHORS);
  for (const removed of REMOVED_AUTHORS) {
    expect(authors).not.toContain(removed);
  }

  for (let index = 0; index < GRATITUDE_AUTHORS.length; index += 1) {
    const card = cards.nth(index);
    await expect(card.locator("header p")).toHaveText(
      GRATITUDE_AUTHORS[index],
    );
    const likes = card.locator('[aria-label*="إعجاب"]');
    await expect(likes).toBeVisible();
    expect((await likes.textContent())?.trim()).toMatch(/\d/);
  }
});

test("invitation card renders its seal, title, button and stats", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ar", { waitUntil: "networkidle" });

  const section = page.getByTestId("subscribe-cta");
  await section.scrollIntoViewIfNeeded();

  await expect(page.getByTestId("cta-surface")).toBeVisible();
  await expect(page.getByTestId("cta-card")).toBeVisible();
  await expect(page.getByTestId("cta-seal")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "خليك جزء من عزومة نعمة" }),
  ).toBeVisible();
  await expect(page.getByTestId("cta-button")).toBeVisible();
  await expect(page.getByTestId("cta-stats")).toBeVisible();
  await expect(page.getByTestId("cta-stats")).toContainText("6.05K");
  await expect(page.getByTestId("cta-stats")).toContainText("144");

  const buttonBox = await page.getByTestId("cta-button").boundingBox();
  expect(buttonBox).not.toBeNull();
  expect(buttonBox!.height).toBeGreaterThanOrEqual(48);

  const sectionBox = await section.boundingBox();
  expect(sectionBox).not.toBeNull();
  expect(sectionBox!.height).toBeLessThanOrEqual(844);
});

test("invitation card does not overflow at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/ar", { waitUntil: "networkidle" });

  const section = page.getByTestId("subscribe-cta");
  await section.scrollIntoViewIfNeeded();

  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);

  const surface = await page.getByTestId("cta-surface").evaluate((element) => ({
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(surface.scrollWidth).toBeLessThanOrEqual(surface.clientWidth + 1);
});
