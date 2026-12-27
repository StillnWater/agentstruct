# Agenstruct — Visual Redesign Plan (Landing Page)

**Date:** 2026-12-09
**Scope:** Landing page (`/`) only. Studios, Python core, PRD untouched.
**Sources:** `docs/reference/website-redesign/` (original visual reference,
Website Skills PDF, landing/build/evaluate before-screenshots),
`docs/design/WEBSITE_DESIGN_SKILLS_PDF_ANALYSIS.md`,
`docs/IMPLEMENTATION_STATUS.md`, `PRD.md` v1.0, `AGENTS.md`.
**Status:** Design direction set before implementation. This plan is the
record the implementation must follow. If the PDF analysis document
surfaces anything this plan missed, amend the plan first, then code.

---

## 1. Analysis of the three current-UI screenshots

### Landing (before) — `landing-before.webp`, 1440×900

- Centred headline, eyebrow pill, two pill CTAs, microcopy line, then a
  large rounded panel holding the 3D sphere. The composition is competent
  but the first viewport is mostly type: the 3D panel starts ~600 px down,
  so at 1440×900 only the top sliver of the sphere is visible without
  scrolling. The "real 3D" claim is invisible on arrival.
- Two floating frosted cards overlap the panel's lower corners. They read
  as decoration: same shape, same size, same treatment, no clear reason
  to exist beyond filling space.
- Below the fold the page is a stack of similar-width sections, each
  centred, each with an aqua eyebrow label, a two-line bold heading and
  a centred paragraph. The rhythm never changes, so no section is
  memorable.
- The Pillars section is the one deliberate exception (asymmetric BUILD
  panel + stacked pair) and it is the strongest section on the page.

### Build Studio (before) — `build-studio-before.webp`

- Dense, honest engineering UI: component library left, hub-and-spoke
  canvas centre, inspector right, spec JSON bottom. Information-dense
  and readable. Not in scope for this redesign; kept as the reference
  for what the landing page must stay truthful to (real primitives,
  real validation, real spec).
- Relevant lesson for the landing page: the studio's visual language is
  hairlines, mono labels, small caps and flat panels — not pills and
  glow. The landing page should feel like the front door to *this*
  tool, not to a different product.

### Evaluation Studio (before) — `evaluation-studio-before.webp`

- Same density and honesty: Overview / Datasets / Evaluations / Results
  / Compare tabs, metric tiles, "No evaluations yet" empty states that
  say what to do next. Same lesson as Build Studio. Also confirms the
  product truth the landing page must carry: evaluation, replay and
  comparison are live; the Integrate pillar (SDK, adapters) is next.

## 2. What makes the existing UI look generic

Measured against the PDF's "68 patterns" idea (Impeccable) and the
before-screenshots, the generic tells are:

1. **Centred everything.** Headline, subcopy, CTAs, microcopy, every
   section heading — all centred. Centred type is the default AI
   layout; it removes composition decisions instead of making them.
2. **Every button a capsule.** Primary, secondary and ghost are all
   `rounded-full`. There is no hierarchy of shape, only of colour.
3. **Every section a card or a centred block.** Rounded rectangles
   with borders repeat in Pillars, Components, Integrations,
   EvaluationProof, Documentation and FinalCta. Same radius family,
   same padding, same hover border.
4. **The 3D is a poster, not a presence.** It sits inside a panel
   below the fold, static in composition, with labels that never move
   relative to anything. It could be a screenshot and nobody would
   notice for the first five seconds.
5. **Eyebrow-label + bold-heading + paragraph, seven times.** The
   same section-heading component with the same tracking, size and
   rhythm. Repetition of a decent pattern is still repetition.
6. **Stale copy.** Components says the studio "ships in the next
   milestone" and FinalCta says "the studio is not live yet" — both
   false since Milestones 2–5B-2. Generic sites lie by omission;
   this one lies by outdated copy. The redesign fixes both.
7. **Floating cards without a job.** The two hero cards restate what
   the headline already says. Decoration pretending to be content.
