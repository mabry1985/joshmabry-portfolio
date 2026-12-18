// Page theme for the theme study and the command palette. One tiny external
// store so both drive the same state. Presets come straight from
// @protolabsai/ui/theming (BUILTIN_PRESETS); nothing here defines a colour.
//
// Applied to the document root the same way the design system's ThemePanel
// does it (data-theme + --pl-* overrides as inline custom properties), but
// deliberately NOT persisted: a visitor who tries a preset gets the site back
// as designed on the next visit.
import { useSyncExternalStore } from "react";
import { BUILTIN_PRESETS, type ThemePreset } from "@protolabsai/ui/theming";

/** The presets the study offers, in display order. "system" = no data-theme,
 *  the tokens follow the reader's OS colour scheme (the site's default). */
const PICK = ["pl-dark", "pl-light", "stone-light", "midnight", "ocean", "rose"] as const;
export const PRESETS: ThemePreset[] = PICK.map((id) => BUILTIN_PRESETS.find((p) => p.id === id)!).filter(Boolean);
export const SYSTEM = "system";

// Every var any preset can touch, so switching presets clears the last one.
const ALL_OVERRIDE_VARS = [...new Set(BUILTIN_PRESETS.flatMap((p) => Object.keys(p.overrides)))];

let current: string = SYSTEM;
const listeners = new Set<() => void>();

function apply(id: string) {
  const root = document.documentElement;
  for (const v of ALL_OVERRIDE_VARS) root.style.removeProperty(v);
  const preset = PRESETS.find((p) => p.id === id);
  if (!preset) {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", preset.mode);
    for (const [k, v] of Object.entries(preset.overrides)) root.style.setProperty(k, v);
  }
  syncThemeColor();
}

/** Keep the browser chrome (theme-color) on the page ground after a switch. */
function syncThemeColor() {
  const bg = getComputedStyle(document.body).backgroundColor;
  for (const m of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    if (current === SYSTEM) m.content = m.dataset.initial ?? m.content;
    else {
      m.dataset.initial ??= m.content;
      m.content = bg;
    }
  }
}

export function setTheme(id: string) {
  current = id;
  apply(id);
  for (const l of listeners) l();
}

/** The mode the page is actually rendering in right now. */
export function resolvedMode(): "light" | "dark" {
  const preset = PRESETS.find((p) => p.id === current);
  if (preset) return preset.mode;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

/** Flip light/dark from wherever the page is, landing on the brand preset. */
export function toggleMode() {
  setTheme(resolvedMode() === "light" ? "pl-dark" : "pl-light");
}

export function nextPreset() {
  const ids = [SYSTEM, ...PRESETS.map((p) => p.id)];
  setTheme(ids[(ids.indexOf(current) + 1) % ids.length]);
}

export function themeName(id: string) {
  return id === SYSTEM ? "Match system" : (PRESETS.find((p) => p.id === id)?.name ?? id);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export function useTheme() {
  return useSyncExternalStore(subscribe, () => current, () => SYSTEM);
}
