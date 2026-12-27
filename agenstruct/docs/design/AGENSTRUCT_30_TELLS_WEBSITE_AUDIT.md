# Agenstruct Landing Page — 30-Tells Audit (FINAL)

**Date:** 2026-12-10 (final re-audit, Step 8). **Audited against:** the
live production build (`http://127.0.0.1:3100/`, core on :8000, both
verified 200) and the component source in
`apps/studio/src/components/landing/` + `src/lib/content.ts` +
`src/app/globals.css`. **Method:** every tell from
`WEBSITE_30_AI_TELLS_ANALYSIS.md` checked against the rendered page in
headless Chromium (raw CDP) and the exact class names / copy in source.
Section screenshots were captured at real scroll positions
(`scrollBehavior: auto` + scroll-settle polling; full-page stitching
proved unreliable under ScrollTrigger + SwiftShader). Pink distribution
was counted per viewport-height band at 1440×900 by computed style +
bounding boxes. This document supersedes the Dec 9 audit below it in
history: the original Dec 9 tally was 7 PRESENT / 10 PARTIAL /
12 ABSENT / 1 NOT APPLICABLE.

**Overall verdict:** the redesign removed the cluster of generic
defaults. **Final tally: PRESENT 0 · PARTIAL 4 · ABSENT 25 · NOT
APPLICABLE 1.** The four partials are deliberate decisions or gated on
the repository becoming public — not oversights. The page reads as
designed, not generated.

---

## Tell-by-tell audit (final)

