// The run replay: a scripted, illustrative agent run played back with the
// design system's real ToolCard / ToolCardList. Controls: play/pause, step,
// restart, a native range scrubber, and a scenario switch. The current step is
// announced in a polite live region.
//
// Motion rules:
// - Autoplay only while the figure is on screen (IntersectionObserver), and
//   never under prefers-reduced-motion: then it opens on the finished run and
//   moves only when the reader steps it.
// - New cards fade up a few pixels over --pl-motion-base; nothing else moves.
// - Paused means paused: the running spinners stop too.
// - The stage always draws the whole run: steps that haven't happened yet are
//   dimmed, inert placeholders in their final slots, so the stage holds one
//   height for the whole run and there is no blank space while it plays.
//   Switching scenario changes the run's length by one card; the stage height
//   eases to the new size (a user-initiated change, so no layout shift).
// - A thin accent edge along the top of the figure tracks progress.
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Badge } from "@protolabsai/ui/primitives";
import { Tabs } from "@protolabsai/ui/navigation";
import { ToolCard, ToolCardList } from "@protolabsai/ui/tool-card";
import { RUNS, SCENARIOS, type RunNode, type ScenarioId } from "./replay-script";
import "./craft.css";

/** Time each step holds during playback. A playback cadence, not a claim about
 *  how long anything takes in a real run. */
const STEP_MS = 1600;

type Slot = RunNode & { pending?: boolean; nested?: Slot[] };

/** The finished run's shape, with every node the current step already has
 *  swapped in live and the rest marked pending. Nodes are only ever appended,
 *  so the finished tree is a superset of every step's tree, in the same order. */
function withSlots(final: RunNode[], live: Map<string, RunNode>): Slot[] {
  return final.map((f) => {
    const nested = f.nested?.length ? withSlots(f.nested, live) : undefined;
    const l = live.get(f.id);
    return l ? { ...l, nested } : { id: f.id, name: f.name, status: "done", nested, pending: true };
  });
}

function byId(tree: RunNode[], into = new Map<string, RunNode>()) {
  for (const n of tree) {
    into.set(n.id, n);
    if (n.nested) byId(n.nested, into);
  }
  return into;
}

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
}

