// Copy guardrails for the public surfaces (positioning D1–D5).
//
// The repo has no test framework and pins a frozen lockfile, so these run on
// Node's built-in test runner (`node --test`) with zero new dependencies. They
// read the source and the canonical copy docs as text and assert the invariants:
// the hero thesis stays in sync between site and doc, the résumé keeps the
// profile's exact titles and dates, the case-study links are present, and the
// banned or retired claims never come back on any surface.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const raw = (p) => readFileSync(join(root, p), "utf8");

// JSX/markdown wrap prose across lines; collapse whitespace so a single-line
// copy string matches regardless of how the source is wrapped.
const norm = (s) => s.replace(/\s+/g, " ");

const appRaw = raw("src/App.tsx");
// The craft pieces (src/craft/*.tsx, the replay script) render copy too.
const CRAFT_FILES = readdirSync(join(root, "src/craft"))
  .filter((f) => /\.tsx?$/.test(f))
  .map((f) => `src/craft/${f}`);
const craftRaw = Object.fromEntries(CRAFT_FILES.map((f) => [f, raw(f)]));
const replayRaw = raw("src/craft/RunReplay.tsx");
const scriptRaw = raw("src/craft/replay-script.ts");
const app = norm(appRaw);
const portfolio = norm(raw("docs/portfolio.md"));
const resumeRaw = raw("docs/resume.md");
const resume = norm(resumeRaw);

// Every public surface.
const SURFACES = {
  "src/App.tsx": appRaw,
  ...craftRaw,
  "index.html": raw("index.html"),
  "docs/portfolio.md": raw("docs/portfolio.md"),
  "docs/resume.md": resumeRaw,
  "docs/linkedin.md": raw("docs/linkedin.md"),
  "docs/github-profile.md": raw("docs/github-profile.md"),
};

// Redesign (2026-12-17): front-end and design engineering lead; agent
// systems are what the interfaces are for.
// H1 approved verbatim by Josh (2026-12-17, pass 2). No GradientText on it.
const HERO_H1 = "I build interfaces and the systems behind them.";
const HERO_LEAD =
  "Right now that's the protoLabs design system and the React console I built on it to run protoAgent, an open-source agent framework I designed. Before that, I built component libraries and accessible data visualization.";

// Section headings, in page order: [heading id, text].
const SECTION_HEADINGS = [
  ["work-heading", "Work"],
  ["craft-heading", "Craft log"],
  ["experience-heading", "Experience"],
  ["contact-heading", "Contact"],
];

// ── Hero ─────────────────────────────────────────────────────────────────────

test("hero eyebrow carries the Product engineer label on the site and in docs/portfolio.md", () => {
  assert.match(appRaw, /<Eyebrow>Josh Mabry · Product engineer<\/Eyebrow>/);
  assert.ok(portfolio.includes("**Josh Mabry · Product engineer**"));
});

test("H1 is the approved sentence, plain text, with no gradient anywhere on the page", () => {
  assert.ok(app.includes(`<h1 className="hero-title">${HERO_H1}</h1>`), "H1 missing or altered in src/App.tsx");
  assert.doesNotMatch(appRaw, /GradientText/, "the gradient is gone from the hero");
});

test("hero lead is the approved copy and mirrors docs/portfolio.md", () => {
  assert.ok(app.includes(HERO_LEAD), "hero Lead copy missing/altered in src/App.tsx");
  assert.ok(portfolio.includes(HERO_LEAD), "hero Lead out of sync in docs/portfolio.md");
  assert.ok(portfolio.includes(`# ${HERO_H1}`), "H1 out of sync in docs/portfolio.md");
});

// D2 (#21, 2026-11-03).
const HEADLINE = "Product engineer. Agent systems and the interfaces people run them through.";

// The résumé leans front-end (Josh, 2026-11-25) and carries its own headline,
// recorded in the brief.
const RESUME_HEADLINE = "Product engineer. React, design systems and interfaces for AI tools.";

test("the résumé headline matches the one recorded in the brief", () => {
  assert.ok(resume.includes(`**${RESUME_HEADLINE}**`), "résumé tagline drifted");
});

// ── Case studies ─────────────────────────────────────────────────────────────

