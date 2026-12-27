# Website: 30 Things That Make a Website Look AI-Made — Analysis for Agenstruct

**Source:** `docs/reference/website-redesign/30-things-that-make-a-website-look-ai-made.pdf`
— @namansoni.ai, "Ship Without Code" (6 pages, A4). Preserved in the repository
on 2026-12-09. All 6 pages were read as extracted text **and** visually
inspected as rendered images. The PDF's own design is worth noting first:
black background, one red accent, one grotesque display face, monospace
labels, hairline rules, numbered lists — it practises what it preaches.

**Scope of this document:** the 30 tells, in the PDF's original numbering and
terminology, grouped in its five categories. For each tell: the problem, why
it reads as AI-generated, what the PDF recommends instead, whether it
currently appears in Agenstruct (verified against the live production build
on :3100 and the component source in `apps/studio/src/`, not from memory),
and how it should be addressed. The companion audit,
`AGENSTRUCT_30_TELLS_WEBSITE_AUDIT.md`, records the same 30 tells
section-by-section with locations.

**The PDF's central rule (page 1):** one or two of these tells is fine. All
of them together is what looks like AI slop. Do not blindly remove every
pattern — a tell that fits the brand can stay. The problem is the
accumulation of generic defaults. Agenstruct is a serious developer
infrastructure product, so the recommendations below are applied with that
lens: a dark developer tool is allowed a code sample, a diagram, and a mono
typeface; it is not allowed a pile of decorative defaults that say
"template" instead of "tool".

**How to read the verdicts:** PRESENT / PARTIAL / ABSENT / NOT APPLICABLE.

---

## Category 01 — Colours (6 tells)

### Tell 1 — Harsh gradients
- **Problem:** Loud purple-to-blue blends are the first thing AI tools add.
  Visitors have seen them on hundreds of sites.
- **Why it reads as AI-made:** A gradient is the cheapest way to fill an
  empty background, so it is the first default an AI reaches for. It
  signals that no real visual decision was made.
- **PDF's fix:** Use flat brand colours. If you want a gradient, keep it
  soft and use it in one place only.
- **In Agenstruct: PRESENT.** `bg-gradient-to-b` panels: Pillars BUILD
  (`from-abyss/80 to-ink-soft`), the INTEGRATE/RUN & EVALUATE stacked
  panel (`from-abyss-deep to-ink-soft`), Final CTA
  (`from-abyss to-ink`). Plus inline radial washes: two in the Hero
  (abyss crown, aqua horizon), two in `.page-backdrop`, one in the Final
  CTA. None of them are purple-to-blue, and individually each is soft —
  but the *pattern* (gradient panel + radial wash in nearly every section)
  is exactly the tell. The gradients are doing the work that a real
  surface treatment should do.
- **How to address:** Delete the `bg-gradient-to-b` utilities from Pillars
  and Final CTA; replace with flat surfaces (`bg-abyss` / `bg-panel` /
  `bg-ink-soft`) separated by 1px hairlines. Keep at most **one** radial
  wash on the whole page — the abyss crown behind the hero type — and
  remove the aqua horizon wash, the page-backdrop washes, and the Final
  CTA radial glow. The hero already has a real 3D machine; it does not
  need a glow behind it.

### Tell 3 — Pure white background
- **Problem:** Plain white with default grey text is the untouched starting
  point. The page feels unfinished.
- **Why it reads as AI-made:** It is the literal default canvas. Nothing
  was decided.
- **PDF's fix:** Use a warm or lightly tinted off-white, plus one brand
  colour for accents.
- **In Agenstruct: ABSENT.** The page is dark throughout (`#0B1020`
  background, `#F4F7FF` text). The equivalent risk on a dark site is a
  pure-black background with default grey text; Agenstruct avoids it with
  a tinted ink (`#0B1020`) and a three-step text scale (mist / mist-dim /
  mist-faint).
- **How to address:** Nothing to do. Keep the tinted dark field; do not
  introduce a white section.

