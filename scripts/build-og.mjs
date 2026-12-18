// Build the social share card (og:image / twitter:image) as a 1200×630 PNG.
//
// The card is an HTML template rendered by headless Chrome. Colour, type and
// the gradient come from @protolabsai/design: its generated tokens and base
// layer are inlined into the template, and the template pins the dark scheme
// with data-theme="dark" so the result does not follow the build machine's OS
// setting. The rules below are layout only (card geometry and type scale).
//
// Usage: pnpm og:image   →   public/og-image.png
import { existsSync } from "node:fs";
import { readFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(root, "public/og-image.png");
const PORTRAIT = resolve(root, "public/josh.png");
const DESIGN = resolve(root, "node_modules/@protolabsai/design");
const FONTS = resolve(root, "public/fonts");

export const WIDTH = 1200;
export const HEIGHT = 630;

// First installed Chrome/Chromium; override with CHROME_PATH.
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

// The card's HTML. Everything it needs is inlined (design CSS, portrait as a
// data URI), so it renders from a string with no network or file access.
export async function buildHtml() {
  const [tokens, base, portrait, sans, mono] = await Promise.all([
    readFile(resolve(DESIGN, "dist/tokens.css"), "utf8"),
    readFile(resolve(DESIGN, "css/base.css"), "utf8"),
    readFile(PORTRAIT),
    readFile(resolve(FONTS, "Geist-Variable.woff2")),
    readFile(resolve(FONTS, "GeistMono-Variable.woff2")),
  ]);
  const portraitSrc = `data:image/png;base64,${portrait.toString("base64")}`;
  // The site's self-hosted Geist faces, inlined so the card matches the page.
  const face = (family, buf) =>
    `@font-face { font-family: "${family}"; src: url(data:font/woff2;base64,${buf.toString("base64")}) format("woff2"); font-weight: 100 900; }`;
  const fonts = face("Geist", sans) + face("Geist Mono", mono);

  return `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8">
<style>${fonts}</style>
<style>${tokens}</style>
<style>${base}</style>
<style>
  /* Layout only. Colour, font family, weight, border and glow are tokens. */
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  .card {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: calc(var(--pl-space-12) + var(--pl-space-4));
    width: 100%;
    height: 100%;
    padding: calc(var(--pl-space-12) + var(--pl-space-6));
  }
  .copy {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-self: stretch;
  }
  .name {
    margin: 0 0 var(--pl-space-6);
    font-size: 34px;
    font-weight: var(--pl-font-weight-semibold);
    line-height: var(--pl-font-line-height-heading);
    letter-spacing: -0.01em;
  }
  h1 {
    font-size: 64px;
    letter-spacing: -0.03em;
    text-wrap: balance;
  }
  .site {
    margin: 0;
    font-family: var(--pl-font-mono);
    font-size: 22px;
    font-weight: var(--pl-font-weight-medium);
    color: var(--pl-color-fg-muted);
  }
  .portrait {
    display: block;
    width: 380px;
    height: 380px;
    object-fit: cover;
    border-radius: calc(var(--pl-space-6) + var(--pl-space-1));
    border: var(--pl-border-width) solid var(--pl-color-border-strong);
  }
</style></head><body>
<main class="card">
  <div class="copy">
    <div>
      <p class="name">Josh Mabry</p>
      <h1>I build <span class="pl-gradient-text">interfaces</span> and the systems behind them.</h1>
    </div>
    <p class="site">joshmabry.dev</p>
  </div>
  <img class="portrait pl-glow" src="${portraitSrc}" alt="Josh Mabry" width="460" height="460">
</main>
</body></html>`;
}

async function main() {
  if (!CHROME) {
    console.error("No Chrome/Chromium found. Set CHROME_PATH to a browser binary.");
    process.exit(1);
  }

  const html = await buildHtml();
  await mkdir(dirname(OUT), { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  try {
    const page = await browser.newPage();
    // deviceScaleFactor 1: the PNG must be exactly 1200×630, not a 2x retina shot.
    await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: OUT,
      type: "png",
      clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT },
    });
    console.log(`Wrote ${OUT}`);
  } finally {
    await browser.close();
  }
}

// Render only when run directly (pnpm og:image), so tests can import buildHtml.
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
