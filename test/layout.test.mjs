// Layout guardrails for src/index.css (PROTO.md §3 and §4).
//
// index.css is layout-only and every spacing value in it comes from the
// @protolabsai/design --pl-space-* scale. Like the copy guardrails, these run on
// Node's built-in test runner with no dependencies: they read the stylesheet as
// text and assert the invariants, so a raw rem/px margin or a second section gap
// can't slip back in.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const raw = (p) => readFileSync(join(root, p), "utf8");

// Comments mention lengths in prose ("pins it at 460px"); they are not rules.
// The @import lines are stripped too, so the rest parses as plain rule blocks.
const css = raw("src/index.css")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/@import[^;]*;/g, "");
const app = raw("src/App.tsx");
// Markup that renders a local class: App.tsx plus the craft components.
const markup = [app, ...readdirSync(join(root, "src/craft")).filter((f) => f.endsWith(".tsx")).map((f) => raw(`src/craft/${f}`))].join("\n");
const craftCss = raw("src/craft/craft.css").replace(/\/\*[\s\S]*?\*\//g, "");
const tokens = raw("node_modules/@protolabsai/design/dist/tokens.css");

const norm = (s) => s.replace(/\s+/g, " ").trim();

// Every `selector { declarations }` block, with @media wrappers flattened away
// (a block inside a media query is still just a block for these checks).
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
  selector: norm(selector),
  decls: body
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const i = d.indexOf(":");
      return { prop: d.slice(0, i).trim(), value: norm(d.slice(i + 1)) };
    }),
}));

const rule = (selector) => rules.filter((r) => r.selector === selector);
const decl = (selector, prop) =>
  rule(selector)
    .flatMap((r) => r.decls)
    .filter((d) => d.prop === prop)
    .map((d) => d.value);

const LITERAL_LENGTH = /\d(?:px|rem|em|ch|vh|vw|pt)\b/;
const SPACING_PROP = /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(-|$)/;

// The --pl-space-* steps the installed design package actually ships.
const SPACE_STEPS = new Set([...tokens.matchAll(/--pl-space-([0-9_]+)\s*:/g)].map((m) => m[1]));

test("every spacing value in index.css is built from --pl-space-* tokens", () => {
  const offenders = [];
  for (const r of rules) {
    for (const d of r.decls) {
      if (!SPACING_PROP.test(d.prop)) continue;
      // What is left once tokens, the local section gap, calc() and the
      // unitless keywords are taken out must be empty.
      const rest = d.value
        .replace(/var\(--pl-space-[0-9_]+\)/g, "")
        .replace(/var\(--section-gap\)/g, "")
        .replace(/calc|[()+*\-\s]|\b(?:0|auto|none|100%)\b/g, "");
      if (rest !== "") offenders.push(`${r.selector} { ${d.prop}: ${d.value} }`);
    }
  }
  assert.deepEqual(offenders, []);
});

test("every --pl-space-* token index.css references exists in @protolabsai/design", () => {
  assert.ok(SPACE_STEPS.size > 0, "no --pl-space-* tokens found in the design package");
  const used = [...css.matchAll(/var\(--pl-space-([0-9_]+)\)/g)].map((m) => m[1]);
  assert.ok(used.length > 0);
  for (const step of used) {
    assert.ok(SPACE_STEPS.has(step), `--pl-space-${step} is not on the design scale`);
  }
});

test("the only literal lengths left are the sanctioned non-spacing ones", () => {
  const literals = rules.flatMap((r) =>
    r.decls.filter((d) => LITERAL_LENGTH.test(d.value)).map((d) => `${r.selector} { ${d.prop}: ${d.value} }`),
  );
  // --portrait-radius is the sanctioned exception. --page-wide is a layout
  // size (the wide container), which no design token covers.
  assert.deepEqual(literals.sort(), [":root { --page-wide: 1200px }", ":root { --portrait-radius: 28px }"]);
});

test("one section gap, set from tokens, drives every Section and the Hero's close", () => {
  const gap = decl(":root", "--section-gap");
  assert.equal(gap.length, 1, "--section-gap must be defined exactly once");
  assert.match(gap[0], /^calc\(var\(--pl-space-[0-9_]+\)( [+*] (var\(--pl-space-[0-9_]+\)|\d+))*\)$/);

  assert.deepEqual(decl(".pl-section", "padding-block"), ["var(--section-gap)"]);
  assert.deepEqual(decl(".pl-hero", "padding-bottom"), ["var(--section-gap)"]);

  // No other rule re-pads a Section: the gap has a single source.
  const repadded = rules.filter(
    (r) => /\.pl-section\b/.test(r.selector) && r.selector !== ".pl-section" && r.decls.some((d) => /^padding/.test(d.prop)),
  );
  assert.deepEqual(repadded, []);
});

test("a Section's first and last blocks cannot widen its gap with their own margins", () => {
  assert.deepEqual(decl(".pl-section > .pl-container > :first-child", "margin-top"), ["0"]);
  assert.deepEqual(decl(".pl-section > .pl-container > :last-child", "margin-bottom"), ["0"]);
});

test("the margins named on the card snap to the nearest --pl-space-* token", () => {
  assert.deepEqual(decl(".rows", "margin-top"), ["var(--pl-space-6)"]);
  assert.deepEqual(decl(".hero-availability", "margin"), ["var(--pl-space-5) 0 0"]);
  assert.deepEqual(decl(".other-work", "margin"), ["var(--pl-space-5) 0 0"]);
  assert.deepEqual(decl(".bento", "margin-top"), ["var(--pl-space-6)"]);
});