8. **No editorial typography.** One system font stack, one weight
   (bold) doing all the expressive work, letter-spacing used the same
   way everywhere. Nothing to remember.

## 3. New visual concept and art direction

**Concept: "The harness, in section."**

The page is an engineering drawing that came alive. Dark midnight
field, hairline rules, mono technical labels, and one luminous machine
— the harness itself — rendered in real 3D and present from the first
pixel. Typography does the editorial work (a distinctive grotesque
display face, generous scale contrast); the 3D does the wonder; the
copy stays short, precise and honest.

**The one memorable moment:** the hero. Left-aligned display type on
the left third, the full harness machine occupying the right two
thirds at full viewport height, visible immediately at 1440×900 with
no scrolling. The machine is not a backdrop — it is the subject, and
the headline is its caption.

**What we borrow from the reference (PDF p6 method — name it
precisely):** the deep midnight field; the luminous aqua sphere with
labelled nodes as the single visual anchor; baby pink used for one
CTA colour only; the aqua horizon glow at the base of the hero;
restrained translucent depth. Composition only — never the globe,
never country nodes, never a photo of hands, never Globynk copy.
Note the deliberate departure: the reference is centred; this
redesign is left-aligned and split, because the brief requires the
3D to be visible in the first viewport rather than sitting below a
centred headline.

**Rules that keep it from sliding back into generic:**

- Left-aligned, asymmetric layouts. Centring is used once (Final CTA)
  and deliberately.
- Open compositions: hairlines, tables, rows and sticky columns instead
  of card grids. A border is a divider, not a container.
- One pink moment per viewport, maximum. Pink is the CTA and the two
  "key control" nodes — nowhere else.
- Aqua is light and structure (spokes, rings, hairlines, mono labels),
  never a wash. No purple anywhere. No gradient meshes.
- Every visual element maps to a real product fact: six nodes = six
  categories; spokes = membership in one HarnessSpec; pulses = events
  moving through the runtime; the comparison table = the PRD §5.20
  illustrative example, labelled as such.
- Motion is quiet and mechanical: slow rotation, energy pulses travelling
  spokes, pointer tilt of the decorative rig only. Nothing bounces,
  nothing spins for fun.

## 4. Typography choices

Self-hosted via Fontsource variable packages (bundled woff2, latin
subset; production build stays offline-safe — `next/font/google` stays
removed).

| Role | Font | Why |
|---|---|---|
| Display | **Space Grotesk Variable** (`@fontsource-variable/space-grotesk`) | Distinctive technical grotesque; wide, open, slightly quirky letterforms. Reads "engineering" without reading "developer documentation". Used for the hero headline, section titles and the wordmark. Weights 500–700, tight tracking (-0.02em to -0.03em), large sizes (clamp 3.5–5.5rem hero). |
| Body | **Inter Variable** (`@fontsource-variable/inter`) | Neutral, highly readable at small sizes; does not compete with the display face. Body copy 15–17px, relaxed leading (1.6–1.7), weight 400–500. |
| Technical / mono | System mono stack (unchanged: `ui-monospace, SF Mono, Menlo, Consolas…`) | Spec fragments, labels, numbers, table values. Keeps the engineering register without a third download. Uppercase mono micro-labels at 11px, tracking 0.18–0.22em, used sparingly — not on every section. |

**Hierarchy discipline:** display face only above 28px; body never in
the display face; one weight change per heading level (not size +
weight + tracking + colour all at once); em dashes kept out of
headlines; no three-part slogans.

## 5. Colour palette

Established tokens preserved exactly. Supporting shades only where a
new surface is needed.

