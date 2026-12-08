import { expect, test } from "@playwright/test";

test("root and bare paths redirect to the locale", async ({ request }) => {
  for (const [path, target] of [
    ["/", "/ar"],
    ["/videos", "/ar/videos"],
    ["/about", "/ar/about"],
  ] as const) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect([307, 308]).toContain(response.status());
    expect(response.headers()["location"]).toBe(target);
  }
});

test("desktop pull quote uses the readable body treatment", async ({ page }) => {
  await page.goto("/ar");
  const quote = page.locator("blockquote", {
    hasText: "السر مش في المقادير، السر في النَفَس",
  });
  await expect(quote).toBeVisible();

  const fontSize = await quote.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).fontSize),
  );
  expect(fontSize).toBeGreaterThanOrEqual(22);
  expect(fontSize).toBeLessThanOrEqual(26);

  const fontWeight = await quote.evaluate(
    (element) => getComputedStyle(element).fontWeight,
  );
  expect(Number(fontWeight)).toBeGreaterThanOrEqual(600);
});

test.describe("mobile hero and voices", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  test("fits the first viewport with the signature elements", async ({
    page,
  }) => {
    await page.goto("/ar");

    const hero = page.getByTestId("hero");
    await expect(hero).toBeVisible();
    const heroBox = await hero.boundingBox();
    expect(heroBox).not.toBeNull();
    expect(heroBox!.height).toBeLessThanOrEqual(844);

    const banner = page.getByTestId("hero-banner");
    await expect(banner).toBeVisible();
    expect(
      await banner.evaluate((element) => getComputedStyle(element).display),
    ).not.toBe("none");

    const heading = page.getByRole("heading", { level: 1 });
    const headingSize = await heading.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize),
    );
    expect(headingSize).toBeGreaterThanOrEqual(34);
    expect(headingSize).toBeLessThanOrEqual(40);

    const cta = page.getByRole("link", { name: /شوف الوصفات/ }).first();
    await expect(cta).toBeVisible();
    const ctaBox = await cta.boundingBox();
    expect(ctaBox).not.toBeNull();
    expect(ctaBox!.y).toBeGreaterThanOrEqual(0);
    expect(ctaBox!.y + ctaBox!.height).toBeLessThanOrEqual(844);

    const montage = page.getByTestId("hero-montage");
    await expect(montage).toBeVisible();
    await expect(montage.locator("img")).toHaveCount(3);

    await expect(
      page.getByText("كلام حقيقي من ناس جربت وصفتنا", { exact: true }),
    ).toBeVisible();

    const strip = page.getByTestId("voices-strip");
    await strip.scrollIntoViewIfNeeded();
    const metrics = await strip.evaluate((element) => ({
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    }));
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);
  });
});