// Redesign order: hero (with the run replay), work, craft log, experience,
// contact. "How I work" and the Other work section are retired.
test("sections run hero replay, work, craft log, experience, contact", () => {
  const order = ["<RunReplay", ...SECTION_HEADINGS.map(([id, h]) => `<Heading id="${id}">${h}</Heading>`)].map((m) => appRaw.indexOf(m));
  assert.ok(order.every((i) => i > -1), "a section is missing");
  assert.deepEqual([...order].sort((a, b) => a - b), order, "sections out of order");
  assert.doesNotMatch(appRaw, /How I work|<Steps\b/, "How I work is retired");
  assert.doesNotMatch(appRaw, /<Eyebrow>Other work<\/Eyebrow>/, "Other work is one line under Experience now");
});

test("the retired 10-16 label is gone from every surface", () => {
  for (const [file, text] of Object.entries(SURFACES)) {
    assert.doesNotMatch(text, /AI and product engineer/, `${file} still carries the retired label`);
  }
});

test("case studies link to the live work", () => {
  for (const href of [
    "https://github.com/protoLabsAI/protoAgent",
    "https://glyphkit.design",
    "https://storybook.protolabs.studio",
    "https://help.fews.net/brand/visualizations",
  ]) {
    assert.ok(appRaw.includes(`href="${href}"`), `missing link: ${href}`);
  }
});

test("the run replay uses the design-system ToolCard and says it is illustrative", () => {
  assert.match(replayRaw, /from "@protolabsai\/ui\/tool-card"/);
  assert.match(norm(replayRaw), /Illustrative run, drawn with the ToolCard component from the protoLabs design system\./);
  // Durations would be invented numbers on an illustrative run.
  for (const [file, text] of Object.entries({ "src/App.tsx": appRaw, ...craftRaw })) {
    assert.doesNotMatch(text, /<ToolCard[^>]*duration=/, `${file} passes a duration`);
    assert.doesNotMatch(text, /durationMs|\bduration:/, `${file} carries a duration`);
  }
});

