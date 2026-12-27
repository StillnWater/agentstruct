"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { ArrowRight } from "lucide-react";
import {
  demoBuildSpec,
  demoCompareCases,
  demoPackageFiles,
  demoRunCommand,
  demoRunEvents,
  demoStages,
  harnessComponents,
} from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import {
  ScrollTrigger,
  gsap,
  prefersReducedMotion,
  refreshTriggersAfterFonts,
} from "@/lib/gsap";

/**
 * "From real runs to better harnesses": the interactive product
 * demonstration. One support-agent harness, one order, six stages:
 * Design → Build → Run → Inspect → Improve → Compare.
 *
 * Storytelling mechanics, translated from Ratel's verified ones
 * (never copied, different colours, layout, copy and product):
 * - A vertical trace rail with a fill that grows as you scroll,
 *   square nodes per stage, and a narrative chip that follows ONE
 *   running example through all six stages (chip text changes per
 *   stage), branching into the active stage.
 * - A sticky stage tracker (01 Design … 06 Compare) that highlights
 *   the current stage as you scroll and anchor-jumps on click.
 * - Step icons lighting in sequence as you scroll (the Ratel loop
 *   diagram behaviour, applied to our tracker nodes).
 * The stages are connected by the rail, not six independent sections
 * fading in and out.
 *
 * Honesty: the run is a SCRIPTED walkthrough, labelled illustrative
 * in the heading copy and again at the Compare stage. Every screen
 * shown exists in the studios; no measured numbers are invented.
 * The comparison shows per-case statuses only; its pass rate is
 * arithmetic on the three scripted cases. Stage 04 (Inspect) shows a
 * real Run Studio capture instead of a re-enactment — a genuine mock
 * run (797ef8e3a8ba), captioned as such — while the failure it
 * narrates remains the scripted case.
 */

/* ---------- Stage artifacts (DOM/SVG only, no new 3D) ---------- */

/** Stage 1: the harness as a hub with six components (Build Studio's
 *  hub-and-spoke, miniaturised). Static SVG; positions computed from
 *  the same component order as the hero orbit. */