### Tell 4 — Rainbow colours
- **Problem:** A different colour in every section means no brand, and
  visitors can't tell what matters.
- **Why it reads as AI-made:** AI tools assign a fresh accent per section
  because they have no brand hierarchy to follow.
- **PDF's fix:** Pick one main colour, one accent and neutrals. Use the
  accent only for buttons and key points.
- **In Agenstruct: PARTIAL.** The palette is disciplined — only aqua and
  pink on navy — but the *distribution* is the problem (see Part 4 of the
  plan): aqua appears in every section (eyebrows, numbers, badges,
  links, icons, rules) and pink appears in most (hero highlight, Pillars
  panel, Components chips, primary buttons, Final CTA). Two accents used
  everywhere reads as "a colour per section" even though the count is
  only two.
- **How to address:** Enforce the colour-usage rules in
  `AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md`: aqua is the dominant
  accent, pink is rationed to one element per viewport (the primary CTA
  is the pink moment; nothing else pink in that viewport). Section
  eyebrows, step numbers and secondary labels move to mist-dim or
  aqua-dim (`#1a8f86`), not full-brightness aqua.

### Tell 20 — Purple and black
- **Problem:** A dark page with a purple glow is the default "AI startup"
  look. It says template, not your business.
- **Why it reads as AI-made:** It is the single most copied dark-theme
  combination in AI-generated sites.
- **PDF's fix:** Take colours from your real business: logo, shop,
  packaging, industry.
- **In Agenstruct: ABSENT.** There is no purple anywhere in the palette
  or the page. The dark field is midnight navy (`#171F44` / `#0B1020`),
  which comes from the project's own visual reference, not from a
  template default.
- **How to address:** Nothing to do. Guard the rule in review: no purple
  may enter the palette (including in screenshots, diagrams, or
  third-party embeds).

### Tell 27 — Neon colours
- **Problem:** Bright neon on dark tires the eyes and looks like a gaming
  template, not a business people trust.
- **Why it reads as AI-made:** Maximum-brightness accents everywhere is a
  generator's idea of "futuristic".
- **PDF's fix:** Tone colours down. Save the brightest colour for one
  call-to-action button.
- **In Agenstruct: PARTIAL.** Aqua `#74FFED` at full brightness is used
  for body-adjacent elements (eyebrows, step numbers, icon chips, link
  text, the hero accent words), and the primary button carries a pink
  glow shadow (`0 8px 40px rgba(255,129,209,0.35)`, `0.5` on hover).
  The 3D core is emissive by design. None of this is full neon, but the
  brightest values are spent in too many places, which is the tell's
  mechanism.
- **How to address:** Reserve full-brightness aqua for the hero accent
  words, the focus caption, and one element per section at most. Use
  `aqua-dim` (`#1a8f86`) for eyebrows, numbers and secondary labels.
  Remove the pink glow shadow from the primary button (flat pink, no
  glow — the colour is the emphasis). Keep the emissive 3D core: it is
  the product's one luminous object, which is the point.

### Tell 28 — Pastel colours
- **Problem:** Washed-out pastel everywhere looks generic, and pale text
  on pale backgrounds is hard to read.
- **Why it reads as AI-made:** Pastels are a safe, inoffensive default
  that requires no colour decision.
- **PDF's fix:** Use one confident brand colour, and make sure text is
  dark enough to read easily.
- **In Agenstruct: ABSENT.** No pastels. Text contrast is strong
  (`#F4F7FF` / `#aab3d6` on `#0B1020`); the faintest text
  (`#7d88b3`) is used only for meta labels, never body copy.
- **How to address:** Nothing to do. Keep the contrast floor: no new
  text colour lighter than mist-faint, and mist-faint stays meta-only.

---

## Category 02 — Effects & shapes (6 tells)

### Tell 5 — Shadow on everything
- **Problem:** When every card, button and image floats, nothing stands
  out and the page looks muddy.
- **Why it reads as AI-made:** Drop shadows are a one-click way to add
  "depth", so generators add them to everything.
- **PDF's fix:** Separate things with spacing or thin borders. Keep
  shadows for menus and pop-ups.
