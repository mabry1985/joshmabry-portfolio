// @protolabsai/ui dropped its root barrel after 0.3.x — the library is now 15
// subpath exports, so each component is imported from the module that owns it.
import { Container, Grid, Row, Section } from "@protolabsai/ui/layout";
import { Card, Eyebrow, Tag, TextLink } from "@protolabsai/ui/primitives";
import {
  GradientText,
  Heading,
  Hero,
  HeroActions,
  Lead,
  Prose,
  SectionIntro,
  Step,
  Steps,
} from "@protolabsai/ui/marketing";
import { ToolCard, ToolCardList, ToolSection } from "@protolabsai/ui/tool-card";

// Every claim on this page traces to Josh's positioning brief. Change the copy
// doc (docs/portfolio.md) and this file together.

const HOW = [
  {
    title: "Problem",
    body: "Discovery with the people who have it. Scope set by what can ship.",
  },
  {
    title: "Design",
    body: "Interfaces built on a design system, with accessibility in the build, not after it.",
  },
  {
    title: "Build",
    body: "React and TypeScript in front. Python, agent workflows and retrieval behind.",
  },
  {
    title: "Ship",
    body: "CI and review gates on every change, a regression test for every bug, weekly releases.",
  },
];

const EXPERIENCE = [
  {
    label: "2024–present",
    name: "protoLabs.studio, Product Engineer",
    desc: "AI systems R&D. Built the React operator console the agent fleet is run from, designed protoAgent and the coding-agent workflow it is built with, and shipped two design systems with published Storybooks, including agent-UI components. Part-time until Nov 2025.",
  },
  {
    label: "2023–2025",
    name: "Knapsack, Product Engineer & AI Lead",
    desc: "Built features from product design to release on a design-system SaaS platform, in Next.js with type-safe GraphQL clients. Built an internal RAG assistant for developers, served through Slack and a CLI, that cut documentation search time 70%. Ran full accessibility audits and drove the remediation.",
  },
  {
    label: "2021–2023",
    name: "Phase2, Product Engineer, Design Systems",
    desc: "Led the UI component library and owned the data-visualization layer for FEWS NET. Built React component libraries adopted across client engineering teams, with Storybook documentation and testing infrastructure. WCAG 2.1 audits and remediation.",
  },
];

const OTHER_WORK = [
  {
    label: "Models",
    name: "protoLab",
    desc: "Self-hosted inference and evaluation lab (vLLM, LiteLLM, Langfuse) that benchmarks local models against frontier models on agent tasks.",
    href: "https://github.com/protoLabsAI/protoLab",
  },
  {
    label: "Voice",
    name: "ORBIS",
    desc: "Voice-first AI companion in Rust and Tauri. Speech and a small model on-device; heavier reasoning goes to the agent fleet over A2A.",
    href: "https://orbis.protolabs.studio",
  },
];

// The availability line. The hero and the closing call to action say it word
// for word, so it lives in one place.
const AVAILABILITY =
  "I'm looking for product engineering work, full-time or contract. Remote, from Portland, OR.";

/* An illustrative run, rendered with the ToolCard from the protoLabs design
   system: the same component the operator console uses. It shows the shape of
   the delivery workflow (plan, implement, review lanes, CI), not a recorded
   trace, and the caption says so. No durations: they would be invented. */
function WorkflowSpecimen() {
  return (
    <figure className="specimen">
      <ToolCardList>
        <ToolCard name="plan · issue → spec" status="done" />
        <ToolCard
          name="task · implement"
          status="done"
          nested={
            <>
              <ToolCard name="read_file" status="done" />
              <ToolCard name="edit_file" status="done" />
              <ToolCard name="run_tests" status="done" />
            </>
          }
        />
        <ToolCard
          name="task · review panel"
          status="running"
          defaultOpen
          nested={
            <>
              <ToolCard name="lane · correctness" status="done" />
              <ToolCard name="lane · tests" status="done" />
              <ToolCard name="lane · cross-file" status="running" />
            </>
          }
        >
          <ToolSection label="gate">
            <p className="specimen__note">
              A lane that ends without its findings gets a bounded nudge, then is labelled incomplete.
            </p>
          </ToolSection>
        </ToolCard>
        <ToolCard name="ci · checks" status="running" />
      </ToolCardList>
      <figcaption>
        Illustrative run, drawn with the ToolCard component from the protoLabs design system.
      </figcaption>
    </figure>
  );
}

