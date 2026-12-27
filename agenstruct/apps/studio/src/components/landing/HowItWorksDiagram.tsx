"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import {
  howItWorksArtefacts,
  howItWorksDefaultDetail,
  howItWorksGate,
  howItWorksLoop,
  howItWorksStages,
} from "@/lib/content";
import {
  ScrollTrigger,
  gsap,
  prefersReducedMotion,
  refreshTriggersAfterFonts,
} from "@/lib/gsap";

/**
 * How It Works — the interactive loop diagram (Step 5).
 *
 * Replaces the seven-row list with the diagram specified in
 * docs/design/AGENSTRUCT_HOW_IT_WORKS_SPEC.md (Ratel's mechanics,
 * translated, never copied): a split heading, four source artefacts
 * on the left with curved paths converging into a four-stage
 * horizontal workflow (Design → Build → Run → Evaluate), an approval
 * branch between Run and Evaluate, and a feedback loop returning to
 * Design via Replay and Compare.
 *
 * Architecture: an SVG path layer (aria-hidden, decorative only) plus
 * real HTML buttons/links positioned in the same 1120×460 coordinate
 * space. Interactive controls are never flattened inside an SVG.
 *
 * Animation ownership (one controller, one normalized progress value
 * `p` in [0,1], driven by a single `render(p)` that writes DOM state
 * directly — no React re-render per frame):
 *  1. Reduced motion wins: the settled diagram, no autoplay, no
 *     scroll animation; clicks still update the detail instantly.
 *  2. Click / keyboard activation tweens `p` to the stage's beat.
 *  3. Scrolling drives `p` through a ScrollTrigger scrub.
 *  4. One-time autoplay (about 8 s) runs only when the diagram is
 *     at least 90% visible and the visitor is idle. Scrolling
 *     cancels a running autoplay tween permanently, but plain
 *     scrolling never cancels the *chance* of autoplay — the scroll
 *     that brings the section into view would otherwise make
 *     autoplay unreachable. A click cancels it permanently.
 *  5. Otherwise the diagram rests in its settled state.
 * The scrub tween and the autoplay/click tweens never run at once:
 * a click disables the scrub trigger until the next scroll hands
 * control back, and any scroll kills the active click tween.
 * Scrolling up reverses the state.
 *
 * Autoplay → scroll handoff (Step 5.1): the scrub never writes `p`
 * directly. It animates a raw scroll progress `s` (0→1 through the
 * section), and `p = mapScrollToP(s)` through a piecewise-linear
 * map through (0,0), (s0,p0), (1,1) — `null` is the identity map.
 * Ownership of `p` is explicit (`scrollOwnsRef`): the scrub's
 * onUpdate only commits `p` while scroll owns it. Whenever another
 * owner finishes — autoplay completes, autoplay is interrupted by
 * a scroll, a click tween is handed back to scroll — the map is
 * re-based at the current (s, p) point (`takeScrollOwnership`),
 * so the scrub's next write of `p` equals the current `p` exactly:
 * no jump. Scrolling down after autoplay holds the settled state
 * (the map is flat past the handoff point); scrolling up reverses
 * smoothly from it (the map's lower segment runs back to (0,0)).
 *
 * Two GSAP subtleties matter here (verified against the installed
 * gsap/ScrollTrigger source): `disable()` with no arguments REVERTS
 * the scrub animation (snapping `p` to 0), and `enable()` with no
 * arguments resets progress to 0 — so both are called with
 * `false` to freeze/resume the scrub where it is. And a click's own
 * scroll-into-view (smooth, per the page's CSS) keeps firing scroll
 * events after mousedown, so a 1000 ms grace period after every
 * click lets the 0.6 s click tween finish before any scroll can
 * hand control back to the scrub.
 *
 * Facts in this diagram were verified against the implementation
 * before writing (spec corrections C1–C7): the generated package
 * directory is `support-agent-harness/` (Python package
 * `support_agent`, harness name `support-agent`); Build Studio has
 * five supported primitives and Runtime Verification is planned;
 * the gate records a `tool_check` verdict and a `blocked` event and
 * stops the run (no pause-and-resume); Replay links to the Run
 * Studio and Compare to the Evaluation Studio.
 */

/* ---------- Geometry: the 1120×460 coordinate space ---------- */

const NODE_CENTERS = [380, 580, 780, 980];
const SRC_ROWS_Y = [130, 185, 240, 295];
const CONVERGE_X = 300;

/** Beat boundaries on the normalized progress value (spec §4). */
const STAGE_BEATS = [
  { start: 0.15, end: 0.3 },
  { start: 0.3, end: 0.45 },
  { start: 0.45, end: 0.58 },
  { start: 0.7, end: 0.82 },
];
const STAGE_TARGET_P = [0.225, 0.375, 0.515, 0.76];
const GATE_TARGET_P = 0.64;
const LOOP_TARGET_P = 0.885;

const AQUA = "#74ffed";
const GREY = "#7d88b3";

type ActiveSel = "none" | number | "gate" | "loop";

function activeFromP(p: number): ActiveSel {
  if (p < 0.15) return "none";
  if (p < 0.3) return 0;
  if (p < 0.45) return 1;
  if (p < 0.58) return 2;
  if (p < 0.7) return "gate";
  if (p < 0.82) return 3;
  if (p < 0.95) return "loop";
  return "none";
}

function beatIndex(p: number): number {
  if (p < 0.02) return 0;
  if (p < 0.15) return 1;
  if (p < 0.3) return 2;
  if (p < 0.45) return 3;
  if (p < 0.58) return 4;
  if (p < 0.7) return 5;
  if (p < 0.82) return 6;
  if (p < 0.95) return 7;
  return 8;
}