- **In Agenstruct: PARTIAL.** Shadows are limited, not universal:
  `shadow-panel` on the Pillars BUILD panel and the Final CTA panel, and
  the pink glow shadow on primary buttons. Borders and spacing do most
  of the separation work already (open rows, hairlines). The two panel
  shadows plus the button glow are the remaining instances.
- **How to address:** Remove `shadow-panel` from both panels (a 1px
  border is the separation). Remove the glow shadow from the primary
  button. Keep shadows only for the fixed navbar and the mobile menu —
  exactly the PDF's allowance.

### Tell 8 — Liquid glass
- **Problem:** The frosted-glass look Apple launched in 2025 got copied
  everywhere, and text on blur is harder to read.
- **Why it reads as AI-made:** It is a fashionable effect applied by
  default, usually where it serves no purpose.
- **PDF's fix:** Use solid backgrounds behind text. Use blur only on a
  sticky menu bar, if at all.
- **In Agenstruct: PARTIAL.** The navbar and mobile menu use
  `backdrop-blur-xl` over a solid `bg-ink/80` — the PDF's one allowed
  use, and the text stays readable. But a `.frost-card` class (gradient
  + `blur(14px)` + shadow) still exists in `globals.css` as dead code;
  its comment says it was "used only for the two floating hero cards
  and the nav" — the hero cards were removed in the redesign, so the
  class now serves nothing.
- **How to address:** Delete the `.frost-card` rule and the unused
  `--shadow-glow-*` tokens. Keep the navbar blur (the allowed case) and
  do not introduce any new frosted surface.

### Tell 11 — Coloured stripe on the side
- **Problem:** A thick colour bar on only the left edge of cards is a
  classic AI default.
- **Why it reads as AI-made:** It is a decoration that adds "design"
  without meaning anything.
- **PDF's fix:** Border all the way around, or no border. Show
  importance with size and position.
- **In Agenstruct: ABSENT.** No left-edge colour bars exist. Importance
  is shown with size and position (the BUILD panel is larger; the
  tracker rail is a progress line, not a decoration).
- **How to address:** Nothing to do. Note for the new How It Works
  section: the trace rail is a *progress* indicator with square nodes
  and a moving fill — it must keep behaving like one (it fills as you
  scroll) and must not become a static coloured stripe.

### Tell 19 — Every corner rounded
- **Problem:** The same big round corners on buttons, cards, photos and
  inputs make it all look like one bubble.
- **Why it reads as AI-made:** One radius applied everywhere is a
  generator's idea of "friendly".
- **PDF's fix:** Pick a small set of corner sizes and use them on
  purpose. Some things can stay square.
- **In Agenstruct: PRESENT.** `rounded-3xl` (Pillars BUILD panel, Final
  CTA panel), `rounded-2xl` (stacked pillar panels, Pillars code
  sample), `rounded-xl` (icon chips in Components and Documentation),
  `rounded-full` (pills, badges, tracker chips, mobile-menu button),
  radius tokens `--radius-card: 1.5rem` / `--radius-panel: 2rem`. The
  redesign did vary radii for CTAs (10px `rect` shape), but the panels
  and chips are still uniformly large-radius.
- **How to address:** Adopt a strict three-size radius system
  (see the plan): **4px** for code, data, tables and diagram panels
  (engineering surfaces stay square-ish); **10px** for buttons and
  small controls; **16px** for the one large feature panel per page at
  most. Remove `rounded-3xl`/`rounded-2xl` from Pillars and Final CTA;
  make icon chips `rounded-md` (6px). Pills stay round — they are
  labels, not panels.

### Tell 22 — Glowing orbs
- **Problem:** Blurry colour blobs behind the headline are pure
  decoration, and they say "template".
- **Why it reads as AI-made:** A glow is the easiest way to make an
  empty hero look "designed".
- **PDF's fix:** Put a real photo of your product, work or team there
  instead.
