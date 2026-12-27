# Agenstruct Landing Page — Redesign Plan

**Status:** Plan for review. No code has been written against it.
**Scope:** the landing page only (`apps/studio/src/app/page.tsx` and
`src/components/landing/` + `src/lib/content.ts` + `src/app/globals.css`).
**Out of scope (do not touch):** the hero's globe, composition and
focus transformation; Build / Run / Evaluation Studios; the Python
core; the PRD; any backend behaviour. No new dependencies. No invented
capabilities or content.

**Inputs:** `WEBSITE_30_AI_TELLS_ANALYSIS.md` (the PDF's 30 tells),
`AGENSTRUCT_30_TELLS_WEBSITE_AUDIT.md` (where each tell sits on this
page), `AGENSTRUCT_HOW_IT_WORKS_SPEC.md` (the new diagram section),
the Ratel How It Works recording
(`docs/reference/website-redesign/ratel-how-it-works-screen-recording-2026-12-09.mp4`),
the PRD (v1.0), and the live page.

**The diagnosis in one sentence:** the page's identity is right and
its structure is right; the problem is **distribution** — two accents
used everywhere, gradients and glows in every section, and one
cluster (Pillars + Final CTA) where five tells converge. The fix is
mostly subtraction plus one addition (the How It Works diagram).

---

## 1. Visual identity — what the page is

Agenstruct is a serious developer infrastructure product for people
who build and evaluate agent harnesses. The page should feel like a
well-made instrument panel and a well-edited technical document at the
same time: precise, quiet, dark, with one bright signal colour and one
human colour. It should never feel like a SaaS marketing site, a
consumer app, or a demo of a design system.

**Design principles (decide by these, in order):**
1. **Evidence over decoration.** If a visual element does not show
   the product, name a real artefact, or mark a real state, remove it.
2. **One signal colour.** Aqua is the signal. Everything else is
   structure (navy), text (mist), or the single human colour (pink).
3. **Open over boxed.** Rows, tables, lists and diagrams; panels only
   where content genuinely needs a container (code, a diagram, one
   feature panel per page).
4. **Honest states.** Planned is labelled Planned. Illustrative is
   labelled illustrative. A gate that stops a run is described as a
   stop, not an approval flow.
5. **The product is the picture.** The hero machine, the real code,
   the real trace, the real studio screenshots — these are the visuals.
   Nothing drawn only to fill space.

---

## 2. Colour usage rules — strict, and enforced by review

**Palette (unchanged):** Deep Background `#0B1020` · Midnight Abyss
`#171F44` · Primary Text `#F4F7FF` · Aqua Jade `#74FFED` · Baby Pink
`#FF81D1`. Text scale: `mist` `#e8edf9`, `mist-dim` `#aab3d6`,
`mist-faint` `#7a84a3` (never below 12px, never for body copy).
Hairlines: `line-soft` `rgba(244,247,255,0.08)`.

| Role | Colour | Where it may appear | Where it must not |
|---|---|---|---|
| Dominant accent | Aqua Jade `#74FFED` | Active states, the focus caption, hero accent words, one element per section, links, the trace rail, diagram paths | Never as a background fill larger than a chip; never two aqua elements fighting in one viewport |
| Secondary accent | Baby Pink `#FF81D1` | **One element per viewport, maximum.** The primary CTA button (it is the one pink in the navbar/hero viewport); the approval-gate node (the one pink in the How It Works viewport); the "Key control" badge (the one pink in Components) | Never pink + aqua together in the same element; never pink for body text; never pink glows/shadows |
| Structure | Midnight Abyss `#171F44` | Panels, node squares, table headers, the hero crown wash, the footer field | Never as a gradient endpoint with another colour |
| Depth | Deep Background `#0B1020` | The page field, and nothing else | Never lightened to create "sections" — sections are separated by hairlines and spacing, not by background changes |
| Text | `#F4F7FF` / mist scale | All copy | Never pure white `#FFFFFF` on a panel; never `mist-faint` below 12px |

**Dim aqua:** add a token `aqua-dim` (`#74FFED` at 60% opacity,
`rgba(116,255,237,0.6)`) and use it for eyebrows, step numbers,
mono labels and secondary links. Full-brightness aqua is reserved
for the hero accent words, the focus caption, active states, and one
element per section. This single change removes the "neon everywhere"
feeling (Tell 27) without touching the palette.

**Gradients — the rule:** no `bg-gradient-to-*` on any panel, card or
button. The only gradients permitted are: (a) the abyss crown behind
the hero type (flat navy wash, already there, kept); (b) the 3D
scene's own materials (the machine is a product visual, not a CSS
gradient). Everything else is a flat surface + a hairline border.
Delete the gradients in `Pillars.tsx` (both panels) and
`FinalCta.tsx`, the two radial washes in `.page-backdrop`, the aqua
horizon wash in `Hero.tsx`, and the radial glow in `FinalCta.tsx`.