| Token | Hex | Role |
|---|---|---|
| Aqua Jade | `#74FFED` | Primary accent: light, structure, links, mono labels |
| Midnight Abyss | `#171F44` | Environment: panels, hero field |
| Baby Pink | `#FF81D1` | CTA + two key-control nodes only |
| Deep Background | `#0B1020` | Page background |
| Primary Text | `#F4F7FF` | Headings, primary text |
| Supporting (existing) | `#2DD4C4` aqua-deep, `#1E2760` abyss-soft, `#10173A` abyss-deep, `#121A3D` panel, `#AAB3D6` mist-dim, `#7D88B3` mist-faint | Already in `@theme`; reused, not extended except where noted |

**New:** `--color-line` (aqua 14%) and `--color-line-soft` (mist 9%)
hairlines already exist — the redesign leans on them instead of card
borders. No new gradients: the page backdrop keeps its two restrained
radial washes; sections are flat ink/abyss with hairline separation.

## 6. Proposed landing-page composition

Same section order and anchor destinations (`#product`,
`#components`, `#integrations`, `#documentation`, `#evaluate`,
`#get-started`) — nav must not break.

1. **Nav.** Same structure (wordmark left, links centre, GitHub +
   Get Started right). Restyled: Space Grotesk wordmark; links as
   plain text with an aqua underline on hover (not pills); GitHub as
   a text link with the "Soon" label (still `https://github.com`, no
   fake repo URL); Get Started as a rectangular pink button
   (radius 10px, not a capsule). Frosted on scroll, as now.
2. **Hero (100vh, split).** Left column (~40%): mono eyebrow
   ("Open-source · Local-first · Python you own"), display headline
   "Build the Harness. Own the Intelligence." (aqua second line),
   two-sentence supporting copy, primary rectangular CTA "Start
   Building" → `#get-started`, secondary text link "Explore the
   platform ↓" → `#product`, and a hairline-divided fact row:
   "6 harness categories / 3 pillars / No cloud account". Right
   column (~60%, full hero height): the 3D harness machine, edge to
   edge, with the six projected labels. No floating cards. On mobile:
   headline → copy → CTAs → 3D (420px) → fact row.
3. **Pillars (`#product`).** Keep the asymmetric treatment (it was
   the best section), restyle type and radii. BUILD: wide panel with
   the real generated-`harness.py` fragment. INTEGRATE: capability
   list with an honest "SDK & adapters — next milestone" status.
   RUN & EVALUATE: same panel shape, pink accent, status "Replay
   live · Comparison live". Heading: "Everything around your agent.
   Finally engineered." (kept — it is specific, not generic).
