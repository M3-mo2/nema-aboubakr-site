import { expect, test } from "@playwright/test";

test("home renders the hero and at least eight video cards", async ({
  page,
}) => {
  await page.goto("/ar");
  await expect(page.getByTestId("hero")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "نعمة أبو بكر",
  );

  const cards = page.getByTestId("video-card");
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeGreaterThanOrEqual(8);
});

test("language switch flips dir to ltr and the heading text", async ({
  page,
}) => {
  await page.goto("/ar");
  await page.getByTestId("language-switch").first().click();
  await page.waitForURL(/\/en(\/|$)/);

  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Nema Aboubakr",
  );
});

test("theme toggle adds the dark class", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/ar");
  await page.getByTestId("theme-toggle").first().click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("search narrows the grid and updates the count", async ({ page }) => {
  await page.goto("/ar/videos");
  const count = page.getByTestId("result-count");
  const total = Number(await count.getAttribute("data-count"));
  expect(total).toBeGreaterThan(0);

  await page.getByTestId("video-search").fill("بيتزا");
  await expect(count).not.toHaveAttribute("data-count", String(total));

  const narrowed = Number(await count.getAttribute("data-count"));
  expect(narrowed).toBeGreaterThan(0);
  expect(narrowed).toBeLessThan(total);

  const cards = page.getByTestId("video-card");
  expect(await cards.count()).toBeLessThanOrEqual(24);
  expect(await cards.count()).toBe(narrowed);
});

test("a card opens a video page whose facade loads an iframe", async ({
  page,
}) => {
  await page.goto("/ar/videos");
  const firstCard = page.getByTestId("video-card").first();
  await firstCard.locator("a").first().click();
  await page.waitForURL(/\/ar\/videos\/[^/]+$/);

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const play = page.getByTestId("embed-play");
  await expect(play).toBeVisible();
  await play.click();
  await expect(page.locator('iframe[src*="youtube"]')).toBeVisible();
});