**Glows, orbs, dot grids — the rule:** no radial glow divs, no
`shadow-panel`, no `shadow-glow`, no `.dot-grid`. Delete all three
`.dot-grid` uses (HeroScene, Hero, Final CTA) and the dead
`.frost-card` class and the unused `--shadow-glow-*` tokens in
`globals.css`. Remove `shadow-panel` from the Pillars BUILD panel and
the Final CTA panel. Remove the pink glow shadow from the primary
button in `Button.tsx` (both states). Keep shadows only for the fixed
navbar and the mobile menu (the PDF's allowed use).

**Per-viewport pink audit (check at review):** open the page at
1440×900 and count pink elements in each viewport-height band. More
than one pink element in any band = remove one. The bands today: hero
(CTA + accent words — the accent words are aqua, so the CTA is the
one pink: OK); Pillars (second panel badge + pink checkmarks — after
the checkmark removal, the badge is the one pink: OK); Components
("Key control" badge: OK, it is the section's one pink); How It Works
diagram (gate node: OK); Final CTA (primary button: OK).

---

## 3. Typography

**Keep the current stack, with reasons (not defaults):**
- **Display — Space Grotesk Variable** (self-hosted). Distinctive,
  technical, not a default. Keep for all headings, the wordmark, and
  numbers that are meant to be read as figures.
- **Body — Inter Variable** (self-hosted). The PDF names Inter as a
  tell; the judgement call is to **keep it for body copy only**,
  because a developer product's long explanatory copy needs a neutral,
  highly legible face, and because the page's distinctiveness already
  comes from Space Grotesk display + system mono. The decision is
  recorded here so it is a choice, not an oversight. If a future
  review finds the body still reads generic, the first change is not
  the font — it is the copy (see §8).
- **Monospace — system mono stack** (`ui-monospace, SFMono-Regular,
  Menlo, Consolas, "Liberation Mono", monospace`). Keep, and use it
  more: mono is the page's most distinctive voice after Space Grotesk.
  Mono carries labels, eyebrows, filenames, event names, numbers in
  tables, the trace rail, and code. Never set mono in a colour below
  `mist-dim` at 11px.

**Hierarchy (one scale, no exceptions):**
- H1 (hero): `text-5xl sm:text-6xl lg:text-7xl`, Space Grotesk 600,
  `tracking-[-0.02em]`, `leading-[1.02]`. One per page.
- H2 (section): `text-3xl sm:text-4xl lg:text-[2.75rem]`, Space
  Grotesk 600, `tracking-[-0.01em]`, `leading-[1.08]`. One per section.
- H3 (sub-section / panel title): `text-xl sm:text-2xl`, Space
  Grotesk 600, `leading-snug`.
- Eyebrow: 11px mono, uppercase, `tracking-[0.18em]`, `aqua-dim`.
  Never full aqua, never larger than 12px.
- Body: 16px Inter, `leading-relaxed`, `mist-dim` on dark. Lead
  paragraphs 17–18px.
- Small / caption: 13–14px Inter, `mist-dim`. Minimum 12px for any
  text; `mist-faint` only at 12px+ and only for metadata (file paths,
  timestamps, "Coming soon").
- Code: 13px mono, `leading-relaxed`, aqua for keywords only where
  the sample is real code — do not syntax-highlight illustrative
  fragments into looking real.

**Em dashes — the copy rule:** zero visible em dashes anywhere on the
page. Rewrite `content.ts` and component JSX copy with short
sentences, commas, and "and". Verify with the count script
(`/tmp/agenstruct-audit/emdash.py`, or re-run `grep -c '—'` over
`src/lib/content.ts` and `src/components/landing/`). The audit found
~55; the target is 0. This is the single highest-impact copy change.

---

## 4. Button system

**Two variants, no more:**
- **Primary:** pink fill (`bg-pink`, `text-ink`), `rounded-[10px]`,
  `px-6 py-3`, Space Grotesk 600, 15px. No glow shadow, no gradient.
  Hover: `hover:bg-[#ff9ad9]` (a lighter pink, not a shadow). Focus:
  2px aqua outline, offset 2px. Used for the one action per viewport:
  navbar "Get Started", hero primary, Final CTA primary. All three go
  to `/studio/build`.
- **Secondary:** transparent, 1px `border-line-soft`, `text-mist`,
  same radius/padding/type. Hover: `border-mist-faint` + `text-mist`.
  Used for "View the specification", "Documentation", and the GitHub
  link. No filled secondary buttons.
- **Text links:** aqua-dim, underline on hover only, no arrow unless
  the link leaves the page (then a static `ArrowUpRight`, 14px).
- **Arrows:** static, always. No animated arrows (Tell 25). No arrow
  on the primary button's label — the button is the affordance.
- **Disabled / "Soon":** the GitHub link keeps its honest "Soon"
  suffix (mono, 10px, `mist-faint`) and its `href` to github.com with
  the label — do not make it look clickable as a repo link before the
  repo exists. When the repo is public, the "Soon" suffix is removed
  and the link becomes a normal secondary button.

---

## 5. Borders, radii, surfaces, spacing

**Radii — three sizes, no more:**
- `4px` — code panels, diagram nodes, data tables, the trace rail's
  nodes, input-like surfaces.
- `10px` — buttons, controls, chips, the mobile-menu button.
- `16px` — at most **one** large feature panel per page (the Pillars
  BUILD panel, if it stays a panel; the Final CTA, if it stays a
  panel — not both). Every other panel is 4px or 10px.
- Delete the tokens `--radius-card: 1.5rem` and
  `--radius-panel: 2rem` (or reset them to 16px and 10px and update
  every use). Icon chips: `rounded-md` (6px). Pills/badges: keep
  `rounded-full` only for true pills (PRE-RELEASE, PLANNED, version
  badges); tracker chips in ProductDemo become `rounded-[10px]`.

**Surfaces:**
- Page field: flat `#0B1020`. No section background changes.
- Panel: flat `bg-abyss/60` or `bg-abyss`, 1px `border-line-soft`.
  No gradient, no shadow, no blur (except the navbar).
- Table: no panel at all — hairlines between rows, header row in mono
  11px `mist-dim`, no row hover background (Tell 26).
- Code sample: flat `bg-ink-soft`, 1px `border-line-soft`, 4px radius,
  mono 13px. Header row (filename + "Example" label) in mono 11px.
- Diagram (How It Works): flat field, SVG paths, node squares
  `bg-abyss` + `border-line-soft`, 16px radius on the node squares
  only (they are the section's one 16px element).

**Spacing:**
- Section vertical rhythm: `py-24 sm:py-28` (keep). Section gap
  between heading and content: `gap-12 lg:gap-16` (keep).
- Inside a section, content blocks are separated by hairlines
  (`border-t border-line-soft`) and `py-8` — not by boxes.
- The page's two connective threads (ProductDemo's trace rail and the
  new How It Works diagram's main path) use the same visual language:
  1px aqua hairline + 8px square nodes, so the page reads as one
  system.

---

## 6. Motion direction

**Principles:**
- Motion explains a process (the loop, the focus transformation, the
  trace rail filling with scroll). It never decorates a static element.
- One motion system: GSAP + ScrollTrigger, already in the project. No
  new animation library, no CSS keyframe flourishes, no autoplay
  video.
- Every animated element has a settled state that is complete on its
  own (a visitor who never scrolls, or who has reduced motion on,
  sees the finished page, not a half-drawn one).

**Per element:**
- **Hero:** unchanged (GSAP intro tween to focus 0.7 over 2.4 s +
  scroll scrub to 1.0; reduced motion renders the organised state
  immediately). No change in this plan.
- **Section reveals:** keep the existing `Reveal` (fade + 24px rise,
  once). No stagger cascades, no per-card delays — a section's
  children reveal together.
- **How It Works diagram:** scroll-scrubbed activation + one-time
  8 s intro (see the spec). The intro plays once and stops. Scroll up
  reverses it. Reduced motion: settled diagram, click-to-activate only.
- **ProductDemo:** unchanged (sticky tracker + trace rail, already
  verified). Its tracker chips lose `rounded-full` (see §5) and its
  copy loses its 13 em dashes (see §8).
- **Buttons/links:** colour change only on hover (150 ms). No scale,
  no translate, no glow.
- **Never:** animated arrows, bouncing badges, pulsing dots (except
  the diagram's single loop pulse, which travels once during the
  intro), parallax on text, or any element that moves without the
  visitor scrolling.

---

## 7. Section-by-section recommendations

### Navbar + hero — preserve, two nits
- **Keep:** split hero, the 3D machine, the focus transformation, the
  focus caption, the navbar blur, the honest "GitHub — Soon".
- **Change:** (1) remove the aqua horizon wash and the dot grid behind
  the machine (Tells 1, 22, 23); keep the abyss crown wash behind the
  type column. (2) Point the hero primary CTA at `/studio/build`
  (the Final CTA already does — make them consistent). (3) Mobile-menu
  button: `rounded-[10px]`, `bg-white/5` stays.
- **Copy:** remove the hero's 2 em dashes.

### Pillars (product introduction) — restructure (biggest change)
- **Problem:** the weakest section; six tells converge (1, 5, 6, 14,
  16, 19) and it is the one place the page shows something the
  product does not produce (the `Harness(...)` sample).
- **New structure:** one wide BUILD panel (it carries the code
  evidence — it earns its panel) + INTEGRATE and RUN & EVALUATE as
  **open rows** in a list beneath it, each with a mono index (02, 03),
  a heading, two or three plain sentences, and a hairline separator.
  No second or third panel.
- **Code sample — accuracy fix (required):** replace the
  `Harness(...)` constructor with the real 12-file tree plus a short
  real `harness.yaml` fragment (the same content ProductDemo's Build
  stage already shows accurately — reuse it). Keep the header
  "support-agent — generated, yours to keep" and the "Example" label.
- **Lists:** remove all nine `Check` icons; the pillar bullets become
  plain sentences separated by hairlines. Remove both gradient
  backgrounds, the `shadow-panel`, and the `rounded-3xl`/`rounded-2xl`
  (BUILD panel: 16px — it is the page's one large panel; the code
  sample inside it: 4px).
- **Copy:** remove the section's em dashes; reword "not a generic
  workflow diagram" positively.

### Components (six categories) — keep, three nits
- **Keep:** open rows, sticky left column, real registry scopes,
  honest PLANNED label on Runtime Verification, the "Key control"
  badge on Tool Governance.
- **Change:** (1) remove the Lucide glyphs from the six icon chips
  (Tell 2) — the mono index (01–06) carries the structure; (2) change
  the icon-chip aqua to `aqua-dim` and the chip radius to `rounded-md`;
  (3) remove the section's em dashes; reword "they are not steps in a
  left-to-right workflow" positively.

### Integrations (Build and Integrate / BYOA) — keep, two nits
- **Keep:** the L1/L2/L3 table, the honest legend, the Planned labels.
- **Change:** (1) remove the row hover background (Tell 26);
  (2) check the "Generic Python callable" row — it must carry an
  availability marker consistent with the other rows ("Planned — P1"
  or "In progress"), since the generic callable adapter is P1 work,
  not shipped. Verify against the implementation before writing the
  label.

### How It Works — replace with the diagram
- Per `AGENSTRUCT_HOW_IT_WORKS_SPEC.md`. The old seven-row list is
  deleted; its content is preserved (Configure folds into Design;
  Replay and Compare become the loop's return branches). Same position,
  same anchor, same heading copy. This is the plan's one addition, and
  it is also the fix for the section's thinness and for the
  heading-repetition problem (§8).

### ProductDemo — keep, three fixes
- **Keep:** structure, sticky tracker, trace rail, the one-example
  discipline, the "Scripted walkthrough — illustrative example"
  label.
- **Change:** (1) remove its 13 em dashes; (2) tracker chips
  `rounded-full` → `rounded-[10px]`; (3) **add one real studio
  screenshot** in stage 04 (Inspect) — the real Run Studio trace
  timeline, captured from the live studio — so the page contains at
  least one screenshot of the actual product (Tell 18). The
  screenshot needs no "illustrative" label; the other panels keep
  theirs.

### EvaluationProof — keep, one nit
- **Keep:** the table, the honest "Illustrative" header label, the
  PRD §5.20 figures.
- **Change:** remove the row hover background (Tell 26) and the
  section's em dashes. Nothing else.

### Documentation — keep, three nits
- **Keep:** open rows, honest "Coming soon" states.
- **Change:** (1) remove the Lucide glyphs from the three rows
  (Tell 2); (2) remove the copy's 5 em dashes; (3) icon chips
  `rounded-xl` → `rounded-md`.

### Final CTA — strip to a flat panel
- **Problem:** the second-weakest section; five tells in one panel
  (1, 5, 19, 22, 23).
- **Change:** flat `bg-abyss` surface, 1px `border-line-soft`,
  16px radius at most (or 10px if the Pillars BUILD panel keeps
  16px — only one 16px panel per page), no gradient, no
  `shadow-panel`, no radial glow, no dot grid. Keep the centred
  composition (one centred moment is a deliberate choice), the
  heading, the copy, and the primary button to `/studio/build`.
- **Copy:** remove the section's em dashes.

### Footer — keep, three fixes
- **Keep:** working-name note, local-first note, the column structure.
- **Change:** (1) add License / Contributing / Security / Contact
  links once the repository is public (Tell 29 — the OSS equivalents
  of policy pages; do not invent policy pages before then);
  (2) make the "Pillars" column real links to the section anchors;
  (3) remove the copyright line's em dash.

---

## 8. AI-generated design patterns to remove (checklist)

| # | Pattern (PDF tell) | Where | Fix |
|---|---|---|---|
| 1 | Harsh gradients | Pillars ×2, Final CTA, hero washes, `.page-backdrop` | Flat surfaces + hairlines; keep only the abyss crown |
| 2 | Lucide icons everywhere | Components ×6, Documentation ×3, `content.ts` | Remove from Components + Documentation; keep `Menu`/`X`/arrows |
| 5 | Shadows | `shadow-panel` ×2, button glow | Remove; keep navbar/menu shadow only |
| 6 | Same feature cards | Pillars | One wide panel + open rows |
| 9 | Em dashes (~55) | `content.ts` (34) + JSX (~23) | Rewrite to zero; verify with the count script |
| 14 | Inaccurate code sample | Pillars `Harness(...)` | Real 12-file tree + `harness.yaml` fragment |
| 16 | Checkmark bullets (×9) | Pillars | Plain sentences + hairlines |
| 19 | Big rounded corners | `rounded-3xl/2xl/xl` across the page | 4 / 10 / 16px system; one 16px panel |
| 22 | Glowing orbs | Hero washes, `.page-backdrop`, Final CTA glow | Remove; keep the emissive 3D core |
| 23 | Dot grid (×3) | HeroScene, Hero, Final CTA | Remove all three |
| 26 | Hover on non-clickable rows | Integrations, EvaluationProof | Remove row hover |
| 27 | Neon (full aqua everywhere) | Eyebrows, numbers, chips, links | `aqua-dim` for secondary labels; full aqua rationed |

**Not removed, deliberately (with reasons):** Inter body font (readability;
display + mono carry the identity — see §3); the navbar blur (the PDF's
allowed use); the centred Final CTA (one centred moment, deliberate);
the "It's not X" adjacent lines are reworded, not deleted, because the
negative definitions carry real meaning (a harness is not a workflow
diagram) — they are simply stated positively instead.

---

## 9. Existing elements to preserve

- The hero in full (globe, focus transformation, caption, composition,
  copy, split layout).
- The brand palette, exact values.
- The open row/table/list compositions of Components, Integrations,
  EvaluationProof, Documentation — they are already the right language
  and are the model for the Pillars restructure.
- The honest labels: PLANNED (Runtime Verification, adapters),
  "Illustrative" (EvaluationProof, ProductDemo), "Example" (code
  samples), "GitHub — Soon", "Coming soon — with Build Studio".
- ProductDemo in full (structure, tracker, rail, one-example
  discipline, the order #4821 walkthrough).
- The trace-rail visual language (aqua hairline + square nodes) —
  extended to the new How It Works diagram.
- The PRD's terminology everywhere (HarnessSpec, harness, trace,
  dataset, evaluation, replay, comparison — never "workflow",
  "pipeline", "agent platform", or "production deployment" for a
  local-first product).

---

## 10. Implementation order

Work in this order. Each step is independently verifiable and the page
stays shippable after each one. Do not start a step before the previous
one is verified in the browser.

1. **Copy first (no visual change, biggest tell removed).** Rewrite
   `content.ts` and component JSX copy to zero em dashes; reword the
   two "not X" lines positively; fix the "Generic Python callable"
   availability label. Verify: `grep -c '—'` returns 0 across
   `src/lib/content.ts` and `src/components/landing/`.
2. **Strip the decoration.** Remove the gradients, glows, dot grids,
   `shadow-panel`, button glow, `.frost-card`, and unused tokens
   (Tells 1, 5, 22, 23, 27). Verify in the browser: the page is flat
   navy + hairlines everywhere except the hero crown and the 3D core.
3. **Radii + icons + hover.** Apply the 4/10/16px system; remove the
   Lucide glyphs from Components and Documentation; remove row hover
   from Integrations and EvaluationProof. Verify at 1440 and 390px.
4. **Pillars restructure + code-sample accuracy fix.** One wide BUILD
   panel + open rows; real 12-file tree + `harness.yaml` fragment;
   checkmarks removed. Verify the sample against the compiler output.
5. **How It Works diagram.** Build per
   `AGENSTRUCT_HOW_IT_WORKS_SPEC.md`, replacing `HowItWorks.tsx`.
   Verify per the spec's checklist (including reduced motion and
   mobile vertical timeline).
6. **Real studio screenshot in ProductDemo stage 04.** Capture from
   the live Run Studio; add it; keep the "illustrative" label on the
   other panels. Verify the screenshot is current (re-capture if the
   studio UI changes).
7. **Final CTA strip + footer links.** Flat panel; License /
   Contributing / Security / Contact links (only once the repository
   is public — if it is not yet public, add the links as the last
   step of the repo-publication task, not before).
8. **Full verification pass.** `tsc`, `lint`, `build`; browser checks
   at 1440×900 and 390×844 for every section; the em-dash count at
   zero; the per-viewport pink audit (≤1 pink element per band);
   reduced-motion pass; no console errors; all studio routes still
   load. Re-run the 30-tells audit against the finished page and
   record the new tally in the audit doc.

**Estimated scope:** steps 1–4 and 7 are copy/CSS edits (half a day);
step 5 is the one real build (a day, including the mobile timeline and
reduced-motion work); step 6 is a capture + layout tweak. No new
dependencies at any step. No studio or backend work at any step.