- **In Agenstruct: PRESENT.** Two radial washes in the Hero (abyss crown
  over the type, aqua horizon behind the machine), two in
  `.page-backdrop`, one radial glow in the Final CTA. The hero already
  has a real product visual — the 3D machine — so the washes are
  redundant decoration by the PDF's own test. The redesign notes called
  the Final CTA glow a "deliberate deviation"; under this PDF it is the
  tell itself.
- **How to address:** Remove the aqua horizon wash, both page-backdrop
  washes, and the Final CTA radial glow. Keep at most the abyss crown
  (it is a flat navy wash, not a glowing orb, and it lifts the type
  column). The machine and the content carry the hero.

### Tell 23 — Dot grid
- **Problem:** The faint dotted or graph-paper background is the default
  "tech" texture on countless AI sites.
- **Why it reads as AI-made:** It is a texture applied to say "technical"
  without showing anything technical.
- **PDF's fix:** Use a plain background. Let your content and photos
  create the interest.
- **In Agenstruct: PRESENT.** `.dot-grid` is used three times: behind the
  hero 3D scene (`HeroScene`, full area), behind the hero scene column
  (`Hero`, opacity 30%), and across the whole Final CTA panel
  (opacity 25%). Three uses of the exact texture the PDF names.
- **How to address:** Remove all three `.dot-grid` uses. The hero scene
  has a real particle field in 3D; the Final CTA has real content. If a
  texture is ever wanted, it must be derived from the product (e.g. a
  faint trace-event tick strip), not a generic dot grid.

---

## Category 03 — Fonts, icons & motion (6 tells)

### Tell 2 — Lucide icons
- **Problem:** Lucide is the default icon set in shadcn/ui, which many AI
  builders use, so the same icons appear everywhere.
- **Why it reads as AI-made:** The same six icons (search, check, arrow,
  sparkle, shield, database) recur on every AI-built site.
- **PDF's fix:** Use fewer icons. Where you need them, pick a less
  common set (like Phosphor) or use real photos.
- **In Agenstruct: PRESENT.** Lucide is used in six landing files plus
  `content.ts`: `Brain`, `Database`, `Gauge`, `RefreshCw`,
  `ShieldCheck`, `BadgeCheck` (component icons), `Check` (pillar
  bullets), `ArrowRight`/`ArrowDown` (CTAs), `Menu`/`X` (mobile nav),
  `BookOpen`/`FileText`/`FlaskConical` (documentation rows). The
  component-category icons are the most visible instance — six
  near-identical rounded-square chips with a Lucide glyph.
- **How to address:** Do not swap the icon set for another default set
  (that just moves the tell). Instead, **use fewer icons**: drop the
  glyphs from the Components rows and Documentation rows entirely —
  the mono index (`01`–`06`) and the typography already carry the
  structure. Keep Lucide only where an icon does functional work:
  `Menu`/`X` (nav disclosure) and the CTA arrows. That reduces Lucide
  from ~15 instances to 3, and the sections read as editorial lists
  instead of icon grids.

### Tell 7 — Emojis
- **Problem:** Rockets and sparkles in headings make the page read like
  a chatbot wrote it.
- **Why it reads as AI-made:** Emojis are the fastest way to add
  "personality" without writing anything.
- **PDF's fix:** Remove emojis from headings, buttons and feature cards.
  Let the words do the work.
- **In Agenstruct: ABSENT.** No emojis anywhere in the landing page
  source or copy.
- **How to address:** Nothing to do. Add to the review checklist: no
  emoji in headings, buttons, or cards, ever.

### Tell 10 — Inter or Geist font
- **Problem:** Both are good fonts, but they're what AI tools pick by
  default, so your page looks like every other one.
- **Why it reads as AI-made:** The default font is the most visible
  default of all — it sets the whole page's voice.
- **PDF's fix:** Choose a font that fits your brand's personality, at
  least for headings, and use it on purpose.
- **In Agenstruct: PARTIAL.** Inter *is* the body font — the PDF names
  it explicitly. But the display face is Space Grotesk Variable, a
  deliberate, non-default choice, self-hosted, and the mono face is the
  system stack used for technical labels. The page does not look like
  "Inter everywhere": headings, numbers and labels are Space Grotesk /
  mono. The residual tell is body copy in Inter at default sizes.