function Cards({ tree, changed }: { tree: Slot[]; changed: Set<string> }) {
  return (
    <>
      {tree.map((n) =>
        n.pending ? (
          // Not reached yet: the card's slot, dimmed, hidden from assistive
          // tech and out of the tab order. Its key differs from the live
          // card's, so the live card mounts (and fades up) when it arrives.
          <div key={`${n.id}:slot`} className="rr-slot" aria-hidden inert>
            <ToolCard
              status="done"
              name={<span className="rr-slot__name">{n.name}</span>}
              nested={n.nested?.length ? <Cards tree={n.nested} changed={changed} /> : undefined}
            />
          </div>
        ) : (
          <ToolCard
            key={n.id}
            className={changed.has(n.id) ? "rr-card rr-card--changed" : "rr-card"}
            status={n.status}
            name={
              <>
                {n.name}
                {n.flag && (
                  <span className="rr-flag">
                    <Badge status={n.flag === "incomplete" ? "error" : "warning"}>{n.flag}</Badge>
                  </span>
                )}
              </>
            }
            nested={n.nested?.length ? <Cards tree={n.nested} changed={changed} /> : undefined}
          />
        ),
      )}
    </>
  );
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const PLAY = "M5 3.5v9l7-4.5z";
const PAUSE = "M5.5 3.5v9M10.5 3.5v9";
const BACK = "M10 4L6 8l4 4";
const FORWARD = "M6 4l4 4-4 4";
const RESTART = "M3 8a5 5 0 1 0 1.5-3.5M3 3v2.5h2.5";

export function RunReplay({ id }: { id?: string }) {
  const reduced = useReducedMotion();
  const [scenario, setScenario] = useState<ScenarioId>("delivers");
  const steps = RUNS[scenario];
  const last = steps.length - 1;

  // Reduced motion opens on the finished run; otherwise on the first step.
  const [step, setStep] = useState(() => (window.matchMedia(REDUCED).matches ? RUNS.delivers.length - 1 : 0));
  const [playing, setPlaying] = useState(() => !window.matchMedia(REDUCED).matches);
  const [inView, setInView] = useState(false);
  const figRef = useRef<HTMLElement>(null);
  const timelineId = useId();
  const captionId = useId();

  // The stage's height follows the run it holds (measured), so a scenario
  // switch can ease between the two lengths instead of jumping.
  const runRef = useRef<HTMLDivElement>(null);
  const [stageH, setStageH] = useState<number>();
  useLayoutEffect(() => {
    const el = runRef.current;
    if (!el) return;
    const measure = () => setStageH(Math.ceil(el.getBoundingClientRect().height));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = figRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The OS setting can change while the page is open: stop and show the end.
  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  const running = playing && inView && !reduced;
  useEffect(() => {
    if (!running) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => Math.min(s + 1, last)), STEP_MS);
    return () => window.clearTimeout(t);
  }, [running, step, last]);

  const goTo = useCallback(
    (i: number) => {
      setPlaying(false);
      setStep(Math.max(0, Math.min(last, i)));
    },
    [last],
  );

  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (step >= last) setStep(0);
    setPlaying(true);
  };

  const restart = () => {
    setStep(0);
    setPlaying(!reduced);
  };

  const pickScenario = (next: string) => {
    const s = next as ScenarioId;
    setScenario(s);
    setStep(reduced ? RUNS[s].length - 1 : 0);
    setPlaying(!reduced);
  };

  const current = steps[step];
  const changed = new Set(current.changed);
  const slots = withSlots(steps[last].tree, byId(current.tree));
  const status = `Step ${step + 1} of ${steps.length}. ${current.caption}`;

  return (
    <figure
      ref={figRef}
      id={id}
      className={`rr${running ? "" : " rr--paused"}`}
      aria-labelledby={captionId}
      data-step={step}
    >
      <span className="rr__progress" aria-hidden>
        <span className="rr__progress-fill" style={{ transform: `scaleX(${last ? step / last : 1})` }} />
      </span>
      <div className="rr__bar">
        <span className="rr__title">Run replay</span>
        <Tabs variant="segmented" ariaLabel="Scenario" items={SCENARIOS} active={scenario} onSelect={pickScenario} />
      </div>

      <div className="rr__stage" style={stageH ? { height: stageH } : undefined}>
        <div ref={runRef}>
          <ToolCardList>
            <Cards tree={slots} changed={changed} />
          </ToolCardList>
        </div>
      </div>

      <p className="rr__status" aria-live="polite" aria-atomic="true">
        {status}
      </p>

      <div className="rr__controls" role="group" aria-label="Replay controls">
        <button type="button" className="pl-btn pl-btn--icon pl-btn--sm" onClick={restart} aria-label="Restart">
          <Icon d={RESTART} />
        </button>
        <button type="button" className="pl-btn pl-btn--icon pl-btn--sm" onClick={() => goTo(step - 1)} aria-disabled={step === 0} aria-label="Previous step">
          <Icon d={BACK} />
        </button>
        <button type="button" className="pl-btn pl-btn--icon pl-btn--sm pl-btn--primary" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
          <Icon d={playing ? PAUSE : PLAY} />
        </button>
        <button type="button" className="pl-btn pl-btn--icon pl-btn--sm" onClick={() => goTo(step + 1)} aria-disabled={step === last} aria-label="Next step">
          <Icon d={FORWARD} />
        </button>
        <label className="rr__scrub" htmlFor={timelineId}>
          <span className="sr-only">Timeline</span>
          <input
            id={timelineId}
            type="range"
            min={0}
            max={last}
            step={1}
            value={step}
            aria-valuetext={`Step ${step + 1} of ${steps.length}: ${current.caption}`}
            onChange={(e) => goTo(Number(e.target.value))}
          />
        </label>
        <span className="rr__count" aria-hidden>
          {step + 1}/{steps.length}
        </span>
      </div>

      <figcaption id={captionId} className="rr__caption">
        Illustrative run, drawn with the ToolCard component from the protoLabs design system.
      </figcaption>
    </figure>
  );
}
