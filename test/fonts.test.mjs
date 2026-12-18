// Geist guardrails. The tokens name "Geist" / "Geist Mono" in --pl-font-sans
// and --pl-font-mono; the site self-hosts the variable files from the `geist`
// package (pnpm fonts:sync). Same zero-dependency approach as the other tests.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const raw = (p) => readFileSync(join(root, p), "utf8");
const bytes = (p) => readFileSync(join(root, p));

const FONTS = [
  ["node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2", "public/fonts/Geist-Variable.woff2"],
  ["node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2", "public/fonts/GeistMono-Variable.woff2"],
];

test("public/fonts holds Latin subsets of the geist package's variable files, plus its licence", () => {
  for (const [from, to] of FONTS) {
    assert.ok(existsSync(join(root, to)), `${to} is missing; run pnpm fonts:sync`);
    const out = bytes(to);
    assert.equal(out.subarray(0, 4).toString("latin1"), "wOF2", `${to} is not WOFF2`);
    assert.ok(out.length < bytes(from).length, `${to} is not a subset of ${from}; run pnpm fonts:sync`);
  }
  assert.ok(bytes("node_modules/geist/LICENSE.txt").equals(bytes("public/fonts/OFL.txt")), "OFL.txt drifted");
});

test("the unicode-range in fonts.css is the range the sync script subsets to", async () => {
  const { LATIN } = await import("../scripts/sync-fonts.mjs");
  const css = raw("src/fonts.css");
  assert.equal(css.split(`unicode-range: ${LATIN};`).length - 1, 2);
});

test("fonts.css declares the families the tokens name, with font-display: swap", () => {
  const css = raw("src/fonts.css");
  const tokens = raw("node_modules/@protolabsai/design/dist/tokens.css");
  for (const family of ["Geist", "Geist Mono"]) {
    assert.match(tokens, new RegExp(`"${family}"`), `tokens no longer name ${family}`);
    assert.match(css, new RegExp(`font-family: "${family}";`));
  }
  assert.equal(css.match(/font-display: swap;/g)?.length, 2);
  assert.match(raw("src/main.tsx"), /import "\.\/fonts\.css";/);
});

test("index.html preloads the sans face the headline is set in", () => {
  assert.match(
    raw("index.html"),
    /<link rel="preload" href="\/fonts\/Geist-Variable\.woff2" as="font" type="font\/woff2" crossorigin \/>/,
  );
});
