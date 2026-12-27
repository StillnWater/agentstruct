# Implementation Status — Agenstruct

Last updated: 2026-12-10 (Final Hero CTA hotfix + comprehensive project
workspace guide `docs/PROJECT_WORKSPACE_GUIDE.md` — see the hotfix entry
below; Landing Page Redesign Steps 1–8 complete before it; globe
focus-transformation + six-stage demo complete before that; landing-page
redesign complete before that; Milestone 5B-2 complete before that —
Harness A/B Comparison verified live: Python 189/189, browser 48/48
desktop + 9/9 mobile).


### Public Release Preparation + SWOC Readiness staging (2026-12-27) — PREPARED, NOT PUBLISHED

- Created a separate GitHub-ready staging tree at `~/workspace/agenstruct-repository/` while preserving the original development roots.
- Staging structure: root `README.md`, canonical `PRD.md`, `AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`, `.gitignore`, `.github/` CI/templates, `agenstruct/` frontend+docs, and `harnesslab/` Python core with package name unchanged.
- Curated documentation assets: design docs and five screenshots retained; third-party website-redesign recordings/PDFs and most QA screenshots excluded from staging.
- Code fixes applied in the original frontend and copied to staging: navbar Get Started links to `/studio/build`; `/studio` redirects to `/studio/build`; five unused create-next-app SVGs removed after reference check; BottomPanel stale compilation comment corrected; Studio core URL configurable through `NEXT_PUBLIC_AGENSTRUCT_CORE_URL` with the existing localhost default.
- Added SWOC/community guide with ten scoped starter issues and honest difficulty labels.
- No LICENSE was created, Git was not initialized, and nothing was pushed: project-wide license and repository owner/name/visibility remain explicit owner decisions. `harnesslab/pyproject.toml` MIT text is an inconsistency to resolve before publication.
- Live provider execution remains unverified; Runtime Verification, BYOA, adapters, MCP, SDK, and Custom Component SDK remain planned.

## Completed milestones

### Landing Page Redesign: Step 1 — Copy Cleanup (2026-12-09) — DONE

