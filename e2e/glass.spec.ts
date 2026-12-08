import { expect, test } from "@playwright/test";

function backdropFilterOf(element: Element) {
  const style = getComputedStyle(element);
  return (
    style.backdropFilter ||
    (style as unknown as { webkitBackdropFilter?: string })
      .webkitBackdropFilter ||
    "none"
  );
}

test("header is glass but video-card bodies stay solid", async ({ page }) => {
  await page.goto("/ar");

  const header = page.getByTestId("site-header");
  await expect(header).toBeVisible();
  const headerFilter = await header.evaluate(backdropFilterOf);
  expect(headerFilter).not.toBe("none");
  expect(headerFilter).toContain("blur");

  const cardBody = page.getByTestId("video-card-body").first();
  await expect(cardBody).toBeVisible();
  const cardFilter = await cardBody.evaluate(backdropFilterOf);
  expect(cardFilter).toBe("none");
});

test("stylesheet ships the opaque @supports fallback for glass", async ({
  page,
}) => {
  await page.goto("/ar");

  const stylesheet = await page.evaluate(() => {
    return Array.from(document.styleSheets)
      .map((sheet) => {
        try {
          return Array.from(sheet.cssRules)
            .map((rule) => rule.cssText)
            .join("\n");
        } catch {
          return "";
        }
      })
      .join("\n");
  });

  const supports = stylesheet.search(/@supports\s+not\s*\(/i);
  expect(supports).toBeGreaterThanOrEqual(0);
  const fallback = stylesheet.slice(supports, supports + 400);
  expect(fallback).toContain("backdrop-filter");
  expect(fallback).toContain(".glass");
});

test("first viewport keeps the blurred layer count within budget", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/ar");

  const blurred = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("body *")).filter(
      (element) => {
        const style = getComputedStyle(element);
        const filter =
          style.backdropFilter ||
          (style as unknown as { webkitBackdropFilter?: string })
            .webkitBackdropFilter;
        if (!filter || filter === "none") return false;
        const rect = element.getBoundingClientRect();
        return (
          rect.width > 0 &&
          rect.height > 0 &&
          rect.bottom > 0 &&
          rect.top < window.innerHeight &&
          rect.right > 0 &&
          rect.left < window.innerWidth
        );
      },
    ).length;
  });

  expect(blurred).toBeLessThanOrEqual(4);
});

test("prefers-reduced-motion leaves the page static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ar");

  const state = await page.evaluate(() => ({
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    animated: Array.from(document.querySelectorAll("body *")).filter(
      (element) => {
        const style = getComputedStyle(element);
        return (
          style.animationName !== "none" &&
          Number.parseFloat(style.animationDuration) > 0.001
        );
      },
    ).length,
    slowTransition: Array.from(document.querySelectorAll("body *")).some(
      (element) => {
        const style = getComputedStyle(element);
        return style.transitionDuration
          .split(",")
          .some((value) => Number.parseFloat(value) > 0.01);
      },
    ),
  }));

  expect(state.scrollBehavior).toBe("auto");
  expect(state.animated).toBe(0);
  expect(state.slowTransition).toBe(false);
});
