/**
 * Shared focus state for the hero globe's focus-transformation.
 *
 * The transformation is the translation of Ratel's "glasses moment"
 * into Agenstruct's own visual language: Ratel's hero badger gains
 * its round goggles during the intro (~2 s in, glitch/blur
 * transition) and the settled hero shows it seeing clearly. Here the
 * globe itself gains focus: it starts as scattered, disconnected
 * signals and resolves into the organised harness network. Putting
 * on the glasses means gaining visibility over agent behaviour.
 * No mascot, no copied artwork: the globe stays the anchor; only
 * its state changes.
 *
 * Two drivers write into this object, and the scene reads the
 * composition of both (no React state. The R3F loop reads it per
 * frame, so scrolling never re-renders the page):
 * - `intro`: GSAP tweens 0 -> 0.7 over ~2.4 s on load (the glasses
 *   beat). The settled hero, never scrolled, already shows the
 *   connected network, like Ratel's settled hero already shows
 *   the goggles.
 * - `scroll`: GSAP ScrollTrigger scrub 0 -> 1 as the hero exits;
 *   it contributes the remaining 0.3, so scrolling finishes the
 *   focus. Scrolling back up reverses it (the scrub is the replay).
 * - `smooth`: the scene's frame-rate-independent lerp toward the
 *   target, written by FocusDriver inside the Canvas and read by
 *   every focus-driven material. Reduced motion sets it to 1
 *   immediately: the organised final state, no animation.
 */
export type GlobeFocusState = {
  /** Intro progress 0..0.7, tweened by GSAP on load. */
  intro: number;
  /** Scroll progress 0..1 across the hero, written by ScrollTrigger. */
  scroll: number;
  /** Smoothed focus 0..1 actually rendered by the scene. */
  smooth: number;
};

export const globeFocus: GlobeFocusState = { intro: 0, scroll: 0, smooth: 0 };

/** Focus the intro reaches on its own (the glasses-on moment). */
export const FOCUS_INTRO_TARGET = 0.7;
/** Share of the focus the scroll scrub contributes. */
export const FOCUS_SCROLL_SHARE = 0.3;

/** Target focus 0..1 from the two drivers. */
export function globeFocusValue(state: GlobeFocusState): number {
  return Math.min(1, Math.max(0, state.intro + FOCUS_SCROLL_SHARE * state.scroll));
}

/** Caption for the focus state shown under the hero scene.
 *  The "In focus" threshold (0.65) sits below the intro target
 *  (FOCUS_INTRO_TARGET, 0.7) on purpose: the settled hero, never
 *  scrolled, already shows the connected network, so its caption
 *  must read "In focus". The old threshold (0.75) was above the
 *  intro target, so the caption stuck on "Coming into focus" until
 *  the user scrolled ~1/6 of the hero, even though the intro had
 *  finished and the visual was settled. 0.65 leaves 0.05 of margin
 *  above the threshold at the settled 0.7, far more than the
 *  caption loop's 0.002 write deadband, so the flip is not
 *  hostage to float equality at the boundary. */
export function focusCaption(f: number): string {
  if (f < 0.3) return "Scattered signals. No harness yet";
  if (f < 0.65) return "Coming into focus. Components connecting";
  return "In focus. One harness, six components";
}