4. **Components (`#components`).** No more six identical cards.
   New composition: sticky left column (section title + "six
   categories, one spec" note + link to Build Studio, which is live)
   and right column of six open rows. Each row: mono number, name in
   display face, one-line tagline, capabilities as plain text, scope
   note from the registry (per-run / per-tool-call / persistent).
   Rows separated by hairlines. Runtime Verification row is visibly
   marked PLANNED (no schema yet — PRD §5.3, F15). Stale "ships in
   the next milestone" copy removed; the section links to the live
   Build Studio.
5. **Integrations (`#integrations`).** Keep the honest list; restyle
   as an open table (name / kind / level / note) with hairline rows
   and no enclosing card. Add a three-line legend for the PRD §5.9
   integration levels (L1 outer wrapper / L2 instrumented / L3
   native) so "Planned — P1" reads as a defined state, not a shrug.
   No adapter is claimed built. LiteLLM/Ollama wording unchanged.
6. **How it works.** Pinned storytelling (desktop): left column
   pinned with the heading "Design. Compile. Prove it." and a
   progress hairline; right column scrolls the seven real steps —
   Design → Configure → Build → Run → Evaluate → Replay → Compare
   (the brief's sequence, matching the actual studio flow; replaces
   the old six-step list in `content.ts`). Each step: number, name,
   one sentence, and the studio it happens in where applicable.
   Mobile: stacked, no pin.
7. **Evaluation (`#evaluate`).** Keep the PRD §5.20 illustrative
   table (65→85%, 60→80%, 8,200→5,900, 35→75%) as an open table
   with hairlines — no card — with the "Illustrative example, not
   measured results" label kept prominent. Add two short lines under
   it: what a real comparison records (harness, dataset and evaluator
   versions; per-case changes; no significance claims without
   sufficient samples) and that a failed case can be replayed without
   another model call. Heading kept: "Don't guess. Compare."
8. **Documentation (`#documentation`).** Three rows, not three cards:
   name, one-line description, mono meta ("PRD.md · v1.0 · In the
   repository" / "Implementation Status · In the repository" /
   "Guides & Reference · Coming soon"). Heading kept.
9. **Final CTA (`#get-started`).** The one centred section. Big
   display type ("Your agent deserves better infrastructure."), one
   rectangular pink CTA — now a real destination: "Open Build Studio"
   → `/studio/build` (the studio is live; the old scroll-back-to-top
   behaviour and its stale comment go away). Secondary text link:
   "Explore the platform" → `#product`. Footnote kept honest:
   open-source, local-first, repository not public yet.
10. **Footer.** Same content and columns, restyled type (display
    wordmark, mono microcopy). Keep the working-name / PRD v1.0 /
    local-first lines.

## 7. Detailed 3D hero concept

**"The harness machine."** An original composition, not the reference
globe: a luminous agent core at the centre of a tilted orbital rig,
six component nodes on the ring, energy moving along the spokes.

- **Core:** three layered shells — inner emissive sphere (deep blue
  `#0d2b52`, aqua emissive), a slowly counter-rotating icosahedron
  wireframe lattice, and a faint outer halo shell (BackSide, opacity
  ~0.05). One focal point, not three competing glows.
- **Ring:** six nodes at the existing `content.ts` positions (kept so
  the proven label projection still works), each an emissive sphere
  with a faint halo. Tool Governance and Verification keep the pink
  highlight. Thin aqua spokes core→node; faint ring links between
  neighbours.
- **Orbit rings:** two thin tilted torus rings (aqua, opacity ~0.35
  and ~0.18) at different inclinations — the "machine" read.
- **Energy pulses:** small bright spheres travelling outward along
  each spoke on a loop (staggered phases, ~2.4 s per trip), plus one
  pink pulse on the Verification spoke. This is the motion that says
  "events move through the runtime". Implemented as meshes whose
  position is interpolated along the spoke each frame — no shaders,
  no post-processing.
- **Shards:** five small translucent tetra/octahedron forms drifting
  slowly at the composition edges (transparent standard material,
  opacity 0.10–0.16, aqua with one pink). They give layered depth
  without a particle soup. The existing deterministic particle field
  (420 points, `mulberry32(42)`) stays, slightly dimmed.
- **Pointer response:** the decorative rig (rings, lattice, shards,
  particles) tilts gently toward the pointer (lerped, ±0.05 rad).
  The core, nodes and spokes do NOT move — node world positions stay
  fixed, so the DOM label projection stays correct. No camera moves
  on pointer (labels would desync).
- **Scroll:** the hero canvas container gets a subtle GSAP scrub
  (scale 1 → 1.06, y drift) as the hero leaves the viewport. Labels
  are DOM siblings inside the same transformed container, so they
  travel with the canvas.
- **Composition at 1440×900:** the machine fills the right ~60% of
  the viewport, top to bottom. Camera fov 42, z responsive (7.2
  desktop / 8.8 tablet / 11.2 mobile, as proven). Node labels are the
  same plain-DOM projected pills — never drei `<Html>`.

## 8. Lighting, materials and camera plan

- **Lights:** ambient 0.45; aqua point light at the core (intensity
  ~28, distance 9, decay 2) — the light source *is* the core;
  white rim point light from upper right (intensity ~12); pink point
  light low intensity (~8) from lower left, near the two pink nodes.
  No light is added for the shards; they catch the core light.
- **Materials:** core standard material (roughness 0.25, metalness
  0.15, emissive `#1a8f86` 0.7); lattice basic wireframe aqua 0.28;
  halo basic BackSide aqua 0.05, depthWrite off; nodes standard,
  emissiveIntensity 1.4; rings basic aqua, transparent; spokes drei
  `Line`, opacity 0.45; pulses basic material, full bright aqua/pink
  (they are the brightest points in the scene — restrained count,
  six + one).
- **Contrast rule:** most of the scene is dark (ink/abyss). Only the
  core, the six nodes and the pulses emit. "Do not make everything
  glow" — the halo and rings are faint on purpose.
- **Camera:** memoised prop (`useMemo`, fov 42, `[0, 0.35, 7.2]`),
  `CameraRig` sets responsive z and projects labels only after
  `camera.lookAt(0,0,0)` + `updateMatrixWorld()` +
  `updateProjectionMatrix()` — the two hard-won M1 rules, preserved
  exactly. DPR capped `[1, 1.75]`, antialias on, alpha on.
- **Fallback:** the existing `HeroFallback` 2D composition is kept
  and re-composed to the new layout (same six nodes, same labels);
  the error boundary stays. The loading state keeps the CSS orb.

## 9. Animation storyboard

GSAP 3.15 + ScrollTrigger for scroll choreography; Framer Motion
kept for small UI interactions (nav, mobile menu, `Reveal` where it
already works). One system per job, no double animation on the same
element.

| Moment | Technique | Detail |
|---|---|---|
| Page load, hero | GSAP timeline | Eyebrow fades in; headline lines rise with a 0.09 s word stagger (manual word spans — SplitText is Club-only, not used); subcopy, CTAs and fact row follow at 0.08 s intervals; the 3D canvas fades/slides in from the right (opacity + x 24px) over 1.1 s. Total < 1.6 s. |
| Hero, continuous | R3F `useFrame` | Core lattice rotates (y −0.08, x +0.04 rad/s); outer group rotates y +0.12; pulses travel spokes; shards drift; pointer tilt lerps toward the pointer. All paused when `prefers-reduced-motion` (frameloop `"demand"`). |
| Hero, scroll | GSAP ScrollTrigger scrub | Canvas container scale 1 → 1.06 and yPercent 0 → 6 as the hero exits; headline column fades slightly. Scrub, not a toggle — it tracks the scroll position. |
| Sections entering | Framer `Reveal` (existing) | Fade-and-rise, once, 0.7 s, staggered delays. Kept — it works and is reduced-motion aware. |
| Components rows | ScrollTrigger batch | Rows reveal one by one as they enter (opacity + y 16px, stagger 0.06); the sticky left column stays put. |
| How it works | ScrollTrigger pin (desktop ≥1024px only) | Left column pinned while the seven steps scroll past on the right; a hairline progress indicator fills with scroll. Mobile: no pin, normal flow. |
| Integrations / Evaluation tables | Reveal only | Tables are information; they should not perform. Simple entrance. |
| Nav | Framer/CSS | Frosted background after 24px scroll (existing); link underline grows on hover (CSS). |
| Buttons | CSS transitions | Primary: background + shadow shift 200ms; secondary: border brightens; tertiary link: arrow translates 2px. No scale bounce, no shine sweep. |
| Reduced motion | Global guard | `prefers-reduced-motion`: all GSAP timelines render final states immediately; ScrollTrigger pin disabled; 3D frameloop `"demand"` (static frame); CSS animations forced to 0.01ms (existing global rule stays). A `useReducedMotion` gate in the GSAP helper enforces this in one place. |

## 10. Desktop and mobile design approach

**Desktop (1440×900, the design target):** 12-column grid, max-w-7xl
(1280px) content width. Hero is exactly 100svh with the split
layout; the machine is fully visible without scrolling. Sections use
`py-24/32`; asymmetric grids (5-col pillars, sticky 4/8 components
split, pinned 5/7 how-it-works). No horizontal overflow (existing
`overflow-x: clip` stays; verify `scrollWidth == innerWidth`).

**Tablet (768–1023):** hero stacks to headline → CTAs → 3D (520px)
→ fact row; pillars 1-column; components sticky column becomes a
normal heading; how-it-works unpinned. Camera z 8.8.

**Mobile (390×844):** single column, 16–20px gutters. Hero headline
clamp floor 2.75rem; CTAs full-width stacked (primary first);
3D canvas 420px with camera z 11.2 (proven value — side labels must
stay inside ~78% of canvas width). Component rows stack (number +
name row, tagline, capabilities). Tables scroll horizontally inside
their container (existing `overflow-x-auto` pattern) — never the page.
Nav collapses to the existing accessible mobile menu. Verify no
overflow, no clipped labels, no overlapping content at 390px.

**Touch:** no hover-dependent information; pointer tilt is
pointer-only and degrades to nothing on touch; pulses and rotation
continue (they are ambient, not interactive).

## 11. Technical implementation strategy

**Dependencies (installed 2026-12-09, verified):** `gsap@3.15.1`,
`@fontsource-variable/space-grotesk`, `@fontsource-variable/inter`.
No other new dependency. ThreeUI / Meng To components evaluated and
**not** installed: the hero is a bespoke scene for this product, and
a library section would fight the art direction (see PDF analysis).
No Claude-Code skill is installed — this is a Muse environment, not
Claude Code; the skills' *methodology* (design plan first, taste
checks, real-browser review) is what was adopted, not their install
commands.

