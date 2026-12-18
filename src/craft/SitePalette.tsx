// The design system's command palette, wired to this page. ⌘K / Ctrl+K or the
// button opens it; every command does something real here: jump to a section,
// change the page theme, open a link, copy the email address.
//
// This is the eager shell: the button, the hotkey and focus handling. The
// palette itself (PaletteHost) loads on first use. Two things the host adds
// that the component leaves to it: focus goes back to whatever opened the
// palette when it closes, and a jump moves focus to the section it scrolled to.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Kbd } from "@protolabsai/ui/primitives";

const load = () => import("./PaletteHost");
const PaletteHost = lazy(load);
const PalettePreview = lazy(() => load().then((m) => ({ default: m.PalettePreview })));

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const SHORTCUT = isMac ? "⌘K" : "Ctrl K";

// One open state for the button and the hotkey.
let openState = false;
const subs = new Set<(o: boolean) => void>();
function setOpenAll(o: boolean) {
  openState = o;
  for (const s of subs) s(o);
}

/** The shortcut for this platform (⌘K on a Mac, Ctrl K elsewhere), for the card copy. */
export function PaletteShortcut() {
  return <Kbd>{SHORTCUT}</Kbd>;
}

export function SitePalette() {
  const [open, setOpen] = useState(openState);
  const [wanted, setWanted] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const moved = useRef(false);

  // The inline preview loads when the cell comes near the viewport, into a
  // frame whose size is fixed in CSS, so its arrival moves nothing.
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    subs.add(setOpen);
    return () => void subs.delete(setOpen);
  }, []);

  const onOpenChange = useCallback((next: boolean) => {
    if (next) {
      opener.current = document.activeElement as HTMLElement | null;
      moved.current = false;
      setWanted(true);
    }
    setOpenAll(next);
    if (!next) {
      // After the exit frame: hand focus back unless a command moved it.
      requestAnimationFrame(() => {
        if (!moved.current) opener.current?.focus?.();
      });
    }
  }, []);

  // ⌘K / Ctrl+K, same binding as the design system's usePaletteHotkey (which
  // lives in the lazy module, so it can't be used before the palette loads).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!openState);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenChange]);

  return (
    <>
      {/* Pointer convenience: the preview is inert, so a click lands on this
          frame and opens the real palette. Keyboard users have the button. */}
      <div ref={frame} className="palette-preview" onClick={() => onOpenChange(true)} onPointerEnter={() => void load()}>
        {/* Unmounted while the overlay is open: one palette on screen, and
            one copy of its listbox id in the document. */}
        <div className="palette-preview__inner" aria-hidden inert>
          {near && !open && (
            <Suspense fallback={null}>
              <PalettePreview />
            </Suspense>
          )}
        </div>
      </div>
      <button
        type="button"
        className="pl-btn palette-open"
        onClick={() => onOpenChange(true)}
        onPointerEnter={() => void load()}
        onFocus={() => void load()}
        aria-haspopup="dialog"
      >
        Open the command palette <Kbd>{SHORTCUT}</Kbd>
      </button>
      {wanted && (
        <Suspense fallback={null}>
          <PaletteHost open={open} onOpenChange={onOpenChange} movedFocus={(m) => (moved.current = m)} />
        </Suspense>
      )}
    </>
  );
}