/** Map raw scroll progress `s` (0→1 through the section) to the
 *  normalized diagram progress `p`. The map is piecewise linear
 *  through (0,0), (s0,p0), (1,1) — continuous, monotonic, and
 *  always spanning the full range — so re-basing it at a handoff
 *  point (autoplay completion, interruption, click) never
 *  introduces a jump. `null` is the identity map (initial state). */
function mapScrollToP(
  s: number,
  map: { s0: number; p0: number } | null,
): number {
  if (!map) return s;
  const { s0, p0 } = map;
  if (s <= s0) return s0 <= 0 ? p0 : (p0 * s) / s0;
  return s0 >= 1 ? p0 : p0 + ((1 - p0) * (s - s0)) / (1 - s0);
}

/* ---------- Stage glyphs: small inline SVG line drawings ---------- */

function StageGlyph({ id }: { id: string }) {
  const props = {
    viewBox: "0 0 28 28",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-7 w-7",
    "aria-hidden": true,
  };
  switch (id) {
    case "design":
      // Hub and spoke: one hub, four components around it.
      return (
        <svg {...props}>
          <circle cx="14" cy="14" r="3" />
          <circle cx="14" cy="4.5" r="1.4" />
          <circle cx="23.5" cy="14" r="1.4" />
          <circle cx="14" cy="23.5" r="1.4" />
          <circle cx="4.5" cy="14" r="1.4" />
          <path d="M14 8.5v2.5M14 17v2.5M8.5 14h2.5M17 14h2.5" />
        </svg>
      );
    case "build":
      // A package: the compiled output you own.
      return (
        <svg {...props}>
          <path d="M4 8.5 14 4l10 4.5v11L14 24 4 19.5z" />
          <path d="M4 8.5 14 13l10-4.5M14 13v11" />
        </svg>
      );
    case "run":
      // Play: execute locally.
      return (
        <svg {...props}>
          <path d="M9.5 5.5 22 14 9.5 22.5z" />
        </svg>
      );
    case "evaluate":
      // A table with a check: per-case results.
      return (
        <svg {...props}>
          <rect x="5" y="4" width="18" height="20" rx="2" />
          <path d="M9 10.5l2 2 4-4.5M9 18.5h10" />
        </svg>
      );
    default:
      return null;
  }
}

function PersonGlyph() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <circle cx="14" cy="9" r="4" />
      <path d="M5.5 24c0-4.8 3.8-7.5 8.5-7.5s8.5 2.7 8.5 7.5" />
    </svg>
  );
}

type DiagramEls = {
  paths: Map<string, SVGPathElement>;
  nodes: HTMLElement[];
  rows: HTMLElement[];
  gate: HTMLElement | null;
  orAuto: HTMLElement | null;
  returnNode: HTMLElement | null;
  feeds: Map<string, HTMLElement>;
  marker: SVGGElement | null;
  pulse: SVGGElement | null;
  pulseDots: SVGCircleElement[];
  arrows: Map<string, SVGPathElement>;
};

function collectEls(container: HTMLElement): DiagramEls {
  const paths = new Map<string, SVGPathElement>();
  container
    .querySelectorAll<SVGPathElement>("[data-hiw-path]")
    .forEach((el) => {
      const key = el.getAttribute("data-hiw-path");
      if (key) paths.set(key, el);
    });
  const arrows = new Map<string, SVGPathElement>();
  container
    .querySelectorAll<SVGPathElement>("[data-hiw-arrow]")
    .forEach((el) => {
      const key = el.getAttribute("data-hiw-arrow");
      if (key) arrows.set(key, el);
    });
  const feeds = new Map<string, HTMLElement>();
  container
    .querySelectorAll<HTMLElement>("[data-hiw-feed]")
    .forEach((el) => {
      const key = el.getAttribute("data-hiw-feed");
      if (key) feeds.set(key, el);
    });
  return {
    paths,
    nodes: Array.from(container.querySelectorAll<HTMLElement>("[data-hiw-node]")),
    rows: Array.from(container.querySelectorAll<HTMLElement>("[data-hiw-row]")),
    gate: container.querySelector<HTMLElement>("[data-hiw-gate]"),
    orAuto: container.querySelector<HTMLElement>("[data-hiw-orauto]"),
    returnNode: container.querySelector<HTMLElement>("[data-hiw-return]"),
    feeds,
    marker: container.querySelector<SVGGElement>("[data-hiw-marker]"),
    pulse: container.querySelector<SVGGElement>("[data-hiw-pulse]"),
    pulseDots: Array.from(
      container.querySelectorAll<SVGCircleElement>("[data-hiw-pulse-dot]"),
    ),
    arrows,
  };
}