**Files to modify (landing only):**

- `src/app/layout.tsx` — import the two Fontsource variable CSS
  files (bundled, offline-safe).
- `src/app/globals.css` — `--font-display` (Space Grotesk) and
  `--font-sans` (Inter) tokens; keep all colour tokens identical;
  add a `.font-display` utility via Tailwind theme (font tokens are
  automatic in v4: `--font-display` → `font-display` class); adjust
  selection/scrollbar if needed; keep the reduced-motion block.
- `src/lib/tokens.ts` — unchanged (3D colours already in sync).
- `src/lib/content.ts` — lifecycle steps 6 → 7 (Design, Configure,
  Build, Run, Evaluate, Replay, Compare); fix the stale Components
  note (studio is live); keep all other copy unless a section
  rewrite needs a wording change (record any change here).
- `src/components/ui/Button.tsx` — new shape system: primary and
  secondary become `rounded-[10px]` (deliberate, not capsule);
  add a `link` variant (text + arrow, no border) for tertiary
  actions. **Check studio usages of Button first** — if studios use
  it, keep the change compatible (radius change is visual only; the
  studio top bars use their own styles — verify by grep before
  editing).
- `src/components/ui/SectionHeading.tsx` — add an `align="left"`
  path already present; restyle eyebrow to mono 11px and title to
  `font-display`; keep the centred default for the Final CTA only.
