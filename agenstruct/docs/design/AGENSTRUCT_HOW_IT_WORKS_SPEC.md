# Agenstruct How It Works — Section Specification

**Status:** Design spec for review. No code has been written against it.
**Replaces:** the current `HowItWorks.tsx` (sticky left column + seven
step rows). The section keeps its position in the page (after
Integrations, before ProductDemo), its anchor, and its heading copy.
**Preserves:** the hero, ProductDemo, and all studios. No backend
changes. No invented capabilities.

## Factual corrections (verified 2026-12-10, before implementation)

Checked against the Python core (`package.py`, `primitives.py`,
`runtime.py`, `registry.py`), the studio registry snapshot, and the
landing components. The corrections below are applied inline in this
spec; the original wording is struck through where it matters.

- **C1 — Generated package name.** `support-agent/` is the harness
  *name* (`HarnessSpec.name`), not a directory. The compiler
  (`package.py`, `build_package`) emits output directory
  `support-agent-harness/` (`{name}-harness`, verified by the Step 4
  fresh build: exactly 12 files) and Python package slug
  `support_agent` (`src/support_agent/`, `python -m support_agent`).
  Every diagram reference to the generated package now uses
  `support-agent-harness/`. The return-node sub-label keeps the
  harness name: `support-agent v2 · same dataset`.
- **C2 — Component count.** "Six components around one hub" overstates
  what is on the canvas. Build Studio has **five supported
  primitives** (context, memory, guardrails, cost, recovery); Runtime
  Verification is **planned** (registry status `planned`, no
  primitive in the Python core, PRD §5.3 P0 F1). The six categories
  are a taxonomy, not six available components. The Design detail now
  reads: "Five runtime components around one hub, the same canvas as
  Build Studio. Runtime Verification is planned. Policies are set
  here: budgets, approvals, retries." (ProductDemo's stage-01 chip
  "hub + 6 components" and the old `lifecycleSteps` Design text use
  the six-category wording; they are outside this step's scope and
  are not changed here.)
- **C3 — Replay / Compare destinations.** ProductDemo has no per-stage
  anchors (only `id="demo"` for the whole section), so an anchor-jump
  to "ProductDemo stage (06 Compare)" is not possible. Replay links
  to `/studio/run` (the Run Studio Trace Explorer links each run to
  its replay page, `/studio/replay/run/{runId}`); Compare links to
  `/studio/evaluate` (Evaluation Studio, Compare tab — no deep-link
  query parameter exists, so the link goes to the studio root).
- **C4 — Anchor.** The old section had no `id` attribute at all. The
  new section adds `id="how-it-works"` (same `scroll-mt-24` pattern
  as the other sections).
- **C5 — Node radius.** Spec §2.1 says 16px; the plan §5 lists 4px for
  diagram nodes, but plan §7 states 16px for the How It Works node
  squares as the section's one 16px element. Decision: **16px**
  (`rounded-2xl`) for the four stage node squares, per this spec and
  plan §7.
- **C6 — Tablet breakpoint.** The diagram is shown at **≥768px** (md);
  the 640–767px band gets the vertical timeline, because the scaled
  diagram's source filenames (notably `support-agent-harness/`) do
  not fit legibly below 768px.
- **C7 — Diagram architecture.** "One SVG" (§9) is refined: the
  diagram is an **SVG path layer plus real HTML buttons/links**
  positioned in the same 1120×460 coordinate space. Interactive
  controls must not be flattened inside an SVG marked as an image
  (accessibility requirement). The SVG layer is `aria-hidden`; all
  visible text and controls are DOM.

**Source material:** Ratel's "How It Works" section, studied frame by
frame from `docs/reference/website-redesign/ratel-how-it-works-screen-recording-2026-12-09.mp4`
(10 s, 20 frames extracted at 2 fps, all inspected). The Ratel
mechanics are translated into Agenstruct's identity, not copied: no
orange, no cream paper, no pixel font, no badger, no "production"
claims. Agenstruct is local-first; the diagram must never imply a
hosted production deployment.