export function HowItWorks() {
  const [active, setActive] = useState<ActiveSel>("none");
  const sectionRef = useRef<HTMLElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
  const mobileListRef = useRef<HTMLOListElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);

  // `p` is the diagram progress; `s` is the raw scroll progress
  // (0→1 through the section), driven only by the scrub tween.
  const proxyRef = useRef({ p: 0, s: 0 });
  const elsRef = useRef<DiagramEls | null>(null);
  const activeRef = useRef<ActiveSel>("none");
  const reducedRef = useRef(false);
  const autoplayDoneRef = useRef(false);
  const activeTweenRef = useRef<gsap.core.Tween | null>(null);
  const autoplayTweenRef = useRef<gsap.core.Tween | null>(null);
  const scrubTriggerRef = useRef<ScrollTrigger | null>(null);
  // The scroll→progress map (Step 5.1 handoff): `null` = identity.
  const scrollMapRef = useRef<{ s0: number; p0: number } | null>(null);
  // True while scroll owns `p` (the scrub commits it via the map).
  // Autoplay and clicks set this false while they own `p`.
  const scrollOwnsRef = useRef(true);
  // Until this timestamp, scroll events are ignored: a click's own
  // smooth scroll-into-view keeps firing after mousedown and must
  // not kill the click tween it just started.
  const interactionUntilRef = useRef(0);

  const commitActive = (sel: ActiveSel) => {
    if (sel !== activeRef.current) {
      activeRef.current = sel;
      setActive(sel);
    }
  };

  /** The single animation controller: writes every visual state from
   *  the normalized progress value. No React re-render per frame. */
  const render = (p: number) => {
    const section = sectionRef.current;
    if (section) {
      section.setAttribute("data-hiw-progress", p.toFixed(2));
      section.setAttribute("data-hiw-beat", String(beatIndex(p)));
      const a = activeFromP(p);
      section.setAttribute(
        "data-hiw-active",
        a === "none" ? "none" : a === "gate" ? "gate" : a === "loop" ? "loop" : `stage-${a}`,
      );
    }
    const els = elsRef.current;
    if (!els) return;
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    const frac = (a: number, b: number) => clamp01((p - a) / (b - a));
    const sel = activeFromP(p);

    // Source curves + rows: draw in sequence during beat 1, then light
    // the row whose artefact the active stage consumes (or the trace
    // row while the loop runs). Drawn paths stay drawn, dimmed.
    howItWorksArtefacts.forEach((art, i) => {
      const path = els.paths.get(`src-${i}`);
      const row = els.rows[i];
      const draw = frac(i * 0.0375, (i + 1) * 0.0375);
      const lit =
        p >= 0.95 ||
        (p >= i * 0.0375 && p < (i + 1) * 0.0375) ||
        sel === art.stage ||
        (sel === "loop" && art.id === "trace");
      if (path) {
        path.style.strokeDashoffset = String(1 - draw);
        path.style.stroke = lit ? AQUA : GREY;
        path.style.strokeOpacity = lit ? "1" : "0.4";
      }
      if (row) row.setAttribute("data-state", lit ? "active" : "idle");
    });

    // Main segments: each draws during its stage's beat.
    const segDefs = [
      { key: "seg0", a: 0.12, b: 0.18 },
      { key: "seg1", a: 0.15, b: 0.3 },
      { key: "seg2", a: 0.3, b: 0.45 },
      { key: "seg3", a: 0.45, b: 0.58 },
    ];
    for (const s of segDefs) {
      const el = els.paths.get(s.key);
      if (!el) continue;
      const f = frac(s.a, s.b);
      el.style.strokeDashoffset = String(1 - f);
      el.style.stroke = f > 0 ? AQUA : GREY;
      el.style.strokeOpacity = f > 0 ? "1" : "0.4";
    }
    const arrow0 = els.arrows.get("seg0");
    if (arrow0) {
      arrow0.style.stroke = p >= 0.12 ? AQUA : GREY;
      arrow0.style.strokeOpacity = p >= 0.12 ? "1" : "0.4";
    }

    // Approval branch: draws during beat 5.
    const branch = els.paths.get("branch");
    if (branch) {
      const f = frac(0.58, 0.7);
      branch.style.strokeDashoffset = String(1 - f);
      branch.style.stroke = f > 0 ? AQUA : GREY;
      branch.style.strokeOpacity = f > 0 ? "1" : "0.4";
    }
    els.gate?.setAttribute(
      "data-state",
      p >= 0.7 ? "done" : p >= 0.58 ? "active" : "idle",
    );
    els.orAuto?.setAttribute("data-on", p >= 0.58 ? "true" : "false");

    // Return path: draws during beat 7; at rest it stays faintly visible.
    const ret = els.paths.get("return");
    if (ret) {
      const f = frac(0.82, 0.95);
      ret.style.strokeDashoffset = String(1 - f);
      if (f <= 0) {
        ret.style.stroke = GREY;
        ret.style.strokeOpacity = "0.4";
      } else if (p >= 0.95) {
        ret.style.stroke = AQUA;
        ret.style.strokeOpacity = "0.45";
      } else {
        ret.style.stroke = AQUA;
        ret.style.strokeOpacity = "1";
      }
    }
    const arrowR = els.arrows.get("return");
    if (arrowR) {
      const lit = p >= 0.82;
      arrowR.style.stroke = lit ? AQUA : GREY;
      arrowR.style.strokeOpacity = lit ? (p >= 0.95 ? "0.45" : "1") : "0.4";
    }

    // Stage nodes: active in their beat, completed after it, all
    // completed in the settled state.
    STAGE_BEATS.forEach((beat, i) => {
      const node = els.nodes[i];
      if (!node) return;
      node.setAttribute(
        "data-state",
        p >= beat.end ? "completed" : p >= beat.start ? "active" : "idle",
      );
    });

    // Return node and loop feeds.
    els.returnNode?.setAttribute(
      "data-state",
      p >= 0.95 ? "done" : p >= 0.82 ? "active" : "idle",
    );
    els.feeds
      .get("replay")
      ?.setAttribute(
        "data-state",
        p >= 0.95 ? "done" : p >= 0.82 && p < 0.885 ? "active" : "idle",
      );
    els.feeds
      .get("compare")
      ?.setAttribute(
        "data-state",
        p >= 0.95 ? "done" : p >= 0.885 && p < 0.95 ? "active" : "idle",
      );

    // Travelling marker: a dashed check moving along the active
    // segment during the Design and Build beats.
    const marker = els.marker;
    if (marker) {
      if (p >= 0.15 && p < 0.45) {
        const onSeg1 = p < 0.3;
        const path = els.paths.get(onSeg1 ? "seg1" : "seg2");
        const f = onSeg1 ? frac(0.15, 0.3) : frac(0.3, 0.45);
        if (path) {
          try {
            const len = path.getTotalLength();
            const pt = path.getPointAtLength(f * len);
            const pt2 = path.getPointAtLength(Math.min(len, f * len + 2));
            const angle =
              (Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180) / Math.PI;
            marker.setAttribute(
              "transform",
              `translate(${pt.x} ${pt.y}) rotate(${angle})`,
            );
            marker.style.opacity = "1";
          } catch {
            marker.style.opacity = "0";
          }
        }
      } else {
        marker.style.opacity = "0";
      }
    }

    // Loop pulse: a dotted aqua pulse travelling the return path
    // during the feedback-loop beat only.
    const pulse = els.pulse;
    if (pulse) {
      if (p >= 0.82 && p < 0.95 && ret) {
        const f = frac(0.82, 0.95);
        try {
          const len = ret.getTotalLength();
          els.pulseDots.forEach((dot, j) => {
            const ff = Math.max(0, f - j * 0.06);
            const pt = ret.getPointAtLength(ff * len);
            dot.setAttribute("cx", String(pt.x));
            dot.setAttribute("cy", String(pt.y));
          });
          pulse.style.opacity = "1";
        } catch {
          pulse.style.opacity = "0";
        }
      } else {
        pulse.style.opacity = "0";
      }
    }

    commitActive(sel);
  };

  const killActiveTween = () => {
    activeTweenRef.current?.kill();
    activeTweenRef.current = null;
  };

  const killAutoplayTween = (markDone: boolean) => {
    if (autoplayTweenRef.current) {
      autoplayTweenRef.current.kill();
      autoplayTweenRef.current = null;
    }
    if (markDone) autoplayDoneRef.current = true;
  };

  /** Hand `p` back to scroll, continuously: re-base the scroll→progress
   *  map so it passes through the CURRENT (scroll progress, diagram
   *  progress) point. The scrub's next write of `p` then equals the
   *  current `p` exactly — no jump — and scrolling down holds the
   *  settled state while scrolling up reverses smoothly from it.
   *  A no-op while scroll already owns `p` (the map already passes
   *  through the current point). */
  const takeScrollOwnership = () => {
    if (scrollOwnsRef.current) return;
    const proxy = proxyRef.current;
    const s = Math.min(1, Math.max(0, proxy.s));
    const p = Math.min(1, Math.max(0, proxy.p));
    scrollMapRef.current = { s0: s, p0: p };
    scrollOwnsRef.current = true;
  };

  /** Direct activation: tween the single progress value to the
   *  stage's beat (motion) or set it instantly (reduced motion).
   *  Interaction owns `p` until the visitor scrolls again: the
   *  scrub trigger is disabled so it cannot re-assert the
   *  scroll-derived value mid-tween, and autoplay is cancelled.
   *  `disable(false)` is deliberate — a bare `disable()` reverts the
   *  scrub animation and would snap `p` to 0 before the tween runs. */
  const goTo = (target: number) => {
    killActiveTween();
    killAutoplayTween(true);
    // The click owns `p` now: the scrub must not commit a mapped
    // value while the tween runs. Control returns to scroll on the
    // next scroll event (takeScrollOwnership re-bases the map there).
    scrollOwnsRef.current = false;
    scrubTriggerRef.current?.disable(false);
    // Grace period: the click's own smooth scroll-into-view keeps
    // firing scroll events after mousedown; they must not kill this
    // tween. The tween is 0.6 s, the grace is 1000 ms.
    interactionUntilRef.current = performance.now() + 1000;
    const proxy = proxyRef.current;
    if (reducedRef.current) {
      proxy.p = target;
      render(target);
      return;
    }
    const tween = gsap.to(proxy, {
      p: target,
      duration: 0.6,
      ease: "power2.inOut",
      onUpdate: () => render(proxy.p),
    });
    activeTweenRef.current = tween;
  };

  useEffect(() => {
    const reduced = prefersReducedMotion();
    reducedRef.current = reduced;
    const section = sectionRef.current;
    const diagram = diagramRef.current;
    if (!section) return;

    // Reduced motion: the settled diagram immediately, no GSAP at
    // all. Clicks still work through goTo (instant path).
    if (reduced) {
      if (diagram) elsRef.current = collectEls(diagram);
      render(1);
      return;
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        if (!diagram) return;
        elsRef.current = collectEls(diagram);
        const proxy = proxyRef.current;
        // Fresh scroll mapping on (re-)entry (e.g. after a viewport
        // resize across the 768px boundary): identity, scroll owns `p`.
        scrollMapRef.current = null;
        scrollOwnsRef.current = true;
        render(proxy.p);

        // Scroll drives the diagram through the section. The scrub
        // animates a raw scroll progress `s` (0→1); the diagram
        // progress is the mapped value `p = mapScrollToP(s)`. The
        // scrub never writes `p` directly, so it can never yank `p`
        // away from autoplay or a click tween — ownership is explicit
        // (see takeScrollOwnership).
        // The commit lives on the TWEEN's onUpdate (not ScrollTrigger's):
        // it fires on every playhead move, including the scrub's 0.4s
        // smoothing tail after scrolling stops. A ScrollTrigger
        // onUpdate only fires on scroll events, so the tail would
        // never commit `p` — the diagram would sit stale until the
        // next scroll.
        const scrub = gsap.to(proxy, {
          s: 1,
          ease: "none",
          onUpdate: () => {
            if (!scrollOwnsRef.current) return;
            proxy.p = mapScrollToP(proxy.s, scrollMapRef.current);
            render(proxy.p);
          },
          scrollTrigger: {
            trigger: section,
            start: "top 70%",
            end: "bottom 60%",
            scrub: 0.4,
          },
        });
        scrubTriggerRef.current = scrub.scrollTrigger ?? null;

        // One-time autoplay: only when the diagram is at least 90%
        // visible and the visitor has been idle for a moment.
        // Scrolling never cancels the *chance* of autoplay — it only
        // cancels a tween that is actually running (and defers the
        // idle timer until scrolling stops). The scroll that brings
        // the section into view must not itself kill autoplay, or
        // autoplay could never run at all. A click cancels it
        // permanently (see goTo).
        let idleTimer: number | undefined;
        let scrollStopTimer: number | undefined;
        const armAutoplay = () => {
          if (autoplayDoneRef.current || proxy.p >= 1) return;
          window.clearTimeout(idleTimer);
          idleTimer = window.setTimeout(() => {
            if (autoplayDoneRef.current || proxy.p >= 1) return;
            // Autoplay owns `p` from here until it finishes or a
            // scroll/click takes over.
            scrollOwnsRef.current = false;
            const tween = gsap.to(proxy, {
              p: 1,
              duration: Math.max(2, 8 * (1 - proxy.p)),
              ease: "none",
              onUpdate: () => render(proxy.p),
              onComplete: () => {
                autoplayTweenRef.current = null;
                autoplayDoneRef.current = true;
                // Continuous handoff: re-base the scroll map at the
                // current (scroll progress, p = 1) so the next scroll
                // keeps the settled state instead of snapping `p`
                // back to the scroll-derived value.
                takeScrollOwnership();
              },
            });
            autoplayTweenRef.current = tween;
          }, 1200);
        };
        const onScroll = () => {
          // Inside a click's grace period, ignore scrolls: they are
          // the click's own scroll-into-view, not the visitor
          // taking over with the scrollbar.
          if (performance.now() < interactionUntilRef.current) return;
          window.clearTimeout(idleTimer);
          // Scrolling during autoplay cancels it permanently.
          if (autoplayTweenRef.current) killAutoplayTween(true);
          // Any scroll hands control back to the scrub: kill a click
          // tween, re-base the scroll map at the current (scroll,
          // diagram) progress so the transfer is continuous, then
          // re-enable the scrub trigger (goTo disabled it).
          // `enable(false)` skips the progress reset (a bare
          // `enable()` would reset progress to 0) but still refreshes
          // measurements, which may have shifted with the detail strip.
          killActiveTween();
          takeScrollOwnership();
          scrubTriggerRef.current?.enable(false);
          // Re-arm autoplay once scrolling stops with the diagram
          // at least 90% visible.
          window.clearTimeout(scrollStopTimer);
          scrollStopTimer = window.setTimeout(() => {
            const r = diagram.getBoundingClientRect();
            const vh = window.innerHeight;
            const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
            if (r.height > 0 && visible / r.height >= 0.9) armAutoplay();
          }, 1000);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        const io = new IntersectionObserver(
          (entries) => {
            if (!entries[0]?.isIntersecting || autoplayDoneRef.current)
              return;
            armAutoplay();
          },
          { threshold: 0.9 },
        );
        io.observe(diagram);
        render(proxy.p);

        return () => {
          window.clearTimeout(idleTimer);
          window.clearTimeout(scrollStopTimer);
          window.removeEventListener("scroll", onScroll);
          io.disconnect();
          scrubTriggerRef.current = null;
          scrub.kill();
        };
      });

      mm.add("(max-width: 767px)", () => {
        const list = mobileListRef.current;
        const fill = railFillRef.current;
        if (!list) return;
        if (fill) {
          gsap.fromTo(
            fill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: list,
                start: "top 70%",
                end: "bottom 60%",
                scrub: true,
              },
            },
          );
        }
        const triggers = gsap.utils
          .toArray<HTMLElement>(".hiw-m-stage")
          .map((el, i) =>
            ScrollTrigger.create({
              trigger: el,
              start: "top 60%",
              end: "bottom 60%",
              onToggle: (self) => {
                if (self.isActive) commitActive(i);
              },
            }),
          );
        return () => {
          triggers.forEach((t) => t.kill());
        };
      });
    }, section);
    refreshTriggersAfterFonts();
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mobileCompleted = (i: number) =>
    (typeof active === "number" && active > i) ||
    (active === "gate" && i < 3) ||
    active === "loop";

  const detail =
    active === "none"
      ? {
          label: "The loop",
          tone: "text-aqua-dim",
          text: howItWorksDefaultDetail,
          artefact: undefined as string | undefined,
          json: undefined as string | undefined,
        }
      : active === "gate"
        ? {
            label: "Approval gate",
            tone: "text-pink",
            text: howItWorksGate.detail,
            artefact: howItWorksGate.artefactLine,
            json: howItWorksGate.events,
          }
        : active === "loop"
          ? {
              label: "Feedback loop",
              tone: "text-aqua-dim",
              text: howItWorksLoop.detail,
              artefact: howItWorksLoop.artefactLine,
              json: undefined as string | undefined,
            }
          : {
              label: `${howItWorksStages[active].index} · ${howItWorksStages[active].name} · ${howItWorksStages[active].where}`,
              tone: "text-aqua-dim",
              text: howItWorksStages[active].detail,
              artefact: howItWorksStages[active].artefactLine,
              json: undefined as string | undefined,
            };

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      data-hiw-progress="0"
      data-hiw-beat="0"
      data-hiw-active="none"
      className="relative scroll-mt-24 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid gap-6 pb-14 lg:grid-cols-12 lg:gap-14 lg:pb-16">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-aqua-dim uppercase">
                How it works
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.01em] text-mist sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
                Design. Compile. Prove it.
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-mist-dim lg:col-span-5 lg:self-end lg:pb-1">
              One loop, from a visual architecture to evidence. Change a
              single policy, re-run the same dataset, and keep the version
              that actually improved.
            </p>
          </div>
        </Reveal>

        {/* Accessible summary: the full loop as an ordered list. */}
        <ol className="sr-only">
          <li>
            Stage 1, Design: compose the harness visually in the Build
            Studio, from the harness.yaml spec.
          </li>
          <li>
            Stage 2, Build: compile the spec into the readable
            support-agent-harness Python package.
          </li>
          <li>
            Stage 3, Run: execute the built package locally in the Run
            Studio and capture a structured JSONL trace.
          </li>
          <li>
            Approval gate: a tool in needs_approval stops the run. The
            tool_check verdict and the blocked event are recorded in
            the trace. A human reviews the trace, changes the policy,
            and re-runs.
          </li>
          <li>
            Stage 4, Evaluate: test against the same test_cases.jsonl
            dataset, per case, in the Evaluation Studio.
          </li>
          <li>
            Feedback loop: replay a failed case from its recorded trace
            and compare two harness versions on the same dataset, then
            revise the harness and run the loop again.
          </li>
        </ol>

        {/* ---------- Desktop / tablet diagram (≥768px) ---------- */}
        <div
          ref={diagramRef}
          data-hiw-diagram
          role="group"
          aria-label="How it works diagram: Design, Build, Run, Evaluate, with an approval gate and a feedback loop."
          className="relative hidden w-full md:block"
          style={{ aspectRatio: "1120 / 460" }}
        >
          <svg
            viewBox="0 0 1120 460"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {SRC_ROWS_Y.map((y, i) => (
              <path
                key={`src-${i}`}
                data-hiw-path={`src-${i}`}
                d={`M 220 ${y} C 255 ${y}, 265 210, ${CONVERGE_X} 210`}
                fill="none"
                stroke={GREY}
                strokeOpacity={0.4}
                strokeWidth={1}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1}
              />
            ))}
            <path
              data-hiw-path="seg0"
              d="M 300 210 L 344 210"
              fill="none"
              stroke={GREY}
              strokeOpacity={0.4}
              strokeWidth={1.5}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
            />
            <path
              data-hiw-path="seg1"
              d="M 416 210 L 544 210"
              fill="none"
              stroke={GREY}
              strokeOpacity={0.4}
              strokeWidth={1.5}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
            />
            <path
              data-hiw-path="seg2"
              d="M 616 210 L 744 210"
              fill="none"
              stroke={GREY}
              strokeOpacity={0.4}
              strokeWidth={1.5}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
            />
            <path
              data-hiw-path="seg3"
              d="M 816 210 L 944 210"
              fill="none"
              stroke={GREY}
              strokeOpacity={0.4}
              strokeWidth={1.5}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
            />
            <path
              data-hiw-path="branch"
              d="M 816 210 C 818 165, 850 146, 880 146 C 910 146, 942 165, 944 210"
              fill="none"
              stroke={GREY}
              strokeOpacity={0.4}
              strokeWidth={1.5}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
            />
            <path
              data-hiw-path="return"
              d="M 1028 210 C 1065 210, 1088 235, 1088 275 L 1088 355 C 1088 390, 1060 405, 1025 405 L 160 405 C 125 405, 110 390, 110 360 L 110 332"
              fill="none"
              stroke={GREY}
              strokeOpacity={0.4}
              strokeWidth={1.5}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
            />
            <path
              data-hiw-arrow="seg0"
              d="M 290 204 L 302 210 L 290 216"
              fill="none"
              stroke={GREY}
              strokeOpacity={0.4}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              data-hiw-arrow="return"
              d="M 104 342 L 110 330 L 116 342"
              fill="none"
              stroke={GREY}
              strokeOpacity={0.4}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g data-hiw-marker style={{ opacity: 0 }}>
              <path
                d="M -6 1 L -2 5 L 7 -4"
                fill="none"
                stroke={AQUA}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <g data-hiw-pulse style={{ opacity: 0 }}>
              <circle data-hiw-pulse-dot="0" r={3.5} fill={AQUA} />
              <circle data-hiw-pulse-dot="1" r={2.5} fill={AQUA} opacity={0.5} />
              <circle data-hiw-pulse-dot="2" r={2} fill={AQUA} opacity={0.25} />
            </g>
          </svg>

          <p
            className="absolute left-0 font-mono text-[11px] font-medium tracking-[0.18em] text-aqua-dim uppercase"
            style={{ top: "17%" }}
          >
            Your harness artefacts
          </p>

          {howItWorksArtefacts.map((art, i) => (
            <button
              key={art.id}
              type="button"
              data-hiw-row={i}
              data-state="idle"
              onClick={() => goTo(STAGE_TARGET_P[art.stage])}
              aria-label={`Artefact: ${art.file}. ${art.label} Activates stage ${howItWorksStages[art.stage].index}, ${howItWorksStages[art.stage].name}.`}
              className="group absolute left-0 flex flex-col justify-center rounded-full border border-transparent bg-ink px-3 text-left transition-colors hover:border-line-soft focus-visible:outline-2 focus-visible:outline-aqua focus-visible:outline-offset-2 data-[state=active]:border-aqua/60 data-[state=active]:bg-aqua/5 max-lg:w-[23%] max-lg:px-2 w-[19.64%]"
              style={{
                top: `${((SRC_ROWS_Y[i] - 24) / 460) * 100}%`,
                height: "10.43%",
              }}
            >
              <span className="block truncate font-mono text-[11px] font-medium text-mist group-data-[state=active]:text-aqua max-lg:text-[10px]">
                {art.file}
              </span>
              <span className="mt-0.5 hidden truncate text-[11px] leading-tight text-mist-dim min-[1080px]:block">
                {art.label}
              </span>
            </button>
          ))}

          {howItWorksStages.map((stage, i) => (
            <button
              key={stage.id}
              type="button"
              data-hiw-node={i}
              data-state="idle"
              onClick={() => goTo(STAGE_TARGET_P[i])}
              aria-label={`Stage ${stage.index}, ${stage.name}: ${stage.oneLiner} ${stage.where}.`}
              aria-current={active === i ? "step" : undefined}
              className="group absolute flex flex-col items-center focus-visible:outline-2 focus-visible:outline-aqua focus-visible:outline-offset-4"
              style={{
                left: `${((NODE_CENTERS[i] - 85) / 1120) * 100}%`,
                top: "33.04%",
                width: "15.18%",
              }}
            >
              <span className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-line-soft bg-abyss text-mist-dim transition-colors group-hover:border-aqua/60 group-data-[state=active]:border-aqua group-data-[state=active]:bg-aqua group-data-[state=active]:text-ink group-data-[state=completed]:border-aqua-dim group-data-[state=completed]:text-aqua-dim max-lg:h-16 max-lg:w-16">
                <StageGlyph id={stage.id} />
                <svg
                  className="absolute -top-1.5 -right-1.5 hidden h-4 w-4 text-aqua-dim group-data-[state=completed]:block"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="8"
                    cy="8"
                    r="7"
                    fill="#0b1020"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <path
                    d="M5 8.2 L7.2 10.4 L11 6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="mt-3 font-mono text-[11px] font-bold tracking-[0.14em] text-aqua-dim max-lg:mt-2">
                {stage.index}
              </span>
              <span className="mt-1 font-display text-xl font-semibold tracking-tight text-mist-dim group-data-[state=active]:text-mist max-lg:mt-0.5">
                {stage.name}
              </span>
              <span className="mt-1 hidden max-w-[170px] text-center text-sm leading-snug text-mist-dim xl:block">
                {stage.oneLiner}
              </span>
            </button>
          ))}

          <p
            className="absolute -translate-x-1/2 font-mono text-[11px] font-medium tracking-[0.14em] text-mist-dim uppercase top-[11%] xl:top-[21.7%]"
            style={{ left: "78.57%" }}
          >
            Approval gate
          </p>
          <button
            type="button"
            data-hiw-gate
            data-state="idle"
            onClick={() => goTo(GATE_TARGET_P)}
            aria-label="Approval gate: a tool in needs_approval stops the run. Activate to see the recorded tool_check and blocked events."
            aria-current={active === "gate" ? "step" : undefined}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-pink/40 bg-ink text-pink/70 transition-colors hover:border-pink focus-visible:outline-2 focus-visible:outline-aqua focus-visible:outline-offset-2 data-[state=active]:border-pink data-[state=active]:bg-pink/15 data-[state=active]:text-pink data-[state=done]:border-pink/60 data-[state=done]:text-pink"
            style={{ left: "78.57%", top: "31.74%", width: 40, height: 40 }}
          >
            <PersonGlyph />
          </button>
          <p
            data-hiw-orauto
            data-on="false"
            className="absolute -translate-x-1/2 font-mono text-[11px] text-mist-faint transition-opacity data-[on=false]:opacity-0 top-[18%] xl:top-[50.4%]"
            style={{ left: "78.57%" }}
          >
            or automatic
          </p>

          <button
            type="button"
            data-hiw-return
            data-state="idle"
            onClick={() => goTo(LOOP_TARGET_P)}
            aria-label="Your harness, revised: support-agent version 2, same dataset. Activate to see how the loop feeds the next revision."
            aria-current={active === "loop" ? "step" : undefined}
            className="absolute rounded-[10px] border border-line-soft bg-ink px-3 py-2 text-left transition-colors hover:border-aqua/40 focus-visible:outline-2 focus-visible:outline-aqua focus-visible:outline-offset-2 data-[state=active]:border-aqua/60 data-[state=done]:border-aqua-dim/50 max-lg:w-[25%] w-[19.64%]"
            style={{ left: "71.43%", top: "74.78%" }}
          >
            <span className="block font-display text-sm font-semibold text-mist">
              {howItWorksLoop.nodeLabel}
            </span>
            <span className="mt-0.5 block font-mono text-[10px] text-mist-dim">
              {howItWorksLoop.nodeSub}
            </span>
          </button>

          <a
            href={howItWorksLoop.replay.href}
            data-hiw-feed="replay"
            data-state="idle"
            aria-label={`${howItWorksLoop.replay.label}: ${howItWorksLoop.replay.text} Opens the Run Studio.`}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-line-soft bg-ink px-3 py-1 font-mono text-[11px] text-aqua-dim transition-colors hover:border-aqua/60 hover:text-aqua focus-visible:outline-2 focus-visible:outline-aqua focus-visible:outline-offset-2 data-[state=active]:border-aqua/60 data-[state=active]:text-aqua data-[state=done]:border-aqua-dim/50"
            style={{ left: "57.14%", top: "88.04%" }}
          >
            Replay
          </a>
          <a
            href={howItWorksLoop.compare.href}
            data-hiw-feed="compare"
            data-state="idle"
            aria-label={`${howItWorksLoop.compare.label}: ${howItWorksLoop.compare.text} Opens the Evaluation Studio.`}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-line-soft bg-ink px-3 py-1 font-mono text-[11px] text-aqua-dim transition-colors hover:border-aqua/60 hover:text-aqua focus-visible:outline-2 focus-visible:outline-aqua focus-visible:outline-offset-2 data-[state=active]:border-aqua/60 data-[state=active]:text-aqua data-[state=done]:border-aqua-dim/50"
            style={{ left: "35.71%", top: "88.04%" }}
          >
            Compare
          </a>

          <p className="absolute left-1/2 -translate-x-1/2 font-mono text-[11px] whitespace-nowrap text-mist-faint"
            style={{ top: "95.65%" }}
          >
            {howItWorksLoop.caption}
          </p>
        </div>

        {/* ---------- Mobile vertical timeline (<768px) ---------- */}
        <div className="md:hidden">
          <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-aqua-dim uppercase">
            Your harness artefacts
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {howItWorksArtefacts.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => commitActive(art.stage)}
                aria-label={`Artefact: ${art.file}. ${art.label}`}
                className={`min-h-[44px] rounded-[10px] border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-aqua focus-visible:outline-offset-2 ${
                  active === art.stage
                    ? "border-aqua/60 bg-aqua/5"
                    : "border-line-soft bg-ink-soft/40"
                }`}
              >
                <span className="block truncate font-mono text-[11px] font-medium text-mist">
                  {art.file}
                </span>
                <span className="mt-0.5 block text-[11px] leading-tight text-mist-dim">
                  {art.label}
                </span>
              </button>
            ))}
          </div>

          <ol ref={mobileListRef} className="relative mt-8">
            <span
              aria-hidden="true"
              className="absolute top-2 bottom-2 left-[27px] w-px bg-white/10"
            />
            <span
              ref={railFillRef}
              aria-hidden="true"
              className="absolute top-2 bottom-2 left-[27px] w-px origin-top bg-aqua"
              style={{ transform: "scaleY(0)" }}
            />
            {howItWorksStages.map((stage, i) => (
              <li key={stage.id}>
                <div className="hiw-m-stage relative flex gap-4 py-4">
                  <button
                    type="button"
                    onClick={() => commitActive(i)}
                    aria-label={`Stage ${stage.index}, ${stage.name}: ${stage.oneLiner} ${stage.where}.`}
                    aria-current={active === i ? "step" : undefined}
                    className="flex min-h-[44px] w-full items-start gap-4 text-left focus-visible:outline-2 focus-visible:outline-aqua focus-visible:outline-offset-2"
                  >
                    <span
                      className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border transition-colors ${
                        active === i
                          ? "border-aqua bg-aqua text-ink"
                          : mobileCompleted(i)
                            ? "border-aqua-dim bg-abyss text-aqua-dim"
                            : "border-line-soft bg-abyss text-mist-dim"
                      }`}
                    >
                      <StageGlyph id={stage.id} />
                      {mobileCompleted(i) && active !== i && (
                        <svg
                          className="absolute -top-1.5 -right-1.5 h-4 w-4 text-aqua-dim"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle
                            cx="8"
                            cy="8"
                            r="7"
                            fill="#0b1020"
                            stroke="currentColor"
                            strokeWidth="1"
                          />
                          <path
                            d="M5 8.2 L7.2 10.4 L11 6"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                    <span className="min-w-0 pt-0.5">
                      <span className="block font-mono text-[11px] font-bold tracking-[0.14em] text-aqua-dim">
                        {stage.index}
                      </span>
                      <span
                        className={`mt-0.5 block font-display text-xl font-semibold tracking-tight ${
                          active === i ? "text-mist" : "text-mist-dim"
                        }`}
                      >
                        {stage.name}
                      </span>
                      <span className="mt-1 block text-sm leading-snug text-mist-dim">
                        {stage.oneLiner}
                      </span>
                      <span className="mt-1 block font-mono text-[11px] tracking-[0.14em] text-mist-faint uppercase">
                        {stage.where}
                      </span>
                    </span>
                  </button>
                </div>
                {i === 2 && (
                  <div className="relative py-4 pl-14">
                    <div className="rounded-[10px] border border-line-soft border-l-2 border-l-pink bg-ink-soft/40 p-4">
                      <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-pink uppercase">
                        {howItWorksGate.label}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-mist-dim">
                        {howItWorksGate.detail}
                      </p>
                      <p className="mt-3 font-mono text-[11px] font-bold tracking-[0.14em] text-aqua-dim uppercase">
                        or automatic
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-mist-dim">
                        {howItWorksGate.automaticLine}
                      </p>
                      <pre className="mt-3 overflow-x-auto rounded border border-line-soft bg-ink p-3 font-mono text-[11px] leading-relaxed text-mist-dim">
                        {howItWorksGate.events}
                      </pre>
                    </div>
                  </div>
                )}
              </li>
            ))}
            <li className="relative flex gap-4 py-4">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center font-mono text-lg text-aqua-dim"
              >
                ↑
              </span>
              <span className="min-w-0 pt-0.5">
                <span className="block font-display text-xl font-semibold tracking-tight text-mist">
                  {howItWorksLoop.nodeLabel}
                </span>
                <span className="mt-0.5 block font-mono text-[11px] text-mist-dim">
                  {howItWorksLoop.nodeSub}
                </span>
                <span className="mt-2 block text-sm leading-snug text-mist-dim">
                  {howItWorksLoop.caption}
                </span>
                <a
                  href={howItWorksLoop.replay.href}
                  className="mt-3 block text-sm font-medium text-aqua-dim underline-offset-4 hover:text-aqua hover:underline focus-visible:outline-2 focus-visible:outline-aqua"
                >
                  {howItWorksLoop.replay.label}:{" "}
                  {howItWorksLoop.replay.text}
                </a>
                <a
                  href={howItWorksLoop.compare.href}
                  className="mt-2 block text-sm font-medium text-aqua-dim underline-offset-4 hover:text-aqua hover:underline focus-visible:outline-2 focus-visible:outline-aqua"
                >
                  {howItWorksLoop.compare.label}:{" "}
                  {howItWorksLoop.compare.text}
                </a>
              </span>
            </li>
          </ol>
        </div>

        {/* ---------- Detail strip (desktop / tablet) ---------- */}
        <div
          className="mt-10 hidden border-t border-line-soft pt-6 md:block"
          aria-live="polite"
        >
          <p
            className={`font-mono text-[11px] font-bold tracking-[0.18em] uppercase ${detail.tone}`}
          >
            {detail.label}
          </p>
          <p className="mt-2 max-w-3xl text-base leading-relaxed text-mist-dim">
            {detail.text}
          </p>
          {detail.artefact && (
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-mist-dim">
              {detail.artefact}
            </p>
          )}
          {detail.json && (
            <pre className="mt-3 max-w-2xl overflow-x-auto rounded border border-line-soft bg-ink-soft p-3 font-mono text-xs leading-relaxed text-mist-dim">
              {detail.json}
            </pre>
          )}
        </div>
      </div>
    </section>
  );
}