- **How to address (judgement call, see the plan):** Keep Inter for body
  — for a developer infrastructure product, body readability beats
  novelty, and the display + mono already do the distinctive work.
  Strengthen the distinction instead: tighten the display hierarchy
  (Space Grotesk at larger, tighter sizes), give the mono face a bigger
  job (labels, numbers, code, the trace rail), and never let Inter
  appear at display sizes. If the user later wants a more distinctive
  body face, the swap is a one-token change in `globals.css`.

### Tell 24 — Sparkle icons
- **Problem:** The little four-point sparkle is now the universal "AI"
  symbol. On a business site it adds nothing.
- **Why it reads as AI-made:** It is a pictogram that means "AI was
  here".
- **PDF's fix:** Delete it. Use a label that says what the thing
  actually does.
- **In Agenstruct: ABSENT.** No sparkle icons anywhere.
- **How to address:** Nothing to do. Same review-checklist item as
  emojis.

### Tell 25 — Animated arrows
- **Problem:** Arrows that bounce or slide on every button and link feel
  busy and cheap.
- **Why it reads as AI-made:** Motion applied indiscriminately is a
  generator's idea of "interactive".
- **PDF's fix:** Use a simple still arrow, or none. Keep motion for one
  or two key moments.
- **In Agenstruct: ABSENT.** The arrows (`ArrowRight` in hero, Final CTA
  and ProductDemo; `ArrowDown` in the hero secondary link) are static —
  no bounce, slide, or translate animation on any of them.
- **How to address:** Nothing to do. Keep arrows still; the page's
  motion budget is spent on the globe focus transformation and the
  trace rail, which are the one or two key moments.

### Tell 26 — Hover on everything
- **Problem:** When cards that aren't clickable lift and glow, visitors
  click and nothing happens.
- **Why it reads as AI-made:** Hover effects are a default interaction
  style; applying them to static content shows nothing was thought
  through.
- **PDF's fix:** Add hover effects only to things people can actually
  click.
- **In Agenstruct: PARTIAL.** Real links and buttons have correct hover
  states. But two non-clickable surfaces have them: Integrations table
  rows (`hover:bg-white/[0.02]`) and EvaluationProof table rows (same).
  They are subtle, but they are hover feedback on content that does
  nothing when clicked.
- **How to address:** Remove `hover:bg-white/[0.02]` from both tables.
  Keep hover states only on anchors, buttons, the tracker nodes, and
  the trace events in ProductDemo (which are clickable).

---

## Category 04 — Layout patterns (6 tells)

### Tell 6 — Same old feature cards
- **Problem:** A row of equal cards, each with an icon, a title and two
  lines, is the most common AI section. People skim past it.
- **Why it reads as AI-made:** It is the layout an AI produces when it
  has a list of features and no idea which one matters.
- **PDF's fix:** Show features with real photos, screenshots or a short
  story. Vary layouts between sections.
- **In Agenstruct: PARTIAL (mostly fixed, one residue).** The redesign
  deliberately broke this pattern: Components and Integrations are open
  rows/tables, Documentation is open rows, How It Works is a sticky
  column + step list. The residue is Pillars: one large panel + two
  stacked panels, each with a title, a description and a checkmark
  list — the card pattern survives in composition even though the
  shapes differ. A visitor skimming sees "three feature panels".
- **How to address:** Restructure Pillars so the three pillars are not
  three parallel panels. Recommended shape (in the plan): BUILD keeps a
  wide panel because it carries the code sample; INTEGRATE and RUN &
  EVALUATE become open rows in a two-column list under it, or a single
  horizontal "loop" strip that reads as one workflow, not three cards.
  The code sample is the real product evidence in this section — keep
  it, fix its accuracy (see Tell 14).

### Tell 13 — Bento grid
- **Problem:** The mixed-size box grid is on every AI site now, usually
  stuffed with filler to fill the boxes.
