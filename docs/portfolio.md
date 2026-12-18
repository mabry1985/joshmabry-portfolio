# Portfolio copy

> Surface: `joshmabry.dev` (this repo's site, `src/App.tsx`). **Register: consulting
> "I".** Derived from the positioning brief: one position, agent systems
> and the interfaces people run them through. The lead case studies are where the agent
> and the interface meet (console and agent-UI components, delivery gates); design
> systems and FEWS NET are supporting work. This is the source copy; the site renders
> it. Keep both in sync.

## Skip link

The first focusable element on the page, hidden until it takes focus: **Skip to content** (`#main`).

## Hero

**Josh Mabry · Product engineer**

# I build agent systems and the interfaces people run them through.

Right now that's protoAgent, an open-source agent framework I designed, and the console I built to run it. Before that, I worked on design systems and data visualization.

*Actions:* **Email me** (mailto) · **Résumé** (`/josh-mabry-resume.pdf`) · **GitHub**

I'm looking for product engineering work, full-time or contract. Remote, from Portland, OR.

## Case study · Agent interfaces

### A console for running agents

I built a React console for running my agents. It shows what each one is doing, which tools it's calling and what came back, so you can tell when to step in.

It's built on the protoLabs design system, which I also built. The run shown here uses one of its components, the tool card. Each call shows its status and opens up to show the input, the result and any subagent calls.

Button: [Browse the components in Storybook](https://storybook.protolabs.studio)

*Specimen:* an illustrative run (plan, implement, review lanes, CI) drawn with the
ToolCard component from the protoLabs design system, captioned "Illustrative run, drawn
with the ToolCard component from the protoLabs design system." Not a recorded trace;
no durations.

## Case study · Delivery gates

### Making agents admit when they didn't finish

protoAgent's review subagents sometimes stopped before they returned any findings. I measured how often it happened, then added a check. The agent gets a nudge or two, and if it still hasn't delivered, the work is labeled incomplete.

I build protoAgent by directing AI coding agents, with tests and review on every change, and every bug I fix gets a regression test. Outside contributors test it, file issues and send pull requests.

Button: [Read the protoAgent source](https://github.com/protoLabsAI/protoAgent)

## Supporting work · Design systems and accessibility

### Design systems and data visualization

- **FEWS NET** (`data viz`): At Phase2 I led the component library and the charts and maps for FEWS NET, the famine early warning network. Everything had to be accessible on the web and also print in their PDF reports, so we worked out the tradeoffs before building. [FEWS NET's public visualization specification](https://help.fews.net/brand/visualizations)
- **GlyphKit** (`38 primitives`): A component library of 38 primitives, built with accessibility in mind, with its own tokens, motion and theming. [glyphkit.design](https://glyphkit.design)

## How I work

### From the problem to the release

1. **Problem.** Discovery with the people who have it. Scope set by what can ship.
2. **Design.** Interfaces built on a design system, with accessibility in the build, not after it.
3. **Build.** React and TypeScript in front. Python, agent workflows and retrieval behind.
4. **Ship.** CI and review gates on every change, a regression test for every bug, weekly releases.

## Experience

### Where I've worked

- **2024–present · protoLabs.studio, Product Engineer.** AI systems R&D. Built the React operator console the agent fleet is run from, designed protoAgent and the coding-agent workflow it is built with, and shipped two design systems with published Storybooks, including agent-UI components. Part-time until Nov 2025.
- **2023–2025 · Knapsack, Product Engineer & AI Lead.** Built features from product design to release on a design-system SaaS platform, in Next.js with type-safe GraphQL clients. Built an internal RAG assistant for developers, served through Slack and a CLI, that cut documentation search time 70%. Ran full accessibility audits and drove the remediation.
- **2021–2023 · Phase2, Product Engineer, Design Systems.** Led the UI component library and owned the data-visualization layer for FEWS NET. Built React component libraries adopted across client engineering teams, with Storybook documentation and testing infrastructure. WCAG 2.1 audits and remediation.

## Other work

### Other work

- **protoLab** (Models): Self-hosted inference and evaluation lab (vLLM, LiteLLM, Langfuse) that benchmarks local models against frontier models on agent tasks.
- **ORBIS** (Voice): Voice-first AI companion in Rust and Tauri. Speech and a small model on-device; heavier reasoning goes to the agent fleet over A2A.

## Contact

### Get in touch

I'm looking for product engineering work, full-time or contract. Remote, from Portland, OR.

*Actions:* **Email me** (`mailto:josh@protolabs.studio`) · **Résumé** (`/josh-mabry-resume.pdf`) · **LinkedIn** (`https://linkedin.com/in/mabry1985`) · **GitHub** (`https://github.com/mabry1985`) · **protoLabs.studio** (`https://protolabs.studio`)
