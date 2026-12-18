// Review screenshots for the redesign prototype → docs/redesign-shots/.
//
// Serve the built site first (pnpm build && pnpm preview --port 4199), then:
//   node scripts/build-shots.mjs [baseUrl]
//
// Same Chrome discovery and CHROME_PATH override as build-og.mjs. Each shot
// waits for fonts and for the page to stop animating (no running Web
// Animations), which is the check a viewport screenshot needs to settle.
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(root, "docs/redesign-shots");
const BASE = process.argv[2] || "http://localhost:4199/";

const CHROME =
  process.env.CHROME_PATH ||
  [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
  ].find((p) => existsSync(p));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function settled(page) {
  await page.evaluate(() => document.fonts.ready);
  // The replay autoplays once to its last step and stops (it never loops).
  // If it is off screen it never starts, so give up waiting after a while.
  await page
    .waitForFunction(() => {
      const r = document.querySelector('figure.rr input[type="range"]');
      return !r || r.value === r.max;
    }, { timeout: 25000 })
    .catch(() => {});
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"), { timeout: 30000 });
}

// Sections below the fold fade up once as they scroll in (src/craft/reveal.ts).
// A full-page capture doesn't scroll, so walk the page first, the way a reader
// would, then return to the top and let the replay and the entrances settle.
async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 400) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await sleep(80);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(200);
}

async function shoot(browser, name, { width, height, mobile = false, scheme = "dark", reduced = false, prep, fullPage = false }) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: scheme },
    { name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" },
  ]);
  await page.goto(BASE, { waitUntil: "load" });
  if (prep) await prep(page);
  else {
    if (fullPage) await scrollThrough(page);
    await settled(page);
  }
  await page.screenshot({ path: resolve(OUT, `${name}.png`), fullPage });
  console.log(`✓ ${name}.png`);
  await page.close();
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
await mkdir(OUT, { recursive: true });

// Above the fold: autoplay runs to the end (it does not loop), then settles.
await shoot(browser, "desktop-1440", { width: 1440, height: 900 });
await shoot(browser, "desktop-1440-full", { width: 1440, height: 900, fullPage: true });
await shoot(browser, "desktop-1440-light-full", { width: 1440, height: 900, scheme: "light", fullPage: true });
await shoot(browser, "mobile-375", { width: 375, height: 812, mobile: true });
await shoot(browser, "mobile-375-full", { width: 375, height: 812, mobile: true, fullPage: true });

// The replay mid-run: let it reach the step where the cross-file lane stops.
await shoot(browser, "replay-mid-run", {
  width: 1440,
  height: 900,
  prep: async (page) => {
    await page.waitForFunction(() => Number(document.querySelector("figure.rr")?.dataset.step) >= 6, { timeout: 30000 });
    await page.evaluate(() => document.getElementById("replay").scrollIntoView({ block: "center", behavior: "instant" }));
    await page.click('button[aria-label="Pause"]');
    await sleep(400);
  },
});

// The incomplete scenario, stepped to the end with the keyboard scrubber.
await shoot(browser, "replay-incomplete", {
  width: 1440,
  height: 900,
  prep: async (page) => {
    await page.click("figure.rr .pl-tabs button:nth-child(2)");
    await page.focus('figure.rr input[type="range"]');
    await page.keyboard.press("End");
    await settled(page);
    await page.evaluate(() => document.getElementById("replay").scrollIntoView({ block: "center", behavior: "instant" }));
    await sleep(300);
  },
});

// The chart study in its print treatment, and the command palette open.
await shoot(browser, "chart-print", {
  width: 1440,
  height: 900,
  prep: async (page) => {
    await page.evaluate(() => document.getElementById("work").scrollIntoView());
    await page.click(".cs .pl-tabs button:nth-child(2)");
    await settled(page);
  },
});
await shoot(browser, "command-palette", {
  width: 1440,
  height: 900,
  prep: async (page) => {
    await settled(page);
    await page.keyboard.down("Control");
    await page.keyboard.press("k");
    await page.keyboard.up("Control");
    await sleep(600);
  },
});
await shoot(browser, "theme-ocean", {
  width: 1440,
  height: 900,
  prep: async (page) => {
    await page.evaluate(() => document.getElementById("work").scrollIntoView());
    await page.click('.ts__preset[data-preset="ocean"] input');
    await sleep(600);
  },
});

await browser.close();
