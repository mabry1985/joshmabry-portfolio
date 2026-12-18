// Section entrance: each Section that starts below the fold fades up once as
// it scrolls in, then stays put. Purposeful and finite: it runs once per
// section, never loops, and never happens under prefers-reduced-motion (the
// sections are simply there). Sections already on screen at load are left
// alone, so nothing above the fold waits on script, and nothing is hidden
// without JavaScript. Opacity and transform only, so it never shifts layout.
import { useEffect } from "react";

export function useReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;
    const below = [...document.querySelectorAll<HTMLElement>(".pl-section")].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    if (!below.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("reveal--in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const el of below) {
      el.classList.add("reveal");
      io.observe(el);
    }
    return () => io.disconnect();
  }, []);
}
