import { BrandIcon } from "./BrandIcon";
import { navLinks, pillars } from "@/lib/content";

export function Footer() {
  return (
    <footer className="border-t border-line-soft py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <a href="#top" className="flex items-center gap-2.5">
              <BrandIcon size={32} />
              <span className="font-display text-lg font-semibold tracking-tight text-mist">
                Agenstruct
              </span>
            </a>
            <p className="mt-4 text-sm leading-relaxed text-mist-dim">
              Design the harness. Own the code. Prove it works.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-mist-faint">
              Open-source, local-first visual IDE for agent harness
              engineering. Built from PRD v1.0 (2026-12-08).
            </p>
          </div>
          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-8 sm:gap-16">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-mist-faint uppercase">
                Product
              </p>
              <ul className="mt-4 space-y-2.5">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="inline-block py-1 text-sm text-mist-dim transition-colors hover:text-aqua-dim"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-mist-faint uppercase">
                Pillars
              </p>
              <ul className="mt-4 space-y-2.5">
                {pillars.map((pillar) => (
                  <li key={pillar.id}>
                    <a
                      href={`#pillar-${pillar.id}`}
                      className="inline-block py-1 text-sm text-mist-dim transition-colors hover:text-aqua-dim"
                    >
                      {pillar.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-line-soft pt-6 text-xs text-mist-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Agenstruct, working name, pending brand clearance (PRD §2.1).</p>
          <p>Local-first · No cloud account required for core use</p>
        </div>
      </div>
    </footer>
  );
}