- **Why it reads as AI-made:** Bento is a layout looking for content;
  the boxes get filled with whatever is lying around.
- **PDF's fix:** Use it only if you have real content for every box.
  Otherwise a simple list reads better.
- **In Agenstruct: ABSENT.** There is no bento grid. Pillars is a
  5-column asymmetric grid (3 + 2), not a mixed-size box grid, and
  every panel has real content. No filler boxes exist.
- **How to address:** Nothing to do. Do not introduce a bento section;
  if a future section needs a grid, it must be a list first.

### Tell 14 — Fake terminal window
- **Problem:** A code window with fake commands confuses normal
  customers and screams "AI made this".
- **Why it reads as AI-made:** A terminal is a prop that implies a
  product without showing one.
- **PDF's fix:** Show your actual product, service or result instead.
- **In Agenstruct: PARTIAL (accuracy, not fakery).** The Pillars code
  sample ("harness.py — generated, yours to keep") shows a
  `Harness(...)` constructor with `Memory(...)`, `Guardrails(...)`,
  `CostBudget(...)`. It is labelled "Example" and the shape comes from
  the scaffold's support-agent example — but the current compiler
  (`build_package`) produces a **12-file package**, not a single
  `harness.py`, and the generated package has no `Harness(...)`
  constructor call as its entry point. A developer who reads it will
  expect a single-file API that does not exist.
- **How to address:** Replace the sample with something the compiler
  actually produces: the 12-file tree (`pyproject.toml`,
  `harness.yaml`, `src/support_agent/...`, `policies/permissions.yaml`,
  `evaluations/test_cases.jsonl`) plus a short real `harness.yaml`
  fragment (the one already used in ProductDemo's Build stage, which
  is accurate). Keep the "Example" label. This also fixes the section
  under Tell 6: the tree is evidence, not a card decoration.

### Tell 16 — Checkmark bullets
- **Problem:** A green tick before every line of every list makes all
  lists look the same, like sales filler.
- **Why it reads as AI-made:** Ticks are a sales-page default; they
  assert quality instead of showing it.
- **PDF's fix:** Use plain bullets or short sentences. Keep ticks for a
  real comparison table.
- **In Agenstruct: PRESENT.** Pillars uses a Lucide `Check` before every
  bullet in all three pillars (9 ticks total, aqua in two panels, pink
  in one). Every list on the page that has a marker uses a tick.
- **How to address:** Remove the `Check` icons from all three pillar
  lists. The mono index (`01`/`02`/`03`) already identifies each
  pillar; the bullets become plain sentences separated by hairlines.
  Reserve ticks for exactly one place: the comparison table in
  ProductDemo/EvaluationProof, where a tick means a case passed — a
  real comparison, which is the PDF's allowance.

### Tell 17 — Same pricing plan cards
- **Problem:** Basic, Pro, Enterprise cards with "Most popular" in the
  middle are the AI default, even if you don't sell that way.
- **Why it reads as AI-made:** It is a pricing layout copied without a
  pricing model behind it.
- **PDF's fix:** Show how you really charge: one price, packages,
  "starting from", or "get a quote".
- **In Agenstruct: ABSENT.** There is no pricing section — Agenstruct is
  pre-release open-source software with no price. Nothing to fake.
