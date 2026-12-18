# Portfolio copy

> Surface: `joshmabry.dev` (this repo's site, `src/App.tsx` and the components in
> `src/craft/`). **Register: consulting "I".**
>
> **Redesign copy, branch `design/frontend-showcase` (2026-12-17), approved by Josh.** Derived
> from the positioning brief ("Current lead, 2026-12-17"): front-end and design
> engineering lead, and agent systems are the subject the interfaces serve. The site shows the work as interactive demos: a run replay, a theme study, the
> command palette, and a screen and print chart study. This is the source copy; the site
> renders it. Keep both in sync.

## Skip link

The first focusable element on the page, hidden until it takes focus: **Skip to content** (`#main`).

## Hero

**Josh Mabry · Product engineer**

# I build interfaces and the systems behind them.

Right now that's the protoLabs design system and the React console I built on it to run protoAgent, an open-source agent framework I designed. Before that, I built component libraries and accessible data visualization.

*Actions:* **Email me** (mailto) · **Résumé** (`/josh-mabry-resume.pdf`) · **GitHub**

I'm looking for product engineering work, full-time or contract. Remote, from Portland, OR.

### Run replay (beside the hero copy)

A scripted, illustrative agent run played back with the ToolCard component. Scenario
switch: **Lane delivers** / **Lane stays silent**. Controls: restart, previous step,
play/pause, next step, a timeline scrubber. Caption: "Illustrative run, drawn with the
ToolCard component from the protoLabs design system." No durations.

Steps (both scenarios share the first eight):

1. The agent turns the issue into a spec.
2. Implementation starts in a subagent. It reads the files it will change.
3. It edits the code.
4. It runs the tests.
5. Implementation is done. Three review lanes start in parallel.
6. The correctness and tests lanes return their findings.
7. The cross-file lane stops. Its turn ends without the completion marker.
8. The completion check sees the marker is missing and sends a short nudge. The lane resumes.

*Lane delivers:* The lane delivers its findings. The review panel is complete. / CI checks
run on the change. / Checks pass. The run is done.

*Lane stays silent:* The lane stops again without findings. / The check sends its second
and last nudge. / Still no findings. The lane is labeled incomplete. / CI checks run on the
change. / Checks pass. The cross-file lane keeps its incomplete label.

Note under the replay:

The replay shows protoAgent's completion check. Review lanes sometimes stopped before they returned any findings. I measured how often it happened, then added the check. It sends a short nudge, at most twice, and then labels the lane incomplete. [Read the protoAgent source](https://github.com/protoLabsAI/protoAgent)

## Work

- **Theme study.** The page uses tokens from the protoLabs design system. Pick a theme to switch the whole page. Contrast ratios update as you switch.
- **Command palette.** The design system's command palette, set up for this page. Press ⌘K. (Ctrl K off a Mac. The cell shows the real palette inline as a preview; clicking it or the **Open the command palette** button opens it.)
- **Screen and print.** At FEWS NET, charts had to work on screen and in printed PDF reports. This is a small rebuild of that problem with made-up data. (Chart: "Price index by month, three markets, illustrative values", with a Screen / Print switch and a data table.)
- **Links** (a column of link tiles in the grid, each with its host name above the link): [protoLabs design system in Storybook](https://storybook.protolabs.studio) (`storybook.protolabs.studio`) · [GlyphKit](https://glyphkit.design) (`glyphkit.design`), with the line "38 primitives with their own tokens, motion and theming." · [FEWS NET's public visualization specification](https://help.fews.net/brand/visualizations) (`help.fews.net`)

## Craft log

No dates on entries (Josh, 2026-12-17).

- **A disclosure that keeps its state.** The tool card keeps the open or closed state you set when its status changes.
- **A reduced-motion fallback.** With reduced motion on, the run replay doesn't autoplay and new cards appear in place. The switch previews this without changing your system setting.

## Experience

- **2024–present · protoLabs.studio, Product Engineer.** The protoLabs design system and its Storybook, and the React console protoAgent is run from.
- **2023–2025 · Knapsack, Product Engineer & AI Lead.** Features on a design-system SaaS platform in Next.js, plus accessibility audits and remediation.
- **2021–2023 · Phase2, Product Engineer, Design Systems.** The UI component library and data visualization for FEWS NET, plus WCAG 2.1 audits.

Also see [protoLab](https://github.com/protoLabsAI/protoLab), a self-hosted model evaluation lab, and [ORBIS](https://orbis.protolabs.studio), a voice companion in Rust and Tauri.

## Contact

(With the portrait, small, beside the heading.)

I'm looking for product engineering work, full-time or contract. Remote, from Portland, OR.

*Actions:* **Email me** (`mailto:josh@protolabs.studio`) · **Résumé** (`/josh-mabry-resume.pdf`) · **LinkedIn** (`https://linkedin.com/in/mabry1985`) · **GitHub** (`https://github.com/mabry1985`) · **protoLabs.studio** (`https://protolabs.studio`)