---

## 1. The reference, as observed (not as assumed)

Ratel's section, frame by frame:

- **Heading (A):** small mono label "HOW IT WORKS" in red, large
  headline left ("From real runs to better agents.", "better agents."
  in a red pixel/dot-matrix face), short paragraph right ("Ratel reads
  the traces you already have, then finds, fixes, tests and ships
  changes. Every new run feeds the next one."). Wide breathing room
  between the two columns.
- **Source list (B):** "Your traces" — six rows (OpenTelemetry,
  Langfuse, LangSmith, PostHog, Postgres, LangGraph), each with a
  small glyph. Thin grey curved paths converge from each row into one
  point at the left of the workflow. Sources highlight one at a time
  (red pill outline + red curve); the highlighted source cycles
  (LangGraph → Langfuse/LangSmith/PostHog/Postgres together →
  OpenTelemetry alone).
- **Main workflow (C):** four dark rounded-square nodes on a horizontal
  red path — 01 Find (magnifier), 02 Fix (wand), 03 Evals (check),
  04 Ship (rocket). Each has a mono number, a display heading and one
  short line of explanation beneath. Exactly one node is red
  (active) at a time; the others are dark green.
- **Conditional branch (D):** between Evals and Ship, the path splits.
  The upper branch rises over a small circular node labelled "Human
  approval" (person icon) and rejoins before Ship; the lower straight
  path is labelled "or automatic". The branch curve draws itself in
  red as the animation reaches it.
- **Feedback loop (E):** from Ship, a grey path drops down, runs right
  to a small node ("Your agent, in production + Ratel SDK · optional"),
  then returns left along the bottom ("New runs feed the next round")
  and up into the source list. A dotted pulse travels along the return
  path. The loop is what makes the diagram a *loop* rather than a
  pipeline.
- **Animation (F):** a ~10 s looping sequence. Sources light in groups;
  the active node moves Find → Fix → Evals → Ship; a dashed checkmark
  travels along the path segment between nodes as the active node
  changes; the approval branch draws; the loop pulse travels the
  return path; then the diagram settles (all nodes dark, paths grey,
  branch drawn) and the cycle restarts. A thin red vertical progress
  line runs down the far-left page margin, filling with scroll
  progress. The whole diagram is one SVG-like composition, not four
  boxes with arrows.

What the reference does **not** do: the nodes are not cards, there are
no shadows, no gradients, no icons for decoration, and no step is
explained twice. The information is in the paths.

---

## 2. The mapping: Ratel's diagram → Agenstruct's real workflow

Agenstruct's verified capabilities (PRD §§5.1–5.20, implementation
Milestones 2–5B-2) are: visual harness design (HarnessSpec), compilation
into readable Python, local execution, structured traces, reusable
evaluation datasets, trace inspection and replay, harness comparison.
The existing page already states the seven-step lifecycle (Design →
Configure → Build → Run → Evaluate → Replay → Compare). The diagram
compresses those seven steps into **four main stages on the path**,
with Replay and Compare as the **loop's return branches** — because
that is what they are in the product: Replay and Compare do not happen
after Evaluate in a straight line; they are how evidence feeds the
next revision.

### 2.1 Main workflow (the horizontal path)

| # | Stage | Heading | One line | Where it lives | What it consumes |
|---|---|---|---|---|---|
| 01 | DESIGN | Design | Compose the harness visually. | Build Studio | `harness.yaml` — HarnessSpec |
| 02 | BUILD | Build | Compile it into readable Python. | Compiler | HarnessSpec → 12-file package |
| 03 | RUN | Run | Execute locally, capture structured traces. | Run Studio | Built package → JSONL trace |
| 04 | EVALUATE | Evaluate | Test against the same dataset, per case. | Evaluation Studio | Dataset + built package → per-case results |

