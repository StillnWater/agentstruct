"use client";

import { demoBuildSpec, demoPackageFiles, pillars } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

/**
 * Product introduction: deliberately not three identical cards.
 * BUILD gets the one large panel because it carries the real
 * generated-package evidence; INTEGRATE and RUN & EVALUATE are open
 * editorial rows beneath it, separated by hairlines.
 *
 * The code evidence is the real compiler output, not a sample API:
 * the complete 12-file package tree produced by `build_package`
 * for the support-agent spec, plus a short excerpt from the real
 * harness.yaml. Both are the same verified content ProductDemo's
 * Build stage already shows (demoPackageFiles / demoBuildSpec in
 * content.ts), so the two sections cannot drift apart. No
 * checkmark bullets: supporting points are plain sentences
 * separated by hairlines.
 */
export function Pillars() {
  const [build, integrate, evaluate] = pillars;
  return (
    <section id="product" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="The product"
            title={
              <>
                Everything around your agent.
                <br />
                <span className="text-aqua">Finally engineered.</span>
              </>
            }
            description="Most builders connect models to tools and stop there. Agenstruct engineers the infrastructure around the agent, the part that decides whether it works twice, not just once."
          />
        </Reveal>

        {/* BUILD: the one large feature panel (16px) */}
        <Reveal className="mt-14" delay={0.05}>
          <article
            id="pillar-build"
            className="scroll-mt-24 rounded-2xl border border-line-soft bg-abyss p-7 sm:p-9"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-baseline gap-3">
                <span className="font-mono text-sm text-aqua-dim">01</span>
                <span className="font-display text-2xl font-semibold tracking-tight text-mist">
                  {build.name}
                </span>
              </p>
              <Badge tone="aqua">{build.status}</Badge>
            </div>
            <h3 className="mt-5 font-display text-xl leading-snug font-semibold text-mist sm:text-2xl">
              {build.headline}
            </h3>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-mist-dim">
              {build.description}
            </p>

            {/* Real generated-package evidence */}
            <div className="mt-8">
              <p className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="text-mist-dim">
                  support-agent/ · generated, yours to keep
                </span>
                <span className="text-aqua-dim">Example</span>
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="min-w-0 rounded border border-line-soft bg-ink-soft p-4">
                  <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-mist-faint uppercase">
                    support-agent-harness/
                  </p>
                  <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-mist-dim sm:text-[13px]">
                    {demoPackageFiles.slice(1).join("\n")}
                  </pre>
                  <p className="mt-4 border-t border-line-soft pt-3 font-mono text-[11px] text-mist-faint">
                    12 files · complete package
                  </p>
                </div>
                <div className="min-w-0 rounded border border-line-soft bg-ink-soft p-4">
                  <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-mist-faint uppercase">
                    harness.yaml: the compiled spec
                  </p>
                  <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-mist-dim sm:text-[13px]">
                    {demoBuildSpec}
                  </pre>
                  <p className="mt-4 border-t border-line-soft pt-3 font-mono text-[11px] text-mist-faint">
                    Excerpt · guardrails, cost, recovery
                  </p>
                </div>
              </div>
            </div>

            {/* Supporting points: plain sentences, hairline-separated */}
            <div className="mt-8">
              {build.bullets.map((bullet, i) => (
                <p
                  key={bullet}
                  className={cn(
                    "py-3 text-sm leading-relaxed text-mist-dim",
                    i > 0 && "border-t border-line-soft",
                  )}
                >
                  {bullet}.
                </p>
              ))}
            </div>
          </article>
        </Reveal>

        {/* INTEGRATE + RUN & EVALUATE: open editorial rows */}
        <div className="mt-12 border-t border-line-soft">
          {[integrate, evaluate].map((pillar, i) => (
            <Reveal key={pillar.id} delay={0.12 + i * 0.08}>
              <div
                id={`pillar-${pillar.id}`}
                className="grid scroll-mt-24 gap-5 border-b border-line-soft py-8 sm:grid-cols-[200px_1fr] lg:grid-cols-[260px_1fr] lg:gap-10"
              >
                <div>
                  <p className="flex items-baseline gap-3">
                    <span
                      className={cn(
                        "font-mono text-sm",
                        i === 0 ? "text-aqua-dim" : "text-pink",
                      )}
                    >
                      {pillar.index}
                    </span>
                    <span className="font-display text-xl font-semibold tracking-tight text-mist">
                      {pillar.name}
                    </span>
                  </p>
                  <div className="mt-3">
                    {/*
                      RUN & EVALUATE badge is aqua-dim so the pink
                      "03" index is this row's only pink.
                    */}
                    <Badge tone={i === 0 ? "neutral" : "aqua-dim"}>
                      {pillar.status}
                    </Badge>
                  </div>
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-lg leading-snug font-semibold text-mist sm:text-xl">
                    {pillar.headline}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-mist-dim sm:text-[15px]">
                    {pillar.description}
                  </p>
                  <div className="mt-5">
                    {pillar.bullets.map((bullet, j) => (
                      <p
                        key={bullet}
                        className={cn(
                          "py-2.5 text-sm leading-relaxed text-mist-dim",
                          j > 0 && "border-t border-line-soft",
                        )}
                      >
                        {bullet}.
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