export function App() {
  return (
    <>
      {/* First focusable element on the page. Hidden until it takes focus
          (.skip-link in index.css); the chrome is the design system's pl-btn. */}
      <a href="#main" className="pl-btn skip-link">
        Skip to content
      </a>
      <main id="main">
        <Hero>
          <Container>
            <div className="hero-grid">
              <div className="hero-copy">
                <Eyebrow>Josh Mabry · Product engineer</Eyebrow>
                {/* Each span is its own inline-block so the line breaks BETWEEN
                    the two clauses, never through one. */}
                <h1>
                  <span className="hero-line">I build agent systems</span>{" "}
                  <span className="hero-line">
                    and <GradientText>the interfaces</GradientText> people run them through.
                  </span>
                </h1>
                <Lead>
                  Right now that's protoAgent, an open-source agent framework I designed, and the
                  console I built to run it. Before that, I worked on design systems and data
                  visualization.
                </Lead>
                <HeroActions>
                  <a href="mailto:josh@protolabs.studio" className="pl-btn pl-btn--primary">
                    Email me
                  </a>
                  <a href="/josh-mabry-resume.pdf" target="_blank" rel="noreferrer noopener" className="pl-btn">
                    Résumé
                  </a>
                  <a href="https://github.com/mabry1985" target="_blank" rel="noreferrer noopener" className="pl-btn">
                    GitHub
                  </a>
                </HeroActions>
                <SectionIntro className="hero-availability">{AVAILABILITY}</SectionIntro>
              </div>
              <div className="hero-art">
                <div className="hero-art__ring">
                  <img src="/josh.png" alt="Josh Mabry" className="hero-portrait" width={460} height={460} />
                </div>
              </div>
            </div>
          </Container>
        </Hero>

        <Section id="agent-interfaces">
          <Container>
            <Eyebrow>Case study · Agent interfaces</Eyebrow>
            <Grid cols={{ base: 1, md: 2 }} gap="lg" className="case">
              <div>
                <Heading>A console for running agents</Heading>
                <Prose>
                  <p>
                    I built a React console for running my agents. It shows what each one is doing,
                    which tools it's calling and what came back, so you can tell when to step in.
                  </p>
                  <p>
                    It's built on the protoLabs design system, which I also built. The run shown here
                    uses one of its components, the tool card. Each call shows its status and opens up
                    to show the input, the result and any subagent calls.
                  </p>
                </Prose>
                <p className="case__links">
                  <a
                    href="https://storybook.protolabs.studio"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="pl-btn"
                  >
                    Browse the components in Storybook
                  </a>
                </p>
              </div>
              <WorkflowSpecimen />
            </Grid>
          </Container>
        </Section>

        <Section id="delivery-gates">
          <Container>
            <Eyebrow>Case study · Delivery gates</Eyebrow>
            <div className="case">
              <Heading>Making agents admit when they didn't finish</Heading>
              <Prose>
                <p>
                  protoAgent's review subagents sometimes stopped before they returned any findings. I
                  measured how often it happened, then added a check. The agent gets a nudge or two,
                  and if it still hasn't delivered, the work is labeled incomplete.
                </p>
                <p>
                  I build protoAgent by directing AI coding agents, with tests and review on every
                  change, and every bug I fix gets a regression test. Outside contributors test it,
                  file issues and send pull requests.
                </p>
              </Prose>
              <p className="case__links">
                <a
                  href="https://github.com/protoLabsAI/protoAgent"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="pl-btn"
                >
                  Read the protoAgent source
                </a>
              </p>
            </div>
          </Container>
        </Section>

        <Section id="design-and-accessibility">
          <Container>
            <Eyebrow>Supporting work · Design systems and accessibility</Eyebrow>
            <Heading>Design systems and data visualization</Heading>
            <Grid cols={{ base: 1, md: 2 }} gap="md" className="case">
              <Card>
                <div className="case__card-head">
                  <h3>FEWS NET</h3>
                  <Tag>data viz</Tag>
                </div>
                <p className="case__card-body">
                  At Phase2 I led the component library and the charts and maps for FEWS NET, the
                  famine early warning network. Everything had to be accessible on the web and also
                  print in their PDF reports, so we worked out the tradeoffs before building.
                </p>
                <TextLink href="https://help.fews.net/brand/visualizations" external>
                  FEWS NET's public visualization specification
                </TextLink>
              </Card>
              <Card>
                <div className="case__card-head">
                  <h3>GlyphKit</h3>
                  <Tag>38 primitives</Tag>
                </div>
                <p className="case__card-body">
                  A component library of 38 primitives, built with accessibility in mind, with its own tokens, motion and
                  theming.
                </p>
                <TextLink href="https://glyphkit.design" external>
                  glyphkit.design
                </TextLink>
              </Card>
            </Grid>
          </Container>
        </Section>

        <Section>
          <Container>
            <Eyebrow>How I work</Eyebrow>
            <Heading>From the problem to the release</Heading>
            <Steps className="how">
              {HOW.map((s, i) => (
                <Step key={s.title} n={String(i + 1)} title={s.title}>
                  {s.body}
                </Step>
              ))}
            </Steps>
          </Container>
        </Section>

        <Section>
          <Container>
            <Eyebrow>Experience</Eyebrow>
            <Heading>Where I've worked</Heading>
            <div className="rows">
              {EXPERIENCE.map((e) => (
                <Row key={e.name} label={e.label} name={e.name} desc={e.desc} />
              ))}
            </div>
          </Container>
        </Section>

        <Section>
          <Container>
            <Eyebrow>Other work</Eyebrow>
            <Heading>Other work</Heading>
            <div className="rows">
              {OTHER_WORK.map((w) => (
                <Row key={w.name} label={w.label} name={w.name} desc={w.desc} href={w.href} external />
              ))}
            </div>
          </Container>
        </Section>

        <Section>
          <Container>
            <Eyebrow>Contact</Eyebrow>
            <Heading>Get in touch</Heading>
            <Lead>{AVAILABILITY}</Lead>
            <HeroActions>
              <a href="mailto:josh@protolabs.studio" className="pl-btn pl-btn--primary">
                Email me
              </a>
              <a href="/josh-mabry-resume.pdf" target="_blank" rel="noreferrer noopener" className="pl-btn">
                Résumé
              </a>
              <a href="https://linkedin.com/in/mabry1985" target="_blank" rel="noreferrer noopener" className="pl-btn">
                LinkedIn
              </a>
              <a href="https://github.com/mabry1985" target="_blank" rel="noreferrer noopener" className="pl-btn">
                GitHub
              </a>
              <a href="https://protolabs.studio" target="_blank" rel="noreferrer noopener" className="pl-btn">
                protoLabs.studio
              </a>
            </HeroActions>
          </Container>
        </Section>
      </main>
    </>
  );
}