| No. | Design tell | Final status | Current location / evidence | Reason for status | Remaining action |
|---|---|---|---|---|---|
| 1 | Harsh gradients | ABSENT | Zero `bg-gradient-to-*` in `src/`; computed `background-image: none` on BUILD panel, Final CTA panel, pink button | Only the approved abyss crown wash behind hero type remains, plus the 1px `.rule-aqua` hairline fade and the globe's own 3D materials/fallback | None |
| 2 | Lucide icons | ABSENT | Only 4 functional glyphs left in landing: `Menu`, `X`, `ArrowDown` (hero secondary link), `ArrowRight` (real link in ProductDemo); 0 decorative icon chips | Step 3 removed the 6 Components + 3 Documentation glyphs; Step 4 removed the 9 Pillar checks; what remains does functional work, which is the plan's prescribed fix | None |
| 3 | Pure white background | ABSENT | Dark `#0B1020` throughout; tinted mist text scale | No white section anywhere | None |
| 4 | Rainbow colours | ABSENT | Two accents only, same roles page-wide (aqua = signal/active, pink = primary action / human decision / failure); `aqua-dim` at 40 sites for secondary labels | Pink rationing verified per viewport band in Step 8 (Section 3 of the final QA report) | None |
| 5 | Shadow on everything | ABSENT | Zero `shadow*` utilities in landing source; computed `box-shadow: none` on BUILD, Final CTA, pink button, code panels | Separation is by hairlines + spacing; navbar uses border + blur only | None (studios still use `shadow-panel` — out of landing scope) |
| 6 | Same old feature cards | ABSENT | Pillars = 1 wide panel + 2 open rows; Components/Integrations/Documentation = open rows/tables; HIW = diagram; demo = stages | No section is a row of equal icon/title/text cards | None |
| 7 | Emojis | ABSENT | Zero emoji in landing source/copy (grep) | — | None |
| 8 | Liquid glass | ABSENT | `.frost-card` deleted; blur confined to navbar + mobile menu (PDF's allowed use), ProductDemo mobile sticky tracker (sticky nav), and the 6 small HeroScene label pills over the 3D scene (`bg-ink/80`, readability aid) | No frosted content surface anywhere | None |
| 9 | Long dashes | ABSENT | Live `innerText` em-dash count **0** at 1440×900 and 390×844; `content.ts` 0; document title now uses a middot ("Agenstruct · Build the Harness. Own the Intelligence.") | Remaining em dashes exist only in source comments (HowItWorksDiagram/ProductDemo header comments, layout comment) — not visible | None (optional comment cleanup) |
| 10 | Inter or Geist font | PARTIAL | Inter Variable is still the body font; display is Space Grotesk Variable, mono is the system stack | **Deliberate deviation**, recorded in plan §3: body readability for a developer product; display + mono carry the identity | None unless a future review wants a body-face swap (one-token change) |
| 11 | Coloured stripe on the side | ABSENT | No thick side bars; only two thin (2px) semantic left borders: ProductDemo failure callout (`border-l-2 border-pink`) and HIW mobile gate callout (`border-l-2 border-l-pink`) | Both are meaning-carrying (failure / gate), not decoration | None |
| 12 | Fake testimonials | ABSENT | No testimonials section | Correctly omitted; evidence substitutes are the EvaluationProof table and ProductDemo | None |
| 13 | Bento grid | ABSENT | No bento grid anywhere | — | None |
| 14 | Fake terminal window | ABSENT | Pillars shows the real 12-file package tree + real `harness.yaml` fragment (verified against the compiler in Step 4); no terminal chrome, no fake commands, no blinking cursor | The sample is what the compiler produces | None (Step 8 follow-up fixed: ProductDemo stage 01 copy now reads "Six components around one hub… Five are live; Runtime Verification is planned", matching the HIW Design detail and the six-node diagram) |
| 15 | "It's not X, it's Y" lines | ABSENT | No such construction; the two adjacent negative lines were reworded positively in Step 1 ("not just once" in Pillars copy is ordinary phrasing, not the pattern) | — | None |
| 16 | Checkmark bullets | ABSENT | Zero `Check` icons in Pillars; the 9 points are plain sentences separated by hairlines | Small check badges on completed HIW nodes are state markers, not bullets; the Compare table uses outcome words, not ticks | None |
| 17 | Same pricing plan cards | ABSENT | No pricing section (pre-release OSS, no price) | — | None |
| 18 | No real demo | PARTIAL | Real Run Studio screenshot in stage 04 (run `797ef8e3a8ba`, 4 recorded events, provenance caption naming the run) + real 3D product visual in the hero + real compiler output in Pillars | Stages 01–03, 05–06 of the demo are still hand-built SVG/JSON re-enactments (labelled illustrative); the page has one real studio screenshot, not one per claim | None required (plan asked for one screenshot; done). Optional: a real Build Studio canvas capture in Pillars |
| 19 | Every corner rounded | ABSENT | Computed radii verified: 4px code/data panels, 10px buttons/controls, 16px BUILD panel and 16px HIW stage nodes (each its section's sanctioned 16px element); true pills/labels remain `rounded-full` by nature | Strict 4/10/16 system in force; `--radius-card`/`--radius-panel` tokens deleted | None |
| 20 | Purple and black | ABSENT | No purple anywhere in palette, page, screenshots, or diagrams | — | None |
| 21 | Skeleton loaders | ABSENT | No skeletons on the landing page | Studio loading states are real async states (out of scope) | None |
| 22 | Glowing orbs | ABSENT | All radial washes removed except the approved abyss crown; no Final CTA glow, no page-backdrop washes | The luminous object is the 3D globe itself — the real product visual | None |
| 23 | Dot grid | ABSENT | Zero `.dot-grid` in `src/`; all three uses removed in Step 2 | Hero scene has the real 3D particle field instead | None |
| 24 | Sparkle icons | ABSENT | Zero sparkle icons (grep) | — | None |
| 25 | Animated arrows | ABSENT | Arrows are static (`ArrowDown`, `ArrowRight`); zero `animate-*` classes in landing; primary CTAs now carry **no arrow at all** (Step 8 removed them from hero + Final CTA, resolving the plan §4 deviation flagged in Step 7) | Motion budget is spent on the globe focus transformation, the trace rail, and the diagram | None |
| 26 | Hover on everything | ABSENT | `hover:bg-white/*` exists only on the two clickable mobile-menu links; Integrations/EvaluationProof/Compare rows have no hover; hover remains only on anchors, buttons, tracker nodes, and clickable trace events | — | None |
| 27 | Neon colours | PARTIAL | Pink button glow removed; `aqua-dim` at 40 sites; full aqua rationed in most sections | Residual: ProductDemo concentrates full-brightness aqua on ~7 elements (active tracker node + label, rail fill, selected trace event, diff-addition line, "Improved", narrative chip, run command) and EvaluationProof uses full aqua for all four delta values; globe core is emissive by design (kept) | Optional: dim the demo's secondary full-aqua elements (narrative chip text, run command line) to `aqua-dim`, keeping full aqua for the active stage + rail. No change made in Step 8 — the elements are active-state/data semantics and dimming would cost contrast |
| 28 | Pastel colours | ABSENT | No pastels; strong text contrast (`#F4F7FF` / `#aab3d6` on `#0B1020`) | — | None |
| 29 | Privacy policy missing | PARTIAL | No Privacy/Terms/Contact links in the footer; no policy pages exist | **Deliberate, correctly gated:** repo is not public, so the OSS equivalents (License / Contributing / Security / Contact) cannot be added without inventing placeholders; the footer stays honest ("repository is not public yet"). Step 8 made the Documentation badges honest ("In the local repository") | Add License / Contributing / Security / Contact links as part of the repo-publication task, not before |
| 30 | One prompt for the whole website | NOT APPLICABLE | Process tell, not a page tell | Page built milestone by milestone (PRD → plan → audit → Steps 1–8), each verified in the browser and stopped for feedback | None |

**Final tally: PRESENT 0 · PARTIAL 4 (10, 18, 27, 29) · ABSENT 25 · NOT APPLICABLE 1.**

**Deliberate deviations, explained:** Inter body font (readability,
plan §3); navbar/sticky-tracker blur and hero label pills (PDF's
allowed sticky-menu use + readability over the 3D scene); emissive
globe core and pink Verification-spoke pulse (the product visual
itself); pink-bordered globe node pills (from the approved visual
reference); two pink filled buttons per viewport in hero and Final CTA
(navbar CTA + section CTA — sanctioned by plan §4, recorded as the
deliberate exception to the literal "one pink per viewport" rule);
pink used as failure/status semantics (FAILED text, failure callout,
diff removed-line); genuine code samples, real diagrams, monospace
technical labels, and studio loading states preserved as technical
conventions, not removed for the tally. The 16px radius appears twice
page-wide (BUILD panel + HIW stage nodes) — each is its section's
sanctioned one 16px element.

---

## Section-by-section review (final state, Step 8)

### Hero + navigation — strong, no defects
The split hero, the real 3D machine, the focus transformation and the
focus caption are the page's best work and were preserved untouched
except for one genuine bug fix: the caption threshold (0.75 → 0.65 in
`globeFocus.ts`) so the settled hero reads "In focus. One harness, six
components" instead of sticking on the intermediate state. The hero
primary CTA "Start Building" now carries no arrow and links to
`#get-started` (the Final CTA) — the link target is pre-existing (the
Dec 9 audit flagged that it should go to `/studio/build`; out of Step
8 scope). The navbar is clean (backdrop blur is the PDF's allowed
use); the "GitHub — Soon" link to github.com is honestly labelled;
the mobile menu button is 10px radius. Cosmetic note: neither navbar
nor footer links to How It Works (`#how-it-works` exists but is
unlinked).

### Product introduction (Pillars) — fixed, strongest evidence section
One wide BUILD panel (16px, flat, real 12-file package tree + real
`harness.yaml` fragment, "BUILD STUDIO LIVE" pill, "Example" label)
plus INTEGRATE and RUN & EVALUATE as open rows with hairlines — no
panels, no checkmarks, no gradients, no shadows. Step 8 recoloured
the RUN & EVALUATE status badge ("Replay live · Comparison live")
from pink to `aqua-dim`, leaving the pink "03" index as the row's one
pink. Tablet note: the YAML `allowed_tools` line scrolls horizontally
inside its own `pre` (documented pattern, page itself does not
overflow).

### Build and Integrate sections (Components + Integrations)
The best sections on the page. Open rows, sticky left columns, honest
labels (Runtime Verification PLANNED, adapters Planned — P1), real
registry scopes. The "Key control" pink badge on Tool Governance is
the section's one pink. No structural change needed.

### Bring Your Own Agent (Integrations table)
Covered above. The L1/L2/L3 legend is exactly the honest-enforcement
presentation the PRD requires (§5.9). The "Generic Python callable"
row reads "Planned · P1" (corrected in Step 1 after verifying in code
that the adapter is not implemented).

### Six Categories (Components)
Covered above. Strong and honest. Mono indices 01–06 carry the
structure; no icon chips remain.

### Design, Compile, Prove It (How It Works)
The interactive diagram (Step 5) with the Step 5.1 handoff fix and
Step 5.2 geometry fix, all re-verified with measured values in Step 8:
autoplay 0.71 → 1.00, handoff s0 = 0.715, scroll-down hold p = 1.00,
reverse settles p = 0.35 exact, mid-autoplay interruption maxDrop
0.00, re-entry no restart; return-node overlap 0 px² at every
viewport; keyboard, focus, reduced-motion, and aria-live behaviour
all verified. The diagram is the map; ProductDemo is the walkthrough
— different jobs, different treatments, no duplication.

### ProductDemo (six-stage walkthrough)
The strongest evidence section. One example, real event types, real
guardrail diff, labelled illustrative, sticky tracker + trace rail.
Stage 04 now shows the genuine Run Studio screenshot (mock run
`797ef8e3a8ba`, 4 recorded events, provenance caption), legible at
display size. Step 8 fixed the stage 01 copy to match How It Works
("Six components around one hub… Five are live; Runtime Verification
is planned") and removed two em dashes from the stage 04 caption and
failure callout. Known limits: the desktop image is tall, so the Trace
Explorer sits below the fold; the mock trace has only 4 events, so the
timeline is shorter than the scripted 7-event sequence.

### Documentation and resources
Open rows, honest states. Step 8 reworded the badges to "In the local
repository" — the files live in the local repository, which is not
public yet, and the rows are labels, not links. No invented links.

### Final CTA
Flat `bg-abyss`, 1px `border-line-soft`, 10px radius,
`background-image: none`, `box-shadow: none`; centred composition (the
page's one deliberate centred section); pink "Open Build Studio"
button (10px, no glow, no arrow after Step 8), destination
`/studio/build`; honest microcopy "The repository is not public yet."
No defect.

### Footer
Clean and honest (working-name note, local-first note). The Pillars
column is now real links (Build → `#pillar-build`, Integrate →
`#pillar-integrate`, Run & Evaluate → `#pillar-evaluate`, each tested
from top and bottom of the page); the Product column was already
linked. Footer links are 28px tap targets (WCAG 2.2 AA minimum 24px).
No License / Contributing / Security / Contact links — correctly
gated on the repository becoming public (Tell 29).

---

## Repetition and disconnection (final)

- **Section openers:** the mono eyebrow + heading + description
  pattern opens most sections identically, but the plan's variation
  landed: How It Works uses the split heading (label + headline left,
  paragraph right), ProductDemo keeps its left tracker, EvaluationProof
  keeps its table opener. The system reads as deliberate, not default.
- **Overly card-based:** only Pillars (one panel, justified by the
  code evidence it carries) and the Final CTA (one restrained panel).
  Everything else is open rows/tables/lists/diagrams.
- **Connected:** the trace rail in ProductDemo and the How It Works
  diagram give the page two connective threads, visually related (same
  aqua hairline + square nodes). The page reads as one system.
