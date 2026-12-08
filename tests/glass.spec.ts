import { expect, test } from "@playwright/test";

test("header and video cards render a backdrop-filter glass surface", async ({
  page,
}) => {
  await page.goto("/ar");

  const header = page.getByTestId("site-header");
  await expect(header).toBeVisible();
  const headerFilter = await header.evaluate((element) => {
    const style = getComputedStyle(element);
    return (
      style.backdropFilter ||
      (style as unknown as { webkitBackdropFilter?: string })
        .webkitBackdropFilter ||
      "none"
    );
  });
  expect(headerFilter).not.toBe("none");
  expect(headerFilter).toContain("blur");

  const card = page.getByTestId("video-card").first();
  await expect(card).toBeVisible();
  const cardFilter = await card.evaluate((element) => {
    const style = getComputedStyle(element);
    return (
      style.backdropFilter ||
      (style as unknown as { webkitBackdropFilter?: string })
        .webkitBackdropFilter ||
      "none"
    );
  });
  expect(cardFilter).not.toBe("none");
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
    return Array.from(document.querySelectorAll("main *")).filter(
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

  expect(blurred).toBeLessThanOrEqual(8);
});

test("reduced motion removes the ambient drift animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ar");

  const mesh = page.getByTestId("ambient-mesh");
  await expect(mesh).toHaveCount(1);
  const animationName = await mesh.evaluate(
    (element) => getComputedStyle(element).animationName,
  );
  expect(animationName).toBe("none");
});