function DesignArtifact() {
  const cx = 170;
  const cy = 105;
  const rx = 138;
  const ry = 78;
  const nodes = harnessComponents.map((c, i) => {
    const angle = ((i * 60 - 90) * Math.PI) / 180;
    return {
      ...c,
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
    };
  });
  return (
    <div className="border border-line-soft bg-ink-soft/40 px-2 py-4 sm:px-4">
      <svg
        viewBox="0 0 340 210"
        className="h-auto w-full"
        role="img"
        aria-label="Hub-and-spoke diagram: the support-agent hub with the six harness components around it"
      >
        {nodes.map((n) => (
          <line
            key={`l-${n.id}`}
            x1={cx}
            y1={cy}
            x2={n.x}
            y2={n.y}
            stroke="#74ffed"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
        ))}
        <circle
          cx={cx}
          cy={cy}
          r={30}
          fill="#171f44"
          stroke="#74ffed"
          strokeWidth="1.5"
        />
        <text
          x={cx}
          y={cy - 2}
          textAnchor="middle"
          fill="#f4f7ff"
          fontSize="8"
          fontWeight="600"
        >
          support-agent
        </text>
        <text
          x={cx}
          y={cy + 12}
          textAnchor="middle"
          fill="#7d88b3"
          fontSize="8"
          fontFamily="ui-monospace, monospace"
        >
          HUB
        </text>
        {nodes.map((n) => (
          <g key={n.id}>
            <circle
              cx={n.x}
              cy={n.y}
              r={5}
              fill={n.highlight ? "#ff81d1" : "#74ffed"}
            />
            <text
              x={n.x}
              y={n.y - 11}
              textAnchor="middle"
              fill="#f4f7ff"
              fontSize="9"
              fontWeight="600"
            >
              {n.short}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-2 text-center font-mono text-[10px] tracking-[0.14em] text-mist-faint uppercase">
        Hub + 6 components · one HarnessSpec
      </p>
    </div>
  );
}

/** Stage 2: the compiled package. Real 12-file layout + the real
 *  spec fragment + the real run command. */
function BuildArtifact() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="border border-line-soft bg-ink-soft/40 p-4">
        <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-mist-faint uppercase">
          support-agent-harness/
        </p>
        <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-mist-dim">
          {demoPackageFiles.slice(1).join("\n")}
        </pre>
      </div>
      <div className="border border-line-soft bg-ink-soft/40 p-4">
        <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-mist-faint uppercase">
          harness.yaml: the compiled spec
        </p>
        <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-mist-dim">
          {demoBuildSpec}
        </pre>
        <p className="mt-4 border-t border-line-soft pt-3 font-mono text-xs leading-relaxed text-aqua">
          <span className="text-mist-faint">$ </span>
          {demoRunCommand}
        </p>
      </div>
    </div>
  );
}

/** Stage 3: the run as a structured event feed (real event types). */
function RunArtifact() {
  return (
    <ol className="border border-line-soft bg-ink-soft/40">
      {demoRunEvents.map((e, i) => (
        <li
          key={e.event}
          className="demo-run-event flex gap-4 border-b border-line-soft px-4 py-3 last:border-b-0"
        >
          <span className="font-mono text-xs font-bold text-aqua-dim">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold text-mist">
              {e.event}
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-mist-dim">
              {e.detail}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Stage 4: the real Run Studio, captured from the live studio.
 * A genuine mock run (797ef8e3a8ba, "Where is order #4821?") executed
 * through the Run Studio itself — the timeline and trace explorer are
 * the actual interface, not a re-enactment. The failure callout below
 * is the scripted walkthrough case; the screenshot shows the genuine
 * interface where such a failure is inspected. Desktop shows the full
 * studio; below 640px a crop of the execution timeline is served
 * from the same capture so the trace stays readable. */
function InspectArtifact() {
  return (
    <div>
      <figure>
        <picture>
          <source
            media="(max-width: 639px)"
            srcSet="/run-studio-trace-mobile.webp"
          />
          <img
            src="/run-studio-trace.webp"
            alt="Run Studio showing the recorded trace of mock run 797ef8e3a8ba: the execution timeline lists Run started, Cost estimate, Run output and Run completed, and the trace explorer lists the same four events"
            width={1440}
            height={1790}
            loading="lazy"
            className="aspect-[712/651] w-full rounded-[4px] border border-line-soft object-cover sm:aspect-[1440/1790]"
          />
        </picture>
        <figcaption className="mt-3 font-mono text-[11px] leading-relaxed tracking-[0.08em] text-mist-faint uppercase">
          Run Studio · local mock execution
        </figcaption>
        <p className="mt-1 text-xs leading-relaxed text-mist-faint">
          Real capture: mock run 797ef8e3a8ba, 4 recorded events. The
          failure below is the scripted walkthrough case; this is the
          genuine interface where it is inspected.
        </p>
      </figure>
      <p className="mt-4 border-l-2 border-pink bg-pink/[0.06] px-4 py-3 text-sm leading-relaxed text-mist">
        Case{" "}
        <span className="font-mono text-xs font-semibold">
          refund-needs-approval
        </span>: <span className="font-semibold text-pink">FAILED</span>. The
        output contained “refunded”; the case requires “approval” and
        forbids “refunded”. In the walkthrough, that failure is a fact
        to inspect, not a log line to guess from. The recorded
        trace is the evidence.
      </p>
    </div>
  );
}

/** Stage 5: the fix as a config diff. One guardrail rule. */
function ImproveArtifact() {
  return (
    <div className="border border-line-soft bg-ink-soft/40 p-4">
      <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-mist-faint uppercase">
        guardrails: one field changes
      </p>
      <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed">
        <span className="text-mist-dim">guardrails:</span>
        {"\n"}
        <span className="text-mist-dim">
          {"  "}allowed_tools: [search_orders, get_ticket]
        </span>
        {"\n"}
        <span className="text-mist-dim">
          {"  "}blocked: [delete_account]
        </span>
        {"\n"}
        <span className="bg-pink/15 text-pink">
          {"- "}needs_approval: []
        </span>
        {"\n"}
        <span className="bg-aqua/15 text-aqua">
          {"+ "}needs_approval: [issue_refund]
        </span>
      </pre>
      <p className="mt-4 border-t border-line-soft pt-3 text-sm leading-relaxed text-mist-dim">
        One field, one policy. Re-run the same dataset. Nothing else
        changes, so any difference in the result is the policy&apos;s
        doing.
      </p>
    </div>
  );
}

/** Stage 6: baseline vs candidate, per case. Statuses only, no
 *  invented metrics; the pass rate is arithmetic on three cases. */
function CompareArtifact() {
  return (
    <div>
      <div className="overflow-x-auto border border-line-soft bg-ink-soft/40">
        <table className="w-full min-w-[520px] text-left">
          <caption className="sr-only">
            Illustrative comparison of three scripted evaluation cases
          </caption>
          <thead>
            <tr className="border-b border-line-soft font-mono text-[11px] tracking-[0.16em] text-mist-faint uppercase">
              <th scope="col" className="px-4 py-3 font-semibold">
                Case
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                v1 Baseline
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                v2 Candidate
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Outcome
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {demoCompareCases.map((c) => (
              <tr key={c.name}>
                <th scope="row" className="px-4 py-3">
                  <span className="block font-mono text-xs font-semibold text-mist">
                    {c.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-mist-faint">
                    {c.prompt}
                  </span>
                </th>
                <td
                  className={`px-4 py-3 font-mono text-sm ${
                    c.baseline === "Failed" ? "text-pink" : "text-mist-dim"
                  }`}
                >
                  {c.baseline}
                </td>
                <td
                  className={`px-4 py-3 font-mono text-sm ${
                    c.candidate === "Failed" ? "text-pink" : "text-mist"
                  }`}
                >
                  {c.candidate}
                </td>
                <td
                  className={`px-4 py-3 font-mono text-sm font-semibold ${
                    c.outcome === "Improved" ? "text-aqua" : "text-mist-dim"
                  }`}
                >
                  {c.outcome}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-mist-dim">
        Pass rate:{" "}
        <span className="font-mono text-sm font-semibold text-mist">
          2 of 3 → 3 of 3
        </span>
        . Cost and latency were not measured in this walkthrough.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-mist-faint">
        Illustrative walkthrough. 3 scripted cases. A 3-case sample
        is direction, not proof: real comparisons need a larger
        dataset and say so.
      </p>
      <div className="mt-5">
        <Button variant="link" href="/studio/evaluate">
          See a real comparison in the Evaluation Studio
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

const STAGE_ARTIFACTS: Record<string, ComponentType> = {
  design: DesignArtifact,
  build: BuildArtifact,
  run: RunArtifact,
  inspect: InspectArtifact,
  improve: ImproveArtifact,
  compare: CompareArtifact,
};

/** The narrative chip: the one running example, as it stands at the
 *  active stage. Rendered twice (mobile flow + desktop sticky
 *  column) with responsive visibility. Same state, same text. */
function TraceChip({ active }: { active: number }) {
  return (
    <div className="border border-line bg-ink-soft/60 p-4">
      <p className="font-mono text-[10px] font-medium tracking-[0.18em] text-mist-faint uppercase">
        Trace: support-agent · order #4821
      </p>
      <p className="mt-2 font-mono text-xs leading-relaxed text-aqua">
        {demoStages[active].chip}
      </p>
    </div>
  );
}

export function ProductDemo() {
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stagesRef = useRef<HTMLOListElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // The rail fill grows as the stages scroll past (continuous
      // scrub, like the How It Works progress hairline).
      if (railFillRef.current && stagesRef.current) {
        gsap.fromTo(
          railFillRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: stagesRef.current,
              start: "top 65%",
              end: "bottom 55%",
              scrub: true,
            },
          },
        );
      }
      // Stage activation: the tracker node and chip follow the
      // stage in view (Ratel's step icons lighting in sequence).
      gsap.utils.toArray<HTMLElement>(".demo-stage").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        });
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
    }, sectionRef);
    refreshTriggersAfterFonts();
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="demo"
      ref={sectionRef}
      className="relative scroll-mt-24 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            align="left"
            eyebrow="The loop, end to end"
            title="From real runs to better harnesses."
            description="One support-agent harness, one order, six stages. Design it, build it, run it, open the failure, fix one policy, and compare the evidence. Every screen below exists in the studios; the run it narrates is staged."
          />
          <p className="mt-4 max-w-3xl font-mono text-[11px] leading-relaxed tracking-[0.08em] text-mist-faint uppercase">
            Scripted walkthrough: illustrative example, not measured
            results
          </p>
        </Reveal>

        {/* Mobile tracker: horizontal chips, sticky under the nav */}
        <nav
          aria-label="Demo stages"
          className="sticky top-16 z-30 -mx-4 mt-10 overflow-x-auto border-y border-line-soft bg-ink/90 px-4 py-3 backdrop-blur-md lg:hidden"
        >
          <ol className="flex gap-2">
            {demoStages.map((stage, i) => (
              <li key={stage.id} className="shrink-0">
                <a
                  href={`#demo-${stage.id}`}
                  onClick={() => setActive(i)}
                  aria-current={active === i ? "step" : undefined}
                  className={`block rounded-[10px] border px-3 py-1.5 font-mono text-[11px] font-semibold whitespace-nowrap ${
                    active === i
                      ? "border-aqua/60 bg-aqua/10 text-aqua"
                      : "border-line-soft text-mist-dim"
                  }`}
                >
                  {stage.index} {stage.name}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Mobile chip: the running example, above the stages */}
        <div className="mt-8 lg:hidden">
          <TraceChip active={active} />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* Sticky left column: tracker rail + chip */}
          <div className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-28">
              <nav aria-label="Demo stages">
                <ol className="relative pl-6">
                  {/* Rail fill: grows as the stages scroll past */}
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-0 w-px bg-white/10"
                  />
                  <span
                    ref={railFillRef}
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-0 w-px origin-top bg-aqua"
                  />
                  {demoStages.map((stage, i) => (
                    <li key={stage.id} className="relative py-3 first:pt-1 last:pb-1">
                      <span
                        aria-hidden="true"
                        className={`absolute top-1/2 -left-6 h-2 w-2 -translate-x-[3px] -translate-y-1/2 ${
                          active === i ? "bg-aqua" : "bg-mist-faint/50"
                        }`}
                      />
                      <a
                        href={`#demo-${stage.id}`}
                        onClick={() => setActive(i)}
                        aria-current={active === i ? "step" : undefined}
                        className="group flex items-baseline gap-3"
                      >
                        <span
                          className={`font-mono text-xs font-bold ${
                            active === i ? "text-aqua" : "text-mist-faint"
                          }`}
                        >
                          {stage.index}
                        </span>
                        <span
                          className={`font-display text-lg font-semibold tracking-tight ${
                            active === i
                              ? "text-mist"
                              : "text-mist-dim group-hover:text-mist"
                          }`}
                        >
                          {stage.name}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="mt-8">
                <TraceChip active={active} />
              </div>
              <p className="mt-4 font-mono text-[11px] font-medium tracking-[0.18em] text-mist-faint uppercase">
                Six stages · One run
              </p>
            </div>
          </div>

          {/* Scrolling stages */}
          <ol ref={stagesRef} className="lg:col-span-8">
            {demoStages.map((stage) => {
              const Artifact = STAGE_ARTIFACTS[stage.id];
              return (
                <li
                  key={stage.id}
                  id={`demo-${stage.id}`}
                  className="demo-stage scroll-mt-28 border-t border-line-soft py-10 first:border-t-0 first:pt-0"
                >
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="font-mono text-sm font-bold text-aqua-dim">
                      {stage.index}
                    </span>
                    <h3 className="font-display text-2xl font-semibold tracking-tight text-mist">
                      {stage.name}: {stage.title}
                    </h3>
                    <span className="ml-auto font-mono text-[11px] font-medium tracking-[0.14em] text-mist-faint uppercase">
                      {stage.where}
                    </span>
                  </div>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist-dim sm:text-base">
                    {stage.text}
                  </p>
                  <div className="mt-6">
                    <Artifact />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
