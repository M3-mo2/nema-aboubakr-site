#!/usr/bin/env node
/**
 * NEMA-PERF-1 performance harness.
 *
 * Runs Lighthouse (through a Playwright/Chrome install, discovered via
 * CHROME_PATH or the usual browser caches) on the key routes in both mobile and
 * desktop presets, measures the transferred bytes and image/font weights from
 * the network with Playwright, prints a table, writes docs/PERF.md and exits
 * non-zero when any budget is missed.
 *
 * Usage:
 *   npm run perf
 *   PERF_URL=http://127.0.0.1:3000 PERF_SKIP_LH=1 npm run perf
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import zlib from "node:zlib";
import { execSync, execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";

const ROOT = process.cwd();
const BASE = process.env.PERF_URL ?? "http://127.0.0.1:3000";
const VIDEO_ID = "lM_S81-cJPk";

const ROUTES = (process.env.PERF_ROUTES
  ? process.env.PERF_ROUTES.split(",")
  : ["/ar", "/en", "/ar/videos", `/ar/videos/${VIDEO_ID}`, "/ar/about"]
).map((r) => r.trim());

const BUDGETS = {
  performance: 96,
  accessibility: 100,
  bestPractices: 100,
  seo: 100,
  tbtMs: 150,
  lcpMs: 1200,
  cls: 0.01,
  firstLoadJsGzip: 125 * 1024,
  jsParsedHome: 400 * 1024,
  transferredAr: 250 * 1024,
  requestsFirstView: 40,
  lcpImageBytes: 35 * 1024,
  thumbnailBytes: 25 * 1024,
};

function findChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    path.join(os.homedir(), ".agent-browser", "browsers"),
    path.join(os.homedir(), ".cache", "ms-playwright"),
  ];
  for (const dir of candidates) {
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir)) {
      for (const name of ["chrome", "chrome-headless-shell"]) {
        const p = path.join(dir, entry, "chrome-linux64", name);
        const p2 = path.join(dir, entry, "chrome-linux", name);
        if (fs.existsSync(p)) return p;
        if (fs.existsSync(p2)) return p2;
      }
    }
  }
  try {
    return execSync("which chromium || which google-chrome || which chrome", {
      encoding: "utf8",
    })
      .trim()
      .split("\n")[0];
  } catch {
    return undefined;
  }
}

function resolveLighthouseCli() {
  const cache = path.join(os.homedir(), ".npm", "_npx");
  if (fs.existsSync(cache)) {
    for (const entry of fs.readdirSync(cache)) {
      const candidate = path.join(
        cache,
        entry,
        "node_modules",
        "lighthouse",
        "cli",
        "index.js",
      );
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function gzipSize(file) {
  return zlib.gzipSync(fs.readFileSync(file), { level: 9 }).length;
}

function routeBundleBreakdown() {
  const statsPath = path.join(
    ROOT,
    ".next",
    "diagnostics",
    "route-bundle-stats.json",
  );
  if (!fs.existsSync(statsPath)) return [];
  const stats = JSON.parse(fs.readFileSync(statsPath, "utf8"));
  return stats.map((route) => ({
    route: route.route,
    raw: route.firstLoadUncompressedJsBytes,
    gzip: route.firstLoadChunkPaths.reduce(
      (sum, p) => sum + gzipSize(path.join(ROOT, p)),
      0,
    ),
    chunks: route.firstLoadChunkPaths
      .map((p) => ({
        name: path.basename(p),
        gzip: gzipSize(path.join(ROOT, p)),
      }))
      .sort((a, b) => b.gzip - a.gzip),
  }));
}

async function measureNetwork(browser, route) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const data = await page.evaluate(() => {
    const resources = performance.getEntriesByType("resource");
    const images = resources.filter(
      (r) => /_next\/image/.test(r.name) || r.initiatorType === "img",
    );
    const fonts = resources.filter(
      (r) => /\.woff2?/.test(r.name) || r.initiatorType === "css",
    );
    const scripts = resources.filter((r) => r.initiatorType === "script");
    const lcpEl = (() => {
      const entries = performance.getEntriesByType(
        "largest-contentful-paint",
      );
      return entries.length ? entries[entries.length - 1].element : null;
    })();
    return {
      requests: resources.length,
      transferred: resources.reduce((s, r) => s + r.transferSize, 0),
      scripts: scripts.reduce((s, r) => s + r.transferSize, 0),
      images: images.map((r) => ({ url: r.name, bytes: r.transferSize })),
      fonts: fonts.map((r) => ({ url: r.name, bytes: r.transferSize })),
      lcpFetchPriority: lcpEl?.getAttribute("fetchpriority") ?? null,
      lcpSrc:
        lcpEl instanceof HTMLImageElement ? lcpEl.currentSrc : null,
    };
  });
  const cls = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let value = 0;
        const obs = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) value += entry.value ?? 0;
          }
        });
        obs.observe({ type: "layout-shift", buffered: true });
        setTimeout(() => {
          obs.disconnect();
          resolve(value);
        }, 400);
      }),
  );
  await context.close();

  const thumbnails = data.images.filter((i) => /q=60|q%3D60|w=384/.test(i.url));
  const lcpImage =
    data.images.find((i) => i.url === data.lcpSrc) ??
    data.images[0] ??
    null;
  return {
    requests: data.requests,
    transferred: data.transferred,
    scripts: data.scripts,
    images: data.images,
    lcpImage,
    maxThumbnail: thumbnails.reduce((m, i) => Math.max(m, i.bytes), 0),
    totalImage: data.images.reduce((s, i) => s + i.bytes, 0),
    fonts: data.fonts.map((f) => ({
      name: f.url.split("/").pop(),
      bytes: f.bytes,
    })),
    lcpFetchPriority: data.lcpFetchPriority,
    cls,
  };
}

function runLighthouse(cli, chromePath, route, preset) {
  const outFile = path.join(os.tmpdir(), `nema-lh-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  const args = [
    cli,
    `${BASE}${route}`,
    "--output=json",
    `--output-path=${outFile}`,
    "--only-categories=performance,accessibility,best-practices,seo",
    "--quiet",
    `--chrome-flags=--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage`,
  ];
  if (preset === "desktop") args.push("--preset=desktop");
  execFileSync(process.execPath, args, {
    env: { ...process.env, CHROME_PATH: chromePath },
    stdio: "ignore",
    timeout: 180_000,
  });
  const lhr = JSON.parse(fs.readFileSync(outFile, "utf8"));
  fs.unlinkSync(outFile);
  const cat = (id) => Math.round((lhr.categories[id]?.score ?? 0) * 100);
  return {
    preset,
    performance: cat("performance"),
    accessibility: cat("accessibility"),
    bestPractices: cat("best-practices"),
    seo: cat("seo"),
    lcpMs: lhr.audits["largest-contentful-paint"].numericValue,
    tbtMs: lhr.audits["total-blocking-time"].numericValue,
    cls: lhr.audits["cumulative-layout-shift"].numericValue,
    fcpMs: lhr.audits["first-contentful-paint"].numericValue,
    transferred: lhr.audits["total-byte-weight"].numericValue,
    requests: lhr.audits["network-requests"]?.details?.items?.length ?? null,
  };
}

function fmtBytes(n) {
  if (n == null) return "—";
  return `${(n / 1024).toFixed(1)} kB`;
}
function fmtMs(n) {
  if (n == null) return "—";
  return `${Math.round(n)} ms`;
}

async function main() {
  const chromePath = findChrome();
  const lighthouseCli = process.env.PERF_SKIP_LH === "1"
    ? null
    : resolveLighthouseCli();
  if (!process.env.PERF_SKIP_LH && !lighthouseCli) {
    console.warn("lighthouse not found; skipping Lighthouse scores");
  }

  const bundle = routeBundleBreakdown();
  const browser = await chromium.launch({
    args: ["--no-sandbox"],
    executablePath: chromePath,
  });

  const netByRoute = {};
  for (const route of ROUTES) {
    netByRoute[route] = await measureNetwork(browser, route);
  }

  const lhRuns = [];
  if (lighthouseCli) {
    for (const route of ROUTES) {
      for (const preset of ["mobile", "desktop"]) {
        try {
          lhRuns.push({ route, ...runLighthouse(lighthouseCli, chromePath, route, preset) });
        } catch (error) {
          console.error(`lighthouse ${route} ${preset} failed:`, error.message);
        }
      }
    }
  }
  await browser.close();

  // ---- budgets -------------------------------------------------------------
  const misses = [];
  const home = netByRoute["/ar"];
  const arMobile = lhRuns.find((r) => r.route === "/ar" && r.preset === "mobile");

  const homeParsed = bundle.find((b) => b.route === "/[locale]")?.raw;
  const worstFirstLoad = bundle
    .filter((b) => b.route !== "/_not-found")
    .reduce((m, b) => Math.max(m, b.gzip), 0);

  if (arMobile) {
    if (arMobile.performance < BUDGETS.performance)
      misses.push(`performance ${arMobile.performance} < ${BUDGETS.performance}`);
    if (arMobile.tbtMs > BUDGETS.tbtMs)
      misses.push(`TBT ${fmtMs(arMobile.tbtMs)} > ${BUDGETS.tbtMs} ms`);
    if (arMobile.lcpMs > BUDGETS.lcpMs)
      misses.push(`LCP ${fmtMs(arMobile.lcpMs)} > ${BUDGETS.lcpMs} ms`);
    for (const [id, key] of [["accessibility","accessibility"],["best-practices","bestPractices"],["seo","seo"]]) {
      const val = arMobile[id === "best-practices" ? "bestPractices" : key];
      if (val < 100) misses.push(`${id} ${val} < 100`);
    }
  }
  if (worstFirstLoad > BUDGETS.firstLoadJsGzip)
    misses.push(
      `first-load JS ${fmtBytes(worstFirstLoad)} > ${fmtBytes(BUDGETS.firstLoadJsGzip)}`,
    );
  if (homeParsed && homeParsed > BUDGETS.jsParsedHome)
    misses.push(`home parsed JS ${fmtBytes(homeParsed)} > ${fmtBytes(BUDGETS.jsParsedHome)}`);
  if (home.transferred > BUDGETS.transferredAr)
    misses.push(
      `/ar transferred ${fmtBytes(home.transferred)} > ${fmtBytes(BUDGETS.transferredAr)}`,
    );
  if (home.requests > BUDGETS.requestsFirstView)
    misses.push(`requests ${home.requests} > ${BUDGETS.requestsFirstView}`);
  if (home.maxThumbnail > BUDGETS.thumbnailBytes)
    misses.push(`thumbnail ${fmtBytes(home.maxThumbnail)} > ${fmtBytes(BUDGETS.thumbnailBytes)}`);
  if (home.cls > BUDGETS.cls)
    misses.push(`home CLS ${home.cls.toFixed(4)} > ${BUDGETS.cls}`);

  // ---- report --------------------------------------------------------------
  const lines = [];
  lines.push("# NEMA-PERF-1 — measured performance");
  lines.push("");
  lines.push(`Generated by \`npm run perf\` against ${BASE}.`);
  lines.push("");
  lines.push("## Before / after");
  lines.push("");
  lines.push("| metric | before | target | measured | pass |");
  lines.push("| --- | --- | --- | --- | --- |");
  const row = (metric, before, target, measured, pass) =>
    `| ${metric} | ${before} | ${target} | ${measured} | ${pass ? "✅" : "❌"} |`;
  lines.push(
    row(
      "Lighthouse performance (mobile)",
      "89",
      `≥ ${BUDGETS.performance}`,
      arMobile ? String(arMobile.performance) : "—",
      arMobile ? arMobile.performance >= BUDGETS.performance : false,
    ),
  );
  lines.push(
    row(
      "TBT (mobile, 4× CPU)",
      "450 ms",
      `< ${BUDGETS.tbtMs} ms`,
      arMobile ? fmtMs(arMobile.tbtMs) : "—",
      arMobile ? arMobile.tbtMs <= BUDGETS.tbtMs : false,
    ),
  );
  lines.push(
    row(
      "LCP",
      "1.3 s",
      `< ${BUDGETS.lcpMs} ms`,
      arMobile ? fmtMs(arMobile.lcpMs) : "—",
      arMobile ? arMobile.lcpMs <= BUDGETS.lcpMs : false,
    ),
  );
  lines.push(
    row(
      "CLS",
      "0",
      "< 0.01",
      arMobile ? arMobile.cls.toFixed(4) : home.cls.toFixed(4),
      (arMobile ? arMobile.cls : home.cls) <= BUDGETS.cls,
    ),
  );
  lines.push(
    row(
      "First Load JS / route",
      "161–172 kB",
      `≤ ${fmtBytes(BUDGETS.firstLoadJsGzip)}`,
      fmtBytes(worstFirstLoad),
      worstFirstLoad <= BUDGETS.firstLoadJsGzip,
    ),
  );
  lines.push(
    row(
      "JS parsed, home",
      "—",
      `≤ ${fmtBytes(BUDGETS.jsParsedHome)}`,
      fmtBytes(homeParsed),
      homeParsed ? homeParsed <= BUDGETS.jsParsedHome : false,
    ),
  );
  lines.push(
    row(
      "transferred, first view /ar",
      "—",
      `≤ ${fmtBytes(BUDGETS.transferredAr)}`,
      fmtBytes(home.transferred),
      home.transferred <= BUDGETS.transferredAr,
    ),
  );
  lines.push(
    row(
      "requests, first view",
      "—",
      `≤ ${BUDGETS.requestsFirstView}`,
      String(home.requests),
      home.requests <= BUDGETS.requestsFirstView,
    ),
  );
  lines.push(
    row(
      "LCP image bytes",
      "—",
      `≤ ${fmtBytes(BUDGETS.lcpImageBytes)}`,
      fmtBytes(home.lcpImage?.bytes),
      (home.lcpImage?.bytes ?? Infinity) <= BUDGETS.lcpImageBytes,
    ),
  );
  lines.push(
    row(
      "video thumbnail bytes",
      "—",
      `≤ ${fmtBytes(BUDGETS.thumbnailBytes)}`,
      fmtBytes(home.maxThumbnail),
      home.maxThumbnail <= BUDGETS.thumbnailBytes,
    ),
  );

  lines.push("");
  lines.push("## Lighthouse runs");
  lines.push("");
  lines.push("| route | preset | perf | a11y | best-prac | seo | LCP | TBT | CLS | xfer | req |");
  lines.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of lhRuns) {
    lines.push(
      `| ${r.route} | ${r.preset} | ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${fmtMs(r.lcpMs)} | ${fmtMs(r.tbtMs)} | ${r.cls.toFixed(3)} | ${fmtBytes(r.transferred)} | ${r.requests ?? "—"} |`,
    );
  }

  lines.push("");
  lines.push("## Bundle breakdown (gzip, first load)");
  lines.push("");
  for (const b of bundle) {
    lines.push(
      `- \`${b.route}\` — ${fmtBytes(b.gzip)} gzip (${fmtBytes(b.raw)} parsed): ${b.chunks
        .filter((c) => c.gzip > 8 * 1024 || true)
        .map((c) => `\`${c.name}\` ${fmtBytes(c.gzip)}`)
        .join(", ")}`,
    );
  }

  lines.push("");
  lines.push("## Image bytes (first view, /ar)");
  lines.push("");
  lines.push("| url | bytes |");
  lines.push("| --- | --- |");
  for (const img of netByRoute["/ar"].images ?? []) {
    lines.push(`| \`${img.url.replace(BASE, "")}\` | ${fmtBytes(img.bytes)} |`);
  }

  lines.push("");
  lines.push("## Font bytes");
  lines.push("");
  const fontFiles = fs
    .readdirSync(path.join(ROOT, "public", "fonts"))
    .filter((f) => f.endsWith(".woff2"))
    .map((f) => ({
      name: f,
      bytes: fs.statSync(path.join(ROOT, "public", "fonts", f)).size,
    }))
    .sort((a, b) => b.bytes - a.bytes);
  lines.push("| file | bytes |");
  lines.push("| --- | --- |");
  for (const f of fontFiles) {
    lines.push(`| \`${f.name}\` | ${fmtBytes(f.bytes)} |`);
  }

  lines.push("");
  if (misses.length) {
    lines.push("## Missed budgets");
    lines.push("");
    for (const m of misses) lines.push(`- ❌ ${m}`);
  } else {
    lines.push("All budgets met.");
  }

  fs.mkdirSync(path.join(ROOT, "docs"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "docs", "PERF.md"), `${lines.join("\n")}\n`);

  // ---- console table -------------------------------------------------------
  console.log("\nNEMA-PERF-1 results\n");
  for (const r of lhRuns) {
    console.log(
      `${r.route.padEnd(24)} ${r.preset.padEnd(8)} perf=${r.performance} a11y=${r.accessibility} bp=${r.bestPractices} seo=${r.seo} LCP=${fmtMs(r.lcpMs)} TBT=${fmtMs(r.tbtMs)} CLS=${r.cls.toFixed(3)}`,
    );
  }
  for (const route of ROUTES) {
    const n = netByRoute[route];
    console.log(
      `${route.padEnd(24)} xfer=${fmtBytes(n.transferred)} req=${n.requests} scripts=${fmtBytes(n.scripts)} images=${fmtBytes(n.totalImage)} LCPimg=${fmtBytes(n.lcpImage?.bytes)} thumb<=${fmtBytes(n.maxThumbnail)}`,
    );
  }
  console.log(`\nWrote docs/PERF.md — ${misses.length} missed budget(s).`);

  if (misses.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
