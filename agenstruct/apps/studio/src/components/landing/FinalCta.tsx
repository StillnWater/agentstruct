import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Final CTA: the one centred section on the page. The primary
 * action is a real destination now: the Build Studio is live, so
 * "Open Build Studio" goes to /studio/build instead of scrolling
 * back to the hero (the old behaviour and its stale comment are
 * gone).
 */
export function FinalCta() {
  return (
    <section id="get-started" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[10px] border border-line-soft bg-abyss px-6 py-16 text-center sm:px-12 sm:py-20">
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-4xl leading-[1.05] font-semibold tracking-tight text-mist sm:text-5xl">
                Your agent deserves better infrastructure.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-mist-dim sm:text-lg">
                Start engineering reliable AI agents with complete control over
                your harness.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-5 sm:flex-row">
                <Button
                  variant="primary"
                  size="lg"
                  shape="rect"
                  href="/studio/build"
                >
                  Open Build Studio
                </Button>
                <Button variant="link" size="lg" href="#product">
                  Explore the platform
                </Button>
              </div>
              <p className="mt-6 text-xs tracking-wide text-mist-faint">
                Open-source, local-first. Public release pending.
                The repository is not public yet.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
