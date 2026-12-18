// The lazily loaded half of the site palette: the design system's
// CommandPalette and this page's commands. Loaded on first open (or on hover /
// focus of the button), so the palette and its motion library stay out of the
// first-paint bundle. The eager half is SitePalette.tsx.
//
// PalettePreview is the same palette with the same commands, rendered inline
// (the component's own presentation="inline") as the bento cell's preview. It
// is inert: clicking it, or the button under it, opens the real overlay.
import { useMemo, useRef } from "react";
import { CommandPalette, createPaletteRegistry, type Command } from "@protolabsai/ui/command-palette";
import { nextPreset, setTheme, SYSTEM, toggleMode } from "./theme";
import { SECTIONS } from "./sections";

function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

function openLink(href: string) {
  window.open(href, "_blank", "noopener,noreferrer");
}

function useSiteRegistry(movedFocus: (moved: boolean) => void) {
  const moved = useRef(movedFocus);
  moved.current = movedFocus;

  return useMemo(() => {
    const go = (fn: () => void, movesFocus = false): Command["run"] => (ctx) => {
      moved.current(movesFocus);
      ctx.close();
      // Run after the palette has let go of focus and the scroll lock.
      requestAnimationFrame(fn);
    };
    const commands: Command[] = [
      ...SECTIONS.map((s) => ({
        id: `go-${s.id}`,
        label: `Go to ${s.label}`,
        group: "Page",
        keywords: ["jump", "section", "scroll"],
        run: go(() => jumpTo(s.id), true),
      })),
      { id: "mode", label: "Toggle light and dark", group: "Theme", keywords: ["dark", "light", "mode"], run: go(toggleMode) },
      { id: "preset", label: "Next theme preset", group: "Theme", keywords: ["color", "palette"], run: go(nextPreset) },
      { id: "system", label: "Match system theme", group: "Theme", keywords: ["reset", "os"], run: go(() => setTheme(SYSTEM)) },
      { id: "storybook", label: "Open Storybook", hint: "storybook.protolabs.studio", group: "Links", run: go(() => openLink("https://storybook.protolabs.studio")) },
      { id: "glyphkit", label: "Open GlyphKit", hint: "glyphkit.design", group: "Links", run: go(() => openLink("https://glyphkit.design")) },
      { id: "resume", label: "Open résumé", hint: "PDF", group: "Links", run: go(() => openLink("/josh-mabry-resume.pdf")) },
      {
        id: "email",
        label: "Copy email address",
        hint: "josh@protolabs.studio",
        group: "Links",
        keywords: ["contact", "mail"],
        run: go(() => void navigator.clipboard?.writeText("josh@protolabs.studio").catch(() => {})),
      },
    ];
    return createPaletteRegistry({ commands });
  }, []);

}

export default function PaletteHost({
  open,
  onOpenChange,
  movedFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Set when a command moves focus itself, so the shell doesn't restore it. */
  movedFocus: (moved: boolean) => void;
}) {
  const registry = useSiteRegistry(movedFocus);
  return <CommandPalette open={open} onOpenChange={onOpenChange} registry={registry} />;
}

const noop = () => {};

/** The inline, inert preview. Always open; it never runs a command. */
export function PalettePreview() {
  const registry = useSiteRegistry(noop);
  return <CommandPalette open onOpenChange={noop} registry={registry} presentation="inline" />;
}