Copy: the headings and one-liners reuse the existing verified copy
(`lifecycleSteps` in `content.ts`). "Configure" (today's step 02) is
not a separate node — policies are set inside Design, and the Design
detail text says so ("Set real policies — budgets, approvals, retries
— per component."). This removes one step honestly: Configure was
never a separate stage in the runtime; it is part of authoring.

Node visuals: dark navy rounded squares (`bg-abyss`, 16px radius,
1px `border-line-soft`), a small mono glyph drawn from the product
(canvas, package, play/run, table — drawn as simple line SVGs, not
Lucide; see §7), the mono number above, the display heading and one
line beneath. Exactly one node is active at a time: active = aqua
fill (`bg-aqua`, ink icon/text); completed = aqua-dim outline;
idle = navy. The active node's heading is mist; idle headings are
mist-dim. No shadows, no gradients, no glow.

### 2.2 Source list (the left column)

Ratel's sources are trace inputs. Agenstruct's equivalents are the
**four artefacts the loop runs on** — all real, all with real
file/format names from the implementation:

| Artefact | Label | Format | Feeds |
|---|---|---|---|
| HarnessSpec | `harness.yaml` | Typed, versioned spec | Design |
| Generated package | `support-agent-harness/` | 12-file Python package | Build → Run |
| Evaluation dataset | `test_cases.jsonl` | Reusable cases | Evaluate |
| Recorded trace | `<run_id>.jsonl` | Structured events | Replay / loop |

Heading above the list: "Your harness artefacts" (mono, aqua-dim).
Each row: mono filename + plain-language label beneath it, e.g.
"`harness.yaml` — the typed spec". Thin curved paths (SVG, 1px,
`stroke-mist-faint` at 40% opacity) converge from each row into one
point at the left of the workflow, exactly as in the reference.
Highlight behaviour: the row whose artefact the active stage consumes
gets an aqua pill outline and its curve lights aqua; the others stay
dim. When the loop is active (stage 04 → return), the trace row
lights, because the loop runs on recorded traces.

Do **not** list frameworks, providers, or trace sources here — the
section is about the loop's own artefacts, and listing Langfuse or
OpenTelemetry would imply integrations that are not built.

### 2.3 Conditional branch (the approval gate) — verified, with a correction

**Verification (code, 2026-12-09):** `Guardrails.needs_approval:
list[str]` exists in `primitives.py:31`; `Guardrails.check()` returns
`'approve'` for a listed tool; `runtime.py` logs a `tool_check` event
with verdict `'approve'` and then **blocks the run** with reason
`"tool '<name>' needs human approval"` and a `blocked` event. There
is **no interactive approval flow** — no pause-and-resume, no approve
button, no approval queue. The runtime treats "needs approval" as a
hard stop in this implementation.

**Therefore the branch must NOT be drawn as Ratel draws it.** Ratel's
branch means "a human approves and the change ships". Agenstruct's
gate means "the run stops, the decision is recorded, a human reviews
it". The honest mapping:

- **Upper branch (drawn, labelled "Approval gate"):** between Run and
  Evaluate, the path rises over a small circular node (person glyph)
  labelled "Approval gate". Its detail text: "A tool in
  `needs_approval` stops the run. The `tool_check` verdict and the
  `blocked` event are recorded in the trace — nothing proceeds on a
  hope." The branch rejoins the main path at Evaluate only after the
  policy is changed and the harness is re-run — which is the loop,
  not a continuation.
- **Lower path (labelled "or automatic"):** tools not in
  `needs_approval` and not blocked run without a gate. Same wording
  as Ratel, because it is true here too.

The branch node is the section's **one pink moment** (pink outline,
pink glyph): a human decision is the one place pink belongs in this
diagram. Everything else is aqua/mist. The branch must never be
described as "human-in-the-loop approval" without the qualifier that
approval today means *stopping the run and reviewing the trace*,
not approving mid-run. The spec's copy (below) says this in plain
words. If a future milestone adds a real approve-and-resume flow,
the branch copy changes then — not before.

### 2.4 Feedback loop (the return path)

From Evaluate, a path drops down, runs right to a small node, then
returns left along the bottom and up into the source list:

- **Return node (right):** "Your harness, revised" — sub-label
  "`support-agent` v2 · same dataset" (harness name + version — the
  revised harness is a new version of the same named harness; its
  generated package is again `support-agent-harness/`). (Not "in
  production": Agenstruct is local-first and has no hosted production
  deployment. The revised harness is a local package version, and the
  label must say so.)
- **Return caption (bottom, centred):** "Evidence feeds the next
  revision."
- **What travels the loop:** a dotted aqua pulse, plus two labelled
  return feeds that branch off the return path:
  - **Replay** — "Open a failed case from its recorded trace — no new
    model call." (Trace Replay; real.)
  - **Compare** — "Same dataset, both versions, per case." (Evaluation
    Studio Compare tab; real.)
  The two feeds are small mono labels sitting on the return path, each
  linking to its studio. They are the loop's payload: the loop is not
  decorative, it is how Replay and Compare re-enter Design.

### 2.5 Heading area (Ratel's split, Agenstruct's copy)

- Left: mono eyebrow "HOW IT WORKS" (aqua-dim, not full aqua — see
  colour rules), display H2 "Design. Compile. Prove it." (existing
  copy, kept), no accent colour on the headline — the diagram carries
  the colour.
- Right: the existing paragraph, unchanged: "One loop, from a visual
  architecture to evidence. Change a single policy, re-run the same
  dataset, and keep the version that actually improved."
- Breathing room: the two columns are separated by the full grid gap
  (same `lg:gap-14` as Components); the heading block has `pb-16`
  before the diagram. This is the one section opener on the page that
  does *not* use the centred `SectionHeading` — deliberately, to break
  the seven-identical-openers repetition (see the audit).

---

## 3. Layout and hierarchy (desktop, ≥1024px)

```
┌──────────────────────────────────────────────────────────────────┐
│ HOW IT WORKS                        One loop, from a visual      │
│ Design. Compile. Prove it.          architecture to evidence…    │
│                                     (paragraph, right column)    │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│ Your harness artefacts                                           │
│ ┌──────────────┐   ╭───╮                                         │
│ │ harness.yaml │──╯   │   ┌──────┐    ┌──────┐    ┌──────┐       │
│ │ support-…    │──────▶│   │  01  │───▶│  02  │───▶│  03  │───▶    │
│ │ test_cases…  │──╮   │   │Design│    │Build │    │ Run  │       │
│ │ <run>.jsonl  │──╯   │   └──────┘    └──────┘    └──────┘       │
│ └──────────────┘       │              ╭─Approval gate─╮  ┌────┐ │
│                        │             ╱   (pink node)    ╲ │ 04 │ │
│                        │   ─────────╱  or automatic      ╲│Eval│ │
│                        │                                 └────┘ │
│                        │      ┌──────────────────────────────┐  │
│                        │      │  return: Your harness, v2    │  │
│                        └──────┤  Replay · Compare            │  │
│                               │  Evidence feeds the next     │  │
│                               │  revision.                   │  │
│                               └──────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

Concrete measurements (for the implementer):
- Section: `py-24 sm:py-28`, `max-w-7xl`, same container as the rest.
- Heading row: `grid lg:grid-cols-12`, headline `lg:col-span-7`,
  paragraph `lg:col-span-5`, vertically aligned to the headline's
  baseline, `pb-14 lg:pb-16` below.
- Diagram: one SVG viewBox `0 0 1120 460` (desktop), `w-full h-auto`,
  `min-w` none — the diagram must fit its container at 1024px without
  horizontal scrolling. Node squares 96×96, gap 120 between centres;
  source rows 4 × 44px; branch apex 64px above the main path; return
  path 90px below the main path.
- The far-left page-margin progress line (Ratel's vertical rail) is
  **not** reproduced as a page element — ProductDemo already owns a
  trace rail, and two rails would compete. Instead the diagram has its
  own internal progress: the main path fills aqua left-to-right as the
  active stage advances (see §4).
- All text in the diagram is real DOM/SVG text (selectable, screen-
  reader visible), not paths. Font sizes: stage headings 20px
  Space Grotesk 600; stage one-liners 14px Inter; mono labels 11px,
  tracking 0.14em, uppercase.

---

## 4. Animation storyboard

The reference animation is a ~10 s loop. Agenstruct's version is
**scroll-driven first, auto-play second**: the diagram's state follows
the visitor's scroll position through the section (ScrollTrigger),
and when the section is fully in view and the visitor is idle, a
one-time intro plays the loop once. Reduced motion shows the settled
diagram with no animation (see §6).

### State sequence (the storyboard)

| Beat | Time / trigger | What changes | What the visitor learns |
|---|---|---|---|
| 0 — Settled | Section enters viewport (before intro) | All nodes navy, all paths grey, branch drawn but grey, loop grey. Heading and paragraph revealed. | The whole loop at a glance. |
| 1 — Sources | Intro 0.0–1.2 s (or scroll 0–15%) | Source rows light one at a time, top to bottom; each curve lights aqua in turn and converges. `harness.yaml` first. | The loop runs on four artefacts. |
| 2 — Design | Intro 1.2–2.4 s (scroll 15–35%) | Node 01 fills aqua; the path segment 01→02 draws aqua; a dashed checkmark travels along it. Design detail line appears beneath the diagram (see §5). | Design is a visual act with a typed artefact. |
| 3 — Build | Intro 2.4–3.6 s (scroll 35–50%) | Node 01 cools to aqua-dim outline; node 02 fills aqua; segment 02→03 draws; checkmark travels. | The design compiles into code you own. |
| 4 — Run | Intro 3.6–4.8 s (scroll 50–65%) | Node 03 fills aqua; segment 03→04 draws. | Execution is local and traced. |
| 5 — Approval gate | Intro 4.8–5.6 s (scroll 65–75%) | The branch curve draws aqua up over the pink gate node; the node pulses once; the "or automatic" label fades in. The gate's detail line appears. | Some tools stop the run for a human — and the stop is recorded. |
| 6 — Evaluate | Intro 5.6–6.6 s (scroll 75–85%) | Node 04 fills aqua. | The same dataset, per case. |
| 7 — Loop | Intro 6.6–8.0 s (scroll 85–100%) | The return path draws; the dotted pulse travels down, right, and left along the bottom; the Replay and Compare labels light in turn; the trace source row lights as the pulse returns to it. | Evidence feeds the next revision. |
| 8 — Settled | Intro ends / scroll past | All nodes cool to navy with aqua-dim outlines; the full path stays aqua; the loop stays faintly visible. The diagram rests. Clicking any node re-activates it (§5). | The loop is a system, not a sequence. |

### Timing and easing
- Intro: 8.0 s total, `power2.inOut` on path draws, `power3.out` on
  node fills. One play only, then it stops — it must not loop
  forever on the page (Ratel's recording loops because it is a
  recording; a live page that never stops moving is a distraction).
- Scroll scrub: the active stage follows scroll position through the
  section (`start: "top 70%"`, `end: "bottom 60%"`, scrub 0.4). Scroll
  up reverses it. Scrolling past the section leaves the settled state.
- **Step 5.1 — autoplay→scroll handoff (no jump).** The scrub tween
  animates a raw scroll progress `s` (0→1 through the section); the
  diagram progress is `p = mapScrollToP(s)`, a piecewise-linear map
  through (0,0), (s0,p0), (1,1) — continuous, monotonic, always
  spanning the full range (`null` map = identity, the initial state).
  Ownership is explicit: while scroll owns `p` the scrub commits it
  via the map; autoplay and clicks set scroll-ownership false while
  they own `p`. Handing back re-bases the map through the current
  (s, p) point, so the scrub's next write equals the current `p`
  exactly: after autoplay completes at (s0, 1), scrolling down holds
  the settled state and scrolling up reverses along the lower
  segment; interrupting autoplay or clicking re-bases at that point.
  The commit lives on the scrub tween's `onUpdate` (it fires on
  every playhead move, including the 0.4 s smoothing tail after
  scrolling stops — a ScrollTrigger `onUpdate` only fires on scroll
  events, so the tail would never commit). No second timeline; one
  normalized controller, one render function.
- The dashed checkmark: a 14px SVG dash that travels the active
  segment over 0.6 s, then fades. It is the "work moving" signal —
  the same device Ratel uses between Fix and Evals.
- The loop pulse: a 6px aqua dot with a 24px fading tail, travelling
  the return path over 1.4 s during beat 7 only.
- All animation is GSAP + ScrollTrigger (already in the project). No
  new animation library. No autoplay video, no GIF, no canvas for the
  diagram — it is SVG + DOM, so it stays sharp, selectable, and cheap.

---

## 5. Interaction behaviour

- **Click a stage node** (nodes are real `<button>`s): activates it —
  node fills aqua, its source row lights, its detail line appears in
  the detail strip beneath the diagram, and the path up to it fills.
  Clicking a different node moves the activation. This is the diagram's
  primary interaction; it must work with keyboard (Tab + Enter) and
  show a visible focus ring.
- **Click a source row** (also a `<button>`): highlights its curve and
  activates the stage that consumes it.
- **Click the gate node:** shows the gate detail line and the
  `tool_check` / `blocked` event JSON (the real event shapes from
  `runtime.py`, already used in ProductDemo stage 04 — reuse them, do
  not invent new ones).
- **Click Replay / Compare labels on the return path:** they are
  links to the real studios — Replay to `/studio/run` (the Run
  Studio Trace Explorer links each run to its replay page),
  Compare to `/studio/evaluate` (Evaluation Studio, Compare tab).
  ProductDemo has no per-stage anchors, so no anchor-jump to a
  ProductDemo stage is used (correction C3).
- **Detail strip:** one line of text + one mono artefact line beneath
  the diagram, changing with the active stage. Default (no selection):
  "One loop, from a visual architecture to evidence." Stage details
  (verified copy, no new claims):
  - Design: "Five runtime components around one hub, the same canvas
    as Build Studio. Runtime Verification is planned. Policies are
    set here: budgets, approvals, retries."
    Artefact: `harness.yaml — HarnessSpec v1`.
  - Build: "The spec compiles into a 12-file package — readable,
    editable, runnable without the studio." Artefact:
    `support-agent-harness/ — pyproject · harness.yaml · src/ ·
    policies/ · evaluations/`.
  - Run: "The built package runs in its own process and emits
    structured events — every model call, tool check and block, in
    order." Artefact: `<run_id>.jsonl — run_started · tool_check ·
    model_response · run_completed`.
  - Evaluate: "Score the same dataset, per case, every time. Per-case
    results, aggregate metrics, and the evidence for each one."
    Artefact: `test_cases.jsonl — cases + assertions`.
  - Gate: "A tool in `needs_approval` stops the run. The decision is
    recorded in the trace — the run does not proceed on a hope. A
    human reviews the trace, changes the policy, and re-runs."
    Artefact: `tool_check {verdict: "approve"} → blocked`.
  - Loop: "Replay a failed case without a new model call. Compare two
    versions on the same dataset. Then revise the harness and run the
    loop again." Artefact: `Replay · Compare → Design`.
- **Hover:** node hover shows a 1px aqua outline (only on nodes and
  rows that are clickable — Tell 26). Path hover does nothing.
- **No dead controls:** every clickable element does something
  visible. Nothing pulses, bounces, or glows to invite a click it
  cannot honour.

---

## 6. Desktop and mobile layout

### Desktop (≥1024px)
As §3. Full diagram, 1120×460 viewBox. Heading split left/right.
Detail strip beneath the diagram, full width, hairline above. The
"or automatic" label sits in the gap between the branch arch and the
main path at ≥1280px (xl); see Tablet for 1024–1279px.
**Step 5.2:** stage one-liners under the nodes show only at ≥1280px
(xl); at 1024–1279px they are hidden and the explanation lives in
the detail strip — the same rule as Tablet. The band below the
one-liners at 1024px is ~46px tall while the return node needs 70px,
so the node cannot clear them inside the 460-unit box; hiding them
is the measured fix (overlap was 2,991 px² Run / 3,689 px² Evaluate
before, 0 px² after, at 1024×768). Source descriptions show from
1080px up (measured: the longest label needs 166px of content
width; the label column reaches 166px at ~1032px viewport width;
1080px gives ~10px safety margin); at 1024–1079px the rows show
filenames only, no ellipses.

### Tablet (768–1023px)
Diagram scales down (SVG `w-full h-auto`); source rows shrink to
mono filenames only (labels hidden); stage one-liners hidden under
the nodes and shown only in the detail strip. Heading stacks
(headline above paragraph, `gap-6`). **Step 5.1:** the "or
automatic" label is stacked directly beneath the "Approval gate"
text above the pink node (gate text at 11% of diagram height, label
at 18%) — the in-gap placement only fits from ~1100px up, so
1024–1279px uses the stacked placement too. Stage node squares are
64px below lg (96px at ≥1024px) with tighter index/name spacing,
and the SVG segment/branch endpoints extend to meet the smaller
squares (gate node position unchanged). **Step 5.2:** source
buttons are 23% of diagram width below lg (filenames at 10px mono,
`bg-ink` so the SVG path starts occlude cleanly behind the wider
buttons) — the filename "support-agent-harness/" fits with ~15px
margin at 768px. The return node is 25% wide below lg (title on
one line, 180×70px at 768px, fitting inside the diagram box
instead of hanging ~15px below it).

### Mobile (<768px)
**No horizontal scrolling, no shrunken diagram.** The diagram becomes
a vertical timeline (the 640–767px band also gets the timeline, per
correction C6 — the scaled diagram's source filenames do not fit
legibly below 768px):
- Source artefacts become a 2×2 mono grid above the timeline
  ("Your harness artefacts").
- Stages stack vertically: node square left, number + heading + one
  line right, connected by a vertical aqua hairline that fills as you
  scroll (the same ScrollTrigger activation, vertical).
- The approval gate becomes a callout card between Run and Evaluate
  (pink left border, gate copy, `tool_check` JSON in mono). **Step
  5.1:** the callout explains BOTH outcomes — the gate copy (a
  `needs_approval` tool stops the run and the decision is recorded)
  followed by an "or automatic" label and the line "Other permitted
  tools continue automatically — the run proceeds on the main route
  without a gate." No new large card.
- The loop becomes a return arrow at the bottom: "Evidence feeds the
  next revision." with Replay and Compare as two text links.
- The detail strip is omitted on mobile (the stage text is already
  beside each node).
- Minimum touch target 44px on every node/row (the 96px desktop
  nodes shrink to 56px squares on mobile — still above the floor).

---

## 7. Accessibility and reduced-motion behaviour

- The diagram is an inline SVG with `role="img"` and an
  `aria-label` summarising the loop, plus a visually-hidden ordered
  list of the four stages and the loop (screen-reader alternative).
  All visible text is real text.
- Nodes and source rows are `<button>`s with discernible names
  ("Stage 1, Design", "Artefact: harness.yaml"). Focus-visible
  outline: 2px aqua, offset 2px. Never remove the outline.
- Colour is never the only indicator: active = fill + label "active"
  in the detail strip; the gate = pink + the word "Approval gate";
  completed = outline + checkmark. Contrast: aqua `#74FFED` on ink
  `#0B1020` passes AA for large text and UI components; mono labels
  at 11px use mist-dim (`#aab3d6`), never mist-faint, at that size.
- **Reduced motion** (`prefers-reduced-motion: reduce`): no intro
  auto-play, no scrub animation, no travelling checkmark or pulse.
  The diagram renders in its settled state (all paths aqua, all nodes
  navy with aqua-dim outlines). Clicking a node still changes the
  active state — instantly, with no transition. The detail strip
  still updates. Scroll still moves the page; it just does not drive
  the diagram.
- The section must not trap keyboard focus, must not auto-scroll the
  page, and must not start any animation before the section is in
  view (IntersectionObserver gates the intro).

---

## 8. What this section replaces, and what it does not touch

- **Replaces:** `HowItWorks.tsx` (the seven-row list). Its content is
  preserved: the heading copy, the seven steps' meaning (Configure
  folds into Design; Replay and Compare become the loop's return
  branches — see §2), and the anchor. The old component is deleted,
  not left beside the new one.
