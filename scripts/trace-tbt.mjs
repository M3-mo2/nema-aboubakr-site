#!/usr/bin/env node
/**
 * NEMA-PERF-3 CDP performance trace.
 *
 * Boots exactly one Chrome instance (never in parallel), records a real
 * devtools.timeline trace for a route under mobile emulation with 4x CPU
 * throttling, then prints the top 8 long tasks on the renderer main thread with
 * the URL of the script responsible for each one and a TBT estimate.
 *
 * Usage: node scripts/trace-tbt.mjs [route] [--json]
 */

import { chromium } from "@playwright/test";

const BASE = process.env.PERF_URL ?? "http://127.0.0.1:3000";
const route = process.argv.slice(2).find((a) => a.startsWith("/")) ?? "/ar";
const asJson = process.argv.includes("--json");
const CPU = Number(process.env.PERF_CPU ?? 4);

const CATEGORIES =
  "devtools.timeline,blink.user_timing,disabled-by-default-devtools.timeline,devtools.timeline.frame";

function urlOf(event) {
  return (
    event.args?.data?.url ??
    event.args?.data?.sourceUrl ??
    event.args?.url ??
    ""
  );
}

function mainThread(events) {
  const named = events.find(
    (event) =>
      event.name === "thread_name" &&
      /CrRendererMain/.test(event.args?.name ?? ""),
  );
  if (named) return { pid: named.pid, tid: named.tid };

  const byThread = new Map();
  for (const event of events) {
    if (!/RunTask/.test(event.name) || typeof event.dur !== "number") continue;
    const key = `${event.pid}:${event.tid}`;
    byThread.set(key, (byThread.get(key) ?? 0) + event.dur);
  }
  const best = [...byThread.entries()].sort((a, b) => b[1] - a[1])[0];
  if (!best) return null;
  const [pid, tid] = best[0].split(":").map(Number);
  return { pid, tid };
}

function attribute(task, events) {
  const start = task.ts;
  const end = task.ts + task.dur;
  const byUrl = new Map();
  const byName = new Map();
  for (const event of events) {
    if (event === task) continue;
    if (event.pid !== task.pid || event.tid !== task.tid) continue;
    if (typeof event.ts !== "number" || typeof event.dur !== "number") continue;
    if (event.ts < start || event.ts + event.dur > end) continue;
    if (event.name === "RunTask") continue;
    byName.set(event.name, (byName.get(event.name) ?? 0) + event.dur);
    const url = urlOf(event);
    if (url) {
      const clean = url.replace(BASE, "");
      byUrl.set(clean, (byUrl.get(clean) ?? 0) + event.dur);
    }
  }
  return {
    urls: [...byUrl.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([url, dur]) => ({ url, ms: dur / 1000 })),
    names: [...byName.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, dur]) => ({ name, ms: dur / 1000 })),
  };
}

async function main() {
  const browser = await chromium.launch({
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });

  const events = [];
  cdp.on("Tracing.dataCollected", ({ value }) => events.push(...value));
  const done = new Promise((resolve) =>
    cdp.once("Tracing.tracingComplete", resolve),
  );

  await cdp.send("Tracing.start", {
    categories: CATEGORIES,
    options: "sampling",
    transferMode: "ReportEvents",
  });
  await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
  await page
    .waitForLoadState("networkidle", { timeout: 10_000 })
    .catch(() => {});
  await page.waitForTimeout(2500);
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
        }, 300);
      }),
  );
  await cdp.send("Tracing.end");
  await done;
  await browser.close();

  const thread = mainThread(events);
  const tasks = events
    .filter(
      (event) =>
        event.pid === thread?.pid &&
        event.tid === thread?.tid &&
        event.ph === "X" &&
        /RunTask/.test(event.name) &&
        typeof event.dur === "number" &&
        event.dur >= 50_000,
    )
    .sort((a, b) => b.dur - a.dur);

  const tbt =
    tasks.reduce((sum, task) => sum + Math.max(0, task.dur - 50_000), 0) /
    1000;

  const navStart =
    events.find(
      (event) =>
        event.name === "navigationStart" ||
        event.name === "TracingStartedInBrowser",
    )?.ts ?? tasks[0]?.ts ?? 0;

  const top = tasks.slice(0, 8).map((task) => {
    const { urls, names } = attribute(task, events);
    return {
      startMs: (task.ts - navStart) / 1000,
      durationMs: task.dur / 1000,
      urls,
      names,
    };
  });

  if (asJson) {
    console.log(
      JSON.stringify({ route, cpu: CPU, tbt, cls, tasks: top }, null, 2),
    );
    return;
  }

  console.log(
    `\nCDP trace ${route} (4x CPU, mobile) — TBT≈${Math.round(tbt)} ms, CLS=${cls.toFixed(4)}, long tasks=${tasks.length}`,
  );
  console.log(`\nTop ${top.length} long tasks (> 50 ms) with the script URL:`);
  top.forEach((task, index) => {
    const url = task.urls[0]?.url || "(no script URL: renderer work)";
    console.log(
      `  ${String(index + 1).padStart(2)}. ${Math.round(task.durationMs)
        .toString()
        .padStart(5)} ms @${Math.round(task.startMs)}ms  ${url}`,
    );
    for (const entry of task.urls) {
      console.log(
        `        ${entry.ms.toFixed(1).padStart(7)} ms  ${entry.url}`,
      );
    }
    if (task.names.length) {
      console.log(
        `        breakdown: ${task.names
          .map((entry) => `${entry.name}=${entry.ms.toFixed(1)}ms`)
          .join(", ")}`,
      );
    }
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
