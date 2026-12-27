# Agenstruct Landing Page — Final QA Report (Step 8)

**Date:** 2026-12-10. **Scope:** complete landing-page verification and
quality audit — the final quality-control milestone of the landing-page
redesign (Steps 1–8). **Method:** live production build
(`http://127.0.0.1:3100/`, core on :8000, both verified 200) in headless
Chromium (raw CDP; no Playwright library installed in this VM), plus
source inspection to locate — never to substitute for — rendered
evidence. Every section was inspected live; no section was marked
verified merely because its component compiles. Screenshots are
viewport captures at real scroll positions (full-page stitching proved
unreliable: ScrollTrigger + viewport-resize behaviour).

**Companion documents:** final 30-tells table in
`docs/design/AGENSTRUCT_30_TELLS_WEBSITE_AUDIT.md`; per-step record in
`docs/IMPLEMENTATION_STATUS.md` (Step 8 entry).

---

## 1. Executive summary

**Verdict: PASS.** The landing page passes the final audit.

The redesign removed the cluster of generic defaults the Dec 9 audit
found. The final 30-tells tally is **PRESENT 0 · PARTIAL 4 ·
ABSENT 25 · NOT APPLICABLE 1** (original: 7 PRESENT / 10 PARTIAL /
12 ABSENT / 1 N/A), and all four partials are deliberate decisions or
gated on the repository becoming public — not oversights.

Step 8 itself found and fixed one genuine bug and three copy/colour
defects, all verified live after the fixes:

1. **Hero focus caption bug (genuine):** the caption threshold
   (`f ≥ 0.75`) could never be crossed by the intro tween, which
   targets 0.7 — the settled hero read "Coming into focus…" forever.
   Fixed with a one-threshold change (0.75 → 0.65); the settled hero
   now reads "In focus. One harness, six components".
2. **Zero visible em dashes** (was 103 before Step 1, one left after
   Step 7): the last mobile gate line, two ProductDemo caption lines,
   and the shared document title were rewritten; rendered text counts
   0 at desktop and mobile.
3. **Primary CTA arrows removed page-wide** (hero + Final CTA),
   resolving Step 7's known plan deviation; secondary-link arrows kept.
