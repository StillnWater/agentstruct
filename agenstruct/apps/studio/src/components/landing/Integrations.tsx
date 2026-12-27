import { integrations } from "@/lib/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Integrations: an honest capability list, not a logo wall.
 * Each adapter declares its integration level (PRD §5.9): outer
 * wrapper, instrumented, or native. Levels that are planned are
 * labelled planned; nothing is presented as shipped before it is.
 * Restyled as an open table with hairline rows. No enclosing card.
 */
const levels = [
  {
    level: "L1",
    name: "Outer wrapper",
    text: "Agenstruct calls the agent and manages the outer run. It cannot intercept internal model or tool calls.",
  },
  {
    level: "L2",
    name: "Instrumented",
    text: "The adapter receives model, tool and lifecycle events, giving deeper tracing and some enforcement, where the framework allows it.",
  },
  {
    level: "L3",
    name: "Native runtime",
    text: "The agent runs through Agenstruct's own runtime contracts, the deepest control over context, tools, state and recovery.",
  },
];

export function Integrations() {
  return (
    <section id="integrations" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Integrate"
            title="Bring your own agent."
            description="Agenstruct wraps the agent you already have. Every adapter publishes what it can observe and enforce, and what it cannot. A policy can only enforce what passes through its interception point."
          />
        </Reveal>

        {/* Integration levels, PRD §5.9 */}
        <Reveal delay={0.05}>
          <div className="mx-auto mt-12 grid max-w-5xl gap-6 border-y border-line-soft py-6 sm:grid-cols-3">
            {levels.map((item) => (
              <div key={item.level}>
                <p className="flex items-baseline gap-2.5">
                  <span className="font-mono text-sm font-bold text-aqua-dim">
                    {item.level}
                  </span>
                  <span className="font-display text-base font-semibold text-mist">
                    {item.name}
                  </span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-mist-dim">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <ul className="mx-auto mt-4 max-w-5xl divide-y divide-line-soft">
            {integrations.map((integration) => (
              <li
                key={integration.name}
                className="grid gap-2 py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6"
              >
                <div>
                  <p className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-base font-semibold text-mist">
                      {integration.name}
                    </span>
                    <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-mist-faint uppercase">
                      {integration.kind}
                    </span>
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-mist-dim">
                    {integration.note}
                  </p>
                </div>
                <Badge
                  tone={
                    integration.level.startsWith("Planned")
                      ? "neutral"
                      : "aqua"
                  }
                >
                  {integration.level}
                </Badge>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