- `src/components/landing/Navbar.tsx` — restyle (wordmark in
  display face, text links with underline hover, rectangular CTA);
  destinations and GitHub "Soon" behaviour unchanged.
- `src/components/landing/Hero.tsx` — full rewrite to the split
  layout + GSAP entrance timeline + fact row; floating cards removed.
- `src/components/three/HarnessOrbit.tsx` — rewrite the scene to
  the "harness machine" (§7–8); keep the file path, the export
  signature (`{ reducedMotion }`), the memoised camera, `CameraRig`
  projection rules and the DOM-label overlay. Add pulses, rings,
  shards, pointer tilt of the decorative rig only, and pause-on-
  offscreen (IntersectionObserver → `frameloop`).
- `src/components/landing/HeroScene.tsx` — keep the lazy load,
  error boundary and fallback structure; re-compose `HeroFallback`
  to the new layout; keep `SceneLoading`.
- `src/components/landing/Pillars.tsx` — restyle; keep the
  asymmetric layout and the real code fragment; statuses unchanged.
- `src/components/landing/Components.tsx` — rewrite to sticky
  left + open rows (§6.4); registry scopes added from
  `registry.py`; Runtime Verification marked PLANNED; stale copy
  removed; link to live `/studio/build`.
- `src/components/landing/Integrations.tsx` — restyle to open
  table + L1/L2/L3 legend; data unchanged.