test("retired rules (.earlier, case studies, How I work, the hero portrait) are gone, and nothing uses them", () => {
  for (const cls of ["earlier", "case__facts", "case__after", "case__links", "specimen", "hero-art__ring", "hero-portrait", "hero-line"]) {
    assert.ok(!new RegExp(`\\.${cls}(?![\\w-])`).test(css), `.${cls} is still in src/index.css`);
    assert.ok(!new RegExp(`["\\s]${cls}["\\s]`).test(app), `${cls} is used in src/App.tsx`);
  }
});

test("every local class index.css styles is one the page renders", () => {
  const local = new Set(
    rules.flatMap((r) => [...r.selector.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1])).filter((c) => !c.startsWith("pl-")),
  );
  assert.ok(local.size > 0);
  for (const cls of local) {
    assert.ok(new RegExp(`className="[^"]*\\b${cls}\\b[^"]*"`).test(markup), `.${cls} is styled but never rendered`);
  }
});

test("the skip-link rule is intact", () => {
  assert.deepEqual(rule(".skip-link").map((r) => r.decls), [
    [
      { prop: "position", value: "absolute" },
      { prop: "top", value: "var(--pl-space-3)" },
      { prop: "left", value: "var(--pl-space-3)" },
      { prop: "z-index", value: "1" },
      { prop: "background", value: "var(--pl-color-bg)" },
      { prop: "transform", value: "translateY(calc(-100% - var(--pl-space-12)))" },
    ],
  ]);
  assert.deepEqual(rule(".skip-link:focus").map((r) => r.decls), [[{ prop: "transform", value: "none" }]]);
});

test("the --portrait-radius exception is unchanged and still drives the portrait", () => {
  assert.deepEqual(decl(":root", "--portrait-radius"), ["28px"]);
  assert.deepEqual(decl(".contact__portrait", "border-radius"), ["var(--portrait-radius)"]);
});

// ── src/craft/craft.css: the site-local craft stylesheet (proposed PROTO.md
// amendment). Tokens only for colour, space, radius, type and motion.
test("craft.css uses no raw colours and only --pl-* tokens", () => {
  assert.doesNotMatch(craftCss, /#[0-9a-f]{3,8}\b/i, "raw hex");
  assert.doesNotMatch(craftCss, /\b(rgb|hsl|oklch|oklab|lab|lch)a?\(/, "raw colour function");
  for (const v of craftCss.match(/var\(\s*--[\w-]+/g) ?? []) {
    assert.match(v, /var\(\s*--(pl-|series|dash)/, `non-DS token: ${v}`);
  }
  // No local token file: craft.css only consumes custom properties, apart from
  // the two per-series hooks the chart maps onto DS tokens.
  const defined = [...craftCss.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(defined)].sort(), ["--dash", "--series"]);
});

test("craft.css takes motion durations from --pl-motion-* tokens and honours reduced motion", () => {
  for (const m of craftCss.matchAll(/(?:animation|transition)\s*:([^;]+);/g)) {
    assert.doesNotMatch(m[1], /\d+m?s\b/, `literal duration: ${m[1].trim()}`);
  }
  assert.match(craftCss, /@media \(prefers-reduced-motion: reduce\)/);
});

test("craft.css spacing comes from --pl-space-* tokens", () => {
  const offenders = [];
  for (const [, sel, body] of craftCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const d of body.split(";").map((x) => x.trim()).filter(Boolean)) {
      const i = d.indexOf(":");
      const prop = d.slice(0, i).trim();
      const value = norm(d.slice(i + 1));
      if (!SPACING_PROP.test(prop)) continue;
      const rest = value
        .replace(/var\(--pl-space-[0-9_]+\)/g, "")
        .replace(/calc|[()+*\-/\s]|\b(?:0|1|2|auto|none|100%)\b/g, "")
        .replace(/-?1px/g, "");
      if (rest !== "") offenders.push(`${norm(sel)} { ${prop}: ${value} }`);
    }
  }
  assert.deepEqual(offenders, []);
});

// ── Pass 2 (2026-12-17): replay slots, the section entrance, the bento.
test("the replay draws upcoming steps as inert placeholders instead of a sizing ghost", () => {
  const replay = raw("src/craft/RunReplay.tsx");
  assert.doesNotMatch(replay, /GHOST|rr__ghost/, "the ghost is retired");
  assert.match(replay, /className="rr-slot" aria-hidden inert/);
  assert.match(craftCss, /\.rr-slot\s*\{/);
});

test("the section entrance runs once, is skipped under reduced motion, and is undone by CSS there too", () => {
  const reveal = raw("src/craft/reveal.ts");
  assert.match(reveal, /prefers-reduced-motion: reduce/);
  assert.match(reveal, /io\.unobserve/, "each section reveals once");
  const reduced = craftCss.slice(craftCss.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reduced, /\.reveal/);
});

test("the bento is a 12-column grid and every cell is placed", () => {
  assert.match(css, /grid-template-columns: repeat\(12, minmax\(0, 1fr\)\)/);
  const spans = [".bento__tile--theme", ".bento__tile--palette", ".bento__tile--chart", ".bento__links"].map(
    (sel) => Number(decl(sel, "grid-column")[0]?.match(/span (\d+)/)?.[1]),
  );
  assert.deepEqual(spans, [7, 5, 8, 4], "two full rows of 12");
});