- **Does not touch:** the hero (globe, focus transformation, caption),
  ProductDemo (the walkthrough — this diagram is the *map*, ProductDemo
  is the *journey*; they share the order #4821 example only in that
  ProductDemo's stages are the same four stages plus Inspect/Improve,
  and the diagram's detail strip links to them), EvaluationProof,
  the studios, the Python core, or the PRD.
- **Relationship to ProductDemo (important — avoid duplication):**
  the diagram shows the *structure* of the loop in one screen; the
  demo walks *one run* through it in six stages. The diagram never
  shows the #4821 example's details (no refund, no 2-of-3) — those
  belong to the demo. The diagram's only example is the artefact
  filenames. If a visitor reads both sections, they learn the map and
  then take the journey; nothing is repeated.

---

## 9. Implementation notes (for the build agent)

- One new component: `components/landing/HowItWorksDiagram.tsx`
  (replaces `HowItWorks.tsx`; keep the export name `HowItWorks` so
  only the import path in `page.tsx` changes). One SVG path layer
  plus HTML buttons/links positioned in the same 1120×460 coordinate
  space (correction C7), one GSAP context, one ScrollTrigger scrub +
  one intro timeline. No new dependencies (GSAP + ScrollTrigger
  already installed).
- Paths: build the SVG paths as cubic Béziers with fixed control
  points (do not compute them at runtime from layout — the viewBox is
  fixed). Path drawing uses `stroke-dasharray` / `stroke-dashoffset`
  via GSAP `drawSVG`-style manual dash animation (the project does
  not have the DrawSVG plugin — implement with `getTotalLength()` in
  a `useEffect` after mount).
- State: a single `active` index (0–4, where 4 = loop) in React
  state, driven by both click and scroll; the SVG reads it via props
  (class changes only — no re-render of the whole SVG per frame; the
  scrub writes progress to a ref and commits the active index on
  threshold crossings, exactly like ProductDemo's `onToggle`).
- Copy source: `content.ts` — add `howItWorksDiagram` data (stages,
  artefacts, detail lines) next to `lifecycleSteps`; do not hard-code
  copy in the component. Keep `lifecycleSteps` for now (it is the
  canonical seven-step list) and mark it deprecated in a comment, or
  remove it if nothing else imports it — check imports first.
- Verification checklist for the build (to be run by the implementer):
  `tsc`, `lint`, `build`; browser checks at 1440×900 and 390×844 —
  all four nodes visible without horizontal scroll, branch and loop
  visible, click each node (detail strip changes), click the gate
  (JSON shows), scroll through (active stage follows), reduced-motion
  (settled diagram, no auto-play), WebGL irrelevant (SVG only), no
  console errors, routes `/studio/build`, `/studio/run`,
  `/studio/evaluate` still load.