- `src/components/landing/HowItWorks.tsx` — rewrite to pinned
  left + scrolling steps (GSAP ScrollTrigger, desktop only).
- `src/components/landing/EvaluationProof.tsx` — restyle to open
  table; rows and illustrative footnote unchanged; add the two
  evidence lines.
- `src/components/landing/Documentation.tsx` — rewrite to open
  rows; content unchanged.
- `src/components/landing/FinalCta.tsx` — restyle; primary CTA now
  "Open Build Studio" → `/studio/build` (real destination); remove
  the stale scroll-to-top comment/behaviour.
- `src/components/landing/Footer.tsx` — restyle type; content
  unchanged.
- `src/lib/gsap.ts` (new) — `gsap` + `ScrollTrigger` registration,
  `prefersReducedMotion()` guard, `heroTimeline()` and
  `pinSection()` helpers. All landing GSAP use goes through it.
- `src/app/page.tsx` — section order unchanged; remove the
  `rule-aqua` divider after Hero if the new hero's bottom edge
  already carries the fact row (decide during implementation;
  record the decision).

**Do not touch:** `PRD.md`, Python core, any `/studio/*` route,
`src/lib/studio/*`, `src/lib/run/*`, `src/lib/evaluate/*`,
`src/lib/replay/*`, `src/lib/compare/*`, `schema.snapshot.json`,
`HarnessOrbit`'s public contract beyond the scene itself.

**Verification (before reporting):** `npx tsc --noEmit`, `npm run
lint`, `npm run build` (all must pass); production server on :3100 +
core on :8000; headless-Chromium screenshots desktop 1440×900
(full page + hero-only) and mobile 390×844, with the 3D loaded;
checks: no overflow, no overlap/clipping, no console errors, no
failed requests, reduced-motion render, WebGL-fallback render,
studio routes still load (`/studio/build`, `/studio/run`,
`/studio/evaluate`, one replay route). Update
`docs/IMPLEMENTATION_STATUS.md` (new current stage + limitations)
and the landing status in `README.md` if it mentions it.

## 12. Performance and accessibility strategy

- **3D cost:** lazy-loaded (`next/dynamic`, `ssr: false`) as now;
  DPR capped 1.75; no post-processing, no transmission materials,
  no shadows; ~500 particles + ~15 meshes + 7 pulses — well within
  the existing scene's budget. `frameloop` switches to `"demand"`
  when the hero is off-screen (IntersectionObserver) and when
  reduced motion is on. The canvas is `aria-hidden`; the scene's
  meaning is carried by the DOM labels and the surrounding copy.
- **Fonts:** two variable woff2 files, latin subset, `font-display:
  swap` (Fontsource default); no external font requests at runtime;
  build works offline (verified: the packages install from the npm
  registry and bundle locally).
- **GSAP:** ScrollTrigger only on the landing page; `ScrollTrigger.refresh()`
  after fonts load (font swap changes layout heights — refresh on
  `document.fonts.ready`); all triggers killed on unmount
  (`gsap.context` / `useGSAP`-style cleanup via `ctx.revert()`).
  No layout shift: hero is fixed 100svh; section reveals animate
  opacity/transform only (compositor-friendly).
- **Images:** no new raster images. The 3D is geometry; the fallback
  is CSS/SVG. Nothing to optimise.
- **Accessibility:** semantic landmarks kept (`header`, `main`,
  `section` with `aria-labelledby` where headings exist, `footer`);
  focus-visible outlines on all interactive elements (existing
  aqua outline kept); colour contrast: mist on ink passes; aqua
  11px mono labels are decorative-adjacent (never the sole carrier
  of meaning); the 3D canvas is decorative (`aria-hidden`) with a
  text equivalent in the fallback's `aria-label` and the page copy;
  reduced-motion behaviour verified by screenshot with
  `prefers-reduced-motion: reduce` forced; keyboard: mobile menu
  keeps Escape-to-close; pinned section must not trap scroll on
  keyboard users (pin is scroll-driven, not focus-driven).
