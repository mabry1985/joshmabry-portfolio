// @protolabsai/ui dropped its root barrel after 0.3.x — the library is now 15
// subpath exports, so each component is imported from the module that owns it.
import { Container, Row, Section } from "@protolabsai/ui/layout";
import { Card, Eyebrow, TextLink } from "@protolabsai/ui/primitives";
import { Heading, Hero, HeroActions, Lead, SectionIntro } from "@protolabsai/ui/marketing";
import { ChartStudy } from "./craft/ChartStudy";
import { CraftLog } from "./craft/CraftLog";
import { RunReplay } from "./craft/RunReplay";
import { PaletteShortcut, SitePalette } from "./craft/SitePalette";
import { useReveal } from "./craft/reveal";
import { ThemeStudy } from "./craft/ThemeStudy";

// Every claim on this page traces to Josh's positioning brief. Change the copy
// doc (docs/portfolio.md) and this file together.
// The craft pieces live in src/craft/ (components, the replay script, and the
// one site-local stylesheet they share, craft.css).

const EXPERIENCE = [
  {
    label: "2024–present",
    name: "protoLabs.studio, Product Engineer",
    desc: "The protoLabs design system and its Storybook, and the React console protoAgent is run from.",
  },
  {
    label: "2023–2025",
    name: "Knapsack, Product Engineer & AI Lead",
    desc: "Features on a design-system SaaS platform in Next.js, plus accessibility audits and remediation.",
  },
  {
    label: "2021–2023",
    name: "Phase2, Product Engineer, Design Systems",
    desc: "The UI component library and data visualization for FEWS NET, plus WCAG 2.1 audits.",
  },
];

// The availability line. The hero and the closing call to action say it word
// for word, so it lives in one place.
const AVAILABILITY =
  "I'm looking for product engineering work, full-time or contract. Remote, from Portland, OR.";

export function App() {
  useReveal();
  return (
    <>
      {/* First focusable element on the page. Hidden until it takes focus
          (.skip-link in index.css); the chrome is the design system's pl-btn. */}
      <a href="#main" className="pl-btn skip-link">
        Skip to content
      </a>
      <main id="main">
        <Hero className="hero">
          <Container className="page-wide">
            {/* The headline leads the copy column; the run replay sits beside
                it from the top of the hero, so a wide first screen shows both. */}
            <div className="hero-grid">
              <div className="hero-copy">
                <div className="hero-head">
                  <Eyebrow>Josh Mabry · Product engineer</Eyebrow>
                  <h1 className="hero-title">I build interfaces and the systems behind them.</h1>
                </div>
                <Lead>
                  Right now that's the protoLabs design system and the React console I built on it to run
                  protoAgent, an open-source agent framework I designed. Before that, I built component libraries
                  and accessible data visualization.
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
                <RunReplay id="replay" />
                <p className="hero-note">
                  The replay shows protoAgent's completion check. Review lanes sometimes stopped before they
                  returned any findings. I measured how often it happened, then added the check. It sends a short
                  nudge, at most twice, and then labels the lane incomplete.{" "}
                  <TextLink href="https://github.com/protoLabsAI/protoAgent" external>
                    Read the protoAgent source
                  </TextLink>
                </p>
              </div>
            </div>
          </Container>
        </Hero>

        <Section id="work" aria-labelledby="work-heading">
          <Container className="page-wide">
            <div className="section-head">
              <Heading id="work-heading">Work</Heading>
            </div>
            {/* A 12-column bento. Row one: theme study and the command palette
                (with the real palette rendered inline). Row two: the chart
                study and a column of link tiles, stretched to its height. */}
            <div className="bento">
              <Card className="bento__tile bento__tile--theme">
                <h3>Theme study</h3>
                <p className="bento__body">
                  The page uses tokens from the protoLabs design system. Pick a theme to switch the whole page.
                  Contrast ratios update as you switch.
                </p>
                <ThemeStudy />
              </Card>

              <Card className="bento__tile bento__tile--palette">
                <h3>Command palette</h3>
                <p className="bento__body">
                  The design system's command palette, set up for this page. Press <PaletteShortcut />.
                </p>
                <SitePalette />
              </Card>

              <Card className="bento__tile bento__tile--chart">
                <h3>Screen and print</h3>
                <p className="bento__body">
                  At FEWS NET, charts had to work on screen and in printed PDF reports. This is a small rebuild of
                  that problem with made-up data.
                </p>
                <ChartStudy />
              </Card>

              <div className="bento__links" role="group" aria-labelledby="links-heading">
                <h3 id="links-heading" className="bento__links-title">
                  Links
                </h3>
                <Card className="link-tile">
                  <span className="link-tile__host" aria-hidden>
                    storybook.protolabs.studio
                  </span>
                  <TextLink href="https://storybook.protolabs.studio" external>
                    protoLabs design system in Storybook
                  </TextLink>
                </Card>
                <Card className="link-tile">
                  <span className="link-tile__host" aria-hidden>
                    glyphkit.design
                  </span>
                  <div>
                    <TextLink href="https://glyphkit.design" external>
                      GlyphKit
                    </TextLink>
                    <p className="link-tile__note">38 primitives with their own tokens, motion and theming.</p>
                  </div>
                </Card>
                <Card className="link-tile">
                  <span className="link-tile__host" aria-hidden>
                    help.fews.net
                  </span>
                  <TextLink href="https://help.fews.net/brand/visualizations" external>
                    FEWS NET's public visualization specification
                  </TextLink>
                </Card>
              </div>
            </div>
          </Container>
        </Section>

        <Section id="craft" aria-labelledby="craft-heading">
          <Container className="page-wide">
            <div className="section-head">
              <Heading id="craft-heading">Craft log</Heading>
            </div>
            <CraftLog />
          </Container>
        </Section>

        <Section id="experience" aria-labelledby="experience-heading">
          <Container className="page-wide">
            <div className="section-head">
              <Heading id="experience-heading">Experience</Heading>
            </div>
            <div className="rows">
              {EXPERIENCE.map((e) => (
                <Row key={e.name} label={e.label} name={e.name} desc={e.desc} />
              ))}
            </div>
            <p className="other-work">
              Also see{" "}
              <TextLink href="https://github.com/protoLabsAI/protoLab" external>
                protoLab
              </TextLink>
              , a self-hosted model evaluation lab, and{" "}
              <TextLink href="https://orbis.protolabs.studio" external>
                ORBIS
              </TextLink>
              , a voice companion in Rust and Tauri.
            </p>
          </Container>
        </Section>

        <Section id="contact" aria-labelledby="contact-heading">
          <Container className="page-wide">
            <div className="contact">
              <img src="/josh.png" alt="Josh Mabry" className="contact__portrait" width={460} height={460} decoding="async" />
              <div>
                <Heading id="contact-heading">Contact</Heading>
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
              </div>
            </div>
          </Container>
        </Section>
      </main>
    </>
  );
}
