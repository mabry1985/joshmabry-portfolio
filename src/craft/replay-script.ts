// The scripted run the replay plays. Illustrative, not a recorded trace: it
// shows the shape of protoAgent's delivery workflow and its completion check
// (a lane that ends without its completion marker gets a short nudge, at most
// twice, then is labeled incomplete). No durations anywhere: they would be
// invented numbers.
import type { ToolCardStatus } from "@protolabsai/ui/tool-card";

export type Flag = "no marker" | "incomplete";

export type RunNode = {
  id: string;
  name: string;
  status: ToolCardStatus;
  /** A short label beside the name (rendered as a design-system Badge). */
  flag?: Flag;
  nested?: RunNode[];
};

export type Step = {
  caption: string;
  tree: RunNode[];
  /** Ids whose card appeared or changed on this step (highlighted). */
  changed: string[];
};

export type ScenarioId = "delivers" | "incomplete";

export const SCENARIOS: { id: ScenarioId; label: string }[] = [
  { id: "delivers", label: "Lane delivers" },
  { id: "incomplete", label: "Lane stays silent" },
];

// ── A tiny builder: each step is a full snapshot, written as a diff on the last.
const node = (id: string, name: string, status: ToolCardStatus, extra: Partial<RunNode> = {}): RunNode => ({
  id,
  name,
  status,
  ...extra,
});

function clone(tree: RunNode[]): RunNode[] {
  return tree.map((n) => ({ ...n, nested: n.nested ? clone(n.nested) : undefined }));
}

function index(tree: RunNode[], into = new Map<string, RunNode>()) {
  for (const n of tree) {
    into.set(n.id, n);
    if (n.nested) index(n.nested, into);
  }
  return into;
}

function build(script: { caption: string; changed: string[]; apply: (tree: RunNode[], at: Map<string, RunNode>) => void }[]): Step[] {
  let tree: RunNode[] = [];
  return script.map((s) => {
    tree = clone(tree);
    s.apply(tree, index(tree));
    return { caption: s.caption, changed: s.changed, tree };
  });
}

const set = (at: Map<string, RunNode>, id: string, patch: Partial<RunNode>) => Object.assign(at.get(id)!, patch);
const push = (at: Map<string, RunNode>, parent: string, child: RunNode) => {
  const p = at.get(parent)!;
  p.nested = [...(p.nested ?? []), child];
};

// Shared opening: plan, implement, review panel, the lane stops, first nudge.
const OPENING: Parameters<typeof build>[0] = [
  {
    caption: "The agent turns the issue into a spec.",
    changed: ["plan"],
    apply: (t) => t.push(node("plan", "plan · issue → spec", "running")),
  },
  {
    caption: "Implementation starts in a subagent. It reads the files it will change.",
    changed: ["plan", "impl", "read"],
    apply: (t, at) => {
      set(at, "plan", { status: "done" });
      t.push(node("impl", "task · implement", "running", { nested: [node("read", "read_file", "running")] }));
    },
  },
  {
    caption: "It edits the code.",
    changed: ["read", "edit"],
    apply: (_t, at) => {
      set(at, "read", { status: "done" });
      push(at, "impl", node("edit", "edit_file", "running"));
    },
  },
  {
    caption: "It runs the tests.",
    changed: ["edit", "tests"],
    apply: (_t, at) => {
      set(at, "edit", { status: "done" });
      push(at, "impl", node("tests", "run_tests", "running"));
    },
  },
  {
    caption: "Implementation is done. Three review lanes start in parallel.",
    changed: ["tests", "impl", "review", "l-correct", "l-tests", "l-cross"],
    apply: (t, at) => {
      set(at, "tests", { status: "done" });
      set(at, "impl", { status: "done" });
      t.push(
        node("review", "task · review panel", "running", {
          nested: [
            node("l-correct", "lane · correctness", "running"),
            node("l-tests", "lane · tests", "running"),
            node("l-cross", "lane · cross-file", "running"),
          ],
        }),
      );
    },
  },
  {
    caption: "The correctness and tests lanes return their findings.",
    changed: ["l-correct", "l-tests"],
    apply: (_t, at) => {
      set(at, "l-correct", { status: "done" });
      set(at, "l-tests", { status: "done" });
    },
  },
  {
    caption: "The cross-file lane stops. Its turn ends without the completion marker.",
    changed: ["l-cross"],
    apply: (_t, at) => set(at, "l-cross", { status: "error", flag: "no marker" }),
  },
  {
    caption: "The completion check sees the marker is missing and sends a short nudge. The lane resumes.",
    changed: ["l-cross", "nudge-1"],
    apply: (_t, at) => {
      set(at, "l-cross", { status: "running", flag: undefined });
      push(at, "l-cross", node("nudge-1", "completion check · nudge 1 of 2", "done"));
    },
  },
];

const DELIVERS = build([
  ...OPENING,
  {
    caption: "The lane delivers its findings. The review panel is complete.",
    changed: ["l-cross", "review"],
    apply: (_t, at) => {
      set(at, "l-cross", { status: "done" });
      set(at, "review", { status: "done" });
    },
  },
  {
    caption: "CI checks run on the change.",
    changed: ["ci"],
    apply: (t) => t.push(node("ci", "ci · checks", "running")),
  },
  {
    caption: "Checks pass. The run is done.",
    changed: ["ci"],
    apply: (_t, at) => set(at, "ci", { status: "done" }),
  },
]);

const INCOMPLETE = build([
  ...OPENING,
  {
    caption: "The lane stops again without findings.",
    changed: ["l-cross"],
    apply: (_t, at) => set(at, "l-cross", { status: "error", flag: "no marker" }),
  },
  {
    caption: "The check sends its second and last nudge.",
    changed: ["l-cross", "nudge-2"],
    apply: (_t, at) => {
      set(at, "l-cross", { status: "running", flag: undefined });
      push(at, "l-cross", node("nudge-2", "completion check · nudge 2 of 2", "done"));
    },
  },
  {
    caption: "Still no findings. The lane is labeled incomplete.",
    changed: ["l-cross", "review"],
    apply: (_t, at) => {
      set(at, "l-cross", { status: "error", flag: "incomplete" });
      set(at, "review", { status: "done" });
    },
  },
  {
    caption: "CI checks run on the change.",
    changed: ["ci"],
    apply: (t) => t.push(node("ci", "ci · checks", "running")),
  },
  {
    caption: "Checks pass. The cross-file lane keeps its incomplete label.",
    changed: ["ci"],
    apply: (_t, at) => set(at, "ci", { status: "done" }),
  },
]);

export const RUNS: Record<ScenarioId, Step[]> = { delivers: DELIVERS, incomplete: INCOMPLETE };