- **Honesty (unchanged):** no fabricated numbers; the comparison
  table stays labelled illustrative; Runtime Verification and
  framework adapters stay visibly planned; GitHub stays "Soon" with
  no fake URL; no fake signup/download anywhere.

---

## Decisions log (filled during implementation)

- [x] Button radius change — studio usages checked (grep, 2026-12-09):
  `Button` is imported by 9 studio files (StudioTopBar, RunConfig,
  TraceExplorer, Overview, DatasetLibrary, EvaluationSetup,
  EvaluationResults, Comparison, ReplayShell). Changing the default
  radius would restyle the studios — out of scope. Decision: keep the
  default pill shape; add an opt-in `shape="rect"` prop (10px radius)
  used only by landing components, plus a `link` variant for tertiary
  actions. Studio rendering unchanged.
- [x] `rule-aqua` divider after Hero — KEPT. The new hero ends with
  the fact row's top border inside the left column and the 3D column
  bleeding to the bottom edge; the full-width aqua hairline still
  separates the hero from the product intro cleanly.
- [x] Pinned HowItWorks — implemented as CSS sticky left column +
  GSAP ScrollTrigger scrub progress fill, NOT a ScrollTrigger pin.
  Pinning a grid column with ScrollTrigger risks pin-spacing layout
  shifts; sticky achieves the same pinned storytelling
  deterministically, and GSAP still owns the scroll-linked progress.
  Recorded in HowItWorks.tsx header comment.
- [ ] Any `content.ts` wording change beyond lifecycle steps + stale-note fix, with reason.
- [x] Anything the PDF analysis doc adds that this plan missed —
  reconciled 2026-12-09 after reading
  `WEBSITE_DESIGN_SKILLS_PDF_ANALYSIS.md` §§6–8 in full:
  - **GSAP (§7.4 / checklist item 10):** the analysis recommends
    Framer Motion only and not adding GSAP. NOT followed: the task
    brief explicitly instructs "Use GSAP and ScrollTrigger where
    appropriate" and "GSAP is explicitly wanted". Per the PRD §0.2
    decision hierarchy (latest user instruction first), GSAP stays
    (3.15.1, already installed); Framer Motion remains for small UI
    interactions — exactly the brief's division. The restraint
    principle is preserved via the four-technique motion budget (§9).
  - **Fonts (§7.7 / item 1):** the analysis assumes a system-stack
    font plan because `next/font/google` is unreachable. NOT
    followed as written: the brief explicitly wants a distinctive
    display font + readable body font, "self-hosted or bundled so
    production builds remain reliable offline". Fontsource variable
    packages bundle woff2 locally with no runtime fetch, so they
    satisfy the offline requirement *and* the brief's font
    instruction. Space Grotesk + Inter (variable) stand; the
    offline build will be verified by `npm run build`.
  - **Impeccable (§7.6 / item 18):** ADOPTED as a manual review
    step. Impeccable cannot run here; the 68 slop patterns
    (impeccable.style/slop) become a manual check during
    verification — attempt to fetch the pattern list; if
    unreachable, review against this plan's §2 generic-tells list.
  - **Floating-card parallax (item 9):** NOT APPLICABLE — the two
    floating hero cards are removed in this redesign (brief: no
    floating cards without a clear purpose). Parallax applies to
    the hero canvas on scroll instead (§9).
  - **One special moment (item 3):** CONFIRMED — the hero machine
    is the one special moment; every other section is quieter; one
    pinned section maximum.
  - **ThreeUI (§7.5):** CONFIRMED — not installed; the hero is a
    bespoke scene; no named section needs it.
  - **No skill installs (§7.1–7.2):** CONFIRMED — none of the nine
    Claude-Code skills is installed or ported; the PDF is used as a
    methodology reference only, which is what this plan does.
