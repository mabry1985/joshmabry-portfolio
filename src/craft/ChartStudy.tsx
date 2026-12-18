// Screen vs print chart study. One small line chart with two treatments:
//
// - Screen: token series colours, a legend, direct labels, and an inspector
//   (pointer hover, or the "Inspect month" slider from the keyboard).
// - Print: one ink colour, a dash pattern and marker shape per series, direct
//   labels with end values, no legend and nothing interactive. The same
//   treatment applies when the page is actually printed (@media print).
//
// Series identity never rests on colour alone: each series has its own marker
// shape in both treatments. Values are illustrative.
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { Tabs } from "@protolabsai/ui/navigation";
import { Table, TBody, Td, Th, THead, Tr } from "@protolabsai/ui/data";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const SERIES = [
  { key: "north", name: "North market", values: [100, 104, 111, 118, 122, 124], shape: "circle" },
  { key: "river", name: "River market", values: [100, 98, 101, 106, 110, 114], shape: "square" },
  { key: "coast", name: "Coast market", values: [100, 102, 103, 102, 103, 104], shape: "triangle" },
] as const;

// The viewBox is the rendered width (measured), so one SVG unit is one CSS
// pixel at every size and the type never scales down on a phone.
const H = 220;
const M = { top: 14, right: 92, bottom: 28, left: 34 };
const Y_MIN = 95;
const Y_MAX = 128;
const Y_TICKS = [100, 110, 120];
const y = (v: number) => M.top + ((Y_MAX - v) * (H - M.top - M.bottom)) / (Y_MAX - Y_MIN);

function Marker({ shape, cx, cy }: { shape: string; cx: number; cy: number }) {
  if (shape === "square") return <rect className="cs__marker" x={cx - 4} y={cy - 4} width={8} height={8} />;
  if (shape === "triangle") return <path className="cs__marker" d={`M${cx} ${cy - 5}L${cx + 5} ${cy + 4}H${cx - 5}Z`} />;
  return <circle className="cs__marker" cx={cx} cy={cy} r={4} />;
}

const MODES = [
  { id: "screen", label: "Screen" },
  { id: "print", label: "Print" },
];

export function ChartStudy() {
  const [mode, setMode] = useState("screen");
  const [month, setMonth] = useState(MONTHS.length - 1);
  const [hovering, setHovering] = useState(false);
  const titleId = useId();
  const descId = useId();
  const sliderId = useId();
  const print = mode === "print";
  const boxRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(520);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const x = (i: number) => M.left + (i * (W - M.left - M.right)) / (MONTHS.length - 1);

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - M.left) / (W - M.left - M.right)) * (MONTHS.length - 1));
    setMonth(Math.max(0, Math.min(MONTHS.length - 1, i)));
    setHovering(true);
  };

  return (
    <div className={`cs${print ? " cs--print" : ""}`}>
      <div className="cs__bar">
        <Tabs variant="segmented" ariaLabel="Chart treatment" items={MODES} active={mode} onSelect={setMode} />
      </div>

      <ul className="cs__legend" aria-hidden>
        {SERIES.map((s, i) => (
          <li key={s.key} data-series={i + 1}>
            <svg viewBox="-6 -6 12 12" width="12" height="12">
              <Marker shape={s.shape} cx={0} cy={0} />
            </svg>
            {s.name}
          </li>
        ))}
      </ul>

      <div ref={boxRef} className="cs__box">
        <svg
          className="cs__svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
          onPointerMove={print ? undefined : onMove}
          onPointerLeave={() => setHovering(false)}
        >
          <title id={titleId}>Price index by month, three markets, illustrative values</title>
          <desc id={descId}>
            January to June, indexed to 100 in January. North rises to 124, River dips to 98 in February then rises to
            114, Coast stays between 100 and 104. The data table below lists every value.
          </desc>

          <g className="cs__grid" aria-hidden>
            {Y_TICKS.map((t) => (
              <g key={t}>
                <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} />
                <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
                  {t}
                </text>
              </g>
            ))}
            {MONTHS.map((m, i) => (
              <text key={m} x={x(i)} y={H - 8} textAnchor="middle">
                {m}
              </text>
            ))}
          </g>

          {!print && (
            <line className={`cs__cross${hovering ? " cs__cross--on" : ""}`} x1={x(month)} x2={x(month)} y1={M.top} y2={H - M.bottom} aria-hidden />
          )}

          {SERIES.map((s, si) => {
            const d = s.values.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join("");
            const lastV = s.values[s.values.length - 1];
            return (
              <g key={s.key} className="cs__series" data-series={si + 1} aria-hidden>
                <path className="cs__line" d={d} />
                {s.values.map((v, i) => (
                  <Marker key={i} shape={s.shape} cx={x(i)} cy={y(v)} />
                ))}
                <text className="cs__label" x={x(MONTHS.length - 1) + 10} y={y(lastV)} dy="0.32em">
                  {s.name.split(" ")[0]}
                  <tspan className="cs__value"> {lastV}</tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {!print && (
        <div className="cs__inspect">
          <label htmlFor={sliderId}>Inspect month</label>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={MONTHS.length - 1}
            value={month}
            aria-valuetext={MONTHS[month]}
            onChange={(e) => setMonth(Number(e.target.value))}
          />
          <output htmlFor={sliderId} className="cs__readout">
            <strong>{MONTHS[month]}</strong>
            {SERIES.map((s) => (
              <span key={s.key}>
                {s.name.split(" ")[0]} {s.values[month]}
              </span>
            ))}
          </output>
        </div>
      )}

      <details className="cs__table">
        <summary>Data table</summary>
        <Table>
          <caption className="sr-only">Price index by month, illustrative values</caption>
          <THead>
            <Tr>
              <Th scope="col">Month</Th>
              {SERIES.map((s) => (
                <Th key={s.key} scope="col">
                  {s.name}
                </Th>
              ))}
            </Tr>
          </THead>
          <TBody>
            {MONTHS.map((m, i) => (
              <Tr key={m}>
                <Th scope="row">{m}</Th>
                {SERIES.map((s) => (
                  <Td key={s.key}>{s.values[i]}</Td>
                ))}
              </Tr>
            ))}
          </TBody>
        </Table>
      </details>
    </div>
  );
}