- **How to address:** Nothing to do. When a pricing/support model
  exists, show it as one honest line (e.g. "Free and open-source.
  Commercial support — get in touch."), never as three plan cards.

### Tell 21 — Skeleton loaders
- **Problem:** Grey shimmering placeholder boxes are a default in
  AI-built sites, often shown even on content that is already there.
- **Why it reads as AI-made:** A skeleton is a loading pattern applied
  where nothing is loading.
- **PDF's fix:** Show ready content straight away. Use a skeleton only
  where data really takes time to load, shaped like the real layout.
- **In Agenstruct: ABSENT on the landing page.** No skeletons; content
  renders directly. (The studios use real loading states for async
  data; that is out of scope for this audit.)
- **How to address:** Nothing to do on the landing page. Keep the rule
  for future sections: no skeleton unless data genuinely loads
  asynchronously, and then shaped like the real layout.

---

## Category 05 — Words & trust (5 tells)

### Tell 9 — Long dashes
- **Problem:** Long dashes (—) all over the copy are a well-known sign of
  AI writing. People rarely type them.
- **Why it reads as AI-made:** The em dash is the most recognisable
  fingerprint of AI-generated prose — it appears in almost every
  AI-written paragraph, several times.
- **PDF's fix:** Replace them with full stops, commas or "and". Write
  short sentences.
- **In Agenstruct: PRESENT — and widespread.** Counted in source, 2026-12-09:
  **34 em dashes in string literals in `content.ts`** (taglines,
  descriptions, pillar text, demo copy) plus **~23 more in JSX text**
  across the landing components (Hero 2, Pillars 3, Navbar 1,
  Components 1, Final CTA 1, EvaluationProof 1, Footer 1, ProductDemo
  13). Total **~55 visible em dashes**. The redesign notes claimed
  "~6 across the whole page, one per section at most" — that count was
  wrong; it appears to have counted only one file. This is the single
  most numerous tell on the page, and the easiest to fix mechanically.
- **How to address:** Rewrite the copy in `content.ts` and the components
  to remove em dashes: split clauses into short sentences, or use
  commas and "and". Keep em dashes only where they are doing real
  punctuation work in code/JSON examples (none are — the examples use
  them in prose, not code). Target: zero em dashes in visible landing
  copy, verified by the same count script after the rewrite. This is
  the highest-priority copy fix in the plan.

### Tell 15 — "It's not X, it's Y" lines
- **Problem:** "It's not just a website, it's an experience." AI repeats
  this pattern so much that readers spot it instantly.
- **Why it reads as AI-made:** It is a rhetorical template that sounds
  like a claim while saying nothing specific.
- **PDF's fix:** Say the benefit directly: what the customer gets, in
  plain words.
- **In Agenstruct: ABSENT (one adjacent line).** No "It's not X, it's Y"
  sentence exists. Adjacent: Pillars BUILD description says "The canvas
  represents real runtime components, policies and scopes — not a
  generic workflow diagram." That is a negative definition ("not a
  workflow diagram") rather than the PDF's exact pattern, but it
  spends a sentence saying what the product *isn't*.
- **How to address:** Reword the line positively: "The canvas represents
  real runtime components, policies and scopes. Every node compiles
  into a readable Python package you own." Same for the Components
  description ("they are not steps in a left-to-right workflow" →
  "each policy applies across the runtime lifecycle"). State what it
  is; drop what it isn't.

### Tell 12 — Fake testimonials
- **Problem:** Made-up names, stock faces and perfect quotes are easy to
  spot, and one fake review kills trust in all of them.
- **Why it reads as AI-made:** A testimonial is social proof; invented
  proof destroys trust in everything else on the page.
- **PDF's fix:** Use real reviews, with permission. No reviews yet?
  Leave the section out.
- **In Agenstruct: ABSENT.** There is no testimonials section — correctly
  omitted, since there are no user reviews yet.
- **How to address:** Nothing to do. Do not add a testimonials section
  until real users give real quotes with permission. The honest
  substitute already on the page is the Evaluation Proof table and the
  ProductDemo walkthrough (evidence, not praise).

### Tell 18 — No real demo
- **Problem:** Customers want to see the real thing: your product, your
  work, your shop. Without it the site feels empty.
- **Why it reads as AI-made:** A page with no product in it is a page
  about nothing.
- **PDF's fix:** Add real photos, a short video, or screenshots of your
  actual work.
- **In Agenstruct: PARTIAL (much improved, one gap left).** The six-stage
  ProductDemo is a real demonstration structure — it walks one example
  through the actual studio concepts, it is labelled illustrative, and
  every screen it shows exists in the studios. That is a genuine fix
  for this tell. The remaining gap: the demo's panels are hand-built
  SVG/JSON re-enactments, not the product itself. The landing page
  contains **zero screenshots of the actual studios** — no Build Studio
  canvas, no Run Studio timeline, no Evaluation Studio table.
- **How to address:** Add one real screenshot per key claim, in place of
  a re-enactment: the Build Studio canvas in Pillars (instead of the
  code sample, or beside it), and a real Run Studio trace in ProductDemo
  stage 03/04. Screenshots must be of the real studios (they exist and
  are verified). Keep the "illustrative" label on the scripted
  walkthrough; a screenshot of the real studio needs no such label.

### Tell 29 — Privacy policy missing
- **Problem:** No privacy policy, terms or contact details makes a site
  look unfinished and untrustworthy. Payment gateways also ask for these
  pages before they let you take payments.
- **Why it reads as AI-made:** A site with no legal/contact footprint
  reads as a demo, not a business.
- **PDF's fix:** Add Privacy Policy, Terms & Conditions, Refund Policy
  and Contact pages, and link them all in the footer.
- **In Agenstruct: PRESENT (structurally), with a mitigation.** The
  footer has no Privacy, Terms, or Contact links, and no policy pages
  exist. Mitigation: Agenstruct is pre-release open-source software —
  it takes no payments, collects no user data, and has no accounts — so
  a Refund Policy and a Privacy Policy would be theatre. But the
  *trust* point stands: the footer currently offers no way to contact
  the project and no legal footing at all.
- **How to address:** Do not invent policy pages for a pre-release OSS
  tool. Instead, add the open-source equivalents to the footer once the
  repository is public: **License**, **Contributing**, **Security**,
  and a **Contact** (maintainer email or GitHub Discussions link). That
  is the honest version of Tell 29 for this product. If the project
  ever takes payments or accounts, add the real policy pages then.

---

## Tell 30 — One prompt for the whole website

- **Problem:** Type "build me a complete website" and the AI has to guess
  everything: colours, font, layout, words. So it fills every gap with
  its defaults — which is exactly how you get the 29 tells above.
- **Why it reads as AI-made:** A page built in one shot has no decisions
  in it. The tells are not 29 separate mistakes; they are one mistake
  (no decisions) repeated 29 times.
- **PDF's fix:** Decide the important things first, then build one
  section at a time. Ask about the business, the one action, the brand
  colours and font, the real photos/reviews/prices. Then suggest
  sections, get approval, build one section at a time, wait for
  feedback. Never invent reviews, numbers or logos.
- **In Agenstruct: NOT APPLICABLE as a process tell — and the fix is
  already the working method.** This page was not built in one prompt:
  it has a PRD (v1.0, 1,569 lines), a visual reference, a design plan,
  a PDF analysis, a redesign milestone, a globe-transformation
  milestone, and this audit — each built, verified with real browser
  screenshots, and stopped for feedback before the next step. The
  tells that remain came from *defaults inside* the redesign (the
  gradient panels, the dot grid, the em dashes), not from a single
  prompt. That is precisely why this audit exists.
- **How to address:** Keep working the PDF's way: fix one section at a
  time, show the change, wait for approval. The implementation order in
  `AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md` follows this exactly
  (copy first, then Final CTA, then Pillars, then the How It Works
  section, then the rest).

---

## Tally

| Verdict | Count | Tells |
|---|---|---|
| PRESENT | 7 | 1, 9, 16, 19, 22, 23, 29 |
| PARTIAL | 10 | 2, 4, 5, 6, 8, 10, 14, 18, 26, 27 |
| ABSENT | 12 | 3, 7, 11, 12, 13, 17, 20, 21, 24, 25, 28, 15* |
| NOT APPLICABLE | 1 | 30 |

\* Tell 15 is counted ABSENT (no "It's not X, it's Y" line) with one adjacent
line to reword.

The page is not a pile of 29 tells — the redesign removed most of them.
What remains is a *cluster*: gradients + glows + dot grid + big radii +
checkmarks + em dashes + Lucide icons, concentrated in Pillars, the Hero
washes, and the Final CTA. That cluster is the work. The audit document
locates each instance section by section.
