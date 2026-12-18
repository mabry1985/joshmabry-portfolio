# PROTO.md — agent grounding for joshmabry-portfolio

Canonical instructions for coding agents working in this repo. `package.json` is the authoritative source for every
version and script named below.

## 1. What this repo is

Josh Mabry's personal portfolio site (ships to joshmabry.dev). Stack: Vite 6 +
React 19 + TypeScript. Package manager is **pnpm@10.18.2** (see `packageManager` in
`package.json`). Always use `pnpm`, never `npm` or `yarn`. The package is `private`;
there is no publish step.

## 2. Build / run / test

All scripts live in `package.json`:

| Command | What it does |
|---|---|
| `pnpm dev` | Vite dev server (port 5190, bound to the network) |
| `pnpm build` | Production build to `dist/` |
| `pnpm preview` | Serve the built `dist/` |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm gate` | `pnpm typecheck && pnpm build` — **the gate.** Run it before every push. |
| `pnpm resume:pdf` | `docs/resume.md` → `public/josh-mabry-resume.pdf` |
| `pnpm og:image` | `scripts/build-og.mjs` → `public/og-image.png` (1200×630 share card) |
| `pnpm test` | Copy guardrails (`node --test`, `test/copy.test.mjs`) |
| `pnpm fonts:sync` | Subset Geist / Geist Mono from the `geist` package into `public/fonts/` (proposed, redesign branch) |

`resume:pdf` runs `scripts/build-resume.mjs`, which renders a markdown
résumé to an ATS-safe PDF via headless Chrome (`puppeteer-core`; set `CHROME_PATH`
if no Chrome is auto-detected). There is one canonical résumé (variants retired); `pnpm test` holds the copy
guardrails, and CI runs it after `pnpm gate`.

`og:image` runs `scripts/build-og.mjs`, which renders the social share card
(`og:image` / `twitter:image` in `index.html`) with the same headless Chrome and
`CHROME_PATH` override. The card inlines `@protolabsai/design`'s tokens and base
CSS and the portrait. Regenerate and commit `public/og-image.png` when the hero
headline, the portrait or the design tokens change.

## 3. Shared dependencies — READ THIS FIRST

This site has **no app-specific CSS framework and no local design system.** It
renders entirely through two real npm packages:

- **`@protolabsai/ui`** — the components. Used in `src/App.tsx`: `Hero`, `Container`,
  `Section`, `Grid`, `Eyebrow`, `GradientText`, `Lead`, `Row`, `Prose`, `TextLink`,
  `Card`, `Tag`, `Heading`, `HeroActions`, `Steps`/`Step`, `Checks`/`Check`, and
  `ToolCard` (from `@protolabsai/ui/tool-card`) for the workflow specimen.
- **`@protolabsai/design`** — the tokens and base styles, imported as CSS in
  `src/index.css` (`@protolabsai/design/css` + `@protolabsai/ui/styles.css`).

**The version source of truth is `package.json`**, currently `@protolabsai/ui`
`^0.59.1` and `@protolabsai/design` `^0.9.0`. Do not trust version numbers quoted
in prose elsewhere.

`@protolabsai/ui` dropped its root barrel after 0.3.x; it now ships subpath exports,
so import each component from the module that owns it, matching `src/App.tsx`:

```ts
import { Container, Grid, Row, Section } from "@protolabsai/ui/layout";
import { Card, Eyebrow, Tag, TextLink } from "@protolabsai/ui/primitives";
import { Check, Checks, GradientText, Heading, Hero, HeroActions, Lead, Prose, Step, Steps } from "@protolabsai/ui/marketing";
import { ToolCard, ToolCardList, ToolSection } from "@protolabsai/ui/tool-card";
```

The rules, in the imperative:

- **Use the real packages.** Every visible element on the page should be a
  `@protolabsai/ui` component styled by `@protolabsai/design` tokens.
- **Never fabricate a lookalike component.** Do not hand-roll your own `Hero`,
  `Card`, `Button`, etc. that mimics the design system.
- **Never hand-roll a local token file.** Colors, spacing, radii, borders, and type
  come from `@protolabsai/design`. Reference the token, don't redefine it.
- **Never inline a style a token already covers.** Reach for the token or the
  component prop, not a magic hex/px value.
- **If a component you need does not exist in `@protolabsai/ui`, stop and say so.**
  Do not invent one. Flag the gap so a real component can be added upstream.

### Proposed amendment (2026-12-17, pending Josh): craft stylesheets

> From the redesign prototype. Not in force until Josh
> approves; on approval, fold into §3 and §4 and drop this heading.

- `src/craft/` holds the site's craft pieces (run replay, theme study, chart study,
  craft log, the command-palette host). They compose `@protolabsai/ui` components
  (ToolCard, Tabs, Badge, Switch, Table, CommandPalette, Kbd) and only add what the
  design system does not ship.
- **One site-local stylesheet, `src/craft/craft.css`,** is allowed for those pieces.
  It uses `--pl-*` tokens only for color, spacing, radius, type and motion: no hex, no
  color functions, no local token file. `test/layout.test.mjs` enforces this. The two
  custom properties it defines (`--series`, `--dash`) only map chart series onto
  `--pl-color-chart-*` tokens and dash patterns.
- A piece that turns out reusable (the replay player, `.sr-only`) is a candidate to move
  upstream into `@protolabsai/ui`.
- `craft.css` also carries the site's identity layer (pass 2): the display type scale
  (multiples of `--pl-font-base-size`; tracking in `em`, since the design system has no
  display-size or tracking tokens), the drafting-grid ground, `::selection`, and the
  section entrance. Still tokens only for colour, space, radius and motion.
- **Fonts: `src/fonts.css`** declares Geist and Geist Mono (the faces `--pl-font-sans` and
  `--pl-font-mono` name), self-hosted from the `geist` package as Latin subsets in
  `public/fonts/`. `pnpm fonts:sync` regenerates them; `index.html` preloads the sans face.
  `test/fonts.test.mjs` guards it.
- `index.css` stays layout-only (hero grid, section heads, bento grid, section rhythm, contact).

## 4. Layout

The app is one file: `src/App.tsx`. `src/main.tsx` is the entry that mounts it and
imports the CSS.

`src/index.css` is **layout-only** — it holds the hero grid (`.hero-grid`,
`.hero-line`, `.hero-art`) and the portrait knobs (`.hero-art__ring` `max-width`,
`.hero-portrait` `aspect-ratio` / `border-radius` via `--portrait-radius`), plus a
couple of section-spacing margins. All brand styling — color, type, chrome — comes
from the imported `styles.css` + tokens, not from `index.css`. Keep `index.css`
scoped to structural layout the design system doesn't own; don't grow it into a
second stylesheet.

## 5. Copy

Canonical copy lives **one-doc-per-surface in `docs/`**, all derived from
Josh's positioning brief (kept privately): `resume.md`, `portfolio.md`, `linkedin.md`,
`github-profile.md`. These docs are the source of truth for what each surface says.

Site and `docs/` must stay in sync **in both directions**: if you change copy that
is rendered in `src/App.tsx`, update the matching doc; if you change a doc, update
the site. The résumé PDF in `public/` is generated from `docs/resume.md` via
`pnpm resume:pdf`, so regenerate it after editing the résumé.

## 6. Voice

This repo is a personal brand surface; voice is load-bearing.

- **Em-dash-light.** Prefer periods, commas, and colons.
- **No founder-origin-myth. No hero narrative.** Lead with the fact, not the story.
- **Banned lexicon:** "AI-native", "AI-powered", "the future of", and founder-thirst
  phrasing. Do not use them.
- **The wordmark is exactly `protoLabs.studio`** — that capitalization, that spelling.

## 7. Do / don't

- **Do** run `pnpm gate` before every push.
- **Do** keep changes additive; preserve existing behavior, guards, and fallbacks.
- **Don't** blanket-ignore `.proto/`. `.gitignore` deliberately ignores only the
  scratch paths under it (`.proto/memory/`, `.proto/session-notes.md`,
  `.proto/repo-map-cache.json`); `.proto/evolve/` holds versioned skills and must
  stay tracked. Never add `.proto/` wholesale to `.gitignore`.
- **Don't** treat `.github/workflows/deploy.yml` as a review gate. It is a deploy
  workflow (build + `wrangler pages deploy` to Cloudflare Pages, production on
  `main`, previews on PRs). There is no independent PR CI, so run the gate yourself;
  don't assume a PR is verified because it opened.
- **Don't** reach for `npm` or `yarn`. pnpm only.
