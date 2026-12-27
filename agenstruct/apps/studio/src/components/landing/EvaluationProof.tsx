import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

/**
 * "Prove it works": the harness comparison table from PRD §5.20.
 * The figures are the PRD's own illustrative example, labelled as
 * such here. They are NOT measured results and must never be
 * presented as Agenstruct benchmarks (PRD §0.3).
 */
const rows = [
  { metric: "Task success rate", a: "65%", b: "85%", delta: "+20 pts" },
  { metric: "Verification pass rate", a: "60%", b: "80%", delta: "+20 pts" },
  { metric: "Average tokens", a: "8,200", b: "5,900", delta: "−28%" },
  { metric: "Recovery success", a: "35%", b: "75%", delta: "+40 pts" },
];

export function EvaluationProof() {
  return (
    <section id="evaluate" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Run & Evaluate"
            title="Don’t guess. Compare."
            description="Two harness versions, the same evaluation dataset, per-case results. The comparison shows trade-offs between reliability, cost and latency. It never declares a winner from a single metric."
          />
        </Reveal>

        <Reveal delay={0.08}>
          <div className="mx-auto mt-12 max-w-4xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <caption className="sr-only">
                  Illustrative harness comparison from the product requirements
                  document
                </caption>
                <thead>
                  <tr className="border-y border-line-soft font-mono text-[11px] tracking-[0.16em] text-mist-faint uppercase">
                    <th scope="col" className="py-4 pr-6 font-semibold">Metric</th>
                    <th scope="col" className="px-6 py-4 font-semibold">Harness A</th>
                    <th scope="col" className="px-6 py-4 font-semibold">Harness B</th>
                    <th scope="col" className="px-6 py-4 font-semibold">Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {rows.map((row) => (
                    <tr key={row.metric}>
                      <th scope="row" className="py-4 pr-6 text-sm font-medium text-mist">
                        {row.metric}
                      </th>
                      <td className="px-6 py-4 font-mono text-sm text-mist-dim">{row.a}</td>
                      <td className="px-6 py-4 font-mono text-sm font-semibold text-mist">{row.b}</td>
                      <td className="px-6 py-4 font-mono text-sm font-semibold text-aqua">{row.delta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-5 max-w-3xl text-xs leading-relaxed text-mist-faint">
              Illustrative example from PRD §5.20. Not measured results.
              Real comparisons record harness, dataset and evaluator versions,
              show per-case changes, and avoid claiming statistical
              significance without sufficient samples.
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-mist-dim">
              When a case fails, its recorded trace can be replayed without
              another model call, so the reason for the failure is evidence,
              not a guess.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
