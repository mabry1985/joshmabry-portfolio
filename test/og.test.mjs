// Guardrails for the social share card (og:image / twitter:image).
//
// Same zero-dependency approach as copy.test.mjs: Node's built-in runner, files
// read as text or bytes. Nothing here launches Chrome, so it runs in CI as is.
// It checks the committed PNG's size, the meta tags that point at it, the
// package script that regenerates it, and that the template takes its colours
// from @protolabsai/design instead of hardcoding them.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const raw = (p) => readFileSync(join(root, p), "utf8");
const norm = (s) => s.replace(/\s+/g, " ");

const OG_URL = "https://joshmabry.dev/og-image.png";
const HEADLINE = "I build agent systems and the interfaces people run them through.";

const indexHtml = raw("index.html");
const script = raw("scripts/build-og.mjs");
const pkg = JSON.parse(raw("package.json"));

// content of <meta property="…"> or <meta name="…">, or null when absent.
const meta = (key) => {
  const m = indexHtml.match(new RegExp(`<meta\\s+(?:property|name)="${key}"\\s+content="([^"]*)"`));
  return m ? m[1] : null;
};

const stripTags = (html) => norm(html.replace(/<[^>]+>/g, ""));

test("public/og-image.png is a 1200x630 PNG", () => {
  const file = join(root, "public/og-image.png");
  assert.ok(existsSync(file), "public/og-image.png is missing; run pnpm og:image");
  const png = readFileSync(file);
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "not a PNG");
  assert.equal(png.subarray(12, 16).toString("latin1"), "IHDR");
  assert.equal(png.readUInt32BE(16), 1200, "width");
  assert.equal(png.readUInt32BE(20), 630, "height");
});

test("index.html points og:image and twitter:image at the absolute card URL", () => {
  assert.equal(meta("og:image"), OG_URL);
  assert.equal(meta("twitter:image"), OG_URL);
  assert.equal(meta("og:image:width"), "1200");
  assert.equal(meta("og:image:height"), "630");
  assert.equal(meta("twitter:card"), "summary_large_image");
});

test("og:image:alt describes the card", () => {
  const alt = meta("og:image:alt");
  assert.ok(alt, "og:image:alt is missing");
  assert.ok(alt.includes("Josh Mabry"), "alt names Josh Mabry");
  assert.ok(alt.includes(HEADLINE), "alt carries the hero headline");
  assert.ok(!alt.includes("—"), "alt stays em-dash-free");
});

test("pnpm og:image runs scripts/build-og.mjs on the existing puppeteer-core", () => {
  assert.equal(pkg.scripts["og:image"], "node scripts/build-og.mjs");
  assert.ok(pkg.devDependencies["puppeteer-core"], "puppeteer-core stays a devDependency");
  const imports = [...script.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
  for (const spec of imports) {
    assert.ok(
      spec.startsWith("node:") || spec === "puppeteer-core",
      `build-og.mjs imports "${spec}", which is not a node builtin or puppeteer-core`,
    );
  }
});

test("build-og.mjs honours CHROME_PATH and renders at 1200x630", async () => {
  assert.ok(script.includes("process.env.CHROME_PATH"), "CHROME_PATH override");
  const { WIDTH, HEIGHT } = await import("../scripts/build-og.mjs");
  assert.equal(WIDTH, 1200);
  assert.equal(HEIGHT, 630);
});

test("the card template shows the name, the hero headline and the portrait", async () => {
  const { buildHtml } = await import("../scripts/build-og.mjs");
  const html = await buildHtml();
  const body = html.slice(html.indexOf("<body>"));
  const text = stripTags(body);
  assert.ok(text.includes("Josh Mabry"), "name");
  assert.ok(text.includes(HEADLINE), "hero headline");
  assert.match(body, /<img[^>]+src="data:image\/png;base64,/, "portrait is inlined");
  assert.match(html, /<html[^>]+data-theme="dark"/, "dark ground is pinned");
});

test("the card template takes colour and type from @protolabsai/design tokens", async () => {
  // The script's own source: no hex colour literal, and it reads the package's CSS.
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(script), "build-og.mjs hardcodes a hex colour");
  assert.ok(!/\brgba?\(|\boklch\(|\bhsla?\(/.test(script), "build-og.mjs hardcodes a colour function");
  assert.ok(script.includes("@protolabsai/design"), "reads @protolabsai/design");

  const { buildHtml } = await import("../scripts/build-og.mjs");
  const html = await buildHtml();
  assert.ok(html.includes("--pl-color-bg:"), "design tokens are inlined");
  assert.ok(html.includes("background: var(--pl-color-bg)"), "base layer paints the ground");
  assert.ok(html.includes("font-family: var(--pl-font-sans)"), "base layer sets the font");
});
