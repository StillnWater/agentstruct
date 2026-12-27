"use client";

import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HeroScene } from "./HeroScene";
import {
  ScrollTrigger,
  gsap,
  prefersReducedMotion,
  refreshTriggersAfterFonts,
} from "@/lib/gsap";
import {
  FOCUS_INTRO_TARGET,
  focusCaption,
  globeFocus,
  globeFocusValue,
} from "@/lib/globeFocus";

/**
 * Hero (redesign): "the harness, in section."
 *
 * Split composition, not centred: editorial display type on the
 * left, the real 3D harness machine filling the right two thirds
 * at full viewport height. At 1440×900 the machine is visible
 * immediately. No scrolling to find it. No floating cards: the
 * two old cards restated the headline and had no job.
 *
 * Motion: one GSAP entrance timeline (headline words stagger in,
 * then copy, CTAs, fact row) and a ScrollTrigger scrub that
 * drifts/scales the machine as the hero leaves the viewport.
 * Focus transformation: the globe starts as scattered, disconnected
 * signals and resolves into the organised network. An intro tween
 * to 0.7 on load (the glasses beat: the hero visual gains focus,
 * like Ratel's badger gaining its goggles), completed to 1.0 by the
 * scroll scrub. Reduced motion renders everything in its final state.
 * No animation is load-bearing.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const captionTextRef = useRef<HTMLSpanElement>(null);
  const captionBarRef = useRef<HTMLSpanElement>(null);

  // Focus caption: a small rAF loop keeps the caption text and bar
  // in sync with the rendered focus, whichever driver changed it
  // (intro tween, scroll scrub, or the debug handle). Direct DOM
  // writes, no React state, so scrolling never re-renders the hero.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    let last = -1;
    const tick = () => {
      const f = globeFocusValue(globeFocus);
      if (Math.abs(f - last) > 0.002) {
        if (captionTextRef.current) {
          captionTextRef.current.textContent = focusCaption(f);
        }
        if (captionBarRef.current) {
          captionBarRef.current.style.transform = `scaleX(${f})`;
        }
        last = f;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // Entrance: headline words rise one by one, then the rest.
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-word", {
        y: 32,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
      })
        .from(
          ".hero-fade",
          { y: 18, opacity: 0, duration: 0.7, stagger: 0.09 },
          "-=0.55",
        )
        .from(
          ".hero-scene",
          { opacity: 0, x: 32, duration: 1.1 },
          0.15,
        );

      // Focus transformation (the glasses beat, translated): the
      // hero visual itself gains focus during the intro (Ratel's
      // badger gains its goggles ~2 s in; here the globe's
      // scattered signals resolve into the organised network).
      // Intro carries focus 0 -> 0.7, so the settled hero already
      // shows the connected network; the scroll scrub below adds
      // the last 0.3 as the hero exits. The caption (rAF loop
      // above) narrates the state in plain words.
      gsap.to(globeFocus, {
        intro: FOCUS_INTRO_TARGET,
        duration: 2.4,
        delay: 0.35,
        ease: "power2.inOut",
      });

      // Scroll: the machine drifts and grows slightly as the hero
      // exits. Labels are DOM siblings inside the same transformed
      // container, so they travel with the canvas. Scale is capped
      // at 1.03: at 1.06 the edge labels (Tool Governance) clipped
      // off the right of the scene column mid-scroll.
      if (sceneRef.current && sectionRef.current) {
        gsap.to(sceneRef.current, {
          scale: 1.03,
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        // Scroll completes the focus (0.7 -> 1). Scrubbing back up
        // reverses it. The scrub is the transformation's replay.
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            globeFocus.scroll = self.progress;
          },
        });
      }
    }, sectionRef);
    refreshTriggersAfterFonts();
    // Screenshot / debug handle: verification sets intro/scroll
    // directly to capture the scattered and organised states.
    (window as unknown as { __agenstructGlobeFocus?: typeof globeFocus }).__agenstructGlobeFocus =
      globeFocus;
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden"
    >
      {/* Ambient wash: one abyss crown over the type column, kept.
          The aqua horizon behind the machine is gone (Step 2): the
          3D machine is the luminous element and needs no glow
          behind it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px]"
        style={{
          background:
            "radial-gradient(720px 320px at 30% 0%, rgba(23,31,68,0.85), transparent 70%)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl lg:min-h-svh lg:grid-cols-12">
        {/* Left: editorial type column */}
        <div className="flex flex-col justify-center px-4 pt-28 pb-10 sm:px-6 lg:col-span-5 lg:px-8 lg:pt-24 lg:pb-24">
          <p className="hero-fade flex items-center gap-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-aqua-dim uppercase sm:text-[11px] sm:tracking-[0.22em]">
            <span
              className="inline-block h-1.5 w-1.5 bg-aqua-dim"
              aria-hidden="true"
            />
            Open-source · Local-first · Python you own
          </p>

          <h1 className="mt-6 font-display text-[clamp(2.9rem,5.4vw,4.9rem)] leading-[1.02] font-semibold tracking-tight text-mist">
            <span className="hero-word inline-block">Build</span>{" "}
            <span className="hero-word inline-block">the</span>{" "}
            <span className="hero-word inline-block">Harness.</span>
            <br />
            <span className="hero-word inline-block text-aqua">Own</span>{" "}
            <span className="hero-word inline-block text-aqua">the</span>{" "}
            <span className="hero-word inline-block text-aqua">
              Intelligence.
            </span>
          </h1>

          <p className="hero-fade mt-6 max-w-md text-base leading-relaxed text-mist-dim sm:text-lg">
            Design, integrate and evaluate reliable AI agent harnesses.
            Compose runtime infrastructure visually, generate Python you
            own, and prove your agent&apos;s reliability through
            reproducible experiments.
          </p>

          <div className="hero-fade mt-9 flex flex-wrap items-center gap-5">
            <Button
              variant="primary"
              size="lg"
              shape="rect"
              href="/studio/build"
            >
              Start Building
            </Button>
            <Button variant="link" size="lg" href="#product">
              Explore the platform
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="hero-fade mt-12 flex flex-wrap gap-x-3 gap-y-2 border-t border-line-soft pt-5 font-mono text-[10px] font-medium tracking-[0.12em] text-mist-faint uppercase sm:text-[11px] sm:tracking-[0.14em]">
            <span>6 harness categories</span>
            <span>3 pillars</span>
            <span>No cloud account required</span>
          </div>
        </div>

        {/* Right: the 3D harness machine, full hero height */}
        <div
          ref={sceneRef}
          className="hero-scene relative h-[440px] sm:h-[520px] lg:col-span-7 lg:h-auto lg:min-h-svh"
        >
          <HeroScene className="absolute inset-0" />
          {/* Focus caption (desktop): narrates the globe's
              transformation: scattered signals resolving into the
              organised network. Text and bar are written directly
              by the GSAP intro/scrub callbacks; the initial copy is
              the final state, so reduced motion (no callbacks) is
              correct by default. Hidden on mobile, where the scene
              column is short and the caption would collide with the
              bottom node's label. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 hidden flex-col gap-2 px-1 pb-4 lg:flex"
          >
            <div className="flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.18em] text-mist-faint uppercase">
              <span className="inline-block h-1.5 w-1.5 bg-aqua" />
              <span ref={captionTextRef} data-testid="focus-caption">
                In focus. One harness, six components
              </span>
            </div>
            <div className="h-px w-full bg-white/10">
              <span
                ref={captionBarRef}
                className="block h-px origin-left bg-aqua"
                style={{ transform: "scaleX(1)" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
