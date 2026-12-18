// Craft log: small entries, each a demo plus a sentence or two on what it
// does. Copy lives in docs/portfolio.md.
//
// Each demo gets a stage of its own (.cl__stage): the same drafting-grid ground
// as the hero, sized to the specimen, which spans the stage's width.
import { useState, type ReactNode } from "react";
import { Switch } from "@protolabsai/ui/forms";
import { ToolCard, ToolCardList, ToolSection } from "@protolabsai/ui/tool-card";

function StickyDisclosure() {
  const [done, setDone] = useState(true);
  return (
    <div className="cl__demo">
      <ToolCardList>
        <ToolCard name="read_file · src/App.tsx" status={done ? "done" : "running"} defaultOpen>
          <ToolSection label="input">
            <code className="cl__code">path: src/App.tsx</code>
          </ToolSection>
        </ToolCard>
      </ToolCardList>
      <button type="button" className="pl-btn" onClick={() => setDone((d) => !d)}>
        {done ? "Set it running again" : "Finish the call"}
      </button>
    </div>
  );
}

const MAX_CARDS = 4;

function ReducedMotion() {
  const [reduce, setReduce] = useState(false);
  const [n, setN] = useState(1);
  return (
    <div className={`cl__demo${reduce ? " cl__demo--reduce" : ""}`}>
      <ToolCardList>
        {Array.from({ length: MAX_CARDS }, (_, i) =>
          i < n ? (
            <ToolCard key={i} className="rr-card" name={`step ${i + 1}`} status="done" />
          ) : (
            // The slots still to fill, as in the run replay: the list holds
            // its height, so adding a card moves nothing around it.
            <div key={`${i}:slot`} className="rr-slot" aria-hidden inert>
              <ToolCard name={<span className="rr-slot__name">{`step ${i + 1}`}</span>} status="done" />
            </div>
          ),
        )}
      </ToolCardList>
      <div className="cl__demo-row">
        <button type="button" className="pl-btn" onClick={() => setN((v) => (v >= MAX_CARDS ? 1 : v + 1))}>
          {n >= MAX_CARDS ? "Reset" : "Add a card"}
        </button>
        <Switch checked={reduce} onCheckedChange={setReduce} label="Preview reduced motion" />
      </div>
    </div>
  );
}

type Entry = { title: string; why: string; demo: ReactNode };

export const ENTRIES: Entry[] = [
  {
    title: "A disclosure that keeps its state",
    why: "The tool card keeps the open or closed state you set when its status changes.",
    demo: <StickyDisclosure />,
  },
  {
    title: "A reduced-motion fallback",
    why: "With reduced motion on, the run replay doesn't autoplay and new cards appear in place. The switch previews this without changing your system setting.",
    demo: <ReducedMotion />,
  },
];

export function CraftLog() {
  return (
    <ol className="cl">
      {ENTRIES.map((e) => (
        <li key={e.title} className="cl__entry">
          <div className="cl__meta">
            <h3 className="cl__title">{e.title}</h3>
            <p className="cl__why">{e.why}</p>
          </div>
          <div className="cl__stage">{e.demo}</div>
        </li>
      ))}
    </ol>
  );
}