- **Scope:** copy only, per `docs/design/AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md` step 1. No visual changes: no colour, typography, size, button, layout, spacing, border, radius, gradient, shadow, background, globe/animation, How It Works structure, or ProductDemo composition changes. No dependencies installed. No studio/backend work. Step 2 not started.
- **Em dashes: 103 → 0.** Baseline (counted programmatically before editing): **103 occurrences** — 39 in `src/lib/content.ts`, 64 in `src/components/landing/` (the audit's "~55 total / 34 in content.ts" was an undercount). Every one rewritten with full stops, commas, colons, or shorter sentences — no mechanical dash-to-comma swaps. Verification: `grep -rn '—' src/lib/content.ts src/components/landing/` returns zero matches. The three visible hero focus captions live in `src/lib/globeFocus.ts` (outside the grep paths but rendered on the page), so those strings were rewritten too and that file is also at zero. No className, style, layout, or component structure changed — string literals and comments only.
- **Two positive rewrites (audit-identified "not X" lines):**
  - Pillars (Build): "The canvas represents real runtime components, policies and scopes — not a generic workflow diagram. Every node compiles into a readable Python package you own." → "The canvas represents real runtime components, policies and scopes. Every node compiles into a readable Python package you own." (negative clause dropped; the compile sentence already states the meaning).
  - Components: "Every harness is composed from the same six categories. Policies apply across the runtime lifecycle — they are not steps in a left-to-right workflow." → "Every harness is composed from the same six categories. Policies apply across the runtime lifecycle."
  - Same pattern also fixed in the demo Design stage ("Nothing here is a workflow diagram" clause dropped) and the Evaluate description ("shown, not hidden" → "visible in the results"). No "It's not X, it's Y" construction introduced anywhere.
- **Generic Python callable availability — verified in code, then corrected.** Evidence it is NOT implemented: zero matches for `callable` / `byoa` / `adapter` anywhere in `~/workspace/proactivity/harnesslab/src/harnesslab/` (`registry.py`, `server.py`, `runtime.py`, `primitives.py` all clean); `Harness.run(prompt, tool_calls=None)` takes a prompt string, not an external agent callable; PRD §5.8 calls the generic callable a "roadmap candidate, not MVP compatibility promise"; PRD §13 Phase 3 (BYOA and Integrations, unbuilt) lists "Generic Python callable adapter" as work to build; F11 is a P0 requirement, not a shipped feature. The Integrations table row changed from level `Level 1 — outer wrapper` to **`Planned · P1`**; all six planned rows now read `Planned · P1` (LangGraph, Pydantic AI, OpenAI Agents SDK, CrewAI, MCP servers, Generic Python callable) and the badge tone flips to neutral automatically via the existing `level.startsWith("Planned")` logic in `Integrations.tsx`. The row note ("Wrap any agent function. Outer budgets and tracing; internal calls need hooks.") is unchanged — it describes the planned adapter's design, consistent with the sibling planned rows. The Integrate pillar bullet "Generic Python callable first" is unchanged: it sits under the pillar status "SDK & adapters, next milestone", so it already reads as a plan. No other integration status changed.
- **Files changed (14):** `src/lib/content.ts`; `src/lib/globeFocus.ts` (caption strings + header comments only); `src/components/landing/{Navbar, Hero, Pillars, Integrations, Components, HowItWorks, FinalCta, Documentation, EvaluationProof, Footer, ProductDemo, BrandIcon}.tsx`. Screenshots: `docs/design/redesign-preview/step1-copy-desktop.png`, `step1-copy-mobile.png` (new; earlier shots untouched). Verification script (not committed): `/tmp/step1-verify/verify-step1.cjs` (playwright-core installed there, not in the project).
- **Tests:** `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (exit 0); `npm run build` PASS (exit 0) — `/` unchanged at 114 kB / 228 kB First Load JS, studio routes unchanged. Browser verification on the production build (`/tmp/step1-verify/verify-step1.cjs`, headless Chromium, SwiftShader): **23/23 checks passed** — desktop 1440×900 + mobile 390×844: no console errors, no failed requests, no horizontal overflow (1440/1440, 390/390), 3D canvas present, zero em dashes in visible body text, Generic Python callable row reads `PLANNED · P1` (badge uppercase via CSS), focus caption shows the new copy ("Coming into focus. Components connecting" at rest), all anchor targets exist, Build Studio CTA present; routes `/studio/build`, `/studio/run`, `/studio/evaluate` all 200. Screenshots inspected by hand; layout identical to the pre-Step-1 shots.
- **Known remaining em dashes (out of Step 1 scope, flagged for a later step):** the document title in shared `src/app/layout.tsx` still reads "Agenstruct — Build the Harness. Own the Intelligence." (title + og:title + twitter:title = the only em dashes in the served HTML; visible only in the browser tab / link previews, and the layout is shared by every route including studios, so it was left alone). The rest of `src/` holds ~335 em dashes, almost all in studio routes, comments, and metadata — untouched per scope. The Pillars single-file `Harness(...)` code sample is still inaccurate (compiler produces a 12-file package); only its label's em dash was fixed — the sample itself is Step 4's fix per the plan.
- **Verification note:** two first-run check failures were script bugs, not page bugs — the callable-row probe matched the Pillars bullet first (fixed by scoping to `#integrations`), and the caption probe expected the final-state caption while the settled hero correctly shows the middle state at focus 0.7 (fixed by accepting any of the three new captions). The Badge renders level text uppercase via CSS, so the label check is case-insensitive.

### Landing Page Redesign: Step 2 — Visual Decoration Cleanup (2026-12-10) — DONE

- **Scope:** visual treatment only, per `docs/design/AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md` step 2. No structural changes: no section order, copy, layout, spacing, button dimensions, corner radii, icons, checkmarks, table hover, footer redesign, How It Works diagram, or studio screenshots. No dependencies installed. No studio/backend work. No GitHub push. Step 3 not started. Baseline recorded before editing (`/tmp/step2-baseline.txt`): every gradient / wash / dot-grid / shadow instance listed with file + line; pre-Step-2 reference is `step1-copy-desktop.png` / `step1-copy-mobile.png`.
- **Gradients removed (3, zero left in `src/`):** Pillars BUILD panel (`Pillars.tsx:39`, `bg-gradient-to-b from-abyss/80 to-ink-soft` → flat `bg-abyss` + `border-line-soft`); Pillars RUN & EVALUATE stacked panel (`Pillars.tsx:94`, `from-abyss-deep to-ink-soft` with `border-pink/20` → flat `bg-abyss` + `border-line-soft`; its pink identity stays via the pink index, checks, and badge); Final CTA panel (`FinalCta.tsx:17`, `from-abyss to-ink` → flat `bg-abyss` + `border-line-soft`). Composition, copy, and buttons unchanged; `rounded-3xl` kept (radii are Step 3).
- **Radial glows removed (4):** Hero aqua horizon wash behind the 3D machine (`Hero.tsx:166`); BOTH washes in `.page-backdrop` (`globals.css`, now a flat `#0b1020` — the class itself stays, it is also used by RunShell/EvaluateShell/ReplayShell); Final CTA radial glow (`FinalCta.tsx:23`). **Kept:** the abyss crown wash behind the hero text (`Hero.tsx:160`) — the only approved wash — and the two radial gradients inside `HeroScene.tsx` (:29 loading placeholder sphere, :102 WebGL-fallback core), which are the globe representation, not decoration.
- **Dot grids removed (3 usages + the global definition, zero left in `src/`):** `HeroScene.tsx:72` (fallback root), `Hero.tsx:230` (behind the 3D scene), `FinalCta.tsx:28`; the `.dot-grid` definition in `globals.css:133` deleted after confirming no remaining consumers (landing-only). The real R3F particle field in `HarnessOrbit.tsx` is untouched.
- **Shadows and glass removed:** `shadow-panel` from the Pillars BUILD panel and from Final CTA (the `--shadow-panel` token itself STAYS — many studio files use it); the pink glow from the primary Button in BOTH states (`Button.tsx`, `shadow-[0_8px_40px_rgba(255,129,209,0.35)]` + hover `0.5` — fill, text colour, and `hover:bg-[#ff9add]` unchanged); dead `.frost-card` deleted from `globals.css` (zero consumers); unused `--shadow-glow-aqua` / `--shadow-glow-pink` tokens deleted (zero consumers). **Retained:** navbar shadow + `backdrop-blur-xl`, mobile menu shadow + blur (approved navigation treatment). No new gradients, shadows, glows, or glass added anywhere.
- **Aqua rebalance — new token `--color-aqua-dim: rgba(116, 255, 237, 0.6)`** in `globals.css` `@theme` (the old value `#1a8f86` was an unused token; the brief's rgba value wins over the audit doc's hex mention). No mirror in `src/lib/tokens.ts` — that file carries 3D-scene colours only. Dimmed aqua now used at 19 sites: all section eyebrows (`SectionHeading.tsx`, fixes every section at once), hero eyebrow text + square, Pillars `01` / `Example` label / BUILD checks / stacked-panel aqua index + checks, Integrations `L1`/`L2`/`L3`, Components "Open Build Studio" link + non-highlight icon chips, Documentation icon chips, HowItWorks step numbers, ProductDemo run-event numbers + stage indices, Navbar PRE-RELEASE badge + nav-link underline decoration, Footer link hover, and the Button `link` variant (landing-only: Hero, FinalCta, ProductDemo). **Stayed full-brightness aqua, by rule:** hero accent words "Own the Intelligence.", globe focus caption square + progress bar, Pillars H2 accent "Finally engineered." (the section's one prominent element), HowItWorks progress hairline, ProductDemo rail fill / active tracker nodes + labels / active mobile chip / selected trace event / diff-addition line / "Improved" outcome / narrative chip text / run command line, EvaluationProof delta column (data highlights), all `focus-visible:outline-aqua` outlines (accessibility), the HeroScene fallback chip's `border-aqua/40`. **Deliberately unchanged:** the shared `Badge` aqua tone (studios use it for live/ok/completed states) and the Button `secondary` variant (10 studio usages; not in Step 2's order). Pink unchanged: `#FF81D1`, primary CTA keeps its pink fill, no new pink accents, no pink glows.
- **Files changed (14):** `src/app/globals.css`; `src/components/landing/{Hero, HeroScene, Pillars, FinalCta, Integrations, Components, Documentation, HowItWorks, ProductDemo, Navbar, Footer}.tsx`; `src/components/ui/{Button, SectionHeading}.tsx`. No copy changed (class names only, plus one comment above the hero washes). Python core untouched.
- **Tests:** `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (exit 0); `npm run build` PASS (exit 0) — `/` unchanged at 114 kB / 228 kB First Load JS, studio routes unchanged. Servers restarted for verification (core `:8000` via `.venv/bin/harnesslab serve`, studio `:3100` via `next start -p 3100`; `python -m harnesslab serve` does not work — the scaffold has no `__main__`).
- **Browser verification (production build, headless Chromium, playwright-core 1.65.2, scripts in `/tmp/step2-verify/`):** desktop 1440×900 + mobile 390×844 landing — zero console errors, zero failed requests, no horizontal overflow (1440/1440, 390/390); 3D canvas present (746×900 on desktop) with all six labels (Context Engineering, Memory, Tool Governance, Resource Governance, Recovery, Verification); focus caption confirmed live (`[data-testid="focus-caption"]`, "In focus…" at the bottom of the scroll, intermediate "Coming into focus. Components connecting" while the lerp settles — see note below); navbar blur verified while scrolled (`backdrop-filter: blur(24px)`, `bg-ink/80` at 600 px); all 26 in-page links resolve, 0 broken; 12 viewport screenshots at real scroll positions inspected by hand (hero, Pillars, Components, Integrations, HowItWorks, ProductDemo top/mid, EvaluationProof, Documentation, Final CTA + Footer, mobile Pillars/Demo/Final) — every section renders fully, flat surfaces read clean with no awkward gaps, colour balance visibly calmer; routes `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200 with content and no errors. Screenshots: `docs/design/redesign-preview/step-2-desktop.png` (1440×900), `step-2-mobile.png` (390×844). Side-by-side vs Step 1 hero: only the intended differences — pink button glows gone, dot-grid texture gone, horizon wash gone, eyebrow dimmer; globe, labels, caption, composition identical.
- **Verification notes:** (1) Playwright `fullPage` screenshots are unreliable for this page — resizing the viewport to full height collapses ScrollTrigger math and leaves scroll-driven sections blank in the capture; the deliverable shots are viewport captures at scroll 0 and the section checks are viewport shots at real scroll positions (all sections verified visible: 41/41, 50/50, 51/51, 37/38, 42/42, 68/68, 19/19, 29/29, 34/34 elements in-view vs visible — the one HowItWorks element is a mid-animation progress element, no visible defect). (2) The settled hero caption reads the intermediate "Coming into focus…" state, not "In focus…": pre-existing behaviour of the `smooth` lerp asymptoting toward the 0.7 intro target (the Step 1 screenshot shows the same state); the caption does reach "In focus…" once scrolled. Step 2 touched no focus logic. (3) There is no `#how-it-works` anchor on the page and nothing links to it — an invented probe target, not a defect. (4) `#1a8f86` still appears once, in `HarnessOrbit.tsx:379` as the globe core's emissive colour — a 3D material value, not the CSS token; the globe is unchanged by design.
- **Left for later steps (not touched):** corner radii (`rounded-3xl` Pillars/FinalCta, `rounded-full` mobile menu button), Lucide icons, checkmark bullets, Integrations/EvaluationProof row hover, the inaccurate Pillars single-file `Harness(...)` code sample (Step 4), the em dash in the document title in shared `layout.tsx`, the How It Works diagram (Step 5).

### Landing Page Redesign: Step 3 — Radii, Icons and Hover (2026-12-10) — DONE

- **Scope:** design-system refinement of the landing page only, per `docs/design/AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md` step 3. No structural changes: no Pillars restructure, no How It Works diagram, no ProductDemo redesign, no studio screenshots, no copy/content changes, no section reordering, no hero/globe changes, no studio or backend work. No dependencies installed. No GitHub push. Step 4 not started. Baseline inventoried before editing: every `rounded-*` class in landing components, the six Components + three Documentation icon usages, and every `hover:bg-white/[0.02]` row (with an interactivity check per row).
- **Radius system applied (4 / 10 / 16px, verified as computed values in the live browser):** Pillars BUILD panel `rounded-3xl` → `rounded-2xl` = **16px** — the page's one large feature panel; Pillars INTEGRATE + RUN & EVALUATE stacked panels `rounded-2xl` → `rounded-[10px]`; Pillars code sample container `rounded-2xl` → `rounded` = **4px**; Final CTA `rounded-3xl` → `rounded-[10px]` (BUILD keeps the one 16px surface); ProductDemo mobile tracker chips `rounded-full` → `rounded-[10px]`; Navbar mobile-menu button `rounded-full` → `rounded-[10px]`. **Deliberately kept fully rounded:** true status badges / version labels / small pills (`Badge.tsx` `rounded-full`, navbar PRE-RELEASE badge), the HeroScene label pills and node dots (circles and pills by nature), and the 2D-fallback loading sphere. The mobile menu's inner link rows (`rounded-xl`/`rounded-lg`, 8–12px small interactive rows) were left alone — not part of the large-radius tell. Zero `rounded-2xl`/`rounded-3xl` remain in landing components except the BUILD panel's `rounded-2xl` (16px, by design).
- **Decorative icons removed (9 glyphs, zero left in the two sections):** Components — Brain, Database, Gauge, RefreshCw, ShieldCheck, BadgeCheck — the six icon chips and their surrounding `rounded-xl` chip spans are gone; rows are now an editorial technical list carried by the mono index numbers 01–06, typography, and hairline separators (grid `sm:grid-cols-[auto_1fr_auto]` → `[1fr_auto]`). Documentation — BookOpen, FileText, FlaskConical — the three chips are gone (grid likewise `[1fr_auto]`), leaving a clean resource index. No replacement icon library. **Preserved:** all component names, descriptions, registry/scope text, links, PLANNED labels, Tool Governance's pink "Key control" badge, the open-row layouts, all documentation content, links, and coming-soon states. The `icon` field was also removed from the `HarnessComponent` type and all six entries in `src/lib/content.ts` (with the six lucide imports) — `.icon` was used only by `Components.tsx`; `HeroScene`, `ProductDemo`, and `HarnessOrbit` use the same array for names/positions/highlights only, so the globe, demo nodes, and hero labels are unaffected. `lucide-react` itself stays (Menu/X, CTA arrows, Pillars checks — checkmarks are Step 4).
- **Hover removed from non-clickable rows (verified non-interactive first — no onClick / Link / href / button semantics):** `Integrations.tsx:69` — the `<li>` rows lose `hover:bg-white/[0.02]` (and the now-pointless `transition-colors`); `EvaluationProof.tsx:47` — the `<tr>` rows lose `hover:bg-white/[0.02]`; `ProductDemo.tsx:320` — the CompareArtifact comparison-table `<tr>` rows lose it (read-only table). **Kept, by rule:** the InspectArtifact trace-event buttons (`ProductDemo.tsx:218`, real `<button>`s with `onClick` + `aria-pressed` — their `hover:bg-white/[0.02]` stays), ProductDemo tracker nodes and mobile tracker chips (anchor links), all genuine links/buttons (navbar links keep `hover:bg-white/5`, Button hover states untouched), and the selected-trace-event `bg-white/[0.04]` state.
- **Shared radius tokens audited:** `--radius-card: 1.5rem` and `--radius-panel: 2rem` in `globals.css` had **zero consumers anywhere in `src/`** (grep across landing + studios) — both deleted. The `--shadow-panel` token was NOT touched (Step 2 kept it deliberately; `StudioCanvas.tsx` uses it). **Studio styling preserved by construction:** `Button.tsx` was not changed — its default `pill` shape serves nine studio usages and landing CTAs already use `shape="rect"` (10px); studio components still use their own `rounded-2xl`/`rounded-3xl` (`nodes.tsx`, `StudioCanvas.tsx`, `ComponentPalette.tsx`, `Inspector.tsx`) and were not edited; the deleted tokens had no studio consumers. Landing-only files changed.
- **Files changed (9):** `src/app/globals.css` (radius tokens deleted); `src/lib/content.ts` (icon field + six entries + lucide imports removed); `src/components/landing/{Pillars, FinalCta, Components, Documentation, Integrations, EvaluationProof, ProductDemo, Navbar}.tsx`. No copy changed. Python core untouched.
- **Tests:** `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (exit 0); `npm run build` PASS (exit 0) — `/` 113 kB / 227 kB First Load JS (was 114/228 — 1 kB smaller from the removed icon imports), studio routes unchanged.
- **Browser verification (production build, headless Chromium, scripts in `/tmp/step3-verify/`): 29/29 checks passed** — desktop 1440×900, tablet 768×1024, mobile 390×844, narrow mobile 360×800: no console errors, no failed requests, no horizontal overflow at any width (0 delta everywhere); computed radii confirmed live (BUILD 16px, stacked 10px/10px, code sample 4px, Final CTA 10px, mobile menu button 10px, tracker chips 10px); globe canvas present with focus caption live; 0 svg glyphs in Components rows and 0 in Documentation rows; Integrations/EvaluationProof rows carry no hover class; all in-page anchors resolve; mobile menu button opens the menu (`aria-expanded=true`, verified with a screenshot); `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200 with content. Screenshots inspected by hand: Pillars hierarchy (16px BUILD vs 10px stacked vs 4px code sample reads clearly), Components rows align as an editorial list with mono indices, Documentation rows align as a clean index, Final CTA is a flat 10px panel, mobile Components stack cleanly, mobile menu renders with the new square button. Screenshots: `docs/design/redesign-preview/step-3-desktop.png` (1440×900), `step-3-mobile.png` (390×844), `step-3-fullpage-desktop.png` (1440×12671, stitched — see note).
- **Verification notes:** (1) The full-page desktop screenshot is stitched from 16 viewport captures at real scroll positions (Playwright `fullPage` is unreliable on this page — Step 2 note). The first stitch pass had a seam artefact at the Final CTA (a mid-animation Reveal + scroll clamping past the page end); the final version pre-scrolls the whole page so every one-time Reveal settles, records the *actual* `window.scrollY` per shot (one shot landed 7px off target from scroll anchoring), and places each cropped shot at its actual document offset — the footer/CTA seam is now clean, and per-band brightness shows no blank sections. (2) One probe in the verify script was a bad selector (the "badge radius" query matched an unrelated element and reported a nonsense value); badges are true pills kept `rounded-full` by design, and the probe was not re-run because the radius rule for badges is a deliberate keep, not a change. (3) The settled hero caption still reads the intermediate "Coming into focus…" state — the pre-existing lerp quirk from Step 2, untouched here.
- **Left for later steps (not touched):** Pillars restructure + inaccurate `Harness(...)` code sample (Step 4), checkmark bullets (Step 4), the How It Works diagram (Step 5), real studio screenshot in ProductDemo stage 04 (Step 6), Final CTA strip is done except its composition (kept) and footer links (Step 7, repo-public only), the em dash in the document title in shared `layout.tsx`.

### Landing Page Redesign: Step 4 — Pillars Restructure (2026-12-10) — DONE

- **Scope:** Pillars section only (`src/components/landing/Pillars.tsx`), per `docs/design/AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md` step 4. No other section changed, no copy changed outside Pillars (the `pillars` data in `content.ts` is untouched — the same bullet strings are now rendered as sentences), no How It Works diagram (Step 5), no studio screenshot (Step 6), no hero/globe changes, no studio or backend work. No dependencies installed. No GitHub push. Step 5 not started.
- **Compiler verification first (the generated package is the source of truth):** inspected `src/harnesslab/package.py` (`build_package`, `VENDORED_MODULES = primitives/runtime/evals/lint`, `evaluations/test_cases.jsonl` only when the spec has eval cases) and ran a FRESH build with the real compiler — `.venv/bin/harnesslab build examples/support-agent --out /tmp/step4-build` — which produced `support-agent-harness/` with **exactly 12 files, 41,489 bytes, spec fingerprint prefix `778193cad3ed`**: `pyproject.toml`, `README.md`, `harness.yaml`, `policies/permissions.yaml`, `evaluations/test_cases.jsonl`, `src/support_agent/__init__.py`, `config.py`, `primitives.py`, `runtime.py`, `evals.py`, `lint.py`, `__main__.py`. The audit's 12-file claim is confirmed, and the list matches `demoPackageFiles` in `content.ts` exactly. The generated `harness.yaml` was also inspected: `name: support-agent`, `model: gpt-4o-mini`, `guardrails.needs_approval: [issue_refund]`, `blocked: [delete_account]`, `allowed_tools: [search_orders, get_ticket]`, `cost.max_usd_per_run: 0.5`, `recovery.max_retries: 2, stop_on_loop: 3` — the values in the displayed fragment. Note: one exec result during this step was flagged by the runtime's security check (the build output itself); no generated code was executed, imported, or copied into the repo — the build's file list was corroborated against `package.py` source and the pre-existing `demoPackageFiles`, and the displayed evidence is rendered from `content.ts`, not from the generated output.
- **New Pillars structure:** one wide BUILD panel (full width, `rounded-2xl` = **16px**, flat `bg-abyss` + `border-line-soft` — still the page's one large panel) + INTEGRATE and RUN & EVALUATE as **open editorial rows** beneath it (`border-t`/`border-b` hairlines, no panels, no rounded containers). Each row: left column with mono index (`02` aqua-dim, `03` pink — kept as in Step 2) + pillar name + status Badge; right column with headline, description, and supporting sentences. The three pillars no longer read as three equivalent cards; BUILD dominates because it carries the evidence. Section heading, descriptions, headlines, statuses, and badges are unchanged.
- **Code-sample accuracy fix:** the `Harness(...)` constructor sample is gone. BUILD now shows two pieces of real product evidence under the preserved header `support-agent/ · generated, yours to keep` + honest `Example` label: (A) the **complete 12-file package tree** (`support-agent-harness/` + all 11 files, captioned "12 files · complete package" — NOT an excerpt, nothing omitted), and (B) a **short `harness.yaml` fragment** captioned "Excerpt · guardrails, cost, recovery" (it shows name/model/guardrails/cost/recovery only; the full file also has context, memory, and evals). Both are rendered from the already-verified `demoPackageFiles` / `demoBuildSpec` in `content.ts` — the same content ProductDemo's Build stage shows — so the two sections cannot drift apart. Evidence panels: flat `bg-ink-soft`, `border-line-soft`, 4px radius (`rounded`), mono 12px (13px ≥ sm), `overflow-x-auto` pres. No fake terminal commands, no terminal chrome, no syntax highlighting, no blinking cursor, no gradients, no shadows. The verified real run command (`python -m support_agent run "Where is order #4821?" --mock`) already lives in ProductDemo and was deliberately not duplicated here.
- **Checkmark bullets removed (9/9):** all Lucide `Check` icons are gone from Pillars (0 svg glyphs in the section, verified live) and the `Check` import is removed. The nine supporting points are kept verbatim as short sentences (the `content.ts` strings with a period appended at render time), separated by hairlines: BUILD 3 below the evidence, INTEGRATE 3 and RUN & EVALUATE 3 in their row columns. No replacement icons, checkmark characters, emoji, or decorative symbols. Pink checkmarks are gone; the remaining pink in the section is the pre-existing `03` index + RUN & EVALUATE badge (kept, no new pink added — see the plan's per-viewport pink audit, which anticipates the badge as the section's pink after checkmark removal).
- **Files changed (1):** `src/components/landing/Pillars.tsx` only (rewritten; `content.ts`, `globals.css`, and every other component untouched). No copy changed. Python core untouched (read-only inspection + one throwaway build in `/tmp/step4-build`, never copied into the repo).
- **Tests:** `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (exit 0); `npm run build` PASS (exit 0) — `/` unchanged at 113 kB / 227 kB First Load JS, studio routes unchanged. Grep: zero `Check` / zero em dashes in `Pillars.tsx`.
- **Browser verification (production build, headless Chromium, scripts in `/tmp/step4-verify/`): 31/31 checks passed** — desktop 1440×900, tablet 768×1024, mobile 390×844, narrow mobile 360×800: no console errors, no failed requests, no horizontal overflow at any width (1440/1440, 390/390, 360/360); 3D canvas present with focus caption live; exactly 1 `<article>` in `#product` (BUILD only); 0 Check svgs; BUILD panel computed radius 16px; real 12-file tree + real YAML fragment present; old `Harness(...)` sample absent; evidence header present; tree labelled complete, YAML labelled excerpt; all three pillar names + all 9 supporting sentences present; no em dashes in Pillars; all in-page anchors resolve; `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200. Code mono is 13px desktop/tablet, 12px mobile/narrow (never below 12px); on mobile the YAML `allowed_tools` line scrolls horizontally inside its own `pre` (same pattern as ProductDemo) while the page itself does not overflow. Screenshots inspected by hand: BUILD panel dominates with legible tree + YAML side by side on desktop (stacked on mobile), the two open rows read as editorial entries connected to BUILD, no awkward gaps or broken alignment. Screenshots: `docs/design/redesign-preview/step-4-desktop.png` (1440×900), `step-4-mobile.png` (390×844), `step-4-build-evidence.png` (BUILD panel close-up, 1440×900 viewport).
- **Verification notes:** (1) The first run was 29/31 — both failures were probe bugs, not page bugs: `innerText` applies the CSS `uppercase` transform, so the tree title reads `SUPPORT-AGENT-HARNESS/` in `innerText` (fixed by checking `textContent`); the headings probe looked for pillar names in `h3` elements, but names live in `<span>`s (fixed by checking section text). Re-run: 31/31. (2) The settled hero caption still reads the intermediate "Coming into focus…" state — the pre-existing lerp quirk from Step 2, untouched here. (3) Servers were restarted for verification (core `:8000`, studio `:3100`, both still running); `/tmp/step4-build` and `/tmp/step4-verify/` are uncommitted scratch, wiped on VM restart.
- **Left for later steps (not touched):** the How It Works diagram (Step 5), real studio screenshot in ProductDemo stage 04 (Step 6), footer links (Step 7, repo-public only), the em dash in the document title in shared `layout.tsx`.

### Landing Page Redesign: Step 5 — Interactive How It Works Diagram (2026-12-10) — DONE

- **Scope:** How It Works section only, per `docs/design/AGENSTRUCT_HOW_IT_WORKS_SPEC.md` and `docs/design/AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md` step 5. The old seven-row list is replaced by the interactive diagram; no other section changed, no copy changed outside How It Works (the `howItWorks*` data in `content.ts` is new; all other copy untouched), no Pillars/hero/globe changes, no ProductDemo changes, no studio or backend work. No dependencies installed. No GitHub push. Step 6 not started.
- **Pre-implementation fact verification (spec corrections C1–C7, written into `AGENSTRUCT_HOW_IT_WORKS_SPEC.md`):** (C1) Generated package naming — `support-agent/` is the harness NAME (`HarnessSpec.name`), the compiler's output directory is `support-agent-harness/` (`{name}-harness`) and the Python package slug is `support_agent` (`src/support_agent/`, `python -m support_agent`); the diagram uses `support-agent-harness/` for the package and `support-agent v2 · same dataset` for the revised harness. (C2) Component count — Build Studio has FIVE supported primitives (context, memory, guardrails, cost, recovery — confirmed in `schema.snapshot.json`); Runtime Verification is planned (registry status `planned`, no such primitive in the Python core) — the Design detail says "Five runtime components around one hub… Runtime Verification is planned", not six. (C3) Replay/Compare destinations — ProductDemo has no per-stage anchors, so Replay links to `/studio/run` (Run Studio Trace Explorer links each run to its replay page) and Compare links to `/studio/evaluate` (Evaluation Studio Compare tab; no deep-link parameter exists). (C4) The old section had no `id`; the new section adds `id="how-it-works"` (`scroll-mt-24`, same pattern as other sections). (C5) Node radius 16px (`rounded-2xl`) for the four stage node squares — the section's one 16px element. (C6) The diagram shows at ≥768px (md); the 640–767px band gets the vertical timeline because the source filenames do not fit legibly below 768px. (C7) "One SVG" refined to an SVG path layer plus real HTML buttons/links in the same 1120×460 coordinate space — interactive controls are never flattened inside an SVG.
- **Approval-gate accuracy (verified in the Python core before writing):** `Guardrails.check()` in `primitives.py` returns `allow`/`approve`/`block`; `runtime.py` logs a `tool_check` event with the verdict, then for `approve` logs a `blocked` event with reason `tool '<name>' needs human approval` and fails the run. There is NO interactive pause-and-resume approval. The gate node exposes the genuine event shapes — `{"event": "tool_check", "tool": "issue_refund", "verdict": "approve"}` and `{"event": "blocked", "reason": "tool 'issue_refund' needs human approval"}` — and the blocked path feeds the revision loop, never Evaluate as a successful continuation. The pink gate node is the diagram's one deliberate pink accent.
- **Diagram structure (`src/components/landing/HowItWorksDiagram.tsx`, new, 43 KB; exports `HowItWorks`; old `HowItWorks.tsx` deleted, `page.tsx` import updated):** split heading (eyebrow "How it works" aqua-dim, H2 "Design. Compile. Prove it.", right paragraph unchanged) + visually hidden ordered-list summary of the full loop. Desktop diagram (hidden below md) in a 1120×460 coordinate space (`aspectRatio: "1120 / 460"`): four source artefact rows left (y-centres 130/185/240/295) with curved SVG paths converging at (300, 210); four 96×96 stage nodes at x = 380/580/780/980, y = 210 (01 Design → 02 Build → 03 Run → 04 Evaluate); approval branch from (828, 210) over the pink gate node at (880, 146) to (932, 210) with an "or automatic" label (hidden below lg); return path from Evaluate's right edge down and left along y = 405 to (110, 332) with an up-arrow into the source list; return node "Your harness, revised" (left 71.43%, top 74.78%); Replay chip (640, 405) → `/studio/run`, Compare chip (400, 405) → `/studio/evaluate`; caption "Evidence feeds the next revision." at 95.65%. Node glyphs are custom inline SVG line drawings (hub-and-spoke, package, play triangle, table-with-check, person for the gate); completed nodes get a small check badge; no icon library introduced. Detail strip below the diagram (`aria-live="polite"`, hairline separator, not a card) shows the active stage's explanation + artefact line, or the gate's event JSON. Content lives in `content.ts` (`howItWorksStages`, `howItWorksArtefacts`, `howItWorksGate`, `howItWorksLoop`, `howItWorksDefaultDetail`); `lifecycleSteps` removed (used only by the deleted component). Zero em dashes in `content.ts`.
- **Animation ownership (one controller, one normalized progress `p` in [0,1], single `render(p)` writing DOM state directly — no React re-render per frame):** beats — sources 0–0.15 (rows light in sequence, 0.0375 each), Design 0.15–0.30, Build 0.30–0.45, Run 0.45–0.58, gate 0.58–0.70, Evaluate 0.70–0.82, loop 0.82–0.95, settled ≥0.95 (all nodes completed, full path aqua, loop faint at 0.45 opacity). ScrollTrigger scrub (`start: "top 70%"`, `end: "bottom 60%"`, scrub 0.4) drives `p`; scrolling up reverses naturally. One-time autoplay (~8 s) runs only when the diagram is ≥90% visible (IntersectionObserver threshold 0.9) and idle 1.2 s; clicks/keyboard tween `p` to the stage's beat midpoint (Design 0.225, Build 0.375, Run 0.515, gate 0.64, Evaluate 0.76, loop 0.885). `gsap.matchMedia` separates desktop (≥768px) and mobile (<768px) setups. Reduced motion renders the settled diagram immediately with no GSAP; clicks update instantly. Test hooks: section carries `data-hiw-progress`, `data-hiw-beat`, `data-hiw-active`; the diagram container carries `data-hiw-diagram`.
- **Animation-coordination fixes found by verification (this step's real work):** (1) **Autoplay could never run:** the window scroll listener set `autoplayDone` on ANY scroll, so the scroll that brings the section into view permanently disabled autoplay. Fixed: plain scrolling never cancels the *chance* of autoplay — only a tween that is actually running is killed (and marked done); a scroll-stop timer (1 s) re-arms the idle timer when the diagram is ≥90% visible; autoplay has its own tween ref, separate from click tweens; a click cancels autoplay permanently. (2) **Scrub vs click fight:** a click's own smooth scroll-into-view keeps firing scroll events after mousedown, and the scroll handler killed the just-started click tween mid-flight (observed: return-node click freezing at active=gate, then at active=none). Fixed: `goTo` disables the scrub trigger until the next scroll, and a 1000 ms grace period after every click lets the 0.6 s click tween finish before any scroll can hand control back. (3) **GSAP `disable()`/`enable()` revert trap (verified against the installed gsap/ScrollTrigger source):** bare `disable()` reverts the scrub animation (snapping `p` to 0) and bare `enable()` resets progress to 0 — so the code calls `disable(false)` and `enable(false)` (skip the reset; `enable(false)` still refreshes measurements, which may have shifted with the detail strip).
- **Mobile implementation (<768px, `md:hidden`):** a vertical timeline, not a shrunk diagram — four artefacts in a 2×2 grid at the top (44px min touch targets); four stages stacked vertically (node left, title + description right, 56px nodes); vertical rail with scrub fill; stage activation via ScrollTrigger `onToggle` (like ProductDemo); approval gate as a callout between Run and Evaluate with inline `tool_check` JSON and pink left border; feedback return arrow at the bottom; Replay and Compare as functional text links to `/studio/run` and `/studio/evaluate`.
- **Accessibility:** real HTML buttons/links for every interactive element (nodes, source rows, gate, return node, feeds, mobile stages/artefacts); SVG path layer is decorative only (`aria-hidden`); keyboard Tab + Enter activation with visible focus indicators; accessible stage names (`aria-label` per stage/artefact); visually hidden ordered list summarising the complete workflow; `aria-live="polite"` detail strip; colour is never the only distinguisher (completed nodes carry check badges, active nodes are filled, labels name every state). Reduced motion: settled diagram immediately, no autoplay, no scroll animation, no travelling marker/pulse, clicks update detail + active state instantly (verified).
- **Files changed (3):** `src/components/landing/HowItWorksDiagram.tsx` (new), `src/components/landing/HowItWorks.tsx` (deleted), `src/lib/content.ts` (`lifecycleSteps` removed, `howItWorks*` data added), plus the `page.tsx` import line. `docs/design/AGENSTRUCT_HOW_IT_WORKS_SPEC.md` updated with corrections C1–C7. ProductDemo, Pillars, Hero/globe, Navbar, studios, Python core untouched. No dependencies installed.
- **Tests:** `npx tsc --noEmit` PASS; `npm run lint` PASS; `npm run build` PASS — `/` 119 kB / 233 kB First Load JS (was 113/227 before Step 5 — expected, new diagram component), studio routes unchanged.
- **Browser verification (production build, headless Chromium, playwright-core 1.65.2, script rewritten in `/tmp/step5-verify/verify-step5.cjs` after a VM restart wiped `/tmp`): 45/45 checks passed** — desktop 1440×900, 1280×800, 1024×768, 768×1024, mobile 390×844, narrow 360×800: no console errors, no failed requests, no horizontal overflow at any width; section + diagram present, 4 stage nodes / 4 source rows / gate / 2 feeds, mobile timeline hidden on desktop; autoplay 0.00 → 1.00 then stops at settled (beat 8, active none); scroll progression monotonic (0.05→0.10, 0.5→0.47, 0.9→0.86) with reversal on scroll up (0.86→0.40, Build beat 3); all four stage clicks (detail + active state), all four source-row clicks, gate click (detail + real `tool_check`/`blocked` JSON, no "resume" language), return-node click (loop detail + active=loop, pulse visible), Replay → `/studio/run`, Compare → `/studio/evaluate`; autoplay interruption (scroll mid-autoplay takes over 0.52→0.90, no restart after 3 s); keyboard focus + Enter activates Design, focus stays on the button; reduced motion settled immediately, no autoplay after 9 s, click updates instantly; mobile 4 stacked stages + 2×2 artefact grid, gate JSON visible, Replay/Compare links correct, diagram hidden, no overflow; `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200. Screenshots inspected by hand: `docs/design/redesign-preview/step-5-how-it-works-desktop.png` (settled diagram, 1440×900), `step-5-how-it-works-mobile.png` (390×844), `step-5-how-it-works-active.png` (Build active), `step-5-how-it-works-feedback-loop.png` (loop highlighted, pulse on the return path).
- **Verification notes:** (1) The first full run was 36/45 — the 9 failures split into 3 real component bugs (autoplay, scrub-vs-click fight, missing `data-hiw-diagram` probe attribute) and 6 test artefacts; all fixed and re-verified to 45/45 (intermediate runs 41/45 → 43/45 → 44/45 as each fix landed; the last 44/45 run caught the return-click flake in its `active=none` form, fixed by the `disable(false)` + click grace period). (2) Scroll reads lag under SwiftShader: the page renders at ~3.5 fps and GSAP's lagSmoothing caps tween advancement when frames exceed 500 ms, so the 0.4 s scrub smoothing takes ~3–5 s of wall time to converge after a scroll jump (measured with `debug-converge.cjs`); on real hardware (60 fps) it converges in 0.4 s. The verify script therefore scrolls with the two-arg `window.scrollTo(0, y)` form (honours the page's CSS `scroll-behavior: smooth`, so the browser animates the jump with many scroll events — like a real visitor) and waits 7 s after scrolls; the options form with `behavior: "instant"` fires a single scroll event that ScrollTrigger's scrub does not converge from in this environment. This is a test-environment allowance, not a component defect. (3) The settled hero caption still reads the intermediate "Coming into focus…" state — the pre-existing lerp quirk from Step 2, untouched here. (4) A VM restart mid-step wiped `/tmp` (all Step 5 verify/debug scripts + both servers); playwright-core 1.65.2 was reinstalled, the verify script rewritten, and both servers restarted (core `:8000`, studio `:3100`, both still running).
- **Known limitations:** on slow devices (frames >500 ms) the scrub smoothing converges over a few seconds rather than 0.4 s (GSAP lagSmoothing — same behaviour as any scrubbed animation on such hardware; clicks and reduced motion are unaffected). The two limitations first recorded here — the autoplay→scroll jump and the "or automatic" label hidden below lg — are FIXED in Step 5.1 (next entry).
- **Left for later steps (not touched):** real studio screenshot in ProductDemo stage 04 (Step 6), footer links (Step 7, repo-public only), the em dash in the document title in shared `layout.tsx`.

### Landing Page Redesign: Step 5.1 — How It Works Diagram Refinement (2026-12-10) — DONE

- **Scope:** How It Works diagram only — two issues left over from Step 5: (1) the autoplay→scroll handoff jump, (2) the "or automatic" label unreadable below lg. No redesign, no visual-identity change, no other section changed, no studio or backend work. No dependencies installed. No GitHub push. Step 6 not started.
- **Issue 1 — autoplay→scroll handoff (was: after autoplay finished at p=1 mid-section, the next scroll snapped p back to the scroll-derived value; baseline reproduced 1.00 → 0.50 on a +150px scroll):** the progress controller now separates raw scroll progress from diagram progress. The scrub tween animates a raw scroll progress `s` (0→1) and the diagram progress is `p = mapScrollToP(s)`, a piecewise-linear map through (0,0), (s0,p0), (1,1) — continuous, monotonic, always spanning the full range. `null` map = identity (initial state). Ownership is explicit: `scrollOwnsRef` (true while the scrub commits `p`); autoplay and clicks set it false while they own `p`; `takeScrollOwnership()` re-bases the map through the current (s, p) point and is called from autoplay `onComplete`, from `onScroll` (after killing autoplay/click tweens, before `enable(false)`), so the scrub's next write equals the current `p` exactly. After autoplay completes at (s0, 1), scrolling down holds p=1 (map flat past the handoff point) and scrolling up reverses along the lower segment back to (0,0); interrupting autoplay or clicking re-bases at the interruption/click point. No new GSAP timeline; single normalized controller + single `render(p)` kept. Desktop `mm.add` setup resets map/ownership on (re-)entry.
- **Scrub-tail bug found by verification (round 1):** the first build committed `p` from ScrollTrigger's `onUpdate`, which fires only on scroll events — the scrub's 0.4 s smoothing tail after scrolling stops never committed, so `p` sat at 0.00 after a scroll jump until autoplay ran (pre-autoplay scrub drive broken vs Step 5's 0.67). Fixed: the commit lives on the TWEEN's `onUpdate`, which fires on every playhead move including the smoothing tail. After the fix the scrub tracks scroll exactly before autoplay (stepping 0.04 / 0.30 / 0.50 / 0.70 / 0.90 at scroll fractions 0.1 / 0.3 / 0.5 / 0.7 / 0.9, reversing 0.60 / 0.30 / 0.05).
- **Issue 2 — "or automatic" at every breakpoint:** desktop ≥1280px (xl) keeps the Step 5 in-gap composition (`top: 50.4%`, verified at 50.5%). Below xl the label stacks directly beneath the "Approval gate" text above the pink node — gate text `top-[11%] xl:top-[21.7%]`, orAuto `top-[18%] xl:top-[50.4%]` (the in-gap placement only fits from ~1100px up; at 1024 the gap is 75px vs the 79px label). Mobile gate callout now explains BOTH outcomes: new `howItWorksGate.automaticLine` in `content.ts` ("Other permitted tools continue automatically — the run proceeds on the main route without a gate."), rendered under an "or automatic" mono label after the gate detail and before the event JSON. **Tablet defect found in the baseline and fixed in the same area:** stage names overlapped the return node at 768–~960px — node squares are now 64px below lg (`max-lg:h-16 max-lg:w-16`, index `max-lg:mt-2`, name `max-lg:mt-0.5`; clearance ~5px at 768) and the SVG segment/branch endpoints extend to meet the smaller squares (seg0→344, seg1 416→544, seg2 616→744, seg3 816→944, branch 816→944; gate node at (880,146) unchanged; paths now tuck under the squares at desktop too, closing the previous ~4px gaps).
- **Files changed (2 + docs):** `src/components/landing/HowItWorksDiagram.tsx` (controller, label positions, tablet nodes, path extensions, mobile callout line), `src/lib/content.ts` (`howItWorksGate.automaticLine` added). `docs/design/AGENSTRUCT_HOW_IT_WORKS_SPEC.md` updated (§4 handoff mechanism, §6 responsive placements). Pillars, ProductDemo, hero/globe, studios, Python core untouched.
- **Tests:** `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (clean); `npm run build` PASS — `/` 119 kB / 233 kB First Load JS (unchanged from Step 5).
- **Browser verification (production build, headless Chromium, playwright-core 1.65.2): round 2 (script `/tmp/step5-1-verify/verify-step5-1b.cjs`) 35/37, round 3 (script `verify-step5-1c.cjs`, re-testing only the two failures) 7/7.** Handoff evidence: autoplay finishes mid-section at p=1.00 with handoff s0=0.50; scroll down after autoplay holds p=1.00 (25 samples, min 1.00, maxDrop 0.00); scroll up reverses to the mapped values exactly (frac 0.25 → p=0.50 vs map 0.50; frac 0.10 → p=0.21 vs map 0.20); re-entering holds the mapped value with no autoplay restart (idle 5 s stable at 1.00); TRUE mid-autoplay interruption (caught rising 0.71→0.74→0.77, interrupted at p=0.77, s=0.68) transfers continuously (0.77→0.87→0.92, maxDrop 0.00) and afterwards p follows the re-based map exactly (frac 0.3 → p=0.34 vs map 0.34, idle 4 s stable, no restart); click Build after autoplay tweens monotonically to 0.375 with correct detail; keyboard Enter activates Run (p=0.52, correct detail). Continuity at 50 ms sampling: reversal passes through 9 distinct values (1.00, 0.96, 0.86, 0.71, 0.60, 0.54, 0.52, 0.51, 0.50) — continuous motion, not a teleport. Reduced motion unchanged: settled p=1 immediately, no autoplay after 9 s, click updates instantly. Breakpoints: desktop orAuto visible at top 50.5%, no square overlap; 1024 orAuto stacked (gate label ends 282, orAuto 292–309, gate node top 326 — no overlaps); 768 nodes 64px, Evaluate name ends 684, return node top 689; mobile 390/360 gate callout contains both outcomes + event JSON, vertical timeline, diagram hidden; no console errors, no failed requests, no horizontal overflow at any width; `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200. Screenshots inspected by hand: `docs/design/redesign-preview/step-5-1-desktop.png` (settled diagram, 1440×900), `step-5-1-tablet.png` (1024×768, stacked label), `step-5-1-check-768.png` (768×1024, 64px nodes), `step-5-1-mobile.png` (390×844, timeline), `step-5-1-mobile-gate.png` (390×844, gate callout with both outcomes).
- **Verification notes:** (1) Round 2's two "failures" were both test artefacts, diagnosed and re-verified in round 3: the T3 maxDrop=0.28 was one 300 ms sample spanning a SwiftShader frame (~285 ms) of scrub smoothing — the 50 ms probe shows the continuous staircase; the T5 "autoplay never started" was the wait loop breaking on p≥0.7 before assigning its result variable (autoplay had already finished during the 5 s scroll wait — it takes ~2.5 s from p=0.71). (2) Round 1's 6 failures (31/37) were 2 real component bugs (the scrub-tail commit above, plus the same root cause behind the pre-autoplay p=0.00) and 4 test artefacts (stale geometry after the detail strip changed section height; wrong expectation at the map kink where p=1 by design; mobile innerText case — the label renders "OR AUTOMATIC" via CSS uppercase). (3) `/tmp` was wiped twice during this step (VM restarts); playwright-core 1.65.2 reinstalled, scripts live in `/tmp/step5-1-verify/` (ephemeral — the verification logs `verify.log`, `verify2.log`, `verify3.log` are there, not in the repo).
- **Known limitation (pre-existing Step 5, NOT introduced here, out of 5.1 scope):** at 1024×768 the return node overlaps the Run and Evaluate stage descriptions (Run covered 3024 px², Evaluate 3780 px², measured live) — at 1440 the node clears them and at 768 the descriptions are hidden below lg, so only the 1024 band is affected. Fixing it means moving the return node and re-routing the feedback-loop SVG path (diagram geometry change), so it is left for a future step, not patched here. **FIXED in Step 5.2 (next entry) — measured overlap 0 px² at every viewport.**
- **Left for later steps (not touched):** Step 6 not started; the 1024 return-node/description overlap above; real studio screenshot in ProductDemo stage 04 (Step 6), footer links (Step 7, repo-public only), the em dash in the document title in shared `layout.tsx`.

### Landing Page Redesign: Step 5.2 — How It Works Diagram Responsive Geometry Refinement (2026-12-10) — DONE

- **Scope:** How It Works diagram only — two geometry defects left over from Step 5/5.1: (1) the 1024px return-node overlap, (2) truncated source descriptions at 1024px (plus a filename truncation found in the same area at 768–900px). No redesign, no visual-identity change, no animation-controller change, no other section changed, no studio or backend work. No dependencies installed. No GitHub push. Step 6 not started.
- **Baseline (measured live before editing, script `/tmp/step5-2-verify/geom-baseline.cjs`):** at 1024×768 the return node overlapped the Run one-liner by 2,991 px² and the Evaluate one-liner by 3,689 px² (Step 5.1 measured 3,024/3,780 — same defect); at 1100×800 the overlap was 1,286/2,473 px²; at 1280+ and 1440 the node cleared the one-liners by 9.5 px. The band below the one-liners at 1024 is only ~46 px tall while the return node needs 70 px, so the node cannot sit below them inside the 460-unit box — moving it down alone cannot work there (verified by the numbers, not assumed). Source descriptions: "Typed, versioned HarnessSpec." truncated by 3 px at 1024 (scrollWidth 166 vs clientWidth 163); all four fit at 1100 (177=177). Source filename "support-agent-harness/" truncated by 30 px at 768 and 4 px at 900 (needs 147.4 px at 11 px mono).
- **Fix 1 — return-node overlap:** stage one-liners are now `hidden xl:block` (were `hidden lg:block`). The spec's tablet rule already hides one-liners at 768–1023 and carries the explanation in the detail strip; this extends the same rule to narrow desktop (1024–1279), where the same space constraint applies. The one-liners' meaning is not lost: each stage's detail-strip text explains it, and the stage buttons' `aria-label`s still carry the one-liner. Stage names + indices remain; at ≥1280 the one-liners return (9.5 px clearance, unchanged); on mobile the timeline shows them beside each node. No text size was reduced, the return node was not hidden, and no SVG path moved — the return node, loop, gate, and all stage names stay exactly where they were. After the fix the measured overlap is 0 px² at every viewport (names clear the node by 8.1 px at 1024, 21 px at 1100).
- **Fix 2 — source descriptions:** the description span is now `hidden min-[1080px]:block` (was `hidden lg:block`). Breakpoint from measured space: the longest label needs 166 px of content width; the label column reaches 166 px at ~1032 px viewport width; 1080 px was chosen with ~10 px safety margin for font-rendering differences. At 1100+ the descriptions show and fit (verified); at 1024–1079 only filenames show — no ellipses, no mid-word truncation. The spec's allowance (tablet shows filenames without descriptions) now has a measured threshold instead of the lg breakpoint.
- **Fix 2b — source filenames at 768–900 (found in the same baseline):** source buttons are now `max-lg:w-[23%]` (were 19.64%) with `max-lg:px-2` and the filename at `max-lg:text-[10px]`; the buttons also gained `bg-ink` (opaque, #0b1020 = the page background, so visually invisible elsewhere) so the SVG source-path starts (x=220 units, now under the wider buttons below lg) occlude cleanly and the visible curve still emerges from the button's right edge. The filename "support-agent-harness/" (needs 147.4 px at 11 px mono, 134 px at 10 px) now fits with ~15 px margin at 768 (content 149.6 px). **Return node widened below lg too (`max-lg:w-[25%]`):** it was 141×90 px at 768 (title + sub both wrapping to two lines) and hung 15.4 px below the diagram box; now 180×70 px at 768 (title on one line) and 213×55 px at 900, fitting inside the box at both widths. The feedback-loop path still enters the node's right edge and exits the left — the loop stays connected.
- **Files changed (1):** `src/components/landing/HowItWorksDiagram.tsx` only (five class changes: one-liner breakpoint, source-button width/padding/background, filename size, description breakpoint, return-node width). No SVG path, render function, progress controller, or `content.ts` change. No other section touched.
- **Tests:** `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (clean); `npm run build` PASS — `/` 119 kB / 233 kB First Load JS (unchanged from Step 5/5.1).
- **Browser verification (production build, headless Chromium, playwright-core 1.65.2, scripts in `/tmp/step5-2-verify/`): geometry probe at all 9 viewports (1440×900, 1280×800, 1100×800, 1024×768, 1024×900, 900×800, 768×1024, 390×844, 360×800) — return-node overlap 0 px² everywhere (was 2,991/3,689 at 1024, 1,286/2,473 at 1100); source filename truncation 0 everywhere (was 30 px at 768, 4 px at 900); source label truncation 0 everywhere (was 3 px at 1024); no horizontal overflow at any width; no console errors, no failed requests. Regression (scripts `verify-regression.cjs`, `verify-retest.cjs`, `verify-r4b.cjs`): 16/16 across the runs — autoplay finishes mid-section at p=1.00 (s0=0.50); scroll down after autoplay holds p=1.00 (25 samples, min 1.00, maxDrop 0.00); scroll up reverses continuously (9 distinct values at 50 ms sampling: 1.00, 0.96, 0.85, 0.74, 0.61, 0.55, 0.52, 0.51, 0.50; settles p=0.50 vs map 0.50 exactly); mid-autoplay interruption caught rising at p=0.58 transfers continuously (0.58→0.74, 7 distinct values, maxDrop 0.00, idle stable, no restart); re-entry holds the mapped value with no restart; Build click → p=0.38 with correct detail; keyboard Enter on Run → p=0.52 with correct detail; reduced motion settled p=1 immediately, no autoplay after 9 s, click updates instantly; mobile gate callout contains both outcomes; `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200. Screenshots inspected by hand: `docs/design/redesign-preview/step-5-2-desktop.png` (settled diagram, 1440×900), `step-5-2-tablet-1024.png` (1024×768 — return node clear of Run/Evaluate names, stacked "or automatic"), `step-5-2-tablet-768.png` (768×1024 — full filenames, return node inside the box), `step-5-2-mobile.png` (390×844, timeline).
- **Verification notes:** (1) The first regression run was 14/16: the two failures were both test artefacts, diagnosed and re-verified — R3's maxDrop=0.49 was one 300 ms sample spanning a SwiftShader frame (~285 ms) of scrub smoothing (the 50 ms probe shows the continuous 9-value staircase, maxDrop 0.13 — the same artefact Step 5.1's round 2 hit); R4's "autoplay never caught rising" was the poll starting after autoplay had already finished during the 6 s scroll wait (at frac 0.3 the diagram is not ≥90% visible so autoplay never armed there; the re-test polls immediately after scrolling to frac 0.5 and catches it rising at 0.58). (2) A `pkill -f "next start"` SIGTERMed the exec shell itself (the pattern matches the shell's own command line) — the server was killed by PID instead and restarted on the new build. (3) The settled hero caption still reads the intermediate "Coming into focus…" state — the pre-existing lerp quirk from Step 2, untouched here.
- **Known limitations:** none new. The 1024 overlap recorded as a known limitation in Step 5.1 is FIXED here.
- **Left for later steps (not touched):** Step 6 not started; real studio screenshot in ProductDemo stage 04 (Step 6), footer links (Step 7, repo-public only), the em dash in the document title in shared `layout.tsx`.

### Landing Page Redesign: Step 6 — Real Run Studio Evidence in ProductDemo Stage 04 (2026-12-10) — DONE

- **Scope:** ProductDemo Stage 04 (Inspect) only — replace the hand-built trace re-enactment with a genuine screenshot of the actual Run Studio. No other stage, no other section, no studio or backend change, no dependencies installed, no GitHub push. Step 7 not started.
- **How the run was produced (genuine, through the real studio path):** `/studio/run` was inspected first (`RunShell`: top bar + 3-column workspace; `RunTimeline` shows events only for the *active* run, so a fresh run in the browser session was required — selecting a historical run loads its trace into the Trace Explorer only). A genuine build record was produced via the real core API (`GET /api/spec/example` → `POST /api/export/preview` → `POST /api/validate`: manifest `spec_hash 778193cad3ed…`, 12 files, exporter `0.1.0`) and seeded into localStorage key `agenstruct.studio.build.v1` in exactly the shape the Build Studio writes — no draft was seeded, so no outdated check triggered. A mock run was then started through the real Run Studio UI ("Mock run" button, prompt "Where is order #4821?"): execution went through the studio's own `POST /api/runs` path, the real runtime in a subprocess, and a real JSONL trace was written. Run `797ef8e3a8ba` (created 2026-12-10 10:29:34 UTC, mock, completed, 0 ms, $0.0000) is the run in the capture; its trace `~/.agenstruct/traces/797ef8e3a8ba.jsonl` holds exactly 4 events written by the actual runtime: `run_started` (model gpt-4o-mini, prompt "Where is order #4821?", prompt_chars 21), `estimate` (cost_usd 0.000301), `done` (cost_usd 0.0, mock true), `run_completed` (cost_usd 0.0, mock true, duration_ms 1). Two earlier mock runs in the same session (`9e710e9f2e87`, `580801dd9056`) went through the same path; run history is now 5 runs (2 from 2026-12-08 + 3 new) — nothing overwritten or deleted. No live provider credentials, no paid API calls, no fabricated events, no hand-built trace.
- **Capture:** headless Chromium, full-page capture of `/studio/run` after the run completed, the "Run started" timeline event clicked so the Event Inspector populated, the 6 s auto-clearing start notice waited out. 1440×1851, no console errors. The one aborted request in the capture (`GET /api/runs/{run_id}/events`, `ERR_ABORTED`) is expected: the store intentionally closes the SSE EventSource when the run reaches terminal status.
- **Crop decision (verified by viewing at display size):** desktop asset (0, 0, 1440, 1790) — top bar through the Trace Explorer's bottom border, excluding only the footer note ("Traces live in ~/.agenstruct/traces/"), which wraps awkwardly at the bottom of the full-page capture. At the 773 px stage-column width the text stays legible. Mobile asset (344, 601, 1056, 1252) — the Execution Timeline panel only, 712×651: the full image at 390 px wide would render text at ~25% scale (~3.5 px, an unreadable miniature, which the brief forbids); the timeline crop at 358 px renders at ~50% scale with event names readable. Rejected: a full band y=601–1583 (timeline + explorer) cut the Providers/Event Inspector panels mid-panel at the top edge.
- **Assets:** original `docs/design/redesign-preview/step-6-run-studio-original.png` (1440×1851 PNG, 446 KB, unmodified). Website assets in `apps/studio/public/`: `run-studio-trace.webp` (1440×1790, 142 KB) and `run-studio-trace-mobile.webp` (712×651, 22 KB) — WebP q82 via ffmpeg (no `cwebp` in this environment); the PNG crop was ~440 KB, so WebP materially reduces size with text still legible at display size. `public/` previously held only SVGs; no `next/image` anywhere in the project, so a plain `<img>` is used, consistent with the existing image strategy.
- **Integration (`src/components/landing/ProductDemo.tsx`, `InspectArtifact` only):** the two-column clickable re-enactment (`demoTraceEvents` list + event-detail JSON) is replaced by a `<figure>` with a `<picture>`: `<source media="(max-width: 639px)">` serves the mobile WebP, the desktop WebP is the default; plain `<img>` with `width={1440} height={1790}`, `loading="lazy"`, `aspect-[712/651]` below sm / `sm:aspect-[1440/1790]`, `rounded-[4px] border border-line-soft object-cover` — flat surface, hairline border, 4 px radius, no gradients/shadows/glows/dot grids/fake browser controls, proportions preserved (displayed ratio measured 0.804 vs source 0.804). Caption `Run Studio · local mock execution` plus a provenance line naming run `797ef8e3a8ba` and its 4 recorded events, stating the failure below is the scripted walkthrough case. The pink failure callout is kept; its last sentence was reworded so it no longer claims the screenshot's trace is the failure's evidence ("In the walkthrough, that failure is a fact to inspect, not a log line to guess from — and the recorded trace is the evidence."). The file's doc comment now records that stage 04 shows a real capture. `demoTraceEvents` + `DemoTraceEvent` were removed from `src/lib/content.ts` (used only by `InspectArtifact`; `demoRunEvents` in stage 03 is untouched) and the import removed from `ProductDemo.tsx`. Six-stage structure, sticky tracker, trace rail, stage copy, and the `Scripted walkthrough: illustrative example, not measured results` label are all retained and unchanged.
- **Files changed (3):** `src/components/landing/ProductDemo.tsx` (InspectArtifact replacement + doc comment), `src/lib/content.ts` (dead `demoTraceEvents`/`DemoTraceEvent` removed), plus two new public assets `public/run-studio-trace.webp` and `public/run-studio-trace-mobile.webp`. No other component touched.
- **Tests:** `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (clean); `npm run build` PASS — `/` 119 kB / 233 kB First Load JS, unchanged from Steps 5–5.2 (the image is a static asset, not JS).
- **Browser verification (production build, headless Chromium, playwright-core 1.65.2, scripts in `/tmp/step6/` — `verify.cjs`, `verify2.cjs`):** 26 checks, all passing after two test artefacts were diagnosed (below). Image loads at all 6 viewports with the correct source (desktop WebP 1440×1790 at ≥640 px, mobile WebP 712×651 below 640 px); caption + provenance present; stage 04 heading "Inspect: Open the failure, not a log line" + figure present; stage navigation works (06 Compare → 04 Inspect, hash `#demo-compare` then back); sticky tracker follows (`aria-current="step"` = "04 Inspect"); trace rail present; all six stages present with unchanged headings; proportions preserved (displayed 792×985, ratio 0.804 vs 0.804); no console errors; no failed requests; no horizontal overflow at 1440×900, 1280×800, 1024×768, 768×1024, 390×844, 360×800; `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200. Screenshots inspected by hand: `docs/design/redesign-preview/step-6-product-demo-desktop.png` (1440×900 — section heading, honest label, tracker, stage 01), `step-6-product-demo-mobile.png` (390×844 — Inspect stage with the mobile timeline crop, caption, callout), `step-6-inspect-evidence.png` (1440×900 close-up of stage 04 showing the genuine screenshot: top bar, MOCK · COMPLETED badge, Built harness card, Configure execution, Event Inspector with the real `run_started` event JSON, Providers, execution timeline, run history, output block), `step-6-inspect-evidence-mobile.png` (390×844 close-up).
- **Verification notes:** (1) The first run showed 8 failures, all test artefacts, diagnosed and re-verified: `loading="lazy"` meant `currentSrc` was empty before the image scrolled into view — after `scrollIntoView` every viewport loads with the correct natural size and source; the illustrative-label check searched mixed-case text in `innerText`, but the label's `uppercase` class makes `innerText` return it in capitals — the element's `textContent` is exactly "Scripted walkthrough: illustrative example, not measured results", visibility visible, opacity 1. (2) The server was restarted by PID (`kill 30721 30720 30707`) on the new build — the `pkill -f "next start"` trap from Step 5.2 was avoided. (3) The settled hero caption still reads the intermediate "Coming into focus…" state — the pre-existing lerp quirk from Step 2, untouched here.
- **Known limitations:** (1) The screenshot shows a completed mock run, not the scripted refund failure — the caption and provenance line say so explicitly, and the failure narrative stays in the callout. The visible trace has 4 events (`run_started`, `estimate`, `done`, `run_completed`) — the mock path emits no `model_request`/`model_response`/`tool_check` events, so the timeline is shorter than the scripted 7-event sequence in stage 03. (2) The desktop image is tall (1790 px); in the stage column it renders ~985 px tall at 1440, so the Trace Explorer sits below the fold and the visitor scrolls to see it. (3) The footer note ("Traces live in ~/.agenstruct/traces/") was excluded from the desktop crop; the 6 s start notice had already cleared before capture. (4) The two earlier mock runs from the same session remain in run history (5 runs total) — appending, not replacing, history is the intended behaviour.
- **Left for later steps (not touched):** Step 7 not started; footer links (Step 7, repo-public only), the em dash in the document title in shared `layout.tsx`.

### Landing Page Redesign: Step 7 — Final CTA and Footer (2026-12-10) — DONE

- **Scope:** Final CTA verification + footer navigation/visual refinement only, per `docs/design/AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md` step 7. No other section changed, no copy changed outside the footer link rendering (labels come from the existing `pillars` data), no hero/globe, Pillars content, Components, Integrations, How It Works diagram, ProductDemo, Step 6 screenshot assets, EvaluationProof, Documentation, studio, or backend change. No dependencies installed. No GitHub push. Step 8 not started.
- **Final CTA — verification only, no changes needed.** Steps 2–3 had already finished the approved treatment, and the live computed styles confirm it: panel flat `bg-abyss` (`rgb(23, 31, 68)`), 1 px `border-line-soft` (`rgba(244, 247, 255, 0.09)`), `border-radius: 10px`, `background-image: none`, `box-shadow: none` — no gradient, radial glow, dot grid, or shadow. Centred composition kept (the page's one deliberate centred section); heading "Your agent deserves better infrastructure." and supporting copy unchanged; primary button pink fill `#FF81D1` (`rgb(255, 129, 209)`), dark text, 10 px radius, no gradient/glow, colour-only hover, aqua focus outline, destination `/studio/build`, label "Open Build Studio". The BUILD panel in Pillars keeps the page's one 16 px large-panel treatment; the Final CTA stays at 10 px.
- **Button note (known plan deviation, deliberately kept):** the plan §4 says "No arrow on the primary button's label". Both the hero primary ("Start Building →") and the Final CTA primary ("Open Build Studio →") carry a static `ArrowRight` (14 px, not animated). Removing it from the Final CTA alone while the hero keeps it would make the page inconsistent, and the hero is out of scope for this step — so the arrow stays in both places. Flagged here for a future decision, not silently fixed.
- **Footer navigation — Pillars column is now real links.** The column was plain text (`Build`, `Integrate`, `Run & Evaluate`). It now maps over the `pillars` data in `content.ts` (labels identical, no copy change) with `href="#pillar-${pillar.id}"`: Build → `#pillar-build`, Integrate → `#pillar-integrate`, Run & Evaluate → `#pillar-evaluate`. New stable anchor IDs were added to the existing Pillars content (the sanctioned fallback — no existing ID covered the individual rows): `id="pillar-build"` on the BUILD `<article>`, `id="pillar-integrate"` / `id="pillar-evaluate"` on the two open rows, each with `scroll-mt-24` so the fixed navbar never covers the target. Each ID occurs exactly once in the DOM (verified live). The Product column (`navLinks`: Product → `#product`, Integrations → `#integrations`, Components → `#components`, Documentation → `#documentation`) was already linked and is unchanged. How It Works (`#how-it-works`) is not in the footer's current navigation, so no link was added for it. Section order and layout preserved.
- **Repository visibility — NOT public, no open-source links added.** Evidence checked: no `.git` directory anywhere under `~/workspace/agenstruct/` or `~/workspace/proactivity/harnesslab/` (`find` returns nothing), so there is no git remote to inspect; a web search for an Agenstruct repository returns only unrelated harness-engineering projects (harness-armor, harness-skills, har, reins); the Final CTA microcopy itself states "The repository is not public yet." Decision: License / Contributing / Security / Contact links deliberately OMITTED — no placeholder links, no invented maintainer email, security contact, legal pages, refund/privacy/terms pages. The honest "GitHub — Soon" state is kept (navbar + Final CTA microcopy). Adding the OSS links belongs to the repo-publication task, not this step.
- **Footer visual refinement (minimal):** the two hairlines now use the design-system token (`border-white/10` → `border-line-soft` on the footer top border, `border-white/5` → `border-line-soft` on the inner separator) instead of ad-hoc white opacities. Footer links in both columns gained `inline-block py-1` so the tap target is 28 px tall at every viewport (measured; WCAG 2.2 AA minimum is 24 px) — the first verification run caught the old 17 px text-only targets, which failed the "easy to tap on mobile" requirement. Link colour stays `text-mist-dim` with `hover:text-aqua-dim`; column headers, brand block, working-name note ("© 2026 Agenstruct, working name, pending brand clearance (PRD §2.1)."), and local-first note are unchanged. No icon grids, cards, gradients, glows, badges, or checkmark lists added.
- **Copy and em dashes:** positioning "Design the harness. Own the code. Prove it works." unchanged in the footer; no new claims, testimonials, or integrations. `grep` over `FinalCta.tsx`, `Footer.tsx`, `Pillars.tsx` returns 0 em dashes, and `content.ts` has exactly one — `howItWorksGate.automaticLine` (`content.ts:275`, "Other permitted tools continue automatically — the run proceeds…", added in Step 5.1 for the mobile gate callout). It is visible copy in the How It Works diagram, which is explicitly out of Step 7 scope, so it was NOT fixed here; flagged for Step 8's full verification pass, which re-runs the em-dash count at zero. The document-title em dash in shared `layout.tsx` (Step 1 known leftover) is likewise untouched.
- **Files changed (2):** `src/components/landing/Footer.tsx` (Pillars column mapped from `pillars` data to anchor links; both nav columns `inline-block py-1`; hairlines to `border-line-soft`), `src/components/landing/Pillars.tsx` (three anchor IDs + `scroll-mt-24` only; no content, copy, or layout change). `FinalCta.tsx` untouched (already conformant).
- **Tests:** `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (clean); `npm run build` PASS — `/` 119 kB / 233 kB First Load JS, unchanged from Steps 5–6.
- **Browser verification (production build, headless Chromium, playwright-core, script `/tmp/step7-verify/verify-step7.cjs`):** **44/44 checks passed.** Computed CTA + button treatment (above); all three pillar IDs unique; all three footer pillar links present with exact labels; no License/Contributing/Security/Contact/Privacy/Terms/Refund links anywhere in the footer; GitHub "Soon" kept; every footer anchor tested from BOTH the top and the bottom of the page — `#pillar-build`, `#pillar-integrate`, `#pillar-evaluate` each land with the target at rectTop 68–96 px (scroll-mt-24 working, clear of the navbar) and the correct hash, and `#product` / `#integrations` / `#components` / `#documentation` all land at rectTop 96 px; no horizontal overflow, CTA button 211×52 px and footer links ≥24 px tall (28 px measured) at 768×1024, 390×844, 360×800; `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200; no console errors, no failed requests. Screenshots inspected by hand: `docs/design/redesign-preview/step-7-desktop.png` (1440×900 hero, unchanged), `step-7-mobile.png` (390×844 hero, clean stack), `step-7-cta-footer.png` (1440×1125 close-up: full CTA panel + complete footer, both columns, copyright line), plus bonus `step-7-mobile-footer.png` (390×844 footer: two-column grid, all seven links, no overflow).
- **Verification notes:** (1) The first anchor-test run showed 4 failures — test artefacts, not page bugs: CSS `scroll-behavior: smooth` plus SwiftShader's ~3.5 fps meant 1200 ms waits caught mid-scroll positions (rectTop 2198, −11747). Fixed by setting `scrollBehavior: auto` in the test page and polling until `scrollY` is stable; re-run 6/6 anchor checks pass. (2) The first close-up screenshot cut the footer mid-column — also a test artefact: the 100svh hero grows when the viewport is resized tall, shifting every document position after measurement. Fixed by resizing first, then measuring, then shooting; retaken with `/tmp/step7-verify/retake-cta-footer.cjs`. (3) Mid-task the VM restarted: `/tmp` was wiped (verify scripts, playwright-core, both servers). `playwright-core` reinstalled, scripts rewritten, both servers restarted (core :8000, studio :3100 by PID), full 44-check suite re-run green on the rebuilt output.
- **Known limitations:** (1) The static arrow on both primary CTAs deviates from plan §4 (see button note above) — kept deliberately, needs a page-wide decision, not a one-button edit. (2) One em dash remains in `content.ts:275` (Step 5.1 mobile gate callout) — out of scope here, for Step 8. (3) The `layout.tsx` document-title em dash (Step 1 leftover) is still present.
- **Left for later steps (not touched):** Step 8 not started; the em dashes above; the pre-existing hero caption lerp quirk ("Coming into focus…" at rest).

### Landing Page Redesign: Step 8 — Final Quality and Regression Audit (2026-12-10) — DONE

- **Scope:** final quality-control milestone for the whole landing-page redesign. Verification plus targeted corrections only: no redesign, no new sections, no palette change, no globe replacement, no studio/backend change, no new dependencies, no GitHub push. Work was split into four passes: (a) copy/typography corrections + hero-caption investigation; (b) 11-section visual inspection + 30-tells re-audit + colour audit; (c) How It Works deep verification + ProductDemo provenance + responsive/accessibility audit + final screenshots; (d) three targeted corrections from the audit findings, then final documentation. Full report: `docs/design/AGENSTRUCT_LANDING_PAGE_FINAL_QA.md`; final 30-tells table: `docs/design/AGENSTRUCT_30_TELLS_WEBSITE_AUDIT.md`.
- **Final verdict: PASS.** The landing page passes the final audit. 30-tells tally **PRESENT 0 · PARTIAL 4 (tells 10, 18, 27, 29) · ABSENT 25 · NOT APPLICABLE 1** (original Dec 9 audit: 7 PRESENT / 10 PARTIAL / 12 ABSENT / 1 N/A). All four partials are deliberate or gated, not oversights: Inter body font (plan §3 readability decision); one real studio screenshot rather than one per demo claim (the plan asked for one); residual full-aqua concentration in ProductDemo/EvaluationProof data elements; OSS links gated on the repository not being public yet. Every section inspected live in the browser; no section was marked verified from source alone.
- **Copy corrections (all verified live):**
  - **Em dashes → zero visible.** `content.ts:275` mobile gate line rewritten ("Other permitted tools continue automatically. The run proceeds on the main route without a gate."); two more found by sweep in `ProductDemo.tsx:231` (caption "Real capture: mock run…") and `:243` (failure callout, split into two sentences); `layout.tsx` document title + OG title "Agenstruct — …" → "Agenstruct · Build the Harness. Own the Intelligence." (middot, matches the hero eyebrow). Rendered `document.body.innerText` em-dash count **0 at 1440×900 and 390×844** (settled and scrolled, mobile timeline/gate included). Remaining em dashes in `src/` are source comments only (14 in `HowItWorksDiagram.tsx`, 3 in `ProductDemo.tsx`) plus Studio route titles/metadata — not visible on the landing page, out of scope.
  - **Document title verified on all routes:** `/` → "Agenstruct · Build the Harness. Own the Intelligence."; `/studio/build` → "Build Studio — Agenstruct"; `/studio/run` → "Run Studio — Agenstruct"; `/studio/evaluate` → "Evaluation Studio — Agenstruct" (all unchanged, own route metadata).
  - **Primary CTA arrows removed page-wide (resolves Step 7's known plan deviation).** The arrows were inline `<ArrowRight>` icons, not a Button prop, so removal was at the component layer: `Hero.tsx` ("Start Building", href `#get-started` unchanged) and `FinalCta.tsx` ("Open Build Studio", href `/studio/build` unchanged). Kept deliberately: secondary-link arrows where they carry navigational meaning (Components "Open Build Studio →", hero "Explore the platform ↓", ProductDemo link-variant button). No animated arrows introduced.
- **Hero globe caption — genuine bug found and fixed (minimal).** Diagnosis: `focusCaption()` in `globeFocus.ts` switched to "In focus" at `f ≥ 0.75`, but the GSAP intro tween targets **0.7** and settles there exactly — the settled, never-scrolled hero could never cross the threshold (scroll ≥ ~1/6 of the hero was needed), so the caption stuck on "Coming into focus. Components connecting." while the visual was at its designed settled state. The rAF loop was tracking correctly; the threshold was wrong. Fix: threshold `0.75 → 0.65` in `globeFocus.ts` only (0.65 chosen over exactly 0.7 because the caption loop has a 0.002 write deadband and float equality at the boundary would be fragile; visual difference between focus 0.65 and 0.7 is negligible). No change to globe geometry, materials, scene composition, intro tween, lerp, or scroll scrub. Measured on the production build: desktop 1440×900 caption trace 3s "Scattered signals. No harness yet" (intro 0.203, smooth 0.156) → 6s **"In focus. One harness, six components"** (intro 0.7, smooth 0.6999999); at 12s smooth exactly 0.7, caption "In focus"; after scrolling to bottom caption "In focus" (smooth 0.962, still asymptoting toward 1.0 as expected). Mobile 390×844 caption state "In focus" (element `hidden` below lg by design). Reduced motion: "In focus" immediately, rAF loop off. Retake run independently confirmed the settled hero reads "In focus" at rest and at scrollY 500.
- **Audit-driven targeted corrections (three, all verified live):**
  1. ProductDemo stage 01 copy contradicted How It Works (spec C2): "Six components around one hub…" vs the HIW Design detail "Five runtime components… Runtime Verification is planned". The stage-01 artifact genuinely renders **six** nodes (verified: 6 `<g><circle>` nodes, aria-label "…six harness components…", caption "Hub + 6 components"), so the copy was qualified, not renumbered: `content.ts:342` now reads "Six components around one hub, the same canvas as Build Studio. Five are live; Runtime Verification is planned. Each node is a runtime policy with a scope." Chip "hub + 6 components" unchanged (it counts the diagram nodes). Copy and visual now consistent.
  2. Documentation badges overpromised reachability: "PRD.md · v1.0 · In the repository" / "docs/IMPLEMENTATION_STATUS.md · In the repository" → **"In the local repository"** (both badges + header comment). Rows remain plain labels, not links; no new links added; DOM scan confirms no live "In the repository" badge remains.
  3. Pillars RUN & EVALUATE row carried two pinks in one viewport band (pink "03" index + pink "Replay live · Comparison live" badge). Badge recoloured to `aqua-dim` — new `Badge` tone `"aqua-dim": "border-aqua/20 bg-aqua/[0.06] text-aqua-dim"` (`Badge.tsx:7`), `Pillars.tsx:143` tone change only, badge text unchanged. Computed colour before `rgb(255, 129, 209)` → after `rgba(116, 255, 237, 0.6)`; computed-style scan of `#pillar-evaluate` confirms exactly one pink element (the "03" index). Integrate row untouched.
- **Pink distribution (final, post-fix, 1440×900, viewport-sized bands):** every band carries at most one prominent pink moment besides the sticky navbar "Get Started" — except the hero and Final CTA bands, which carry the plan-sanctioned two-button pattern (navbar CTA + section CTA), and the hero band additionally carries the two pink globe label pills (Tool Governance, Verification), which are part of the 3D machine visual from the approved reference. The Pillars 1800–2700 band is fixed by correction (3) above. Tablet 768×1024 and mobile 390×844: navbar CTA hidden (hamburger only), max one pink moment per band. No band has competing pink *fills* other than the navbar + section CTA pair. Recommendation recorded, no change made: keep the two-button pattern as the deliberate exception to the literal "one pink per viewport" rule.
- **Colour / surfaces / radii (live computed styles):** palette unchanged (`#0B1020`, `#171F44`, `#F4F7FF`, `#74FFED`, `#FF81D1`); `aqua-dim` used at 40 sites (eyebrows, step numbers, mono labels, secondary links, L1/L2/L3, non-highlight chips); full aqua reserved for meaningful emphasis (hero accent words, focus caption, Pillars H2 accent, HIW path/active node, demo rail/active tracker, EvaluationProof deltas, globe core). Zero `bg-gradient-to-*` in `src/`; computed `background-image: none` / `box-shadow: none` on BUILD panel, Final CTA panel, pink button, code panels; zero `shadow*` utilities in landing source; zero `.dot-grid`; blur confined to navbar + mobile menu (PDF's allowed use), ProductDemo mobile sticky tracker, and 6 small HeroScene label pills over the 3D scene. Radii verified: BUILD panel 16px, Final CTA 10px, code/data panels 4px, pink button 10px, HIW stage nodes 16px (each its section's sanctioned 16px element), demo screenshot 4px, tracker chips 10px, mobile-menu button 10px; true pills remain `rounded-full` by nature.
- **How It Works deep verification (measured `p`, 1440×900):** autoplay 0.71 → 1.00 monotonic (0.71, 0.74, 0.77, 0.80, 0.83, 0.87, 0.90, 0.93, 0.96, 0.99, 1.00), handoff **s0 = 0.715**; scroll down after autoplay holds **p = 1.00 across 12 samples / 3s**; reverse to fraction 0.25 settles **p = 0.35 vs map 0.35 exact** (staircase 1.00 → 0.85 → 0.66 → 0.54 → 0.44 → 0.40 → 0.37 → 0.36 → 0.35); true mid-autoplay interruption caught at p = 0.73, transfers **0.73 → 0.78 → 0.82 → 0.84 → 0.86, maxDrop 0.00**, still 0.86 after 5s idle (no restart); re-entry holds p = 0.35 across 16 samples / 4s, no restart. Stage clicks: 0.23 / 0.38 / 0.52 / 0.76 (targets 0.225 / 0.375 / 0.515 / 0.76); sources map correctly (dataset → Evaluate 0.76, trace → Run 0.52); gate p = 0.64 with the REAL `tool_check` + `blocked` JSON, no "resume" language; return node p = 0.89, loop detail; Replay → `/studio/run`, Compare → `/studio/evaluate`. Geometry: return-node overlap **0 px² at 1440/1100/1024/768** (7px clearance at 1024, 3px at 768); source filenames 0 truncated; "or automatic" at top 50.4% (in-gap, desktop) / 18% stacked (tablet), overlap 0 everywhere. Accessibility: keyboard Tab → Enter activates (trusted keydown → trusted click, p = 0.23, correct detail); focus outline 2px solid aqua `rgb(116,255,237)`, offset 4px, `:focus-visible`; reduced motion p = 1.00 immediately on load, still 1.00 after 8s, click Build → 0.38 within 300 ms; `aria-live="polite"` detail strip; sr-only `<ol>` with 6 items; all stage/source/gate/return aria-labels present; SVG `aria-hidden`. Single normalized progress controller intact — no observation contradicts it.
- **ProductDemo screenshot provenance (re-verified):** `/run-studio-trace.webp` HTTP 200, 142,252 bytes; `/run-studio-trace-mobile.webp` HTTP 200, 22,170 bytes. Desktop 1440: `currentSrc` = desktop WebP, natural 1440×1790, displayed 792×985, ratios 0.804 vs 0.804 exact. Mobile 390: `currentSrc` = mobile WebP, natural 712×651, displayed 358×327, ratios 1.094 vs 1.094 exact. Alt verbatim: "Run Studio showing the recorded trace of mock run 797ef8e3a8ba: the execution timeline lists Run started, Cost estimate, Run output and Run completed, and the trace explorer lists the same four events". Caption "Run Studio · local mock execution" + provenance "Real capture: mock run 797ef8e3a8ba, 4 recorded events. The failure below is the scripted walkthrough case; this is the genuine interface where it is inspected." (em dash in the provenance removed in Step 8's copy pass — now a colon.) "Scripted walkthrough: illustrative example, not measured results" label preserved. Trace cross-check: `~/.agenstruct/traces/797ef8e3a8ba.jsonl` holds exactly 4 events (run_started, estimate, done, run_completed) — matches the claim exactly; nothing presented as live provider execution.
- **Responsive + accessibility matrix (all 7 viewports pass):** 1440×900, 1280×800, 1100×800, 1024×768, 768×1024, 390×844, 360×800 — no horizontal overflow (scrollWidth 1430/1440, 1270/1280, 1090/1100, 1014/1024, 758/768, 390/390, 360/360), no clipped text, no overlapping elements, no broken SVG paths, no distorted screenshots, no footer overlap, no navigation regression. Heading hierarchy: h1 ×1 ("Build the Harness. Own the Intelligence."), h2 ×8 in logical order, h3 ×12. Exactly one `<img>` on the page (the demo screenshot) with meaningful alt. Touch targets: footer links 28–32px (WCAG 2.2 AA minimum 24px), mobile stage buttons 92px, artefact buttons 64/64/50/50px, mobile menu button 40×40. Contrast (composited, live): mist 17.67:1, mist-dim 9.13:1, mist-faint 5.45:1, aqua 15.57:1, aqua-dim 6.06:1, pink 8.40:1 — all pass WCAG 2.2 AA (4.5:1). Notes: the hero-scene canvas is wider than the viewport at 768/390/360 (e.g. 804px at 768px) but sits inside `overflow-hidden` — the globe bleeds by design, page does not overflow; a `min-w-[520px]` table at 390/360 is inside a contained horizontal-scroll container (same pattern as the Pillars YAML `pre`).
- **11-section visual inspection (all live, no defects besides the three corrected above):** Navbar (clean, blur + `bg-ink/80`, PRE-RELEASE badge aqua-dim, mobile hamburger 10px); Hero + globe (strongest visual, all six node labels legible, globe the brightest object on the page); Pillars (BUILD panel dominates with real 12-file tree + real `harness.yaml`, open rows, no checkmarks); Components (editorial rows, "Key control" pink badge the section's one pink); Integrations (all six adapter rows "PLANNED · P1", honest availability); How It Works (see above); ProductDemo (stage 04 genuine screenshot legible at display size, honesty label intact); EvaluationProof (clean table, deltas full aqua, illustrative note); Documentation (open rows, honest states; badges now "In the local repository"); Final CTA (verified flat by computed style); Footer (brand + tagline + working-name note + local-first note, Product + Pillars link columns, 28px tap targets, no invented legal links). Cosmetic notes (no change): neither navbar nor footer links to How It Works (`#how-it-works` exists but is unlinked); mobile-menu inner link rows are `rounded-xl`/`rounded-lg` (left as-is in Step 3).
- **Tests:** `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (clean); `npm run build` PASS — `/` **119 kB / 233 kB First Load JS, unchanged from Step 7**. Routes `/`, `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200. Console errors 0, failed requests 0, bad-status responses 0 across all verification runs. Core `:8000` root returns 404 (no root route) but `/api/providers/status` is 200 — not a landing finding.
- **Screenshots (all actual browser captures of the final production build, inspected by hand):** `docs/design/redesign-preview/final-landing-desktop.png` (1440×900), `final-landing-mobile.png` (390×844), `final-hero.png` (1440×900), `final-how-it-works.png` (1440×900, retaken at verified p = 1.00 settled), `final-product-demo.png` (1440×900, Inspect stage), `final-cta-footer.png` (Final CTA + footer). Section-by-section: `final-section-01-navbar-hero.png` … `final-section-12-footer.png` (12 shots, retakes at verified scroll positions after the first run's smooth-scroll mispositioning), `final-section-top/pillars/components/integrations/how-it-works/product-demo/evaluate/documentation/cta-footer/footer.png`, `final-section-mobile-how-it-works/product-demo/cta-footer/hero/pillars.png`, `final-section-tablet-pillars/how-it-works.png`. The three audit-fix screenshots were re-shot after the fixes and inspected: `final-section-product-demo.png` (corrected stage-01 text), `final-section-documentation.png` ("IN THE LOCAL REPOSITORY" badges), `final-section-pillars.png` + `final-section-03-pillars.png` (aqua-dim badge). Before-shots kept in `/tmp` only.
- **Files changed in Step 8 (9 source files):** `src/lib/content.ts` (automaticLine rewrite; stage-01 copy qualification), `src/components/landing/ProductDemo.tsx` (caption + callout em dashes), `src/app/layout.tsx` (title + OG title, em dash → middot), `src/components/landing/Hero.tsx` (primary CTA arrow removed), `src/components/landing/FinalCta.tsx` (primary CTA arrow removed), `src/lib/globeFocus.ts` (caption threshold 0.75 → 0.65 + comment), `src/components/landing/Documentation.tsx` (badges "In the local repository" + header comment), `src/components/landing/Pillars.tsx` (RUN & EVALUATE badge tone aqua-dim + comment), `src/components/ui/Badge.tsx` (new `aqua-dim` tone). Docs: `docs/design/AGENSTRUCT_LANDING_PAGE_FINAL_QA.md` (new), `docs/design/AGENSTRUCT_30_TELLS_WEBSITE_AUDIT.md` (final tally + table), this file (Step 8 entry + header).
- **Remaining limitations (honest list):** (1) Tell 27 PARTIAL — full-brightness aqua is concentrated in ProductDemo (~7 elements: active tracker node + label, rail fill, selected trace event, diff-addition line, "Improved", narrative chip, run command) and EvaluationProof (all four delta values); deliberately left — the elements are active-state/data semantics, and dimming them would cost contrast. (2) Tell 18 PARTIAL — demo stages 01–03, 05–06 remain hand-built re-enactments (labelled illustrative); one real screenshot was the plan's ask and is done. (3) Tell 29 PARTIAL — License / Contributing / Security / Contact links still gated on the repository becoming public (repo NOT public; no `.git` under the project); Documentation badges now honestly say "In the local repository". (4) Tell 10 PARTIAL, deliberate — Inter stays the body font (plan §3 readability decision). (5) The desktop demo image is tall (1790px, renders ~985px at 1440), so the Trace Explorer sits below the fold; the mock trace has only 4 events (no `model_request`/`model_response`/`tool_check`), so the timeline is shorter than the scripted 7-event sequence. (6) SwiftShader-only rendering in this environment — the globe renders flatter than on a real GPU; no physical-keyboard test was possible (keyboard activation verified via CDP key dispatch with trusted-event logging). (7) The hero primary CTA still links to `#get-started` (scrolls to the Final CTA) rather than `/studio/build` — pre-existing (flagged in the Dec 9 audit), out of Step 8 scope; the Final CTA button goes to the real studio. (8) Navbar/footer do not link How It Works (`#how-it-works` exists, unlinked) — cosmetic, pre-existing.
- **Verification notes / methodology caveats (not hidden):** the first How It Works run (7a) was discarded — it silently attached to a sibling agent's Chrome because debug ports 9334/9335 were taken (diagnosed via monkey-patched `scrollTo` logging foreign CDP scroll calls); all reported numbers come from re-runs on owned Chromes (unique ports, dedicated `--user-data-dir`, pid-ownership checks). The first section-screenshot run mispositioned several shots under CSS smooth scroll + SwiftShader (~3.5 fps); retaken with `scrollBehavior: auto` + scroll-settle polling at verified offsets (product 901, components 2929, integrations 4150, how-it-works 5512, demo 6497, evaluate 11206, documentation 12047, get-started 12911, page height 13989). One contrast probe initially misread aqua-dim as 15.57 by ignoring alpha; 6.06 is the correct composited value. One scripted-label probe initially read false because the label is CSS-uppercased — confirmed via `textContent`. CDP `rawKeyDown` without `nativeVirtualKeyCode` did not activate buttons in headless — harness artefact, not a page defect; the proper `keyDown` variant is verified.
- **Landing Page Redesign — ALL STEPS 1–8 COMPLETE.** No further redesign step is planned. Next product decision (Integrate/BYOA vs GitHub push first) remains the user's open call; see "Suggested next milestone" below.

### Final Hero CTA Hotfix + Project Workspace Guide (2026-12-10) — DONE

- **Hero CTA hotfix — resolves Step 8 remaining limitation (7).** The final QA report recorded that the Hero's **Start Building** button still linked to `#get-started` (scrolling to the Final CTA) while the approved button specification (redesign plan §4: "All three go to `/studio/build`") requires the primary Hero CTA to navigate directly to `/studio/build`. One-line change in `src/components/landing/Hero.tsx:199`: `href="#get-started"` → `href="/studio/build"`. Label, styling, dimensions, positioning, responsive behaviour, and accessibility attributes unchanged; no arrow or decorative icon added; the secondary **Explore the platform** link (`href="#product"`, `ArrowDown`) unchanged; no other landing component or Studio functionality touched.
- **Verification (production build, headless Chromium, script `/tmp/hotfix-verify/verify-cta.cjs`): 18/18 checks passed** — desktop 1440×900 + mobile 390×844: CTA `href` is `/studio/build`, visible (155×52px both viewports), clicking it navigates to `/studio/build` and the destination loads, secondary link still `#product`, zero console/page/request errors; routes `/`, `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200. `npx tsc --noEmit` PASS (exit 0); `npm run lint` PASS (clean); `npm run build` PASS — `/` **119 kB / 233 kB First Load JS, unchanged** from Step 7/8. Python tests re-run in the same pass: **189 passed, 1 warning, 26.48 s** (`.venv/bin/python -m pytest tests/ -q`). Production server restarted by PID on the new build (`:3100` returns 200); core `:8000` still running (`/api/providers/status` 200).
- **Known leftover (not fixed — out of the hotfix's scope):** the navbar "Get Started" button (`Navbar.tsx:89` desktop, `:141` mobile menu) still links to `#get-started`. The anchor still works (the Final CTA section carries `id="get-started"`), so nothing is broken, but the same plan-§4 inconsistency is now two-thirds fixed (Hero + Final CTA go to `/studio/build`; navbar does not). Needs a one-line decision, recorded in `docs/PROJECT_WORKSPACE_GUIDE.md` §8.5 and in the QA addendum — not silently fixed here, because the hotfix brief scoped the change to `Hero.tsx` only.
- **Files changed (hotfix):** `src/components/landing/Hero.tsx` only (one `href`). Docs: this file (header + this entry), `docs/design/AGENSTRUCT_LANDING_PAGE_FINAL_QA.md` (addendum recording the fix and the final test results; previously recorded limitations preserved, not deleted).
- **Project workspace guide (new):** `docs/PROJECT_WORKSPACE_GUIDE.md` (1,194 lines) — a comprehensive guide produced from a live inspection of the actual workspace on 2026-12-10: project overview, verified workspace roots and full directory tree, file-by-file inventory of all **232 project-owned files** (197 in `agenstruct/` + 35 in `proactivity/harnesslab/`, counting rules stated; generated/dependency content excluded), system architecture with an end-to-end flow diagram, feature implementation status by pillar (BUILD / INTEGRATE / RUN & EVALUATE) with Implemented/Partially/Prototype/Planned/Not-found classifications verified against code, important files and entry points, development/setup instructions with commands marked tested vs inferred, honest completeness assessment, prioritized roadmap (no dates), and a new-contributor onboarding guide. Inventories were gathered by three parallel inspection passes (Python core, frontend, docs/assets) plus direct verification by the author (pytest 189 passed; route counts re-checked by grep — 36 API route decorators in `server.py`, not 39 as an earlier inventory counted; lint rules 20 in code vs 17 in earlier records; `/studio` returns 404; five stock `create-next-app` SVGs unused; `BottomPanel.tsx` stale "compilation is a later milestone" comment; `harnesslab/README.md` structure section stale). The guide records every discrepancy it found in its §8.5 rather than silently resolving it. No product code changed for the guide; no dependencies installed; no GitHub push.
- **Stop condition met:** hotfix verified, workspace guide complete, this file and the final QA document updated, all feasible checks run. No further redesign, refactor, or roadmap feature started.

### Globe focus-transformation + six-stage demo (2026-12-09) — DONE

- **Ratel correction (read this first):** the redesign brief said
  there was no interactive glasses moment on ratel.sh. That was
  WRONG. The user sent a screen recording (27.9 s) proving the
  badger gains round orange-framed goggles during the intro
  (~1–2 s in, glitch/blur transition, paw reaching up) and keeps
  them in every settled frame after. Frames were extracted with
  ffmpeg and inspected: the settled hero does show the goggles,
  the backdrop transitions from dense chaotic terminal-log text
  to a clean dark-green background with drifting dot/square
  particles, and scrolling lights the How-it-works step icons in
  sequence. The "gaining visibility" beat is genuine and is the
  emotional core of Ratel's hero. The user's later direction
  still stands: NO mascot/monkey — the globe stays the anchor.
  The beat was TRANSLATED, not copied: the globe's
  focus-transformation works like the glasses moment — the hero
  visual itself gains focus/clarity in the first viewport,
  during the intro and as you scroll (chaotic disconnected
  signals → organised network = putting on the glasses = gaining
  visibility over agent behaviour).
- **Focus transformation** (`src/lib/globeFocus.ts`, new; shared
  mutable `globeFocus = { intro, scroll, smooth }` — no React
  state, the R3F loop reads it per frame; target
  `f = clamp(intro + 0.3 * scroll, 0, 1)`; `FOCUS_INTRO_TARGET =
  0.7`, `FOCUS_SCROLL_SHARE = 0.3`). GSAP intro tween 0 → 0.7
  over 2.4 s, delay 0.35 s, `power2.inOut` (the glasses beat, ~2 s
  like Ratel's goggles); ScrollTrigger scrub on the hero
  (`top top` → `bottom top`) adds the last 0.3 as the hero exits
  and reverses when scrolling back up (the replay); `smooth` is
  frame-rate-independent lerp (`k = 1 - exp(-delta * 6)`) written
  only by `FocusDriver` inside the Canvas. Reduced motion renders
  the organised final state immediately. Debug handle
  `window.__agenstructGlobeFocus` (used by the verification
  script to force states).
- **Scene mapping** (rewritten `HarnessOrbit.tsx`): node world
  positions NEVER move (labels stay correct). Focus reads through
  light/opacity/scale/ring inclination only: core
  emissiveIntensity 0.12→0.45, scale 0.94→1.0, point light
  6→28; halo 0.02→0.05; lattice opacity 0.15→0.35, rotation speed
  0.35→0.08 rad/s with chaotic wobble at low focus; rings lerp
  from chaotic inclinations to their designed ones; particle
  field scale 1.3→1.0, speed 0.25→0.05, opacity 0.8→0.55; shards
  opacity 0.24→0.13, tumble 2.2→1; spokes (plain `THREE.Line`)
  light one by one (`opacity = clamp01(f*6 - i) * 0.45`); ring
  links fade in once spokes are mostly lit; energy pulses
  invisible until focused (`0.95 * f`); node emissive 0.5→1.4,
  halo 0.05→0.14, scale 0.85→1.0. **FocusRing** (aperture/lens
  beat): torus radius 1.35, scale 2.6→1.0, opacity
  `sin(f*π)*0.5` (brightest mid-transition), camera-facing outside
  the tilting rig. A mono caption + progress hairline under the
  scene (desktop only) narrates the state — "Scattered signals —
  no harness yet" / "Coming into focus — components connecting" /
  "In focus — one harness, six components" — driven by a rAF loop
  reading the shared focus value (direct DOM writes, no React
  state). JSX defaults remain the organised-state values, so the
  first frame is correct even before the drivers run.
- **Six-stage demo** (`ProductDemo.tsx`, new; `id="demo"`, placed
  after HowItWorks, before EvaluationProof): "From real runs to
  better harnesses." — one running example throughout, the real
  support-agent harness and order #4821. Stages: 01 Design (SVG
  hub-spoke diagram, hub + six components), 02 Build (real
  12-file generated-package layout + harness.yaml fragment with
  real spec values + the real run command), 03 Run (six events
  with the real runtime event types), 04 Inspect (clickable trace
  events; the v1 refund run where `issue_refund` went through
  without approval and the case FAILED — detail panel shows the
  real event JSON), 05 Improve (one-field guardrail diff:
  `needs_approval: []` → `[issue_refund]`), 06 Compare (3-case
  table, v1 2 of 3 → v2 3 of 3, one Improved, two Unchanged, with
  the small-sample note and a link to the real Evaluation
  Studio). Ratel mechanics translated: vertical trace rail with a
  GSAP scrub fill + square nodes lighting per stage, a narrative
  chip following the one example (text changes per stage), a
  sticky stage tracker (desktop rail column; mobile sticky
  horizontal chips under the nav) that highlights the current
  stage and anchor-jumps on click, per-stage ScrollTrigger
  activation (`top 55%` → `bottom 55%`). Honesty (PRD §0.3/§5.20):
  the header says "Scripted walkthrough — illustrative example,
  not measured results"; the JSON details contain no invented
  cost/token numbers; the pass-rate line is arithmetic on the
  three scripted cases; cost/latency "not measured in this
  walkthrough".
- **Verification (production build, headless Chromium +
  Playwright, SwiftShader WebGL):** `npx tsc --noEmit` PASS,
  `npm run lint` PASS, `npm run build` PASS (`/` 114 kB / 228 kB
  First Load JS — up from 109/223 kB; studio routes unchanged).
  Browser script `/tmp/shot/verify-focus-demo.cjs` — **ALL 38
  CHECKS PASSED**: intro tween reaches 0.7 on its own; forced
  early state (smooth 0, caption "Scattered signals") vs
  organised state (smooth 1, caption "In focus"); all six hero
  labels on desktop + mobile; no horizontal overflow (1440/1440,
  390/390); all six demo stages present; honesty label, chip,
  guardrail diff, compare table present; chip follows scroll to
  Inspect; trace click shows the tool_check detail; tracker click
  jumps to Compare; routes `/studio/build`, `/studio/run`,
  `/studio/evaluate`, `/studio/replay/run/f3d84a54eb4c` all load;
  no console errors, no failed requests; reduced motion shows the
  final caption with canvas + headline visible; WebGL fallback
  renders all six labels with no canvas and no page errors.
  Screenshots inspected by hand:
  `docs/design/redesign-preview/globe-focus-hero-desktop.png`
  (organised), `globe-focus-early-desktop.png` (scattered),
  `demo-desktop.png` (header + tracker + Design),
  `demo-inspect-desktop.png` (Inspect stage, bonus),
  `demo-mobile.png`, `globe-focus-hero-mobile.png`.
- **Real bugs found by verification and fixed (all re-verified):**
  1. **Caption went stale when focus was forced** — the caption
     was updated only from the intro tween's and scrub's
     `onUpdate`, so forcing the debug handle left the caption
     saying "Coming into focus" at f=1. The caption is now driven
     by its own rAF loop reading the shared focus value, so it is
     always consistent with the rendered scene.
  2. **Demo stages clipped on mobile (522px in a 390px
     viewport)** — the demo grid had no base `grid-cols-1`, so
     its implicit `auto` column sized to the Compare table's
     520px min-width; the page's `overflow-x: clip` hid the
     overflow, so `documentElement.scrollWidth` still read 390
     and the first overflow check passed while content was
     visibly cut. Fixed with explicit `grid-cols-1` on all three
     demo grids; the verification script now also checks
     `body.scrollWidth` and every `#demo` element's bounding
     rect (excluding the intentionally scrollable tracker nav and
     the Compare table's `overflow-x-auto` wrapper).
  3. **"support-agent" hub label overflowed its circle** in the
     Design diagram (SVG text at fontSize 10 in a 340-unit
     viewBox rendered ~150px in a ~120px circle). Circle r 26→30,
     text 10→8.
  4. **Element screenshots of the demo were disjointed** — sticky
     tracker/nav paint at their stuck position and `Reveal`
     headers stay invisible when the section top never enters
     the viewport, so element captures showed an empty header
     band and the sticky column floating mid-section. The
     deliverable shots are viewport shots now (scroll the header
     just below the nav); a screenshot artefact, not a page bug.
- **Dependencies added:** none. None removed.
- **Limitations (this milestone):** the early/scattered state is
  transient by design (2.4 s intro) — the screenshot forces it
  via the debug handle; the FocusRing reads as a subtle halo in
  SwiftShader (brighter on a real GPU); the mobile hero still
  stacks the globe below the text (the mobile hero shot scrolls
  the scene into view); the demo's stage activation uses
  ScrollTrigger `onToggle` on 55% viewport bands, so very fast
  scrolling can skip the chip's intermediate text; the Compare
  table on mobile is a horizontally scrolling container
  (min-w 520px, same pattern as EvaluationProof).

### Landing-page redesign (2026-12-09) — DONE

- **Art direction: "The harness, in section"** — an engineering
  drawing come alive. Left-aligned asymmetric layouts, open
  compositions (hairlines, tables, rows, sticky columns), one
  pink moment per viewport maximum; the hero is the one special
  moment. Design plan:
  `docs/design/AGENSTRUCT_VISUAL_REDESIGN_PLAN.md` (12 sections);
  PDF analysis:
  `docs/design/WEBSITE_DESIGN_SKILLS_PDF_ANALYSIS.md` (8 pages,
  all 9 recommended skills checked against their repos — none
  installed; GSAP adopted per brief, Framer Motion kept for small
  interactions, ThreeUI/Meng To not installed, bespoke hero).
  References preserved in `docs/reference/website-redesign/`
  (original visual reference, Website Skills PDF, landing/Build/
  Evaluation before-screenshots + README).
- **Typography:** Space Grotesk Variable (display) + Inter Variable
  (body), self-hosted via `@fontsource-variable/*` — bundled woff2,
  no runtime fetch, builds work offline (verified: H1 computed
  family is Space Grotesk Variable, body is Inter Variable, both
  fonts report `loaded` in the browser). Mono remains the system
  stack. Colour tokens unchanged (Aqua Jade `#74FFED`, Midnight
  Abyss `#171F44`, Baby Pink `#FF81D1`, Deep Background `#0B1020`,
  Primary Text `#F4F7FF`); no purple gradients anywhere.
- **Hero (split 100svh):** editorial type left (~40%), the 3D
  machine right (~60%, full height). Headline kept ("Build the
  Harness. Own the Intelligence."), rectangular pink primary CTA
  ("Start Building" → `/studio/build`) + text-link secondary
  ("Explore the platform" → `#product`), hairline fact row.
  Floating cards removed. `Button` gained an opt-in
  `shape="rect"` prop; the default pill shape is unchanged so the
  9 studio call sites are unaffected.
- **3D "harness machine"** (`HarnessOrbit.tsx` rewritten):
  emissive core (emissiveIntensity 0.45 — 0.7 rendered as a flat
  mint disc in headless Chromium) + counter-rotating icosahedron
  lattice (opacity 0.35) + halo shell, two tilted orbit rings,
  six nodes at the existing `content.ts` positions, energy pulses
  travelling the spokes (~2.4 s trip, pink on the Verification
  spoke), five translucent drifting shards, deterministic
  420-point particle field. Pointer tilt applies to the decorative
  rig only (nodes/spokes/core fixed, so DOM labels stay correct —
  verified: labels do not move under pointer movement). Camera
  z: 7.2 desktop / 8.8 tablet / 10.0 mobile (10.0, not 11.2:
  11.2 shrank the machine to a diagram in a big box on mobile;
  all six labels verified inside the canvas at 10.0). The 2D
  fallback was triggered for real (WebGL disabled launch) and
  renders the same composition with all six labels, no canvas, no
  page errors.
- **Sections, all reworked (landing only; studios untouched):**
  Pillars keep asymmetric treatment (BUILD panel rounded-3xl,
  stacked panels rounded-2xl) with distinct statuses; Components
  is now sticky-left + six open rows from the real Python
  registry (scopes included, Runtime Verification marked PLANNED
  with an explicit "no primitive exists yet" note — the stale
  "ships in the next milestone" copy is gone); Integrations is an
  open table + L1/L2/L3 legend (honest implemented vs planned);
  How It Works is sticky-left + seven scrolling steps (Design →
  Configure → Build → Run → Evaluate → Replay → Compare) with a
  GSAP scrub progress hairline (CSS sticky, NOT a ScrollTrigger
  pin — avoids pin-spacing layout shifts); EvaluationProof is an
  open table with the PRD §5.20 illustrative figures still
  labelled illustrative + a replay-evidence line; Documentation
  is open rows; Final CTA's primary action is now a real
  destination ("Open Build Studio" → `/studio/build` — the old
  scroll-to-top behaviour and stale "studio is not live yet"
  copy are gone).
- **Motion:** GSAP + ScrollTrigger for the hero entrance word
  stagger and scroll choreography (hero scrub scale 1.03,
  yPercent 4 — capped at 1.03 because 1.06 clipped the edge
  labels mid-scroll) and the How It Works step reveals;
  Framer Motion for small UI interactions. `prefers-reduced-motion`
  renders final states (verified: H1 opacity 1 with reduced
  motion). 3D lazy-loaded, pauses off-screen via
  IntersectionObserver (`frameloop` never/demand/always).
- **Verification (production build, headless Chromium +
  Playwright, SwiftShader WebGL):** `npx tsc --noEmit` PASS,
  `npm run lint` PASS, `npm run build` PASS (`/` 109 kB / 223 kB
  First Load JS — up from 64.4/177 kB, GSAP + fonts + larger
  hero; studio routes unchanged in size). Browser script
  `/tmp/shot/verify-redesign.cjs` — ALL CHECKS PASSED:
  WebGL canvas present (desktop 746×900, mobile 390×440), all
  six hero labels present and inside the canvas on both sizes,
  no horizontal overflow (1440/1440, 390/390), labels stable
  under pointer tilt, no console errors, no failed requests,
  fonts loaded, reduced-motion headline visible, routes
  `/studio/build`, `/studio/run`, `/studio/evaluate`,
  `/studio/replay/run/f3d84a54eb4c` all load with no console
  errors. Screenshots inspected by hand:
  `docs/design/redesign-preview/landing-hero-desktop.png`,
  `landing-desktop.png`, `landing-mobile.png`,
  `landing-hero-mobile.png`, `landing-hero-reduced-motion.png`,
  `landing-hero-webgl-fallback.png`, plus scrolled viewport shots
  `landing-scrolled-pillars.png` and `landing-final-cta.png`.
  The navbar appearing mid-page in the fullPage screenshots is a
  known fullPage-stitching artefact (fixed elements) — the
  scrolled viewport shot proves the navbar pins at top=0.
  **Impeccable-style slop review** (68 patterns at
  impeccable.style/slop, fetched 2026-12-09): no hits requiring
  fixes. Two deliberate, documented deviations: mono eyebrow
  above headings (the section system) and a single radial glow
  on the Final CTA panel (one restrained moment). Em dashes:
  ~6 across the whole page, one per section at most — noted,
  not excessive.
- **Dependencies added:** `gsap@3.15.1`,
  `@fontsource-variable/space-grotesk`,
  `@fontsource-variable/inter`. None removed. No skill installs.
- **Limitations (redesign):** `/` First Load JS grew to 223 kB;
  the EvaluationProof table on mobile is a horizontally scrolling
  container (min-w 560px) so the right columns are cut until
  scrolled — pre-existing pattern, unchanged; the mobile hero
  shows text first and the 3D below the fold (stacked layout);
  SwiftShader renders the core flatter than a real GPU would —
  no live-browser pass yet; `pkill -f "next start"` matches the
  exec shell's own command line and SIGTERMs it — use PID-based
  kills only for server restarts.

### Milestone 5B-2 — Harness A/B Comparison (2026-12-09) — DONE

- **Comparison is evidence analysis, never re-execution.** Picking
  two persisted evaluation records computes a deterministic
  comparison from what was already recorded. Creating a comparison
  never executes either harness, never calls a model provider,
  never executes a tool, never starts a subprocess, never rebuilds
  a harness, and never modifies any evaluation record, trace,
  dataset or spec. Proven in the test suite
  (`tests/test_comparisons.py` monkeypatches `subprocess.Popen`
  to raise; creation still succeeds) and in the browser run
  (sha256 of every evaluation record + trace file identical
  before and after creating comparisons).
- **Compare tab in the Evaluation Studio** (`/studio/evaluate`,
  alongside Overview / Datasets / Evaluations / Results). Two
  clearly separated Baseline / Candidate selectors, each showing
  the evaluation's harness name, package, spec fingerprint,
  exporter version, dataset name + version + fingerprint, mode,
  model, status and timestamp — readable labels, never long
  hashes alone. Compatibility feedback appears before creation;
  the Create button is disabled with the reason when a mandatory
  check fails. Results show the baseline/candidate identity
  header, completeness + mode badges, outcome / pass-rate / cost
  / latency / token metric cards, a "How to read this" notes
  panel, a per-case table (filters All / Improved / Regressed /
  Unchanged / Incomparable + search), and a case inspector with
  both sides' recorded evidence side by side. Comparison history
  lists persisted comparisons; selecting one restores its
  immutable stored results with no recreation. Empty history is
  honest ("No comparisons yet"). Core offline disables
  comparison and explains how to start it
  (`harnesslab serve`).
- **Compatibility is server-side authoritative** (`comparisons.py`,
  `check_compatibility`); the frontend previews the same checks
  but the core decides. Dataset identity: same dataset ID,
  version, fingerprint AND exact recorded case snapshot
  (canonical, order-sensitive) — any mismatch refuses with the
  field that differs. Harness identity: spec fingerprint +
  exporter version must differ as a pair; identical builds are
  refused, an exporter-only difference is allowed with a visible
  warning. Execution mode must match (live vs mock vs dry-run
  never mixed); live additionally requires the same model, while
  mock/dry-run model differences are allowed with a warning
  (mock outputs embed the model name; dry-run costs are
  model-priced). Non-terminal evaluations (queued/running) are
  refused; partial/failed/cancelled/timed-out evaluations compare
  on the available evidence and are marked incomplete. Zero
  cases with a comparable outcome on both sides refuses with an
  explanation.
- **Per-case classification** pairs cases by stable identity =
  case name (EvalCase contract), never by array position, built
  against the exact recorded dataset snapshot. Failed→Passed =
  Improved; Passed→Failed = Regressed; Passed→Passed and
  Failed→Failed = Unchanged; missing result, error status or any
  evidence whose semantics don't support a fair outcome
  comparison = Incomparable with a human-readable reason. An
  error is never classified as a failure. Per-case evidence
  carries both sides' status, output, duration, cost, tokens,
  trace id and failures; missing values stay missing, never
  zero.
- **Aggregate metrics from recorded evidence only.** Pass rates
  use only cases with a genuinely comparable pass/fail outcome
  on both sides, denominator always shown; pass-rate delta in
  percentage points. Cost and latency deltas use the same paired
  subset on both sides (`Delta = Candidate − Baseline`,
  negative = candidate used less); cost labelled estimated where
  applicable, never billed; latency is median-based. Tokens only
  where actual recorded values exist on both sides. Missing
  metrics render `Unavailable`, never zero. No statistical
  significance, confidence, reliability score or universal
  winner anywhere — no "Candidate wins" badge; neutral language
  only ("More cases passed", "Estimated cost decreased").
  Below 30 comparable pass/fail cases the record carries the
  visible warning: "Small sample — treat outcome differences as
  directional evidence, not a statistically established
  improvement." Mode notes are explicit: mock is a plumbing /
  integration check, not a model-quality benchmark; dry-run is
  structural and estimate-only; live runs can vary between
  repeats.
- **Immutable comparison records** in
  `~/.agenstruct/comparisons/<comparison_id>/record.json`
  (env override `AGENSTRUCT_COMPARISONS_DIR`), server-generated
  ids `cmp_<12 hex>`, strict id validation, path-traversal
  protection, atomic writes, tolerance for corrupt individual
  records, durable history across restarts, no database. A
  record embeds the full comparison (identity, warnings, notes,
  per-case results, aggregates, sample counts) so it renders
  later without recomputing from changed external state. Trace
  files are referenced, never duplicated or rewritten.
- **New API endpoints (additive, `server.py`).**
  `POST /api/comparisons` (201, `{"comparison": record}`; 404
  unknown evaluation, 422 invalid id / incompatible with the
  checks in the error detail), `POST /api/comparisons/preview`
  (200, `{compatible, checks, warnings, metrics}` — no
  persistence), `GET /api/comparisons` (summaries, most recent
  first), `GET /api/comparisons/{comparison_id}` (full record,
  404 unknown). No provider keys, unredacted prompts or secrets
  are exposed. The frontend never calculates its own canonical
  metrics — `src/lib/compare/{types,api}.ts` only formats what
  the core returns.
- **Replay integration reuses 5B-1 read-only replay.** Each side
  of a case inspector links separately to its own recorded case
  trace (`/studio/replay/evaluation/{evalId}/{traceId}`); the
  two traces are never merged, and a side without a trace says
  so.
- **Verification (2026-12-09).** Python 189/189 (149 pre-existing
  + 40 new in `tests/test_comparisons.py`: classification,
  pairing by name, aggregate/pairing rules, zero-vs-unavailable,
  compatibility matrix, persistence, API errors, no-subprocess
  proof, determinism). Browser 48/48 desktop + 9/9 mobile
  (headless Chromium, production build, temp data dirs):
  genuine records seeded through the real core flow (example
  spec → export preview → dataset with three needle cases →
  mock evals of two builds differing only in model, plus
  dry-run, same-harness and dataset-v2 pairs) — the comparison
  showed 1 improved / 1 regressed / 1 unchanged with correct
  signs, units and small-sample + mock notes; incompatible
  dataset-version, mode and same-harness pairs blocked with
  reasons; dry-run pair labelled estimates-only; baseline and
  candidate replay links opened the correct separate traces;
  comparison survived page reload and a backend restart;
  Build/Run/Evaluate/Replay routes still work; mobile 390×844
  no overflow; no console errors or broken requests. One
  script-side fix during the run (an aborted Next.js RSC
  prefetch is navigation noise, not a broken request). No live
  provider comparison was run (no provider key); the
  Incomparable rendering for missing/error results is covered
  by the Python tests — the seeded mock runs completed too fast
  for a genuine partial evaluation (a 1 s timeout still
  completed), so no genuine incomparable case was produced in
  the browser run.
- The landing pillar status is now "Replay live · Comparison
  live"; the README records comparison as done, with the SDK and
  framework adapters as the remaining later work.

### Milestone 5B-1 — Deterministic Trace Replay & Playback Engine (2026-12-09) — DONE

- **Replay is read-only recorded-event playback, never re-execution.**
  Selecting a previous run or evaluation case loads its stored
  JSONL trace, validates it, and plays back the recorded events
  with a deterministic clock. Replay never makes a model provider
  call, never executes a tool, never re-runs the agent runtime,
  never starts a subprocess, and never modifies the stored trace.
  Every replay page carries a persistent badge +
  pink strip: `REPLAY MODE · READ ONLY · NO PROVIDER CALLS`. If an
  operation was never recorded, it shows as unavailable — never
  invented. No claim is made of complete deterministic
  reconstruction of internal reasoning or hidden state.
- **Two replay routes** (Next.js App Router, dynamic, client
  components rendering `ReplayShell`): `/studio/replay/run/[runId]`
  and `/studio/replay/evaluation/[evalId]/[traceId]`. Both share
  the same shell: sticky header (identity grid + replay badge +
  back-navigation to the originating studio), execution timeline,
  playback controls, event inspector, execution-context summary,
  and a raw-JSONL view with the trace sha256 + byte-exact
  download. Status colours: Aqua Jade success, Baby Pink
  failure/blocked, Amber warning/retry, Neutral informational.
- **Entry points preserve identity, never merge traces.** Run
  Studio (`TraceExplorer.tsx`): a `Replay Execution` link next to
  Download JSONL, enabled only when a trace is loaded (otherwise
  a disabled span explaining why), carrying run id, harness
  fingerprint, mode and status. Evaluation Studio
  (`EvaluationResults.tsx` CaseInspector): a `Replay Case
  Execution` link under the case's associated trace, carrying
  evaluation id, case id, harness fingerprint, dataset id +
  fingerprint, mode and trace reference — a case trace is always
  one case's trace, never a merged whole-evaluation execution.
  Completed, failed, cancelled and timed-out runs are all
  replayable when a trace exists; a run with no trace explains
  why replay is unavailable.
- **Playback engine (`src/lib/replay/playback.ts`, `usePlayback`).**
  State model Idle / Playing / Paused / Completed / Error. A
  drift-free `requestAnimationFrame` clock recomputed from a
  `performance.now()` anchor each frame; the single source of
  truth is `position` (event index, -1 = before start) and the
  inspector always shows `events[position]`. Play, pause, previous
  / next event, restart, jump to beginning/end, seek/scrub (pauses
  while scrubbing), speeds 0.5× / 1× / 2× / 4×. Position never
  moves backwards during playback; playback stops automatically
  at the final event. Play is disabled when timing is unavailable
  or there are no events (step controls still work).
- **Timestamp handling (PRD §5.19).** Numeric `t` first, else a
  parseable ISO `ts`; an event with neither keeps its stored
  order with `_offset_ms: null` and the UI states original timing
  is unavailable — timestamps are never invented. Events are
  stably sorted by timestamp (ties keep stored order); adjacent
  inversions are counted and flagged (`out_of_order`,
  `reordered`). Identical timestamps play in stored order; a step
  to a null-offset event uses the nearest preceding timed event's
  offset. The stored trace is never rewritten for display.
- **Trace validation & integrity (Python core, `replay.py`).**
  Pure module, no I/O, no execution: `validate_trace_text` /
  `build_replay_trace` parse each non-blank JSONL line; invalid
  JSON, non-object lines and lines missing an `event` type are
  reported as invalid lines (line number + raw text + reason),
  excluded, and the replay is flagged incomplete — valid events
  still play. Outputs: sha256 of the exact stored bytes,
  `total_lines`, `missing_timestamps`, `out_of_order`,
  `timing_available`, `duration_ms`, `warnings` (empty trace /
  incomplete / missing timestamps / out-of-order). Input is never
  mutated; raw text is returned untouched. The frontend shows the
  sha256, the warning list with invalid-line detail, and an empty
  state for an empty trace (play disabled).
- **New read-only API endpoints (additive, `server.py`).**
  `GET /api/replay/run/{run_id}` (run identity: run id, harness
  name, package, spec hash, exporter version, mode, status,
  created/finished + validated trace; 404 unknown run or no
  trace) and `GET /api/replay/evaluation/{eval_id}/trace/{trace_id}`
  (evaluation identity: evaluation id, case name/status, harness /
  package / spec / exporter, dataset id/name/fingerprint/version,
  mode, model, status, timestamps + validated trace; 404 unknown
  evaluation/trace; the trace must belong to the evaluation).
  Both reuse the existing run/evaluation trace retrieval,
  redaction and path-confinement (strict trace-id regex); no
  second trace store, no competing trace format, no new persistent
  state. The frontend fetches only these endpoints (15 s timeout)
  and never calls a run/eval endpoint from a replay page.
- **No-provider-call guarantee, verified, not just asserted.**
  `tests/test_replay.py` includes a no-subprocess proof:
  `subprocess.Popen` monkeypatched to raise, the replay endpoints
  still return 200 and the runs dir gains no files. The browser
  verification hashes each trace before and after the full replay
  flow and asserts it is byte-for-byte unchanged. The replay
  endpoints only read stored files; there is no code path from a
  replay request to a provider, tool executor or subprocess.
- **Performance.** The timeline is windowed (max 150 rows around
  the playhead); the playback clock updates only the position/
  elapsed state, not the whole list; the payload is fetched once
  per page load; the inspector copies JSON with the internal
  `_line` / `_offset_ms` annotations stripped.
- **Summary is recorded evidence only** (`summarizeReplay`):
  total events, duration, model/tool calls, retries, blocked,
  input/output tokens, estimated cost, final status, mock label.
  A metric the trace does not carry renders "Unavailable", never
  zero; cost is an estimate, never a billed amount.
- **Verification found no product defects.** The five fixes made
  during the verification run were all in the verification script
  itself (stale-server restart, load-state waits, a 4×-speed race,
  an evaluation-history selector, the empty-trace Play label);
  no Python or frontend code changed after the implementation
  checks passed.
- The landing pillar status is now "Replay live · Comparison
  next"; the README records replay as done with SDK/framework
  adapters and comparison as later work.

### Milestone 5A — Evaluation Studio, Datasets & Evaluation Engine (2026-12-09) — DONE

- **Evaluation Studio at `/studio/evaluate`** (Next.js App Router):
  four tabs, no Replay or A/B (Milestone 5B). Overview (stats from
  actual persisted records only — dataset/run counts, latest
  evaluation, recent failures, latest build), Datasets (library +
  editor), Evaluations (setup + history), Results (metric cards,
  status distribution, searchable per-case table, failed-case list,
  case inspector). Top bar carries the build badge, core-status pill
  and links to Build/Run Studios; the three studios link to each
  other. The landing pillar status is now "Evaluation Studio live ·
  Replay & comparison next".
- **Datasets are a core-owned store, never a second frontend DB.**
  `~/.agenstruct/datasets/<dataset_id>/manifest.json` +
  `cases.jsonl` (env override `AGENSTRUCT_DATASETS_DIR`); atomic
  writes, server-generated `dataset_<12 hex>` ids, strict id regex
  on every read (path traversal rejected), version + sha256
  fingerprint of the canonical case list (order matters). Cases are
  the real `EvalCase` contract (`name` is the id, `prompt`,
  `must_contain`, `must_not_contain`, `max_cost_usd`) — no invented
  fields. The editor is a structured case table (chip editors for
  the assertion lists) plus a JSONL import/export tab; import
  validates every line, reports per-line errors, rejects duplicate
  names (in the file and against the dataset), never silently drops
  a record, and returns an import summary. Save and import both
  bump the version and recompute the fingerprint.
- **Evaluation execution reuses the M4 subprocess architecture.**
  `evaluations.py` (`EvaluationManager`) rebuilds the generated
  package from the immutable built spec and runs its `eval --cases
  <file> --json` in a separate subprocess (fixed argv, env
  allowlist, per-run temp workdir, timeout default 300 s / cap
  600 s, process-group cancellation, max 2 concurrent, stdout/
  stderr capture, redaction). The server never executes generated
  code in its own process. At creation it re-checks the spec
  fingerprint + exporter version + dataset fingerprint (422 on
  mismatch). Modes: dry-run (cost-gate estimates only, never
  presented as a model-quality score), mock (real harness +
  evaluator with canned answers, $0, labelled mock), live (real
  provider via env keys, cost-acknowledgement checkbox, refused
  with the env var named when unconfigured).
- **External datasets reach the real evaluator additively.**
  `run_all_evals(harness, dry_run=False, cases=None)` — the
  optional `cases=` parameter overrides the spec's embedded evals
  without mutating the spec; the built HarnessSpec stays immutable.
  `EvalResult` is enriched with defaulted evidence fields
  (`status` passed/failed/error, `output`, `duration_ms`,
  `prompt_tokens`/`completion_tokens`/`total_tokens`, `trace_id`,
  `cost_estimated`) plus `to_dict()`; per-case exceptions become
  status "error" and the remaining cases still run; outputs are
  redacted. The generated package's `__main__.py` gained `eval
  --cases PATH --json` (one JSON object per completed case + a
  summary line). Fixed en route: the package template embedded the
  spec with `json.dumps`, whose `null` is a NameError in a `.py`
  file — any eval case without a cost cap broke the generated
  package on import; the template now emits a Python literal via
  `pprint.pformat`.
- **Evaluation records are immutable and version-pinned.**
  `~/.agenstruct/evaluations/<eval_id>/record.json` + per-case
  traces (env override `AGENSTRUCT_EVALUATIONS_DIR`; no index
  file — history is the directory listing). Every record carries
  eval id, harness fingerprint + exporter version, dataset id +
  fingerprint + version, mode, provider/model, start/end
  timestamps, aggregate metrics, per-case results, trace refs and
  final status, plus the exact redacted case snapshot it ran.
  Editing a dataset never rewrites a completed record (verified:
  a dry-run on dataset v2 still shows v2 after the dataset moved
  to v3). Metrics are computed from actual results only —
  unavailable duration/tokens stay null and render as "—", never
  zero; costs are labelled estimates when based on reported usage
  + list prices. Restart recovery marks queued/running records
  failed.
- **Two bugs found by browser verification and fixed in-milestone:**
  (1) CORS `allow_methods` was `["GET", "POST"]`, so the dataset
  editor's PUT save and the library's DELETE failed at the
  preflight with a bare "Failed to fetch" and no server-side error
  at all — now `["GET", "POST", "PUT", "DELETE"]`, with a
  preflight regression test. (2) A new evaluation record was
  created with `metrics={}` and only gained real metrics when the
  run finished; the studio renders the create response
  immediately, so `total_cost_usd` was `undefined` and the page
  crashed on `undefined.toFixed` — records now start with the
  zero-case aggregate from `compute_metrics([], None, mode)`, and
  the frontend's `formatUsd` is null-safe as defence in depth.
  Regression tests cover both.
- **Live updates are SSE with polling fallback** (`GET
  /api/evaluations/{id}/events`), reusing the M4 pattern; the
  selected record refreshes in place without clearing the case
  inspector's selection. When the core is offline, datasets,
  evaluations and provider checks are disabled with an explicit
  "start it with `harnesslab serve`" banner. No API key ever
  reaches the frontend, localStorage, traces or records.

### Milestone 4 — Run Studio, Execution Engine & Trace Explorer (2026-12-09) — DONE

- **Run Studio at `/studio/run`** (Next.js App Router): top bar
  (brand, selected harness + spec hash, core status pill, link back to
  Build Studio), left column (built-harness card, provider status,
  run history), center (execution config, live timeline, output),
  right column (event inspector + measured resources), bottom (trace
  explorer: structured list with type filter + search, raw JSONL view,
  download). Desktop-first grid, columns stack on mobile.
- **Executes the exact built package, never a draft.** The studio
  reads the persisted build record (`agenstruct.studio.build.v1`,
  written by the Build Studio on a successful build) and compares its
  `builtDraft` with the current draft payload — a changed draft marks
  the build outdated and Run is refused until rebuild. The server
  recomputes the spec fingerprint and exporter version at run
  creation (422 on mismatch), so a stale build cannot slip through.
- **Three execution modes, clearly separated:** Mock run (real gates,
  canned `[mock]` answer, $0, labelled mock everywhere), Live run
  (LiteLLM via env vars on the core service, cost acknowledgement
  checkbox required, warning shown), Dry-run evaluation (the
  generated package's `eval --dry-run`, no model calls, real per-case
  results). Live runs are refused with the required env var named
  when the provider is unconfigured; no key value is ever returned,
  logged, traced or stored.
- **Execution service (`src/harnesslab/runs.py`, new):** the generated
  package is rebuilt from the immutable built spec and executed in a
  **separate Python subprocess** (`python -m <pkg> run|eval`) with
  `PYTHONPATH=<pkg>/src` — never imported into the server process.
  No `shell=True`, fixed argv, env allowlist (PATH/HOME/provider keys
  only), per-run temp working directory (cleaned up), unique run IDs,
  timeout (default 120s, cap 600s), cancellation (process-group
  SIGTERM), max 2 concurrent runs (third queues), stdout/stderr
  capture with credential redaction, exit-code tracking. Subprocess
  execution is **not** a hardened sandbox — documented in code, docs
  and the Run Studio UI; the package runs with the developer's own
  filesystem/network access.
- **Provider status (`GET /api/providers/status`):** booleans only
  (`configured`/`supported` + env var names) for OpenAI / Anthropic /
  Google Gemini, by model prefix. The frontend names the env var a
  live run needs; it never sees a value.
- **Run API (`server.py`, additive):** `POST /api/runs` (202, returns
  run id), `GET /api/runs` (history), `GET /api/runs/{id}`,
  `GET /api/runs/{id}/events` (SSE — live status + output + trace
  events, closes on terminal status), `POST /api/runs/{id}/cancel`,
  `GET /api/runs/{id}/trace`, `GET /api/runs/{id}/trace/download`.
  History persists in `~/.agenstruct/traces/runs.json` (atomic write)
  and survives reloads/restarts; a run interrupted by a server
  restart is marked failed on load, never resurrected as running.
- **Trace instrumentation (`runtime.py`, additive):** every event now
  carries `id`, `run_id`, `t` (unix, kept) and `ts` (ISO). New
  observable events: `run_started`, `run_completed`, `run_failed`,
  `model_request`, `model_response` (with real `prompt_tokens` /
  `completion_tokens` / `total_tokens` / cost / duration). Blocked
  runs now return `trace_path` (they used to return None, so the
  evidence was unfindable) and log a `blocked` event for tool blocks
  too. Run ids gained a random suffix (two runs in the same second
  used to collide). `RunResult` gained `run_id`, token counts and
  `duration_ms` (all defaulted). Credential-like values in prompts,
  answers and errors are redacted before logging (`redact_text`).
  No event type is invented: context/memory operations are *not*
  logged because the runtime does not perform them — the explorer
  shows only what the runtime observed.
- **Trace persistence:** `~/.agenstruct/traces/<run_id>.jsonl`
  (overridable with `AGENSTRUCT_RUNS_DIR`, used by tests). The server
  merges every `traces/*.jsonl` the subprocess wrote (a fallback
  retry starts a second trace file) and sorts by timestamp. Dry-run
  evals write no runtime trace — the server records the eval
  command's real stdout as `eval_case` events, labelled as
  server-observed eval output.
- **Trace Explorer:** timeline with aqua/pink/amber/neutral states,
  click-to-inspect events with raw JSON + copy, measured resources
  only (tokens/cost/duration/retries; mock/blocked runs show
  "unavailable" for tokens, never zero), structured + raw JSONL
  views, type filter + search, JSONL download of the exact stored
  file. Failed/cancelled/timed-out runs keep their traces.
- **Frontend live updates:** SSE via EventSource while a run executes
  (deduped by event id), polling fallback every 1.5s when the stream
  errors; history refreshes on completion; the stored trace is
  fetched once the run is terminal. Build Studio top bar gained a
  Run Studio link; the landing page pillar statuses now read
  "Build Studio live" and "Run Studio live · Evaluation Studio next".
- **Tests:** `tests/test_runtime_trace.py` (7 tests: lifecycle events,
  event schema, blocked-run trace, cost-gate trace, unique run ids,
  redaction) and `tests/test_runs.py` (22 tests: mock + dry-run eval
  end to end through the real API/subprocess, provider booleans,
  fingerprint/version/mode/credential refusals, timeout, cancel,
  non-zero exit, redaction of a fake key in stored output, queue
  limit, restart recovery, eval-stdout parsing, trace summarising,
  SSE stream, deleted-runs-dir resilience). No test needs a real API key.

### Milestone 3 — Harness Compiler, Build & Python Export (2026-12-09) — DONE

- **The Build button works.** In `/studio/build`, Build validates the
  draft with the real Python core, then compiles it through the
  existing exporter into a modular Python package. Progress stages
  reflect actual operations (Validating → Compiling → Generating
  package → Verifying artifact → Build successful); nothing is marked
  successful before the exporter finishes.
- **Package builder (`src/harnesslab/package.py`, new):**
  `build_package(spec)` / `package_zip_bytes(build)` /
  `write_package(spec, out_dir)`, plus `harnesslab build <project>
  [--out DIR]` CLI. A valid spec produces 12 files for the
  support-agent example: `pyproject.toml`, `README.md`,
  `harness.yaml`, `src/<pkg>/{__init__,config,primitives,runtime,
  evals,lint,__main__}.py`, `policies/permissions.yaml`,
  `evaluations/test_cases.jsonl` (only when evals exist).
- **Independence, resolved honestly:** the legacy `export_harness`
  returns one `harness.py` whose first line is `from harnesslab
  import ...` — it depends on the unpublished scaffold package and
  drops evals, so it cannot be the package. `build_package` instead
  **vendors the real runtime** — `primitives.py`, `runtime.py`,
  `evals.py`, `lint.py` copied verbatim from the installed harnesslab
  sources at export time (provenance header prepended) — so the
  package imports nothing from `harnesslab` (asserted by test) and
  needs only declared deps (pydantic, litellm for live calls,
  pyyaml). `export_harness` is preserved unchanged for the
  `harnesslab export` CLI and its tests. No per-primitive modules
  (`context.py`, `memory.py`, …): the primitives live in the vendored
  runtime, and splitting them would duplicate logic into shims. No
  `verification.py`: no runtime-verification primitive exists yet.
- **Mock mode (new, `runtime.py`):** model `"mock"` or
  `HARNESSLAB_MOCK_MODEL=1` runs the real cost + guardrail gates and
  returns a canned `[mock]` answer for $0 with no key — a labelled
  offline smoke test, never presented as a live model run.
- **Export API (`server.py`, additive):** `POST /api/export/preview`
  (validate + build; returns manifest + every file's content; 200
  with `valid:false` + errors on refusal, same convention as
  `/api/validate`) and `POST /api/export/download` (same validation,
  then an in-memory zip; 422 with the error payload on refusal).
  Only Pydantic-valid specs with zero lint *errors* export; lint
  warnings are allowed and travel with the build. No disk writes on
  the server, no absolute paths exposed, no secrets in generated
  source (credentials stay env vars; README documents them).
  CORS now exposes `Content-Disposition` + `X-Export-*` headers —
  without this the browser hid the download filename and the studio
  fell back to `harness.zip` (found by M3 verification).
- **Studio Build experience:** top bar has a real pink Build button
  (Validate is now the aqua secondary — one pink pill per view) +
  build status pill (Built ✓ / Build outdated / Build failed). The
  Build Output tab shows stage stepper, metadata (package, exporter
  version, file count, size, spec hash, built-at), warnings, the
  clickable file manifest, Inspect source + Download Python Package +
  Rebuild. The download posts the *built* spec, so the zip always
  matches the inspected source. A failed build never replaces a
  previous success — the error view links to inspect/download the
  preserved build. Draft changes mark a build outdated.
- **Source Inspector (new overlay):** file tree (left), actual
  generated source with a dependency-free regex highlighter (center),
  build metadata + run instructions (right), Copy file + Download.
  Triple-quoted docstrings highlight as strings (fixed after the
  first screenshot showed docstring prose tokenized word by word).
- **M2 bug found + fixed by M3 verification:** loading the example
  (or any draft without positions) stacked all five primitives at
  (0,0) — only the topmost could be clicked. `StudioCanvas` now
  falls back to the fixed `PRIMITIVE_SLOTS` position instead of
  (0,0).

### Milestone 2 — Build Studio Foundation (2026-12-09) — DONE

- Visual Harness Build Studio at `/studio/build` (Next.js App Router):
  top workspace bar, searchable component library (left), React Flow
  canvas (center), schema-driven inspector (right), collapsible
  bottom panel with Specification / Validation / Build Output tabs.
- **Python core is the source of truth.** New local service in the
  scaffold (`src/harnesslab/server.py`, `registry.py`, `harnesslab
  serve` CLI command): `GET /api/health`, `GET /api/components`
  (schemas straight from the live Pydantic models), `POST
  /api/validate` (Pydantic + `lint_spec` + canonical serialization),
  `GET /api/spec/default|example`. No existing Python API changed;
  only additive code + `fastapi`/`uvicorn` dependencies.
- **Hub-and-spoke graph semantics** (resolves PRD §17.2 for this
  milestone): primitives are singleton fields of one HarnessSpec, so
  there are no primitive-to-primitive dependencies. One hub node (the
  harness: name, model, eval cases) with one derived membership edge
  per primitive. Primitives have no target handles, so an invalid
  edge is structurally impossible; the `onConnect` guard remains as
  defence-in-depth. Deleting a membership edge removes the primitive.
- **Honest palette:** the five implemented primitives map to the PRD
  categories (Context Budget, Memory, Guardrails, Cost Budget,
  Recovery). Runtime Verification is shown as PLANNED — no primitive
  exists in the Python core yet — and EvalCase is edited on the hub,
  never presented as runtime verification (PRD §5.3).
- Inspector forms are generated from the served JSON Schema
  (numbers, strings, enums/selects, string-list chip editors,
  nullable strings, booleans) with per-field help from the registry
  and inline Pydantic errors. Eval cases are managed on the hub.
- Draft persistence: debounced autosave to localStorage
  (`agenstruct.studio.draft.v1`) + explicit Save Draft; Download spec
  JSON (canonical when validated, else the draft); load the
  support-agent example from the core; New harness.
- Offline honesty: when the core is not running, the palette and
  inspector fall back to `src/lib/studio/schema.snapshot.json`
  (generated from the same Pydantic models by
  `python -m harnesslab.server --dump-schema …`), Validate is
  disabled, and the Validation tab explains how to start the core.
  Nothing is ever faked.
- One state source: the draft spec + present-set + positions in
  `src/lib/studio/store.tsx` (context + reducer). Nodes, edges,
  inspector and Spec panel are derived from it.
- Python venv for the scaffold: `~/workspace/proactivity/harnesslab/.venv`
  (system Python has no pydantic/pytest). Install: `.venv/bin/pip
  install -e ".[dev]" fastapi uvicorn httpx`.

### Milestone 1 — Frontend Foundation + Premium Landing Page (2026-12-08) — DONE

- Next.js 15.5.4 (App Router, Turbopack) + React 19 + TypeScript
  scaffold at `apps/studio/`, per PRD §18.
- Design system in `src/app/globals.css` (Tailwind v4 `@theme`):
  exact tokens Aqua Jade `#74FFED`, Midnight Abyss `#171F44`,
  Baby Pink `#FF81D1`, Deep Background `#0B1020`, Primary Text
  `#F4F7FF`; typography scale, radius/shadow tokens, float and
  pulse-ring keyframes, reduced-motion rules.
- Reusable components in `src/components/ui/`: `Button` (primary
  pink / secondary aqua / ghost), `Badge`, `SectionHeading`,
  `Reveal` (reduced-motion aware), `GithubIcon`.
- Landing page (`src/app/page.tsx`): Navbar, Hero, Product
  Introduction (pillars), Components, Integrations, How It Works,
  Evaluation Proof, Documentation, Final CTA, Footer.
- Hero artwork: original React Three Fiber scene
  (`src/components/three/HarnessOrbit.tsx`) — luminous spherical
  agent core, wireframe lattice, orbit ring, particle field, six
  labelled harness nodes joined by glowing aqua spokes, two pink
  highlights (Tool Governance, Verification). Lazy-loaded
  (`next/dynamic`, `ssr: false`), `prefers-reduced-motion` pauses
  rotation, error boundary falls back to a CSS/SVG 2D composition
  with the same node layout if WebGL fails.
- Copy source of truth in `src/lib/content.ts` (pillars,
  components, integrations, lifecycle steps); 3D colours in
  `src/lib/tokens.ts`, kept in sync with the CSS theme.
- `AGENTS.md`, `README.md` (repo root) and this file created.
- Python scaffold at `~/workspace/proactivity/harnesslab/`
  preserved untouched.

## Architectural decisions

- **Milestone 4 — execution boundary:** the studio never executes a
  harness inside the FastAPI server process. `runs.py` rebuilds the
  generated package from the immutable built spec and runs it as a
  subprocess (`python -m <pkg> run|eval`) with a fixed argv, an env
  allowlist and a per-run temp dir. The server supervises only:
  timeout, cancellation, output capture, exit code, trace collection.
- **Milestone 4 — trace schema (runtime.py):** every event carries
  `id`, `run_id`, `t` (unix) and `ts` (ISO), plus `run_started` /
  `run_completed` / `run_failed` / `model_request` / `model_response`
  (with real token counts). Blocked runs return their `trace_path`
  (previously None). Run ids have a random suffix. Events the runtime
  does not observe (context/memory operations) are not logged — the
  explorer shows only real events.
- **Milestone 4 — no sandbox claim:** subprocess execution runs with
  the developer's own user, filesystem and network access. It is not
  Docker/container isolation, and no UI text or doc may claim it is.
- **Milestone 4 — build record persistence:** a successful build is
  written to localStorage (`agenstruct.studio.build.v1`, with
  `builtDraft`) and restored on reload in the Build Studio; the Run
  Studio reads the same record and compares `builtDraft` with the
  current draft to decide outdated-ness. The server re-checks the
  fingerprint at run creation.
- **Milestone 4 — provider handling:** `GET /api/providers/status`
  returns booleans + env var names only. Key values never reach the
  frontend, localStorage, traces or API responses; prompts/answers/
  errors are redacted before logging (`redact_text`).
- **Milestone 5A — dataset storage:** `~/.agenstruct/datasets/
  <dataset_id>/manifest.json` + `cases.jsonl`, following the
  `~/.agenstruct/traces/` convention (no DB). Fingerprint = sha256
  of the canonical case list (order matters); version bumps on
  every edit/import; server-generated ids, strict id regex on
  every read. The frontend never keeps its own copy of the truth.
- **Milestone 5A — external datasets are additive, never a spec
  rewrite:** `run_all_evals(..., cases=None)`; an external dataset
  is evaluated by passing its cases, the built HarnessSpec is
  never overwritten with them, and every evaluation record pins
  BOTH fingerprints (harness spec + dataset). A completed record
  embeds the exact redacted case snapshot it ran.
- **Milestone 5A — evaluation execution = M4 subprocess, not a
  second engine:** the generated package's `eval --cases --json`
  runs in a separate process under the same supervision as runs
  (fixed argv, env allowlist, temp workdir, timeout, cancellation,
  max 2 concurrent). No shell=True, no arbitrary Python from the
  browser.
- **Milestone 5A — metrics honesty:** aggregates come only from
  recorded case results; a metric the evaluator did not produce is
  null and renders as "—", never zero. Dry-run is an estimate-only
  structural check, never a model-quality score; mock is a
  plumbing check, never a benchmark; costs are estimates, never
  billed amounts.
- **Milestone 5A — records are always complete-shaped:** an
  evaluation record is created with the zero-case aggregate from
  `compute_metrics([], None, mode)` — never `metrics={}` — because
  the studio renders the create response the moment a run starts
  (an absent `total_cost_usd` crashed the page in verification).
- **Milestone 5A — CORS must cover every method the API defines:**
  `allow_methods` is `["GET", "POST", "PUT", "DELETE"]`. The
  editor's PUT save was silently broken by a preflight failure
  until this was fixed (see Milestone 5A notes above); add a
  preflight test whenever a new method is introduced.
- **Milestone 5B-1 — replay is a read path, not an execution path:**
  the replay endpoints (`GET /api/replay/run/{run_id}`,
  `GET /api/replay/evaluation/{eval_id}/trace/{trace_id}`) only
  read stored traces through the existing retrieval + redaction
  + path-confinement; they never import the runtime, the
  evaluator, a provider client or `subprocess`. The frontend
  replay pages fetch only those endpoints. Any future replay
  feature that needs a live value must say so in the UI as
  unavailable — it must not silently substitute a live call.
- **Milestone 5B-1 — trace validation is pure and non-mutating:**
  `replay.py` takes raw text and returns a validated
  `ReplayTrace` plus the untouched raw text; it does no I/O and
  no execution. Invalid lines are reported (line number + raw +
  reason) and excluded, the replay is flagged incomplete, and
  valid events still play. The sha256 is computed over the exact
  stored bytes, so a changed trace is detectable by comparing
  hashes, not by re-parsing.
- **Milestone 5B-1 — timestamps are display data, never invented:**
  numeric `t` first, else parseable ISO `ts`; neither means
  `_offset_ms: null`, stable stored order, and the UI states
  timing is unavailable. Out-of-order events are stably sorted
  for playback and the reordering is flagged. The playback clock
  is `requestAnimationFrame` from a `performance.now()` anchor;
  the single source of truth is the event index, so rendering
  speed cannot drift the event sequence.
- **Milestone 5B-1 — a case trace is not a whole-evaluation
  trace:** the evaluation replay route is keyed by
  `(eval_id, trace_id)`, the endpoint rejects a trace that does
  not belong to the evaluation, and the UI never merges case
  traces into one artificial execution.
- **Milestone 3 — package independence via vendoring:** the generated
  package copies the real `harnesslab` runtime modules verbatim at
  export time instead of declaring a dependency on the unpublished
  `harnesslab` package (which would fail to install) or duplicating
  runtime logic in templates. The legacy single-file exporter is kept
  for CLI compat; the studio and `harnesslab build` use
  `build_package`. File contents are deterministic (no timestamps
  inside files); the fingerprint is sha256 of the canonical spec
  JSON; zip entries use a fixed 1980 timestamp so archives are
  reproducible.
- **Milestone 3 — export refusal rule:** a spec exports only when
  Pydantic-valid AND with zero lint errors. Lint warnings do not
  block, but are shown with the build. The preview endpoint returns
  HTTP 200 with `valid:false` (same convention as `/api/validate`)
  so the studio can render the actual errors; the download endpoint
  returns 422 because a browser download cannot render a
  200-with-valid:false body.
- **Milestone 3 — build state machine:** draft spec / validated spec
  / compiled package / downloaded artifact are four different states
  (`store.tsx` `build`). The browser re-verifies every generated
  file's sha256 against the manifest (WebCrypto) before reporting
  success. The download posts the built spec, not the live draft.
- **Milestone 3 — mock mode is a test mode, not a model:** `model ==
  "mock"` or `HARNESSLAB_MOCK_MODEL=1` answers with a canned string
  after the real gates. It exists so a generated package can be
  proven to run offline; it must never be described as a live run.
- **Milestone 3 — node position fallback:** a node without a stored
  position uses its fixed `PRIMITIVE_SLOTS` slot, never (0,0).
- **Milestone 2 — integration boundary:** a local FastAPI service
  (`harnesslab serve`, 127.0.0.1:8000) is the smallest reliable
  boundary between the Next.js studio and the Python core. The
  alternative (generated schema JSON only) was rejected as the sole
  boundary because validation must call the real Python core at
  runtime, not a snapshot. The snapshot exists only as the offline
  fallback for palette/inspector schemas; validation is never
  faked from it.
- **Milestone 2 — graph semantics (PRD §17.2):** hub-and-spoke.
  Primitives are singleton fields of one HarnessSpec; edges mean
  membership, not data flow. A primitive can be added once; deleting
  its edge removes it. This is recorded as the standing rule in
  AGENTS.md until a later milestone defines richer dependency
  semantics.
- **Milestone 2 — partial drafts:** the studio sends a partial spec
  (only primitives on the canvas). The core fills defaults on
  validate (proven by `test_validate_fills_defaults_for_absent_primitives`).
  The Spec tab shows the canonical spec the core returns.
- **Milestone 2 — React Flow v13 (`@xyflow/react` ^13.0.3):**
  `onNodesChange`/`onEdgesChange` receive `NodeChangeset` /
  `EdgeChangeset` objects — call `.toArray()`, they are not arrays.
  The `colorMode` prop was removed in v13 (CSS `light-dark()` now);
  the canvas wrapper sets `style={{ colorScheme: "dark" }}` instead.
  Selection changes arrive as a batch (deselect + select); the
  reducer resolves the batch (`select-changes`) so the deselect
  cannot clobber the new selection.
- **Milestone 2 — no Zustand:** context + `useReducer` is enough for
  one studio; no extra state dependency was added.
- **Next.js over Vite:** task brief + PRD §7.3 allow either;
  Next.js App Router chosen for the static landing page, metadata
  and future studio routing.
- **Tailwind v4 CSS-first theme** instead of a config file: tokens
  live in `@theme` in `globals.css`.
- **System font stack, no `next/font/google`:** the build VM cannot
  reach `fonts.googleapis.com` (build failed fetching Geist).
  Removing the Google Fonts dependency made the build offline-safe.
  Revisit only if a self-hosted font is bundled.
- **`themeColor` moved to the `viewport` export** (Next.js 15
  warning fixed).
- **lucide-react has no brand icons in v1.89** (`Github` export
  removed): the GitHub mark is an inline SVG
  (`src/components/ui/GithubIcon.tsx`).
- **Hero layout (redesign 2026-12-09, focus transformation
  added the same day):** split 100svh layout — editorial display
  type left (~40%), the real 3D "harness machine" right (~60%,
  full height), visible immediately at 1440×900. The machine is
  the visual anchor and carries a focus transformation: it starts
  as scattered, disconnected signals and resolves into the
  organised network — a GSAP intro tween to 0.7 on load (the
  Ratel glasses beat, translated) plus a ScrollTrigger scrub to
  1.0 as the hero exits, with a mono caption under the scene
  narrating the state. Focus changes light/opacity/scale/ring
  inclination only; node positions never move, so the DOM label
  projection stays correct. The old centred-headline + rounded
  panel + floating-cards composition is gone (it was the
  pre-redesign layout from the visual reference).
- **Honesty states:** GitHub button links to `https://github.com`
  labelled "Soon" (no repo yet — no fake repo URL); Get Started /
  Start Building scroll to the final CTA (no fake signup);
  unfinished studios are labelled with their status
  ("Core runtime in progress", "next milestone"); the harness
  comparison table is labelled as the PRD §5.20 illustrative
  example, not measured results.

## Visual reference

- **Received 2026-12-08 17:42 IST, saved at
  `docs/reference/visual-reference.png`.** Earlier note that no
  screenshot was attached is corrected — the reference did arrive
  (Globynk example: dark midnight-blue cinematic page, centred
  headline, pink pill CTA, luminous aqua globe with pink-labelled
  country nodes, two floating translucent info cards, colour
  swatches confirming the three tokens).
- **Changes the reference caused:** hero re-composed from a
  side-by-side layout to the reference's centred-headline +
  rounded-panel + floating-cards composition; floating cards
  changed from side panels to overlapping lower-corner cards;
  nav kept minimal as in the reference. No restart was needed —
  the scaffold already existed; only the hero layout and card
  placement changed.
- **Not copied:** no Globynk copy, no country nodes, no photo of
  hands. The sphere is the agent core, the nodes are the six
  harness components, the cards are harness info cards.

## Files created / modified

Created (Milestone 5B-1):
- Python core (additive, in `~/workspace/proactivity/harnesslab/`):
  `src/harnesslab/replay.py` (pure trace validation:
  `validate_trace_text`, `build_replay_trace`, `ReplayTrace`,
  `InvalidLine` — no I/O, no execution), `src/harnesslab/server.py`
  (+`GET /api/replay/run/{run_id}`,
  `GET /api/replay/evaluation/{eval_id}/trace/{trace_id}`; both
  read-only, reusing existing trace retrieval/redaction/
  path-confinement), `src/harnesslab/__init__.py` (+`ReplayTrace`,
  `validate_trace_text`, `build_replay_trace`),
  `tests/test_replay.py` (20 tests, incl. the no-subprocess proof
  and the trace-unchanged assertions).
- Frontend: `src/app/studio/replay/run/[runId]/{page,layout}.tsx`,
  `src/app/studio/replay/evaluation/[evalId]/[traceId]/{page,
  layout}.tsx`, `src/lib/replay/{types,api,playback}.ts`
  (`usePlayback` rAF clock, `summarizeReplay`,
  `replayEventLabel`, `shortHash`), `src/components/replay/
  {ReplayShell,ReplayControls,ReplayTimeline,ReplaySummary}.tsx`,
  `src/components/run/TraceExplorer.tsx` (+`Replay Execution`
  link), `src/components/evaluate/EvaluationResults.tsx`
  (CaseInspector +`Replay Case Execution` link),
  `src/lib/content.ts` (pillar status: Replay live · Comparison
  next), `README.md` (replay done; adapters/comparison later).

Created (Milestone 5A):
- Python core (additive, in `~/workspace/proactivity/harnesslab/`):
  `src/harnesslab/datasets.py` (Dataset model + storage, fingerprint,
  JSONL import/export with per-line errors, clone, atomic writes),
  `src/harnesslab/evaluations.py` (EvaluationManager, subprocess
  execution, fingerprint validation, persistence, restart
  recovery, SSE records), `src/harnesslab/evals.py` (+enriched
  `EvalResult`, `run_all_evals(..., cases=None)`,
  `load_cases_jsonl`), `src/harnesslab/package.py` (generated
  `eval --cases PATH --json`; `null` → Python-literal fix),
  `src/harnesslab/server.py` (+`/api/datasets*` incl. import/export/
  clone, `/api/evaluations*` incl. SSE events + cancel + trace +
  download; CORS `allow_methods` now GET/POST/PUT/DELETE),
  `src/harnesslab/__init__.py` (+new public names),
  `tests/test_datasets.py` (13 tests), `tests/test_eval_cases.py`
  (13 tests), `tests/test_evaluations.py` (16 tests, incl. the
  initial-metrics-shape regression test),
  `tests/test_server.py` (+CORS preflight regression test).
- Frontend: `src/app/studio/evaluate/{page,layout}.tsx`,
  `src/lib/evaluate/{types,api,store}.tsx`,
  `src/components/evaluate/{EvaluateShell,Overview,DatasetLibrary,
  EvaluationSetup,EvaluationResults}.tsx` (DatasetEditor lives in
  `DatasetLibrary.tsx`, CaseInspector in
  `EvaluationResults.tsx`), `src/components/studio/StudioTopBar.tsx`
  (Evaluate link), `src/components/run/RunShell.tsx` (Evaluate
  link), `src/lib/content.ts` (pillar status: Evaluation Studio
  live · Replay & comparison next).

Created (Milestone 4):
- Python core (additive, in `~/workspace/proactivity/harnesslab/`):
  `src/harnesslab/runs.py` (RunManager, provider status, subprocess
  supervision, trace persistence, redaction), `src/harnesslab/
  server.py` (+`/api/providers/status`, `/api/runs*` incl. SSE events
  + trace download), `src/harnesslab/runtime.py` (+trace schema:
  `id`/`run_id`/`ts`, `run_started`/`run_completed`/`run_failed`/
  `model_request`/`model_response`, blocked-run `trace_path`,
  unique run ids, `redact_text`, `RunResult` usage fields),
  `tests/test_runtime_trace.py` (7 tests),
  `tests/test_runs.py` (21 tests).
- Frontend: `src/app/studio/run/{page,layout}.tsx`,
  `src/lib/run/{types,api,store}.tsx`,
  `src/components/run/{RunShell,RunConfig,RunTimeline,RunHistory,
  TraceExplorer}.tsx`, `src/lib/studio/types.ts`
  (+`BUILD_STORAGE_KEY`, `builtDraft` on `BuildResult`),
  `src/lib/studio/store.tsx` (persist + restore successful builds),
  `src/components/studio/StudioTopBar.tsx` (Run Studio link),
  `src/lib/content.ts` (pillar statuses: Build Studio live, Run
  Studio live · Evaluation Studio next).

Created (Milestone 3):
- Python core (additive, in `~/workspace/proactivity/harnesslab/`):
  `src/harnesslab/package.py` (package builder, manifest, zip),
  `tests/test_package.py` (21 tests: structure, determinism, no
  harnesslab imports, yaml round-trip, manifest hashes, zip
  reproducibility, mock mode, separate-process import + lint +
  dry-run eval + mock run), `tests/test_export_api.py` (7 tests:
  preview valid/invalid/lint-blocked/warnings, download zip + 422s),
  `src/harnesslab/server.py` (+`/api/export/preview|download`,
  CORS `expose_headers`), `src/harnesslab/cli.py` (+`build`
  subcommand), `src/harnesslab/__init__.py` (+`build_package`,
  `package_zip_bytes`, `write_package`, `EXPORTER_VERSION`),
  `src/harnesslab/runtime.py` (+mock mode, additive only).
- Frontend: `src/lib/studio/{types,api,store}.tsx` (+build state,
  `runBuild`/`downloadBuild`, sha256 artifact verification, outdated
  marking), `src/lib/studio/highlight.tsx` (dependency-free
  Python/YAML/TOML highlighter), `src/components/studio/
  {StudioTopBar,BottomPanel,StudioShell,StudioCanvas}.tsx` (real
  Build button + status pill, Build Output tab, inspector overlay,
  node position fallback), `src/components/studio/SourceInspector.tsx`
  (new overlay).
- Root `README.md` (Milestone 3 status + `harnesslab build` quickstart).

Created (Milestone 2):
- Python core (additive, in `~/workspace/proactivity/harnesslab/`):
  `src/harnesslab/registry.py` (component registry, PRD §7.5),
  `src/harnesslab/server.py` (FastAPI service + `--dump-schema`),
  `tests/test_server.py` (9 tests), `src/harnesslab/cli.py` (+`serve`
  subcommand), `pyproject.toml` (+fastapi/uvicorn deps, httpx dev),
  `src/harnesslab/__init__.py` (+`components_payload`, `REGISTRY`
  exports), `.venv/` (scaffold virtualenv).
- Frontend: `src/app/studio/build/{page,layout}.tsx`,
  `src/lib/studio/{types,api,store}.tsx` + `schema.snapshot.json`,
  `src/components/studio/{StudioShell,StudioTopBar,ComponentPalette,StudioCanvas,nodes,Inspector,BottomPanel}.tsx`,
  `package.json` (+`@xyflow/react` ^13.0.3).

Created (Milestone 1):
- `apps/studio/` — full Next.js app (see `apps/studio/package.json`
  for the dependency list). Key files:
  `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`,
  `src/lib/tokens.ts`, `src/lib/content.ts`, `src/lib/utils.ts`,
  `src/components/ui/{Button,Badge,SectionHeading,Reveal,GithubIcon}.tsx`,
  `src/components/landing/{BrandIcon,Navbar,Hero,HeroScene,Pillars,Components,Integrations,HowItWorks,EvaluationProof,Documentation,FinalCta,Footer}.tsx`,
  `src/components/three/HarnessOrbit.tsx`,
  `public/agenstruct.svg`.
- `AGENTS.md`, `README.md`, `docs/IMPLEMENTATION_STATUS.md`
  (repo root / docs).
- `apps/studio/package.json` / `package-lock.json` (dependencies).

Modified (Milestone 1): none in the Python scaffold; `PRD.md` untouched.
Modified (Milestone 2): Python scaffold — additive only, see the
Milestone 2 file list above; no existing module's public API changed.
`PRD.md` untouched; landing page components untouched.

## Validation (Milestone 5B-1)

- Python: `.venv/bin/python -m pytest tests/ -q` — **149 passed**
  (129 pre-existing + 20 new replay tests; no existing test
  changed). The new tests cover pure validation (valid-trace
  offsets/fingerprint, invalid JSON line, non-object and
  missing-event lines, blank lines, empty trace, missing
  timestamps, ISO-only timestamps, out-of-order events,
  identical timestamps, redaction preservation,
  JSON-serializability) and the API (mock run end to end via
  TestClient with a temp runs dir; identity + fingerprint;
  unknown run 404; missing trace 404; empty trace reported, not
  an error; tampered trace flags incomplete with the correct line
  number; evaluation case-trace endpoint + 404s + path-traversal
  rejection; **no-subprocess proof** — `subprocess.Popen`
  monkeypatched to raise, replay endpoints still return 200 and
  the runs dir gains no files; trace byte-for-byte unchanged).
- Frontend: `npx tsc --noEmit` — PASS (0 errors); `npm run lint` —
  PASS (0 problems); `npm run build` — PASS (new routes
  `/studio/replay/run/[runId]` 7.93 kB / 134 kB First Load and
  `/studio/replay/evaluation/[evalId]/[traceId]` 7.94 kB / 134 kB,
  both dynamic; `/` 64.4 kB, `/studio/build` 120 kB,
  `/studio/evaluate` 30.5 kB, `/studio/run` 24.7 kB unchanged).
- Scripted headless-Chromium verification (Playwright-core,
  scripts in `/tmp/studio-test/verify-m5b1.mjs` +
  `seed-m5b1.py`, not committed), production build on :3100 +
  core on :8000 with temp runs/datasets/evaluations dirs and four
  fabricated run records (spread-001: 4 events at 2 s intervals;
  tampered-001: real trace + one invalid JSON line; empty-001:
  empty file; notrace-001: record with `trace_file: null`):
  **49/49 checks passed** — landing; Run Studio history →
  `Replay Execution` link → replay route; mock-run replay
  (identity, 4-event timeline, play to completion, inspector,
  summary labelled mock, raw JSONL, sha256, JSONL download of
  the exact stored trace, no console/page errors); spread trace
  (pause mid-playback at 2/4 with the clock past 2 s, resume to
  4/4, restart, step next/prev with inspector following, scrub
  seek to 5 s showing 3/4, 4× speed advancing the clock faster,
  jump to end); tampered trace (incomplete warning, invalid
  line 5 identified, valid events still play to 4/4); empty
  trace (empty state, play disabled); missing/unknown run
  (error states); evaluation case replay via the Evaluate UI
  (Evaluations tab → history → Results tab → case row →
  `Replay Case Execution` → case replay plays to completion,
  identity shows case + dataset fingerprint); trace integrity
  (mock-run and spread traces byte-for-byte unchanged after the
  full replay flow, sha256 before/after); regression loads of
  `/studio/build`, `/studio/run`, `/studio/evaluate`; mobile
  390×844 replay page with no horizontal overflow. Five
  verification-script bugs were found and fixed along the way
  (a stale core surviving SIGTERM so the restarted core never
  bound — now kills the process group and asserts the port
  actually frees; a load-state race on the identity checks; a
  4×-speed race; an evaluation-history selector that used the
  raw eval id, which the UI never displays; the empty-trace Play
  label); no product code changed for any of them. The two
  expected 404s (no-trace / unknown-run fetches) log Chromium
  "Failed to load resource" console errors and are excluded from
  that section's error check by pattern, with a comment.
- No dependency was added on either side: replay uses only
  existing Python (stdlib) and frontend (React/Next.js) deps.

## Validation (Milestone 5A)

- Python: `.venv/bin/python -m pytest tests/ -q` — **129 passed**
  (86 pre-existing + 13 new dataset tests + 13 new eval-case
  tests + 16 new evaluation-manager tests + 1 new CORS preflight
  test; no existing test changed). The new tests exercise dataset
  CRUD, fingerprint stability/versioning, JSONL import/export,
  malformed lines, duplicate names, path traversal, corrupt-dir
  tolerance, external-case evaluation, enriched per-case evidence,
  blocked cases, dry-run estimates, per-case error isolation,
  output redaction, the generated `eval --cases --json` in a
  separate process, mock + dry-run evaluations end to end through
  the real API + subprocess, fingerprint refusals, immutability
  of completed records after a dataset edit, timeout,
  cancellation, restart recovery, SSE, and per-case trace
  retrieval. No test requires a real API key. (One transient
  failure of a single test in one run under heavy parallel load,
  not reproduced in three subsequent full runs — suspected timing
  flake; see Known limitations.)
- Frontend: `npx tsc --noEmit` — PASS (0 errors); `npm run lint` —
  PASS (0 problems); `npm run build` — PASS (route
  `/studio/evaluate` 30.2 kB, First Load JS 144 kB; `/studio/build`
  119 kB; `/studio/run` 24.4 kB; `/` unchanged at 64.4 kB).
- Scripted headless-Chromium verification (Playwright-core, script
  in `/tmp/studio-test/verify-m5a.mjs`, not committed), production
  build on :3100 + core on :8000 with temp dataset/evaluation/
  traces dirs: **47/47 checks passed** — evaluate route loads,
  core-online pill, empty state, no overflow; example build
  succeeds; nav links Build ↔ Run ↔ Evaluate; dataset created and
  listed, structured editor save persists the case (library shows
  1 case, version bump); dry-run evaluation end to end (case in
  the results table, metric cards, labelled estimates-only, results
  tab auto-selected); JSONL import of 1 valid + 1 malformed + 1
  duplicate line (summary "Imported 1 case, rejected 2", per-line
  errors shown); dataset v3 with 2 cases; JSONL export download
  of the exact stored cases; completed dry-run still pins dataset
  v2 after the dataset moved to v3; clone created; mock evaluation
  end to end (2 cases, 100% success, $0.0000, labelled mock);
  case inspector (input, expected criteria, mock output,
  associated trace with `run_started`); evaluation JSON download
  pins harness + dataset fingerprints (dataset_version 3);
  history lists 2 evaluations, survives reload, overview shows
  the latest run (2/2 passed); clone deleted after confirm;
  config change flags the build outdated and disables Run;
  mobile 390px no overflow; landing page intact with the updated
  pillar status; zero console/page errors.
- Regression smoke for Run Studio after the shared-file edits
  (script `/tmp/studio-test/regression-run-smoke.mjs`): **7/7** —
  example build, Evaluate nav link present, built harness card,
  mock run completes with `[mock]` answer, no overflow, zero
  console/page errors. Offline check (script
  `/tmp/studio-test/offline-check.mjs`, core stopped): **5/5** —
  Core offline pill + banner, library offline note, Run disabled,
  zero page errors.
- Real bugs found by browser verification and fixed (all
  re-verified, regression tests added):
  1. **CORS `allow_methods` blocked dataset editing** — the
     editor's PUT save and the library's DELETE failed at the
     preflight with a bare "Failed to fetch" and no server-side
     error; the save silently never happened, which made the
     dry-run refuse (0 cases) and made a later import look like it
     had replaced the case list. `allow_methods` is now
     `["GET", "POST", "PUT", "DELETE"]`; preflight regression test
     added.
  2. **New evaluation records had `metrics={}`** — metrics were
     only computed when the run finished, but the studio renders
     the create response the moment a run starts, so the page
     crashed on `undefined.toFixed`. Records now start with the
     zero-case aggregate; `formatUsd` is null-safe as defence in
     depth; regression test added.
  3. **Import summary was wiped by the editor reload** — the
     editor's effect cleared `importSummary` on every re-fetch,
     including the one that follows an import, so the per-line
     errors vanished before they could be read. The summary now
     survives same-dataset refetches and clears only when a
     different dataset is opened.
  4. **Generated package broke on eval cases without a cost cap**
     (latent M3 bug, found while wiring `eval --cases`) — the
     package template embedded the spec with `json.dumps`, whose
     `null` is a NameError in a `.py` file; the template now emits
     a Python literal via `pprint.pformat`.
- Screenshots inspected: evaluate empty state, dataset editor
  (case filled, chip editor, save hint), dry-run results, mock
  results, outdated build, mobile 390px, landing page.

## Validation (Milestone 4)

- Python: `.venv/bin/python -m pytest tests/ -q` — **86 passed**
  (57 pre-existing + 7 new runtime-trace tests + 21 new run-manager
  tests + 1 deleted-runs-dir regression test; no existing test
  changed). The run-manager tests exercise mock + dry-run eval end
  to end through the real API and real subprocesses, provider
  booleans with no value leakage, fingerprint/version/mode/
  credential refusals, timeout, cancellation, non-zero exit,
  redaction of a fake key in stored output, queue limit, restart
  recovery, eval-stdout parsing, trace summarising, and the SSE
  stream. No test requires a real API key.
- Frontend: `npx tsc --noEmit` — PASS (0 errors); `npm run lint` —
  PASS (0 problems); `npm run build` — PASS (route `/studio/run`
  23.4 kB, First Load JS 138 kB; `/studio/build` 119 kB; `/`
  unchanged at 64.4 kB).
- Scripted headless-Chromium verification (Playwright-core, script
  in `/tmp/studio-test/verify-m4.mjs`, not committed), production
  build on :3100 + core on :8000, fresh core with an empty traces
  dir: **35/35 checks passed** — no-build state (run disabled,
  core-online pill), example build succeeds, built harness card
  (package + fingerprint + exporter version), providers listed with
  OpenAI "not configured" (no key in this environment), mock run
  end to end (timeline lifecycle events, `[mock]` answer labelled,
  $0.0000 cost, tokens "unavailable"), trace explorer (structured
  + raw JSONL views, `run_started` present), JSONL download of the
  exact stored trace (lifecycle events + event ids), event
  inspector (raw event JSON), dry-run eval (3 per-case results,
  labelled no model call), history survives reload (2 runs) and a
  reopened run loads its trace, draft restored on return navigation
  (6 canvas nodes), config change flags the build outdated and
  disables Run, mobile 390px no overflow, landing page intact,
  zero console/page errors.
- Server-side timings from the verification run: mock run 0.73 s
  wall, dry-run eval 0.66 s wall (both server-side; the eval
  subprocess itself is a `python -m <pkg> eval --dry-run` in a
  separate process).
- Real bugs found by verification and fixed (all re-verified):
  1. **Deleted traces dir 500s run creation** — `_save_index`
     wrote `runs.json.tmp` into `~/.agenstruct/traces/` without
     ensuring the dir exists; deleting the dir under a running
     server left the run stuck "queued" forever. `_save_index`
     and the trace writer now `mkdir(parents=True, exist_ok=True)`
     first; regression test `test_deleted_runs_dir_does_not_break_
     run_creation` added.
  2. **Loaded example never autosaved (M2 bug, surfaced by M4's
     cross-navigation checks)** — `load-draft` set `dirty: false`,
     and the autosave effect only fires when dirty, so loading the
     example (or a new harness) was never persisted; leaving
     `/studio/build` and coming back showed the empty default
     harness. `load-draft` now takes `fromStorage` — storage
     restores stay clean, fresh loads mark the draft dirty so the
     debounced autosave persists them.
- Screenshots inspected: mock run (timeline + summary + labelled
  mock output + trace explorer), history after reload (2 runs,
  timeline empty until a run is selected — by design), outdated
  build, mobile 390px, landing page.

## Validation (Milestone 3)

- Python: `.venv/bin/python -m pytest tests/ -q` — **57 passed**
  (30 pre-existing + 20 new package tests + 7 new export-API tests;
  no existing test changed). Includes the
  independent-execution tests: the generated package is extracted to
  a temp dir and, in a *separate Python process* with only
  `PYTHONPATH=<pkg>/src`, imports (`import support_agent`,
  `get_harness()`), runs `lint` (clean), `eval --dry-run` (3/3
  passed) and `run --mock` (canned answer, $0, trace written).
- CLI: `harnesslab build examples/support-agent --out /tmp/...` —
  12 files, 28,646 bytes, spec `778193cad3ed`; the built package runs
  standalone with `PYTHONPATH=src` (`eval --dry-run` 3/3, mock run
  OK). `harnesslab export` (legacy single file) unchanged.
- Frontend: `npx tsc --noEmit` — PASS (0 errors); `npm run lint` —
  PASS (0 problems); `npm run build` — PASS (route `/studio/build`
  118 kB, First Load JS 233 kB; `/` unchanged at 64 kB).
- Scripted headless-Chromium verification (Playwright-core,
  scripts in `/tmp/studio-test/verify-m3.mjs` + `verify-m3-offline.mjs`,
  not committed), production build on :3100 + core on :8000:
  - **Online: 21/21 checks passed** — core connected, example loads,
    Build enabled, build reaches success with metadata (12 files,
    28.0 KB, exporter v0.1.0, spec hash), inspector opens with file
    tree and real `__main__.py` source + sha + run instructions,
    download fires as `support-agent-harness.zip` (non-trivial),
    config change marks the build outdated, `compact_at == max_tokens`
    refuses the build with the real lint error AND preserves the
    previous build, validation still works afterwards, mobile 390px
    no overflow, landing page headline/pillars intact, zero
    console/page errors.
  - **Offline: 4/4 checks passed** — core pill offline, Build button
    disabled, Build Output tab explains how to start the core, no
    page errors.
  - **Browser-downloaded zip verified independently:** extracted to a
    temp dir — 12 files, `eval --dry-run` 3/3 passed, mock run
    answered with a trace written.
- Real bugs found by verification and fixed (all re-verified):
  1. **Preview response had no `manifest` key** — `PackageBuild.to_dict()`
     spread the manifest flat, so the studio's `preview.manifest`
     check failed every build after a passing validation. Fixed by
     nesting under `manifest`; API tests updated to the nested shape.
  2. **Build tab yanked to Validation mid-build** — the `set-validation`
     action switches the bottom tab, so the user never saw build
     progress. `runBuild` now re-asserts the Build tab after
     validating.
  3. **Download filename fell back to `harness.zip`** — the browser
     hides `Content-Disposition` on cross-origin responses unless
     the server exposes it. Added CORS `expose_headers`.
  4. **All five primitives stacked at (0,0)** (M2 bug, surfaced by
     M3's node-click checks): loading the example passes no
     positions, and the canvas fell back to (0,0). Now falls back to
     the fixed `PRIMITIVE_SLOTS`.
  5. **Docstring highlighting fragmented** — the highlighter's string
     pattern could not span lines, so docstring prose tokenized word
     by word (`CLI`/`Live` amber). Triple-quoted strings now match
     first as one token.
- Screenshots inspected: desktop build-success (nodes spread, Build
  Output metadata + manifest grid), source inspector (tree + highlighted
  `__main__.py` + metadata), mobile 390px (clean, no overflow).

## Validation (Milestone 2)

- Python: `.venv/bin/python -m pytest tests/ -q` — **30 passed**
  (21 pre-existing + 9 new server/registry tests). Existing public
  APIs unchanged; `harnesslab` CLI commands still work.
- Frontend: `npx tsc --noEmit` — PASS (0 errors); `npm run lint` —
  PASS (0 problems); `npm run build` — PASS (route `/studio/build`
  112 kB, First Load JS 227 kB; `/` unchanged at 64 kB).
- Production server smoke test: `GET /` 200, `GET /studio/build` 200.
- Scripted headless-Chromium verification (Playwright-core,
  scripts in `/tmp/studio-test/`, not committed):
  - **Online (core running): 27/27 checks passed** — add Memory via
    palette, membership edge exists, inspector renders the real
    Memory schema, editing `forget_after_days` updates the spec,
    `compact_at == max_tokens` produces the real `compact_at>=max_tokens`
    lint error naming Context Budget, `forget_after_days=0` with
    persist on warns, fixing the error clears it, deleting Memory
    removes it from the spec, hub inspector + eval case with no
    criteria warns `eval-no-criteria`, Save Draft persists to
    localStorage and reload restores the draft, mobile 390px has no
    horizontal overflow, no console/page errors.
  - **Offline (core stopped): 11/11 checks passed** — palette lists
    all six categories from the snapshot, Runtime Verification is
    PLANNED, Validate is disabled, Validation tab explains how to
    start the core, empty-state guidance shown.
  - **Supplementary: 8/8 checks passed** — HTML5 drag-to-add works,
    primitives have no target handles (invalid edges structurally
    impossible), hub has 4 target handles, no edge is created by a
    primitive→primitive drag, landing page headline/pillars intact,
    no console errors.
- Three real issues found by the screenshots and fixed (all
  re-verified after the fix):
  1. **Canvas clipping after add:** `fitView` ran once at mount
     (hub only), so a newly added node could sit half outside the
     viewport on desktop and mobile. Fixed by re-fitting when a
     component is added, and `minZoom` 0.3 → 0.2 so the full graph
     fits a 390px viewport. Fresh mobile load verified: all node
     rects inside 11–379px.
  2. **Selection clobbered:** React Flow emits deselect + select as
     one batch; applying them one by one let the deselect null out
     the new selection, so a clicked node showed no inspector and
     its remove button never appeared. Fixed with a batch-resolving
     `select-changes` reducer action.
  3. **Mobile drawers had no explicit close:** the overlay covers
     the top-bar toggles, so the only dismiss was a backdrop click.
     Added an X button to each drawer header (backdrop click still
     works).

## Validation (Milestone 1)

- `npx tsc --noEmit` — PASS (0 errors; 1 error fixed during the
  build: lucide `Github` export).
- `npm run lint` — PASS (0 problems).
- `npm run build` — PASS. Route `/`: 64 kB, First Load JS 177 kB.
  One initial failure fixed: Google Fonts fetch (see decisions).
  One warning fixed: `themeColor` in metadata.
- `npm run start` (production) + `curl http://127.0.0.1:3100/` —
  HTTP 200, 105,420 bytes; headline, all section anchors
  (`#product`, `#components`, `#integrations`, `#documentation`,
  `#get-started`, `#evaluate`) and favicon present.
- Rendered screenshot inspection (headless Chromium via
  Playwright, `~/.cache/ms-playwright/`): **DONE, desktop 1440×900
  and mobile 390×844, production build served on port 3100.**
  WebGL renders (`webgl: true`, canvas present), h1 exact,
  console errors `[]`, failed requests `[]` on both widths.
  `scrollWidth == innerWidth` on both (1440, 390) — no horizontal
  overflow. Sections below the fold reach opacity 1 after
  scrolling (verified per-section via `scrollIntoView`); a
  Playwright `fullPage` screenshot showed them blank because it
  never scrolls, so the `whileInView` reveals never fired — a
  screenshot artefact, not a page bug.
- Three real issues found by the screenshots and fixed (all
  re-verified after the fix):
  1. **Mobile 26px horizontal overflow** (scrollWidth 416 vs 390):
     the `<pre>` code block's min-content width blew out the
     Pillars grid, and the side 3D labels projected past the panel.
     Fixed with `min-w-0` on `Reveal` grid items + the code
     container, a responsive camera (see below), and
     `overflow-x: clip` on `html`/`body`.
  2. **"Context Engineering" label missing** in the hero: the
     first-mounted drei `<Html>` portal's div stayed empty — the
     empty label followed mount order, not the component
     (Context first, then Verification after reversing the array),
     and a post-mount gate did not help. Fix: labels are no longer
     drei portals. `CameraRig` projects each node with
     `THREE.Vector3.project()` and reports percentages; labels
     render as plain DOM over the canvas. All six labels verified
     present in the DOM and visible at desktop and mobile.
  3. **Mobile side labels clipped** ("Tool Governance" cut off at
     the panel edge): two stacked causes — (a) R3F re-applies a
     fresh camera-prop object on every Canvas re-render, silently
     resetting `CameraRig`'s responsive z back to 7.2 (the
     `setLabels` state update triggered the re-render); (b)
     `Vector3.project()` reads the stale `matrixWorldInverse`
     until `updateMatrixWorld()` runs, so labels were projected
     from the pre-effect camera. Fixed with a memoised camera prop
     (applied once), `camera.lookAt(0,0,0)` + `updateMatrixWorld()`
     before projecting, and narrow-screen z raised to 11.2.
     Final mobile label rects (canvas 17–373): Context 126–264,
     Memory 249–326, Tool Governance 238–357, Resource Governance
     123–267, Recovery 52–132, Verification 56–149 — all inside.
     Desktop label rects (canvas 145–1295): all six inside.
  4. **Hero caption pill removed** — it sat over the top node's
     label. **Mobile eyebrow pill** shortened tracking so it fits
     on one line.
- Final validation run after all fixes: `npx tsc --noEmit` PASS,
  `npm run lint` PASS, `npm run build` PASS (route `/` 64 kB,
  First Load JS 177 kB).

## Known limitations

- **Milestone 5B-1 limitations:**
  - A live model run/evaluation has never been executed in this
    environment (no provider key), so replay of a *live* trace
    is untested end to end — only mock and dry-run traces have
    been replayed live. The replay path itself is provider-free
    by construction (see the no-subprocess proof), so a live
    trace should replay identically, but that has not been
    observed.
  - Long gaps play in real time at 1× — there is no gap
    compression or skip-silence; a 10-minute idle gap takes 10
    minutes at 1× unless the user scrubs, steps, or raises the
    speed. (Deliberate: the clock must stay faithful to the
    recorded intervals; gap skipping is a possible 5B-2+ UX
    addition, not a correctness fix.)
  - The scrubber's step is `total / 1000` (rounded), so very
    fine-grained seeking is via step next/previous, not the
    scrubber. The timeline list is windowed to 150 rows around
    the playhead; a trace with tens of thousands of events has
    not been load-tested in the browser.
  - The eval run's live timeline is empty while executing (M4
    limitation, unchanged by replay — replay only reads finished
    stored traces).
  - The Playwright verification scripts (`verify-m5b1.mjs`,
    `seed-m5b1.py`) live in `/tmp/studio-test/` and are not
    committed; re-running them needs the prod server on :3100
    and a core on :8000 with temp dirs (see the script header —
    it kills process groups and asserts ports free, after a
    stale-server false pass in this milestone's verification).
- **Milestone 5A limitations:**
  - A live model evaluation has never been executed in this
    environment (no provider key) — the Live mode path is built,
    gated on the cost acknowledgement + provider configured
    booleans, and covered by tests, but no real provider call has
    been observed end to end. Mock and dry-run are the only modes
    verified live.
  - Duplicate-against-dataset import errors name the case but do
    not carry a source line number (the duplicate is detected
    after parsing, against the stored dataset); duplicates within
    the imported file itself do get a line number.
  - Evaluation history is capped at the 12 most recent runs in the
    UI (the server keeps all records); no search or deletion UI
    for evaluations yet.
  - One transient test failure in one run under heavy parallel
    load (a single test in the dataset/eval/evaluations files,
    not reproduced in three subsequent full runs of 42 + 42 + 129
    tests) — suspected timing flake in the timeout/cancellation
    area; worth watching, not yet a diagnosed bug.
  - The Playwright verification scripts live in `/tmp/studio-test/`
    and are not committed; re-running them needs the prod server on
    :3100 and a core on :8000 with temp dataset/evaluation/traces
    dirs (see `verify-m5a.mjs` header).
- **Milestone 4 limitations:**
  - A live model run has never been executed in this environment
    (no provider key) — the Live Run path is built, gated on the
    cost acknowledgement + provider configured booleans, and covered
    by tests that stub the subprocess, but no real provider call has
    been observed end to end. Mock and dry-run are the only
    execution modes verified live.
  - Subprocess execution is NOT a hardened sandbox: the generated
    package runs as the developer's own user with their filesystem
    and network access. The code, docs and UI say so explicitly.
  - After a page reload the timeline is empty until the user
    selects a run from history (active execution state is not
    auto-resumed in the UI; the server still holds the record).
  - Run history is capped at the 12 most recent runs in the UI
    (the server keeps all records in `runs.json`); no search, no
    deletion UI yet — delete `~/.agenstruct/traces/` to clear.
  - The eval run's live timeline is empty while it executes (the
    generated eval command writes no runtime trace; the server
    records `eval_case` events from its stdout at the end) — the
    per-case results appear once it completes.
  - The Playwright verification script lives in `/tmp/studio-test/`
    and is not committed; re-running it needs the prod server on
    :3100 and a fresh core on :8000. `/tmp` is wiped on VM
    restarts — the script was recreated once after a restart wiped
    it; the committed tests are the durable record.
- **Milestone 3 limitations:**
  - The generated package vendors the harnesslab runtime, so it
    carries a copy of the core as of export time — a later core fix
    does not update already-exported packages (re-export to pick it
    up). This is the documented trade-off for true independence.
  - Mock mode proves the run loop offline; a live model run still
    needs a provider key and network, and has not been executed as
    part of this milestone (no key in this environment).
  - The studio's artifact verification re-checks sha256/sizes in the
    browser; it does not re-import the package (that is covered by
    the Python tests + the CLI path).
  - `litellm` is declared in the generated `pyproject.toml` even
    though it is only needed for live calls; `lint`/mock/dry-run
    work without it installed.
  - The Playwright verification scripts live in `/tmp/studio-test/`
    and are not committed; re-running them needs the prod server on
    :3100 and the core on :8000.
  - The transient "Draft saved"/build notice can briefly overlap the
    top of the canvas; it auto-clears in 6s and is dismissible.
- **Visual reference:** studied and applied; it is a screenshot of
  a video frame, so the reference site itself is low-resolution —
  composition and tokens were taken from it, not pixel measurements.
- **Rendered check done in headless Chromium only** (Playwright
  headless shell, SwiftShader WebGL). No live-browser pass yet;
  worth one look in a real browser for colour/feel. (Redesign
  2026-12-09: same — all screenshots are headless Chromium;
  the core renders flatter under SwiftShader than a real GPU
  would.)
- **Fonts:** self-hosted Space Grotesk Variable (display) + Inter
  Variable (body) since the 2026-12-09 redesign — bundled woff2,
  no runtime fetch, verified loaded in the browser. Mono remains
  the system stack.
- **3D scene:** labels are plain DOM projected from the camera
  (see Validation — drei `<Html>` dropped after the empty-portal
  bug). Camera z is 7.2 desktop / 8.8 tablet / 10.0 mobile
  (redesign 2026-12-09; was 11.2 on mobile before the redesign).
  The 2D fallback was triggered in a real WebGL failure during
  the redesign verification (WebGL disabled launch) and renders
  the same composition with all six labels.
- **Next.js 15.5.4 carries CVE-2025-66478** (install-time warning):
  upgrade to a patched Next.js when convenient.
- **PyPI name check for `agenstruct`: DONE 2026-12-08 ~18:27 IST —
  free.** `https://pypi.org/pypi/agenstruct/json` and
  `https://pypi.org/simple/agenstruct/` both return 404, and the
  GitHub repo search for `agenstruct` returns `total_count: 0` —
  no PyPI project and no GitHub repo with that exact name. (For
  contrast, `harnesslab` returns 200 on PyPI, confirming that
  collision.) Name is clear on both fronts; reserve it with a
  first release when the SDK is ready, not before.
- **Framer Motion v15 / R3F v9 / Three 0.187** are the latest
  majors at build time; no version pinning beyond the lockfile.
- **No Build Studio, runtime, SDK, compiler, auth, DB or APIs** —
  out of scope for Milestone 1 by design. Nothing on the landing
  page pretends otherwise.
- **Repo not public; name now cleared on GitHub + PyPI**
  (2026-12-08, see above) — GitHub button and footer still say
  "Soon" until the repo is created.
- **Milestone 2 limitations:**
  - The studio only works with the five implemented primitives;
    Runtime Verification is planned, not built, and there is no
    runtime, BYOA, evaluation engine or replay yet —
    all later milestones. Build Output honestly says so.
  - Validation requires the local core service (`harnesslab serve`).
    Without it the studio is schema-only (snapshot) and cannot
    validate — by design, not a bug.
  - Drafts live in one browser's localStorage only. No
    multi-harness project list, no file-based project save/load yet
    (Download spec JSON is the current export path).
  - No undo/redo yet (PRD §5.4 lists it for the editor).
  - The Playwright verification scripts live in `/tmp/studio-test/`
    and are not committed; re-running them needs the prod server on
    :3100 and the core on :8000.
  - The transient "Draft saved" notice can briefly overlap the top
    of the canvas; it auto-clears in 6s and is dismissible.
  - `@xyflow/react` v13's `colorMode` prop is gone — dark canvas
    styling relies on `colorScheme: dark` on the wrapper plus the
    custom node/edge styles.

## Current stage

Landing Page Redesign Step 1 — Copy Cleanup complete and verified
live on the production build (see the entry at the top of
Completed milestones: 103 em dashes → 0 in landing copy, Generic
Python callable corrected to Planned · P1 after code verification,
tsc/lint/build all pass, browser 23/23 checks, screenshots
inspected by hand). No visual change was intended or made. Step 2
not started; it needs a new implementation prompt.

Globe focus-transformation + six-stage demo complete and verified
live on the production build (see the entry at the top of
Completed milestones: tsc/lint/build all pass, browser 38/38
checks, screenshots inspected by hand — including three real bugs
found and fixed by the verification: the stale focus caption, the
mobile demo grid clipping at 522px in a 390px viewport, and the
hub label overflowing its circle). The landing page now tells the
product story end to end: the globe gains focus in the hero
(scattered signals → organised network, the Ratel glasses beat
translated), and the demo walks one real support-agent run through
Design → Build → Run → Inspect → Improve → Compare with a trace
rail, narrative chip, and sticky stage tracker. Landing-page
redesign complete before it and verified live; Milestone 5B-2
complete before that and verified live (Python 189/189, browser
48/48 desktop + 9/9 mobile, mock + dry-run comparisons through
the studio path, incompatible pairs blocked with reasons, replay
links opening the correct per-side traces, source evaluations and
traces byte-for-byte unchanged after comparison creation,
no-subprocess proof in the test suite). The studio now compares
two harness versions against the same dataset version — per-case
improved/regressed/unchanged/incomparable, cost/latency/token
deltas from recorded evidence only, honest small-sample and
descriptive-only notes, no winner claims — with the comparison
persisted immutably and restorable after reloads and backend
restarts. A live model comparison has not been executed (no
provider key in this environment). Production server on :3100 and
core on :8000 were left running for this session's verification;
the verification run used temp dirs under `/tmp/shot/`
(`verify-focus-demo.cjs`, playwright-core installed there, not in
the project) and `/tmp/studio-test/` for earlier milestones; the
Step 1 verification used `/tmp/step1-verify/` (`verify-step1.cjs`,
playwright-core installed there, not in the project).

## Suggested next milestone

**SDK / framework adapters (Integrate pillar):** the remaining
later work named in the README — bringing existing agents in and
connecting frameworks, models and custom components. Do not start
without a new implementation prompt.
