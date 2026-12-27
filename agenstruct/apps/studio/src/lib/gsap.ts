"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Landing-page GSAP setup. Imported only by landing components —
 * the studios never load GSAP.
 *
 * Division of labour (redesign plan §9): GSAP + ScrollTrigger own
 * scroll choreography (hero entrance timeline, hero scroll scrub,
 * the pinned How It Works section). Framer Motion owns small UI
 * interactions (nav, mobile menu, Reveal). One system per job.
 *
 * Reduced motion: every GSAP effect checks
 * `prefersReducedMotion()` first and renders its final state
 * immediately — the page must work with no animation at all.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Font swap changes layout heights after first paint; refresh all
 *  ScrollTrigger measurements once webfonts have loaded. */
export function refreshTriggersAfterFonts(): void {
  if (typeof document === "undefined" || !document.fonts) return;
  document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {
    /* Fonts already loaded or unavailable — triggers keep their
       initial measurements; nothing depends on this succeeding. */
  });
}
