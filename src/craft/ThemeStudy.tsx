// Theme study: switch the whole page between the design system's theme
// presets. Every colour on the page is a --pl-* token, so one switch repaints
// all of it. The readout under the swatches resolves the live tokens and
// checks two text pairings with the design system's own contrast helpers.
import { useEffect, useId, useState } from "react";
import { contrastRatio, wcagLevel } from "@protolabsai/ui/theming";
import { PRESETS, SYSTEM, setTheme, themeName, useTheme } from "./theme";

const PAIRS = [
  { label: "Text on ground", fg: "--pl-color-fg", bg: "--pl-color-bg" },
  { label: "Muted text on ground", fg: "--pl-color-fg-muted", bg: "--pl-color-bg" },
] as const;

const SWATCHES = ["--pl-color-bg", "--pl-color-bg-raised", "--pl-color-fg", "--pl-color-accent", "--pl-color-border-strong"];

function readPairs() {
  const cs = getComputedStyle(document.documentElement);
  return PAIRS.map((p) => {
    const r = contrastRatio(cs.getPropertyValue(p.fg).trim(), cs.getPropertyValue(p.bg).trim());
    return { ...p, ratio: r, level: r == null ? null : wcagLevel(r) };
  });
}

export function ThemeStudy() {
  const theme = useTheme();
  const name = useId();
  const [pairs, setPairs] = useState<ReturnType<typeof readPairs>>([]);

  // Re-read after the switch has applied, and when the OS scheme flips.
  useEffect(() => {
    const read = () => setPairs(readPairs());
    const raf = requestAnimationFrame(read);
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    mq.addEventListener("change", read);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", read);
    };
  }, [theme]);

  const options = [SYSTEM, ...PRESETS.map((p) => p.id)];

  return (
    <div className="ts">
      <fieldset className="ts__presets">
        <legend className="sr-only">Page theme</legend>
        {options.map((id) => (
          <label key={id} className="ts__preset" data-preset={id}>
            <input type="radio" name={name} value={id} checked={theme === id} onChange={() => setTheme(id)} />
            <span className="ts__name">{themeName(id)}</span>
          </label>
        ))}
      </fieldset>

      <div className="ts__swatches" aria-hidden>
        {SWATCHES.map((v) => (
          <span key={v} className="ts__swatch" style={{ background: `var(${v})` }} title={v} />
        ))}
      </div>

      <dl className="ts__readout">
        {pairs.map((p) => (
          <div key={p.label} className="ts__pair">
            <dt>{p.label}</dt>
            <dd>
              {p.ratio == null ? "n/a" : `${p.ratio.toFixed(1)}:1`} <span className="ts__level">{p.level}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
