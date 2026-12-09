import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, "../screenshots");
await mkdir(outDir, { recursive: true });

const base = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch();

const views = [
  { name: "desktop", viewport: { width: 1440, height: 1000 } },
  { name: "mobile", viewport: { width: 390, height: 844 } },
];

for (const view of views) {
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({
      viewport: view.viewport,
      colorScheme: scheme,
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.goto(`${base}/ar`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const file = resolve(outDir, `touch-${view.name}-${scheme}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(file);

    const cta = page.getByTestId("subscribe-cta");
    await cta.scrollIntoViewIfNeeded();
    const ctaFile = resolve(outDir, `cta-${view.name}-${scheme}.png`);
    await cta.screenshot({ path: ctaFile });
    console.log(ctaFile);
    await context.close();
  }
}

await browser.close();
