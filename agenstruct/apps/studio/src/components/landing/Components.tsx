import { harnessComponents } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

/**
 * The six harness categories (PRD §5.3), as open rows, not six
 * identical cards. Sticky left column carries the section title;
 * each row names the category, its scope from the Python registry
 * (registry.py) and what it controls. Runtime Verification is
 * visibly PLANNED: no primitive exists in the core yet (PRD §5.3,
 * P0 F15), and this page must not imply it works.
 *
 * The Build Studio is live (Milestones 2–5B-2). The old note
 * claiming it "ships in the next milestone" is gone; the section
 * links to it.
 */
const scopes: Record<string, string> = {
  context: "Per-run · every model call",
  memory: "Persistent · across sessions",
  governance: "Per tool call · enforced before the call",
  resources: "Per-run · per user, per day",
  recovery: "Per-run · on model or tool failure",
  verification: "Per-run · before success is reported",
};

export function Components() {
  return (
    <section id="components" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Sticky left column */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <SectionHeading
                  align="left"
                  eyebrow="Component library"
                  title="Six categories. One harness."
                  description="Every harness is composed from the same six categories. Policies apply across the runtime lifecycle."
                />
                <p className="mt-6 max-w-sm text-sm leading-relaxed text-mist-dim">
                  These are the Build Studio&apos;s component library. The
                  studio is live. Open it, add a component, and the spec
                  updates.
                </p>
                <p className="mt-4">
                  <a
                    href="/studio/build"
                    className="font-mono text-[11px] font-semibold tracking-[0.18em] text-aqua-dim uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-aqua"
                  >
                    Open Build Studio →
                  </a>
                </p>
              </Reveal>
            </div>
          </div>

          {/* Open rows, one per category */}
          <div className="lg:col-span-8">
            <ul className="border-t border-line-soft">
              {harnessComponents.map((component, i) => {
                const planned = component.id === "verification";
                return (
                  <Reveal key={component.id} delay={(i % 3) * 0.05}>
                    <li
                      className={cn(
                        "grid gap-4 border-b border-line-soft py-7 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-6",
                      )}
                    >
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-xs text-mist-faint">
                            0{i + 1}
                          </span>
                          <span className="font-display text-xl font-semibold tracking-tight text-mist">
                            {component.name}
                          </span>
                          {component.highlight && !planned ? (
                            <Badge tone="pink">Key control</Badge>
                          ) : null}
                          {planned ? (
                            <Badge tone="neutral">Planned</Badge>
                          ) : null}
                        </p>
                        <p className="mt-2 text-base leading-relaxed text-mist-dim">
                          {component.tagline}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-mist-faint">
                          {component.capabilities.join(" · ")}
                        </p>
                        {planned ? (
                          <p className="mt-3 text-xs leading-relaxed text-mist-faint">
                            No runtime-verification primitive exists in the
                            core yet. Eval cases (offline evaluation) are a
                            separate subsystem and are not presented as
                            verification here.
                          </p>
                        ) : null}
                      </div>
                      <p className="font-mono text-[11px] leading-relaxed font-medium tracking-[0.12em] text-mist-faint uppercase sm:max-w-[140px] sm:text-right">
                        {scopes[component.id]}
                      </p>
                    </li>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