4. **Three audit findings corrected:** ProductDemo stage 01 copy now
   agrees with How It Works ("Five are live; Runtime Verification is
   planned"); Documentation badges now read "In the local repository";
   the Pillars RUN & EVALUATE badge is aqua-dim, leaving the pink "03"
   index as that row's one pink.

How It Works animation, ProductDemo screenshot provenance, the
7-viewport responsive matrix, and accessibility all verified with
measured values (Sections 6–9). TypeScript, lint, and production build
all pass; `/` is 119 kB / 233 kB First Load JS, unchanged from Step 7.
Console errors: 0. Failed requests: 0.

**No further redesign step is planned.** The next product decision
(Integrate/BYOA vs GitHub push first) is the user's open call.

---

## 2. Final 30-tells audit tally

| Classification | Count | Tells |
|---|---|---|
| PRESENT | 0 | — |
| PARTIAL | 4 | 10 (Inter body font), 18 (one real demo screenshot), 27 (aqua concentration), 29 (privacy/OSS links gated) |
| ABSENT | 25 | 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 25, 26, 28 |
| NOT APPLICABLE | 1 | 30 (process tell, not a page tell) |

Original Dec 9 audit: 7 PRESENT / 10 PARTIAL / 12 ABSENT / 1 N/A.

**Deliberate deviations, explained:**

- **Tell 10 (Inter body font) — PARTIAL, deliberate.** Inter Variable
  stays the body font (plan §3: readability for a developer product);
  display is Space Grotesk Variable, mono is the system stack. The
  display + mono carry the identity.
- **Tell 18 (no real demo) — PARTIAL.** One genuine Run Studio
  screenshot in ProductDemo stage 04 (run `797ef8e3a8ba`, 4 recorded
  events, provenance caption naming the run) plus the real 3D product
  visual in the hero and real compiler output in Pillars. Stages
  01–03, 05–06 of the demo remain hand-built SVG/JSON re-enactments,
  labelled illustrative. The plan asked for one screenshot; that is
  done. A real Build Studio canvas capture in Pillars is an optional
  future addition, not a Step 8 gap.
- **Tell 27 (neon colours) — PARTIAL.** Pink button glow removed;
  `aqua-dim` at 40 sites; full aqua rationed in most sections.
  Residual, deliberately left: ProductDemo concentrates
  full-brightness aqua on ~7 elements (active tracker node + label,
  rail fill, selected trace event, diff-addition line, "Improved",
  narrative chip, run command) and EvaluationProof uses full aqua for
  all four delta values. These are active-state / data semantics, and
  dimming them would cost contrast. The globe core is emissive by
  design (kept).
- **Tell 29 (privacy policy missing) — PARTIAL, correctly gated.**
  No Privacy/Terms/Contact links; no policy pages exist. The
  repository is not public, so the OSS equivalents (License /
  Contributing / Security / Contact) cannot be added without inventing
  placeholders; the footer stays honest ("repository is not public
  yet"). Add them as part of the repo-publication task, not before.
  Step 8 did make the Documentation badges honest ("In the local
  repository").

**Preserved technical conventions (not removed for the tally):**
genuine code samples, actual product diagrams, monospace technical
labels, the navbar blur (the PDF's allowed use), necessary loading
states in the Studios, the emissive globe core, pink Verification-spoke
pulse, pink-bordered globe node pills (from the approved visual
reference), pink as failure/status semantics (FAILED text, failure
callout, diff removed-line). The 16px radius appears twice page-wide
(BUILD panel + How It Works stage nodes) — each is its section's
sanctioned one 16px element.

Full per-tell evidence is in
`docs/design/AGENSTRUCT_30_TELLS_WEBSITE_AUDIT.md`.

---

## 3. Final colour distribution assessment

**Palette unchanged:** Deep background `#0B1020`, Midnight navy
`#171F44`, Primary text `#F4F7FF`, Aqua `#74FFED`, Pink `#FF81D1`.
`aqua-dim` (`rgba(116, 255, 237, 0.6)`) in use at **40 sites** — all
section eyebrows, step numbers, mono labels, secondary links,
Integrations L1/L2/L3, non-highlight chips.

### Pink distribution (1440×900, viewport-sized bands, measured by computed style + bounding boxes)

| Band (scrollY) | Section in view | Prominent pink moments besides navbar CTA | Verdict |
|---|---|---|---|
| 0–900 | Hero | 3: "Start Building" button + Tool Governance + Verification globe label pills | Flagged (deliberate) — two-button pattern sanctioned by plan §4; globe pills are part of the machine visual |
| 900–1800 | Pillars top / hero exit | 0 | OK |
| 1800–2700 | Pillars rows | 1: pink "03" index (badge recoloured aqua-dim in Step 8) | OK after fix |
| 2700–3600 | Components | 1: "Key control" badge | OK |
| 3600–4500 | Integrations | 0 | OK |
| 4500–5400 | How It Works top | 0 | OK |
| 5400–6300 | How It Works diagram | 1: approval-gate node | OK |
| 6300–7200 | Demo top | 0 | OK |
| 7200–8100 | Demo Build/Run | 0 | OK |
| 8100–9000 | Demo Run/Inspect | 0 | OK |
| 9000–9900 | Demo Inspect/Improve | 0 | OK |
| 9900–10800 | Demo Improve/Compare | 1: pink failure callout (one block) | OK (semantic failure colour) |
| 10800–11700 | Compare / EvaluationProof | 1: "Failed" table cell | OK (semantic status) |
| 11700–12600 | Documentation | 0 | OK |
| 12600–13500 | Final CTA | 1: "Open Build Studio" button (+ navbar CTA = two-button pattern) | Flagged (deliberate) |
| 13089–13989 (bottom) | Footer | 1: "Open Build Studio" | OK |

**Tablet 768×1024 / mobile 390×844:** navbar CTA hidden (hamburger
only), so bands carry at most the section's own pink; same pattern,
max one pink moment per band besides the hero globe pills. No band on
any viewport has competing pink *fills* other than the navbar +
section CTA pair.

**Recorded decision:** keep the two-button pattern as the deliberate
exception to the literal "one pink per viewport" rule — it is the
plan's own button system (navbar CTA + section CTA). Pink carries
meaning everywhere else: primary action, human decision (approval
gate), failure/status.

### Aqua usage

Full aqua is reserved for meaningful emphasis: hero accent words
("Own the Intelligence."), the focus caption + progress bar, the
Pillars H2 accent ("Finally engineered."), the How It Works path fill
/ active node, the demo rail fill + active tracker, the
EvaluationProof delta column, and the globe core (3D emissive, by
design). `aqua-dim` carries all secondary labels. The globe remains
the primary luminous visual (the core is the brightest object on the
page). Active workflow paths and trace states retain contrast —
visible and legible in every capture.

### Surfaces and effects

No unintended decoration returned. Verified by grep + computed
styles: zero `bg-gradient-to-*` in `src/`; computed
`background-image: none` and `box-shadow: none` on BUILD panel, Final
CTA panel, pink button, and code panels; zero `shadow*` utilities
anywhere in landing source; zero `.dot-grid`; no glassmorphism outside
the navbar / mobile menu / sticky demo tracker / hero label pills; no
floating decorative elements. The only gradient `background-image`
values on the page are the approved abyss crown wash behind the hero
type and the 1px `.rule-aqua` hairline divider; the remaining radial
gradients live inside `HeroScene.tsx` (the globe's 2D-fallback
representation) and the `BrandIcon` SVG logo. The globe's real 3D
materials and particle system are untouched and visibly intact.

### Radius system (live computed styles)

BUILD panel **16px**; Final CTA panel **10px**; Pillars code panels
**4px**; pink primary button **10px**; How It Works stage node squares
**16px**; demo tracker chips **10px**; demo screenshot **4px**;
mobile-menu button **10px**. True pills, labels, and circular visual
elements remain fully rounded by nature (status badges, "BUILD STUDIO
LIVE" pill, How It Works source-row pills, HeroScene label pills).
Mobile-menu inner link rows are `rounded-xl`/`rounded-lg` (8–12px
small interactive rows, left as-is in Step 3). No deviations found.

---

## 4. Typography and copy results

**Em dashes: zero visible.** Rendered `document.body.innerText`
em-dash count is **0 at 1440×900 and 390×844** (settled and scrolled,
mobile timeline/gate callout included). Fixes, all rewrites (no
mechanical swaps):

| Location | Before | After |
|---|---|---|
| `src/lib/content.ts:275` (`howItWorksGate.automaticLine`) | "Other permitted tools continue automatically — the run proceeds on the main route without a gate." | "Other permitted tools continue automatically. The run proceeds on the main route without a gate." |
| `src/components/landing/ProductDemo.tsx:231` (Stage 04 caption) | "Real capture — mock run 797ef8e3a8ba, 4 recorded events. …" | "Real capture: mock run 797ef8e3a8ba, 4 recorded events. …" |
| `src/components/landing/ProductDemo.tsx:243` (failure callout) | "…not a log line to guess from — and the recorded trace is the evidence." | "…not a log line to guess from. The recorded trace is the evidence." |
| `src/app/layout.tsx:23,29` (document title + OG title) | "Agenstruct — Build the Harness. Own the Intelligence." | "Agenstruct · Build the Harness. Own the Intelligence." |

Remaining em dashes in `src/` are source comments only (14 in
`HowItWorksDiagram.tsx`, 3 in `ProductDemo.tsx`) plus Studio route
titles/metadata — not visible on the landing page, out of scope.

**Document title verified** (`document.title`, real browser):
`/` → "Agenstruct · Build the Harness. Own the Intelligence.";
`/studio/build` → "Build Studio — Agenstruct";
`/studio/run` → "Run Studio — Agenstruct";
`/studio/evaluate` → "Evaluation Studio — Agenstruct".
No route metadata or Studio page titles were touched.

**Primary CTA arrows removed page-wide.** Hero "Start Building" and
Final CTA "Open Build Studio" render with no arrow and no SVG; labels
and destinations unchanged (hero → `#get-started`, Final CTA →
`/studio/build`). Kept deliberately: the secondary text-link arrow in
`Components.tsx:53` ("Open Build Studio →"), the `ArrowDown` on
"Explore the platform", and the `ArrowRight` on the ProductDemo
link-variant button — all secondary links where the arrow carries
navigational meaning. No animated arrows introduced.

**Copy quality:** no generic AI marketing language, no unsupported
product claims, no testimonials, no fake performance claims, no
invented integrations, no repeated "It's not X, it's Y" patterns. The
tagline is preserved: **Design the harness. Own the code. Prove it
works.** Two accuracy corrections from the audit (Section 1, items
4a–4b) are recorded in the Step 8 entry of IMPLEMENTATION_STATUS.md.

---

## 5. Hero and globe verification

The globe is intact: split hero layout, Space Grotesk H1 with aqua
accent lines, supporting copy, fact row, focus caption + progress
hairline, all six component labels legible, orbital rings, particle
field. The globe is the brightest object on the page (emissive core,
lattice, rings, spokes, pulses, particle field all visible). Mobile
composition stacks cleanly with no overflow.

**Focus-caption bug — found and fixed.** `focusCaption()` in
`src/lib/globeFocus.ts` switched to "In focus" at `f ≥ 0.75`, but the
GSAP intro tween targets **0.7** and settles there exactly, so the
settled, never-scrolled hero could never cross the threshold (scroll
≥ ~1/6 of the hero was needed). The caption therefore stuck on
"Coming into focus. Components connecting." while the visual was at
its designed settled state. The rAF loop itself was correctly tracking
the target value; the rendered `smooth` value also lerps asymptotically
toward 0.7 and could never reach 0.75. This was a threshold-logic
consequence (option (c)), not an intentional intermediate state and
not a loop sync bug.

**Fix (one threshold + comment, `globeFocus.ts` only):** `f < 0.75` →
`f < 0.65` for the "In focus" band. 0.65 was chosen over exactly 0.7
because the caption loop has a 0.002 write deadband and float equality
at the boundary would make the flip fragile; 0.65 leaves 0.05 margin
at the settled 0.7 while the visual difference between focus 0.65 and
0.7 is negligible. No change to globe geometry, materials, scene
composition, intro tween, lerp, or scroll scrub. Reduced-motion
behaviour preserved.

**Measured values (real headless Chromium, production build,
SwiftShader):**

- Desktop 1440×900: 3s "Scattered signals. No harness yet" (intro
  0.203, smooth 0.156) → 6s **"In focus. One harness, six
  components"** (intro 0.7, smooth 0.6999999); at 12s smooth converged
  to exactly 0.7, caption "In focus". After scrolling to bottom:
  caption "In focus", intro 0.7, scroll 1, smooth 0.962 (still
  asymptoting toward 1.0 — expected lerp behaviour).
- Mobile 390×844: caption state "In focus" (intro 0.7, smooth 0.7;
  the caption element is `hidden` below lg by design).
- `prefers-reduced-motion` emulated: caption "In focus. One harness,
  six components" immediately; the rAF loop correctly stays off.
- Independent retake: settled hero reads "In focus" at rest and at
  scrollY 500 (focus smooth 0.867, h1 opacity 1).

---

## 6. How It Works animation results

All values measured live at 1440×900 (not from static screenshots).
The Step 5.1/5.2 corrections remain intact; the single normalized
progress controller (`p` + `mapScrollToP(s)`) is not contradicted by
any observation.

| Test | Result |
|---|---|
| Autoplay | Scrub drove p 0→0.71 during smooth scroll in; autoplay then ran **0.71 → 0.74 → 0.77 → 0.80 → 0.83 → 0.87 → 0.90 → 0.93 → 0.96 → 0.99 → 1.00**, monotonic, beat 8, active `none` |
| Handoff s0 | **0.715** (scrollY 5650) |
| Scroll down after autoplay | **p held 1.00 across all 12 samples over 3s** (min = max = 1.00) |
| Reverse scrolling | To scrub fraction 0.25, settled **p = 0.35 vs map 0.35 exact**; in-motion staircase 1.00 → 0.85 → 0.66 → 0.54 → 0.44 → 0.40 → 0.37 → 0.36 → 0.35 (9 distinct values, continuous) |
| Mid-autoplay interruption | Caught running at p = 0.73, s = 0.682; transfer **0.73 → 0.78 → 0.82 → 0.84 → 0.86, maxDrop 0.00**; still 0.86 after 5s idle — no restart |
| Re-entry | p held **0.35 across 16 samples over 4s**, no restart |
| Stage clicks | 0→**0.23** (target 0.225), 1→**0.38** (0.375), 2→**0.52** (0.515), 3→**0.76** (0.76); details correct verbatim |
| Source clicks | Row 0→0.23/stage-0, row 1→0.38/stage-1, row 2→0.76/stage-3 (dataset→Evaluate), row 3→0.52/stage-2 (trace→Run) |
| Approval gate | p **0.64**, active `gate`; real JSON `{"event": "tool_check", "tool": "issue_refund", "verdict": "approve"}` and `{"event": "blocked", "reason": "tool 'issue_refund' needs human approval"}`; no "resume" language |
| Feedback loop | Return node p **0.89** (target 0.885), active `loop`, "Feedback loop" detail + `Replay · Compare → Design` |
| Feeds | Replay → `/studio/run`, Compare → `/studio/evaluate` |

**Responsive geometry (measured rects):** return-node overlap **0 px²
at 1440, 1100, 1024, 768** (clearances: 7px at 1024, 3px at 768 —
tightest, still 0). Source filenames **0 truncated** at all viewports
(scrollWidth == clientWidth for all 4 rows, incl.
`support-agent-harness/`). "or automatic": desktop at top **50.4%**
(in-gap, opacity 1); 1100/1024/768 stacked at **18%** (opacity 1);
gate-label vs orAuto overlap 0 px² everywhere. No horizontal overflow
(scrollWidth 1430/1090/1014/758).

**Accessibility:** keyboard Tab → Enter activates (trusted keydown →
trusted click, p = 0.23, correct Design detail); focus outline **2px
solid aqua rgb(116,255,237), offset 4px, `:focus-visible` true**;
reduced motion p = **1.00 immediately on load**, still 1.00 after 8s
idle, click Build → **0.38 within 300 ms**; detail strip
`aria-live="polite"`; sr-only `<ol>` with **6 items** (full loop
summary); diagram `role="group"` + aria-label; all stage, source,
gate, and return aria-labels present; SVG `aria-hidden="true"`.
Mobile 390: diagram hidden, 4-stage timeline, 2×2 artefact grid, gate
callout with OR AUTOMATIC label + both-outcomes text +
tool_check/blocked JSON; stage buttons **92px** tall, artefact buttons
**64/64/50/50px** (all ≥44px).

---

## 7. ProductDemo screenshot provenance

- Assets: `/run-studio-trace.webp` **HTTP 200, 142,252 bytes**;
  `/run-studio-trace-mobile.webp` **HTTP 200, 22,170 bytes**.
- Desktop 1440: `currentSrc` = desktop WebP; natural **1440×1790**,
  displayed 792×985; ratios **0.804 vs 0.804 exact**. Mobile 390:
  `currentSrc` = mobile WebP; natural **712×651**, displayed 358×327;
  ratios **1.094 vs 1.094 exact**. `loading="lazy"`, `complete: true`.
- Alt verbatim: *"Run Studio showing the recorded trace of mock run
  797ef8e3a8ba: the execution timeline lists Run started, Cost
  estimate, Run output and Run completed, and the trace explorer lists
  the same four events"*.
- Caption: *"Run Studio · local mock execution"*. Provenance: *"Real
  capture: mock run 797ef8e3a8ba, 4 recorded events. The failure below
  is the scripted walkthrough case; this is the genuine interface
  where it is inspected."*
- Scripted label preserved: *"Scripted walkthrough: illustrative
  example, not measured results"*.
- Trace cross-check: `~/.agenstruct/traces/797ef8e3a8ba.jsonl`
  contains **exactly 4 events — run_started, estimate, done,
  run_completed** (run 2026-12-10T10-29-34, prompt "Where is order
  #4821?", mock, $0.0000). Matches the provenance claim exactly;
  nothing is presented as live provider execution. ("Cost estimate" /
  "Run output" in the screenshot are the studio's display labels for
  the estimate/done events.)

Six-stage structure, sticky tracker, trace rail, stage copy, and
responsive behaviour are unchanged from Step 6.

---

## 8. Responsive viewport matrix

| Viewport | Overflow (scrollW/innerW) | HIW overlap | Clipped text | CTA/footer overlap | Footer links | Verdict |
|---|---|---|---|---|---|---|
| 1440×900 | 1430/1440 | 0 px² | none | 0 px² | 28–32px | pass |
| 1280×800 | 1270/1280 | 0 px² | none | 0 px² | 28–32px | pass |
| 1100×800 | 1090/1100 | 0 px² | none | 0 px² | 28–32px | pass |
| 1024×768 | 1014/1024 | 0 px² | none | 0 px² | 28–32px | pass |
| 768×1024 | 758/768 | 0 px² | none | 0 px² | 28–32px | pass |
| 390×844 | 390/390 | n/a (timeline) | none | 0 px² | 28–32px | pass |
| 360×800 | 360/360 | n/a (timeline) | none | 0 px² | 28–32px | pass |

Notes: at 768/390/360 the hero-scene div/canvas is wider than the
viewport (e.g. canvas 804px at 768px, 414px at 390px) but sits inside
`overflow-hidden` — the globe bleeds by design, the page does not
overflow. A `min-w-[520px]` table at 390/360 is inside a contained
horizontal-scroll container (same pattern as the Pillars YAML `pre`).
Nav present everywhere; mobile menu button 40×40,
`aria-expanded="false"`. No broken SVG paths or distorted screenshots
observed in any capture.

---

## 9. Accessibility results

- **Heading hierarchy:** h1 ×1 ("Build the Harness. Own the
  Intelligence."), h2 ×8 in logical order, h3 ×12.
- **Images:** exactly one `<img>` on the page (the demo screenshot)
  with meaningful alt text (Section 7).
- **Keyboard:** Tab order reaches source rows then stage nodes; Enter
  activates (verified via CDP key dispatch with trusted-event
  logging — no physical keyboard was available in this environment).
  Focus outline 2px solid aqua, offset 4px, `:focus-visible`.
- **Interactive semantics:** buttons vs links used correctly
  throughout (verified by element inspection).
- **Touch targets:** footer links 28–32px; mobile stage buttons 92px;
  artefact buttons 64/64/50/50px; mobile menu button 40×40 — all meet
  the WCAG 2.2 AA minimum of 24px.
- **Text contrast (composited, live-measured):** mist 17.67:1,
  mist-dim 9.13:1, mist-faint 5.45:1, aqua 15.57:1, aqua-dim 6.06:1,
  pink 8.40:1 — **all pass WCAG 2.2 AA** (4.5:1).
- **Reduced motion:** hero renders the organised final state with the
  settled caption immediately; How It Works renders settled p = 1.00
  with no autoplay; clicks still update detail instantly.

---

## 10. Performance and build results

- `npx tsc --noEmit`: **PASS** (exit 0, no errors).
- `npm run lint`: **PASS** (exit 0, clean).
- `npm run build`: **PASS** ("Compiled successfully", 8/8 static
  pages). `/` **119 kB / 233 kB First Load JS — identical to the Step 7
  baseline** (Step 8's changes are copy, one threshold, and one badge
  tone; nothing added to the bundle). No build warnings of note.
- Routes `/`, `/studio/build`, `/studio/run`, `/studio/evaluate` —
  **all HTTP 200**. Console errors: **0**. Failed requests: **0**.
  Bad-status responses: **0** across all verification runs.
- Image assets: desktop WebP 142,252 bytes, mobile WebP 22,170 bytes
  (both lazy-loaded, explicit aspect ratios, no layout shift observed).
- Core `:8000` root returns 404 (no root route) but
  `/api/providers/status` is 200 — not a landing finding.

---

## 11. Remaining limitations

1. **Tell 27 PARTIAL** — full-brightness aqua concentrated in
   ProductDemo (~7 elements) and EvaluationProof (all four delta
   values); deliberately left (Section 2).
2. **Tell 18 PARTIAL** — demo stages 01–03, 05–06 remain hand-built
   re-enactments (labelled illustrative); one real screenshot was the
   plan's ask and is done.
3. **Tell 29 PARTIAL** — License / Contributing / Security / Contact
   links still gated on the repository becoming public (repo NOT
   public; no `.git` under the project).
4. **Tell 10 PARTIAL, deliberate** — Inter stays the body font (plan
   §3 readability decision).
5. The desktop demo image is tall (1790px, renders ~985px at 1440),
   so the Trace Explorer sits below the fold; the mock trace has only
   4 events (no `model_request`/`model_response`/`tool_check`), so
   the timeline is shorter than the scripted 7-event sequence.
6. SwiftShader-only rendering in this environment — the globe renders
   flatter than on a real GPU; no physical-keyboard test was possible
   (CDP key dispatch only).
7. The hero primary CTA still links to `#get-started` (scrolls to the
   Final CTA) rather than `/studio/build` — pre-existing (flagged in
   the Dec 9 audit), out of Step 8 scope; the Final CTA button goes to
   the real studio.
8. Navbar/footer do not link How It Works (`#how-it-works` exists,
   unlinked) — cosmetic, pre-existing.
9. Mobile-menu inner link rows are `rounded-xl`/`rounded-lg` (left
   as-is in Step 3).

---

## 12. Final screenshot locations

All under `~/workspace/agenstruct/docs/design/redesign-preview/`,
actual browser captures of the final production build, inspected by
hand:

**Required six:**

- `final-landing-desktop.png` (1440×900 — hero focused, all 6 globe
  labels, "Start Building" with no arrow, caption "IN FOCUS. ONE
  HARNESS, SIX COMPONENTS")
- `final-landing-mobile.png` (390×844 — clean stacked hero)
- `final-hero.png` (1440×900 hero)
- `final-how-it-works.png` (1440×900, retaken at verified p = 1.00
  settled — all nodes checked, full aqua path, pink gate,
  "or automatic" in-gap, return node clear)
- `final-product-demo.png` (1440×900, Inspect stage — genuine Run
  Studio UI, timeline + inspector legible)
- `final-cta-footer.png` (Final CTA + footer — flat navy CTA, pink
  button with no arrow, honest "repository is not public yet"
  microcopy)

**Section-by-section:**

- `final-section-01-navbar-hero.png` … `final-section-12-footer.png`
  (12 shots at verified scroll positions; offsets: product 901,
  components 2929, integrations 4150, how-it-works 5512, demo 6497,
  evaluate 11206, documentation 12047, get-started 12911, page height
  13989)
- `final-section-top.png`, `final-section-pillars.png`,
  `final-section-components.png`, `final-section-integrations.png`,
  `final-section-how-it-works.png`, `final-section-product-demo.png`,
  `final-section-evaluate.png`, `final-section-documentation.png`,
  `final-section-cta-footer.png`, `final-section-footer.png`
- `final-section-mobile-how-it-works.png`,
  `final-section-mobile-product-demo.png`,
  `final-section-mobile-cta-footer.png`,
  `final-section-mobile-hero.png`, `final-section-mobile-pillars.png`
- `final-section-tablet-pillars.png`,
  `final-section-tablet-how-it-works.png`

**Re-shot after the Step 8 audit fixes (same paths, corrected
versions):** `final-section-product-demo.png` (stage-01 copy),
`final-section-documentation.png` ("IN THE LOCAL REPOSITORY" badges),
`final-section-pillars.png` + `final-section-03-pillars.png`
(aqua-dim RUN & EVALUATE badge).

---

## Appendix — Files changed in Step 8 (source)

`src/lib/content.ts`, `src/components/landing/ProductDemo.tsx`,
`src/app/layout.tsx`, `src/components/landing/Hero.tsx`,
`src/components/landing/FinalCta.tsx`, `src/lib/globeFocus.ts`,
`src/components/landing/Documentation.tsx`,
`src/components/landing/Pillars.tsx`, `src/components/ui/Badge.tsx`.

**Docs:** this report (new),
`docs/design/AGENSTRUCT_30_TELLS_WEBSITE_AUDIT.md` (final tally +
table), `docs/IMPLEMENTATION_STATUS.md` (Step 8 entry; Steps 1–8
marked complete).

**Methodology caveats (not hidden):** the first How It Works run was
discarded — it silently attached to a sibling agent's Chrome because
debug ports 9334/9335 were taken (diagnosed via monkey-patched
`scrollTo` logging foreign CDP scroll calls); all reported numbers come
from re-runs on owned Chromes (unique ports, dedicated
`--user-data-dir`, pid-ownership checks). The first section-screenshot
run mispositioned several shots under CSS smooth scroll + SwiftShader
(~3.5 fps); retaken with `scrollBehavior: auto` + scroll-settle
polling at verified offsets. One contrast probe initially misread
aqua-dim as 15.57 by ignoring alpha; 6.06 is the correct composited
value. One scripted-label probe initially read false because the label
is CSS-uppercased — confirmed via `textContent`. CDP `rawKeyDown`
without `nativeVirtualKeyCode` did not activate buttons in headless —
harness artefact, not a page defect; the proper `keyDown` variant is
verified.

---

## Addendum — Final Hero CTA hotfix (2026-12-10)

**What changed.** The Hero primary CTA ("Start Building") now navigates
directly to `/studio/build`. One-line change in
`src/components/landing/Hero.tsx:199`: `href="#get-started"` →
`href="/studio/build"`. Label, styling, dimensions, positioning,
responsive behaviour, and accessibility attributes are unchanged; no
arrow or decorative icon was added; the secondary "Explore the platform"
link (`#product`) is unchanged; no other landing component or Studio
functionality was touched.

**What this supersedes in this report.** Section 4 ("Primary CTA arrows
removed page-wide") recorded that the Hero CTA's "labels and destinations
[were] unchanged (hero → `#get-started`, Final CTA → `/studio/build`)".
The destination statement for the Hero is superseded: the Hero now goes
to `/studio/build`, matching the Final CTA and the approved button
specification (redesign plan §4: "All three go to `/studio/build`").
Section 11, limitation 7 ("The hero primary CTA still links to
`#get-started` … out of Step 8 scope") is **now fixed** and closed by
this hotfix. Limitations 1–6, 8, and 9 in Section 11 are preserved
unchanged below — none was altered or deleted by this addendum.

**Final test results (production build, after the hotfix).**

- `npx tsc --noEmit`: **PASS** (exit 0).
- `npm run lint`: **PASS** (exit 0, clean).
- `npm run build`: **PASS** ("Compiled successfully", 8/8 static pages);
  `/` **119 kB / 233 kB First Load JS — unchanged** from the Step 7/8
  baseline.
- Hero CTA browser verification (headless Chromium, production build on
  :3100, script `/tmp/hotfix-verify/verify-cta.cjs`): **18/18 checks
  passed** — desktop 1440×900 and mobile 390×844: CTA `href` is
  `/studio/build`, visible (155×52px on both viewports), clicking it
  navigates to `/studio/build` and the destination loads, the secondary
  link is still `#product`, zero console errors, zero page errors, zero
  failed requests. Routes `/`, `/studio/build`, `/studio/run`,
  `/studio/evaluate` all HTTP 200.
- Python tests re-run in the same pass
  (`.venv/bin/python -m pytest tests/ -q`): **189 passed, 1 warning,
  26.48 s**.

**Remaining known inconsistency (not fixed by this hotfix).** The navbar
"Get Started" button (`Navbar.tsx:89` desktop, `:141` mobile menu)
still links to `#get-started`. The anchor still works (the Final CTA
section carries `id="get-started"`), so nothing is broken, but the
plan-§4 requirement is now two-thirds satisfied (Hero + Final CTA go to
`/studio/build`; the navbar does not). This was out of the hotfix's
scope (Hero only) and is recorded here and in
`docs/PROJECT_WORKSPACE_GUIDE.md` §8.5 rather than silently fixed.

**Preserved limitations (Section 11, items 1–6, 8, 9 — unchanged).**
Tell 27 PARTIAL (aqua concentration in ProductDemo/EvaluationProof);
Tell 18 PARTIAL (demo stages 01–03, 05–06 remain hand-built
re-enactments); Tell 29 PARTIAL (OSS links gated on the repo becoming
public); Tell 10 PARTIAL, deliberate (Inter body font); tall desktop
demo image with the Trace Explorer below the fold and the 4-event mock
trace; SwiftShader-only rendering and no physical-keyboard test;
navbar/footer do not link How It Works (cosmetic, pre-existing);
mobile-menu inner link rows `rounded-xl`/`rounded-lg` (left as-is in
Step 3).