// The mechanism must match the real one: missing marker, at most two nudges,
// then an honest incomplete label.
test("the replay script follows the completion-check mechanism", () => {
  const nudges = [...scriptRaw.matchAll(/completion check · nudge (\d) of (\d)/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(nudges, [["1", "2"], ["2", "2"]], "nudges are 1 of 2 and 2 of 2, never a third");
  assert.match(scriptRaw, /flag: "no marker"/, "a lane stops without its completion marker");
  assert.match(scriptRaw, /flag: "incomplete"/, "the silent lane is labeled incomplete");
  assert.match(scriptRaw, /export const SCENARIOS[\s\S]*"delivers"[\s\S]*"incomplete"/);
});

test("the replay is keyboard operable and announces its step", () => {
  assert.match(replayRaw, /type="range"/, "a native range scrubber");
  assert.match(replayRaw, /aria-valuetext=/);
  assert.match(replayRaw, /aria-live="polite"/);
  assert.match(replayRaw, /prefers-reduced-motion: reduce/);
  assert.match(replayRaw, /IntersectionObserver/);
});

// ── Résumé ───────────────────────────────────────────────────────────────────

test("résumé keeps the profile's exact titles and dates", () => {
  assert.ok(resume.includes("### protoLabs.studio, Product Engineer"));
  assert.ok(resume.includes("*Dec 2024 to present"));
  assert.ok(resume.includes("### Knapsack, Product Engineer & AI Lead"));
  assert.ok(resume.includes("*Feb 2023 to Nov 2025"));
  assert.ok(resume.includes("### Phase2 Technology, Product Engineer, Design Systems"));
  assert.ok(resume.includes("*Feb 2021 to Feb 2023"));
  assert.ok(resume.includes("Epicodus"));
});

test("résumé headings carry no em-dashes", () => {
  for (const line of resumeRaw.split("\n").filter((l) => l.startsWith("#"))) {
    assert.ok(!line.includes("—"), `em-dash in heading: ${line}`);
  }
});

test("résumé bullets stay short (two printed lines at most)", () => {
  for (const line of resumeRaw.split("\n").filter((l) => l.startsWith("- "))) {
    assert.ok(line.length <= 200, `bullet too long (${line.length} chars): ${line.slice(0, 60)}…`);
  }
});

test("one canonical résumé: retired variants stay gone, links point at the master PDF", () => {
  for (const v of ["fde", "people-products", "design-engineer"]) {
    assert.ok(!existsSync(join(root, `docs/resume-${v}.md`)), `retired variant doc returned: ${v}`);
    assert.ok(!existsSync(join(root, `public/josh-mabry-resume-${v}.pdf`)), `retired variant PDF returned: ${v}`);
  }
  assert.ok(existsSync(join(root, "public/josh-mabry-resume.pdf")));
  assert.ok(!appRaw.includes("josh-mabry-resume-"), "site links a retired résumé variant");
  assert.match(appRaw, /href="\/josh-mabry-resume\.pdf"/);
});

// ── Banned and retired claims, on every surface ──────────────────────────────

const BANNED = [
  [/AI-native/i, "banned lexicon"],
  [/AI-powered/i, "banned lexicon"],
  [/the future of/i, "banned lexicon"],
  [/human on the merge/i, "do_not_claim: overclaim"],
  [/on the merge button/i, "do_not_claim: overclaim"],
  [/fully autonomous/i, "do_not_claim: the mechanic is agents + gates"],
  [/8\+ ?(yrs|years)/i, "retired tenure claim"],
  [/builds itself/i, "retired software-factory tagline"],
  [/protoWorkstacean/, "winding-down project"],
  [/since 2019 [—-] shipping/i, "tenure with a continuous-action verb"],
  [/Software Architect/, "retired title (Josh, 2026-11-19: product engineer in all roles)"],
  [/\bArchitected\b/, "retired verb for his work (say built)"],
  [/\b(Underneath|Before agents|On the interface side):/, "colon-label pacing beat (Josh, 2026-11-03)"],
];

for (const [file, text] of Object.entries(SURFACES)) {
  test(`${file} is clean of banned and retired claims`, () => {
    for (const [re, why] of BANNED) {
      assert.doesNotMatch(text, re, `${file}: ${re} (${why})`);
    }
  });
}

test("the wordmark is exactly protoLabs.studio wherever it appears", () => {
  for (const [file, text] of Object.entries(SURFACES)) {
    const wrong = text.match(/\bproto ?labs\.studio\b/gi)?.filter((m) => m !== "protoLabs.studio" && m !== "protolabs.studio");
    assert.deepEqual(wrong ?? [], [], `${file}: wordmark variant ${wrong}`);
  }
});

test("no protoLabs activity counts on any surface (Josh, 2026-10-16)", () => {
  const COUNTS = [/2,600/, /merged pull requests/i, /\b172 releases\b/, /\b110 ADRs\b/, /17%/, /80 issues/, /11 pull requests/];
  for (const [file, text] of Object.entries(SURFACES)) {
    for (const re of COUNTS) assert.doesNotMatch(norm(text), re, `${file}: ${re}`);
  }
  // The Knapsack result is a professional outcome and stays.
  assert.match(resume, /documentation search time 70%/);
});

test("the old breakdown draft stays deleted and unlinked", () => {
  assert.ok(!existsSync(join(root, "docs/breakdown-how-i-build-with-agents.md")));
  for (const [file, text] of Object.entries(SURFACES)) assert.ok(!text.includes("breakdown-how-i-build"), file);
});

test("GitHub profile README carries the brief's headline", () => {
  assert.ok(norm(raw("docs/github-profile.md")).includes(HEADLINE));
});

test("retired résumé URLs 301 to the canonical résumé", () => {
  const r = raw("public/_redirects");
  for (const v of ["fde", "people-products", "design-engineer"]) {
    assert.match(r, new RegExp(`^/josh-mabry-resume-${v}\\.pdf\\s+/josh-mabry-resume\\.pdf\\s+301$`, "m"), `missing redirect: ${v}`);
  }
});

test("LinkedIn headline fits the 220-character limit", () => {
  const li = raw("docs/linkedin.md");
  const m = li.match(/## Headline\s+`([^`]+)`/);
  assert.ok(m, "LinkedIn headline block missing");
  assert.ok(m[1].length <= 220, `headline is ${m[1].length} chars`);
});

// ── Landmark, skip link, headings, buttons, closing call to action ───────────

const css = raw("src/index.css");
const AVAILABILITY = "I'm looking for product engineering work, full-time or contract. Remote, from Portland, OR.";

// The opening tag of every <a> whose href is `href`, whitespace-collapsed.
const anchors = (href) => [...app.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(`href="${href}"`));
// The <Section> block labelled by the given heading id.
const section = (id) => {
  const at = app.indexOf(`aria-labelledby="${id}"`);
  assert.ok(at > -1, `section missing: ${id}`);
  return app.slice(at, app.indexOf("</Section>", at));
};

test("the page has exactly one <main id=\"main\"> and it wraps every section", () => {
  assert.equal(appRaw.match(/<main\b/g)?.length, 1, "expected exactly one <main>");
  assert.equal(appRaw.match(/<\/main>/g)?.length, 1);
  const open = appRaw.indexOf('<main id="main">');
  const close = appRaw.indexOf("</main>");
  assert.ok(open > -1, 'the landmark must be <main id="main">');
  for (const tag of ["<Hero", "</Hero>", "<Section", "</Section>"]) {
    assert.ok(appRaw.indexOf(tag) > open, `${tag} sits before <main>`);
    assert.ok(appRaw.lastIndexOf(tag) < close, `${tag} sits after </main>`);
  }
});

test("the skip link is the first focusable element and targets #main", () => {
  const start = appRaw.indexOf("export function App()");
  const body = norm(appRaw.slice(start));
  const first = body.match(/<(a|button|input|select|textarea|TextLink|Row)\b[^>]*>/);
  assert.ok(first, "no focusable element found");
  assert.match(first[0], /^<a\b/);
  assert.match(first[0], /href="#main"/);
  assert.match(first[0], /className="[^"]*\bskip-link\b[^"]*"/);
  assert.ok(body.indexOf(first[0]) < body.indexOf('<main id="main">'), "skip link must come before <main>");
  assert.match(body, /<a href="#main"[^>]*> Skip to content <\/a>/);
  assert.ok(portfolio.includes("**Skip to content** (`#main`)"), "skip link missing from docs/portfolio.md");
});

test(".skip-link is hidden until focused and uses only --pl-* tokens", () => {
  const rules = [...css.matchAll(/\.skip-link[^{]*\{([^}]*)\}/g)];
  assert.ok(rules.length >= 2, "expected a resting rule and a focus rule");
  assert.ok(rules.some((r) => /\.skip-link:focus/.test(r[0])), "skip link never becomes visible on focus");
  for (const [rule, decls] of rules) {
    assert.doesNotMatch(decls, /#[0-9a-f]{3,8}\b/i, `raw hex in ${rule}`);
    assert.doesNotMatch(decls, /\d(px|rem|em)\b/, `raw length in ${rule}`);
    assert.doesNotMatch(decls, /\b(rgb|hsl|oklch)a?\(/, `raw color in ${rule}`);
    assert.doesNotMatch(decls, /\boutline\b/, "the focus ring is the design system's, not a local one");
    for (const v of decls.match(/var\(\s*--[\w-]+/g) ?? []) assert.match(v, /var\(\s*--pl-/, `non-DS token: ${v}`);
  }
});

// One plain heading per section (Josh, 2026-12-17): no eyebrow over it, no
// subtitle under it. The hero keeps its eyebrow.
test("each section carries one plain design-system Heading (h2), in sync with the doc", () => {
  assert.match(appRaw, /import \{[^}]*\bHeading\b[^}]*\} from "@protolabsai\/ui\/marketing"/);
  for (const [id, heading] of SECTION_HEADINGS) {
    const block = section(id);
    assert.ok(block.includes(`<Heading id="${id}">${heading}</Heading>`), `${heading}: missing <Heading>`);
    assert.equal(block.match(/<Heading\b/g)?.length, 1, `${heading}: one heading per section`);
    assert.doesNotMatch(block, /<Eyebrow\b|<SectionIntro\b/, `${heading}: no eyebrow or subtitle stack`);
    assert.ok(raw("docs/portfolio.md").includes(`\n## ${heading}`), `${heading}: out of sync in docs/portfolio.md`);
  }
  assert.equal(appRaw.match(/<Eyebrow>/g)?.length, 1, "only the hero carries an eyebrow");
  assert.doesNotMatch(raw("docs/portfolio.md"), /^## [^\n]*\n\s*### /m, "no subtitle heading under a section in docs/portfolio.md");
  // No hand-rolled h2: every section heading goes through the component.
  assert.doesNotMatch(appRaw, /<h2\b/);
});

test("work links are external TextLinks that name their destination, in sync with the doc", () => {
  for (const [href, label] of [
    ["https://github.com/protoLabsAI/protoAgent", "Read the protoAgent source"],
    ["https://storybook.protolabs.studio", "protoLabs design system in Storybook"],
    ["https://help.fews.net/brand/visualizations", "FEWS NET's public visualization specification"],
  ]) {
    assert.ok(app.includes(`<TextLink href="${href}" external> ${label} </TextLink>`), `${label}: missing or altered`);
    assert.ok(portfolio.includes(`[${label}](${href})`), `${label}: out of sync in docs/portfolio.md`);
  }
});

const CHART_BODY =
  "At FEWS NET, charts had to work on screen and in printed PDF reports. This is a small rebuild of that problem with made-up data.";
test("the chart study says what it is", () => {
  assert.ok(app.includes(CHART_BODY), "chart card copy missing or altered in src/App.tsx");
  assert.ok(portfolio.includes(CHART_BODY), "chart card copy out of sync in docs/portfolio.md");
  const chart = raw("src/craft/ChartStudy.tsx");
  assert.match(chart, /<title id=/);
  assert.match(chart, /<desc id=/);
  assert.match(chart, /illustrative values/i);
  assert.match(chart, /<Table>/, "a data table fallback");
});

test("FEWS NET and GlyphKit card links stay TextLinks", () => {
  assert.ok(app.includes('<TextLink href="https://help.fews.net/brand/visualizations" external>'));
  assert.ok(app.includes('<TextLink href="https://glyphkit.design" external>'));
});

test("Contact closes with the heading, the hero's availability line and a button row", () => {
  const contact = section("contact-heading");
  const h = contact.indexOf('<Heading id="contact-heading">Contact</Heading>');
  const lead = contact.indexOf("<Lead>{AVAILABILITY}</Lead>");
  const row = contact.indexOf("<HeroActions>");
  assert.ok(h > -1 && lead > h && row > lead, "order must be heading, availability Lead, HeroActions");

  // Word for word with the hero: both render the one constant.
  assert.ok(app.includes(`const AVAILABILITY = "${AVAILABILITY}";`), "availability line altered");
  assert.ok(app.includes('<SectionIntro className="hero-availability">{AVAILABILITY}</SectionIntro>'));
  assert.equal(portfolio.split(AVAILABILITY).length - 1, 2, "docs/portfolio.md should carry the line in Hero and Contact");

  const buttons = [...contact.slice(row, contact.indexOf("</HeroActions>")).matchAll(/<a\b([^>]*)>\s*([^<]*?)\s*<\/a>/g)];
  assert.deepEqual(
    buttons.map((b) => [b[2], b[1].match(/href="([^"]*)"/)?.[1], b[1].match(/className="([^"]*)"/)?.[1]]),
    [
      ["Email me", "mailto:josh@protolabs.studio", "pl-btn pl-btn--primary"],
      ["Résumé", "/josh-mabry-resume.pdf", "pl-btn"],
      ["LinkedIn", "https://linkedin.com/in/mabry1985", "pl-btn"],
      ["GitHub", "https://github.com/mabry1985", "pl-btn"],
      ["protoLabs.studio", "https://protolabs.studio", "pl-btn"],
    ],
  );
  for (const b of buttons.slice(1)) {
    assert.match(b[1], /target="_blank"/);
    assert.match(b[1], /rel="noreferrer noopener"/);
  }
  assert.doesNotMatch(contact, /<TextLink|\{" · "\}/, "the dot-separated link row is retired");
  for (const [label, href] of buttons.map((b) => [b[2], b[1].match(/href="([^"]*)"/)[1]])) {
    assert.ok(portfolio.includes(`**${label}** (\`${href}\`)`), `${label}: out of sync in docs/portfolio.md`);
  }
});

test("nothing local restyles the primary button", () => {
  assert.doesNotMatch(css, /\.pl-btn/, "src/index.css must not override design-system button styles");
  for (const a of anchors("mailto:josh@protolabs.studio")) {
    assert.match(a, /className="pl-btn pl-btn--primary"/);
    assert.doesNotMatch(a, /\bstyle=/);
  }
});

// ── Command palette hint ──────────────────────────────────────────────────────

test("the ⌘K shortcut is mentioned once, on the palette card, not in the hero", () => {
  assert.doesNotMatch(appRaw, /PaletteHint/);
  const hero = appRaw.slice(appRaw.indexOf("<Hero"), appRaw.indexOf("</Hero>"));
  assert.doesNotMatch(hero, /PaletteShortcut|⌘K/);
  assert.equal(appRaw.match(/<PaletteShortcut \/>/g)?.length, 1);
  assert.equal(portfolio.match(/Press ⌘K/g)?.length, 1);
});
