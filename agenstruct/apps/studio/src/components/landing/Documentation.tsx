import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Documentation: honest about what exists. The PRD and the
 * implementation status live in the local repository today (the
 * repository is not public yet, so the rows are labels, not links);
 * hosted guides are a coming-soon state, not a fake link to nowhere.
 */
const docs = [
  {
    name: "Product Requirements",
    text: "The full PRD: vision, pillars, HarnessSpec, compiler, runtime, evaluations and roadmap. The source of truth for every implementation task.",
    meta: "PRD.md · v1.0 · In the local repository",
    tone: "aqua" as const,
  },
  {
    name: "Implementation Status",
    text: "What is built, what was decided, known limitations and the next milestone, updated after every milestone, including this landing page.",
    meta: "docs/IMPLEMENTATION_STATUS.md · In the local repository",
    tone: "aqua" as const,
  },
  {
    name: "Guides & Reference",
    text: "First harness, Bring Your Own Agent, custom components, CLI and evaluation guides, written as the features land, never ahead of them.",
    meta: "Coming soon, with Build Studio",
    tone: "neutral" as const,
  },
];

export function Documentation() {
  return (
    <section id="documentation" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Documentation"
            title="Written as we build. Never ahead of it."
            description="Documentation must reflect implemented behaviour. Roadmap items are marked planned. They are not described as available."
          />
        </Reveal>

        <div className="mt-12 border-t border-line-soft">
          {docs.map((doc, i) => {
            return (
              <Reveal key={doc.name} delay={i * 0.06}>
                <article className="grid gap-3 border-b border-line-soft py-6 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-tight text-mist">
                      {doc.name}
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-mist-dim">
                      {doc.text}
                    </p>
                  </div>
                  <p>
                    <Badge tone={doc.tone}>{doc.meta}</Badge>
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
