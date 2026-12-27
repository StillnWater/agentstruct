# Website Design Skills — PDF Analysis for Agenstruct

**Source:** `Website-Skills-Joanna-Stoffregen.pdf` — *"9 Claude skills for websites that don't look AI-made"*, Joanna Stoffregen · Labsbit AI, © 2026. 8 pages (sheets), created 2026-12-08. Links in the PDF were checked by the author on 8 December 2026.

**Analysed:** 2026-12-09, from the full text extraction **and** visual inspection of all 8 rendered pages (layouts, screenshots, tables, colour-coding).

**Agenstruct context this analysis is written for:** open-source, local-first visual IDE for building, integrating, running and evaluating AI agent harnesses. Stack: Next.js 15.5.4 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Three.js + React Three Fiber v9 + drei. Brand tokens (exact, from `agenstruct/AGENTS.md`): Aqua Jade `#74FFED`, Midnight Abyss `#171F44`, Baby Pink `#FF81D1`, Deep Background `#0B1020`, Primary Text `#F4F7FF`. Tagline: *"Design the harness. Own the code. Prove it works."* Pillars: BUILD / INTEGRATE / RUN & EVALUATE. Six harness categories: Context Engineering, Memory Management, Tool Governance, Resource Governance, Reliability & Recovery, Runtime Verification.

**How to use this document:** §1–§2 are the faithful analysis of the PDF. §3–§5 extract the reusable ideas. §6–§8 are the Agenstruct-specific judgements — what transfers directly, what must be adapted (especially because this is a **Muse agent environment, not Claude Code**), and the concrete landing-page checklist.

---

## 1. Page-by-page analysis

### Page 1 — Cover / philosophy: "Why I give Claude skills first"

**What it is.** The cover and thesis page. Huge black headline — *"9 Claude skills for websites that don't look AI-made"* — on a warm cream background, with a seven-box clickable contents strip (0 Install → 1 The designer → 2 The animator → 3 The library → 4 My ideas → 5 My prompt → 6 My checks), each box in a different pastel colour.

**Content, in brief.**

- **The problem:** ask an AI for a website with no guidance and you get the page everyone gets — *"a purple gradient, a centred headline and three cards that look the same."* That sentence is the whole diagnosis of "AI slop": default gradients, centred hero, three identical cards.
- **The remedy, in three kinds of skill:**
  1. **A designer**, so the AI has taste.
  2. **An animator**, so things move the way they do on expensive sites.
  3. **A library of animations that are already built**, so you don't start from scratch.
- **The promise ("When you're done, you'll have"):** four deliverables — nine skills installed; a list of places to look (seven inspiration sites + seven reference websites); a starter prompt; a final three-point check.
- **Example:** Premotio (premotio.com), an Awwwards Site of the Day, shown as a screenshot — finished designs flying across the page. It is the aspirational target: playful, kinetic, editorial.
- **Footer note:** all nine skills are free and open source; every blue/underlined name is a link; links checked 8 December 2026.

**Design observation (the PDF practises what it preaches).** The PDF itself is a worked example of the philosophy: one bold display face, a restrained cream/paper palette, colour used as a *coding system* (blue = "before you build", purple = "while it builds", pink = "after it's built"), generous whitespace, real screenshots instead of stock imagery, and a single rainbow rule under the intro. It never uses a purple gradient wash or three identical cards — the anti-slop rules are visible in the document's own layout.

**Principles extracted (p1):**
- Taste is not a prompt trick; it is *pre-loaded context* given to the agent before any code is written.
- The default AI output has a recognisable signature (gradient wash + centred headline + three same cards). Avoiding it requires deliberate countermeasures, not just "make it premium".
- Separate the concerns: *what it looks like* (designer), *how it moves* (animator), *what already exists* (library). Don't ask one tool to do all three.
- Anchor on a real reference site, not on adjectives. "Like Premotio" carries more information than "make it premium".

### Page 2 — Installation: "How to install a skill"

**What it is.** The practical setup page: two install methods, a three-step "then" sequence, the recommended install order, and a single checklist table of all nine commands in order.

**Content, in brief.**

- **What a skill is:** a folder containing a `SKILL.md` file — instructions the agent reads when a request matches it. The user never needs to remember skill names; the agent picks the right one itself.
- **Option 1 — one command:** `npx skills add owner/repo` run from the project folder. Codex users append `--agent codex`.
- **Option 2 — copy by hand:** download the repo ZIP from GitHub, copy the skill folders (the ones with a `SKILL.md` inside) into `~/.claude/skills/` (all projects) or `.claude/skills/` (one project).
- **Then:** 1. Install → 2. Restart Claude Code (close and reopen so it sees the new skills) → 3. Just ask (describe the site; the agent loads matching skills).
- **Install order (explicit):** designer skills first, then animator skills, then the library — so that if something breaks, you know which one caused it.
- **Honesty caveat:** the author took each install line from the skill's README and has *not* tested every one on every setup; repos change; if a command fails, follow that repo's README. Some skills (Impeccable) have their own installer.
- **Works in:** Claude Code, Codex (most), Cursor (most). Free and open source on GitHub.
- **The checklist table** (the nine commands, in install order) — see §4 for the full list.

**Principles extracted (p2):**
- Install in dependency order (taste → motion → library) and verify one layer at a time; don't install all nine blind and debug the pile.
- The README of the repo is the authority, not the PDF — install lines rot.
- Skills are *progressive disclosure*: they sit dormant until a request matches, so installing nine costs nothing at runtime.
- A skill is just a folder + a markdown file. That simplicity is what makes the whole system portable across agents.

### Page 3 — The designer (skills 1–4)

**What it is.** Four skills that give the agent taste, organised by *when* they act: two shape the plan before any code, one works while the agent writes, one reviews what it made. Example screenshot: Casa Momo (casamomo.at).

**The four skills (see §4 for full detail):**

| # | Skill | Phase | Role |
|---|-------|-------|------|
| 1 | Frontend Design (Anthropic, official) | Before you build | Writes a short design plan first: what the site is about, fonts, colours, the one memorable thing. Steers away from gradient washes and identical card rows. Use for every website, as the base. |
| 2 | Taste (Leonxlnx) | While it builds | Works alongside everything the agent writes so the generic look never gets written. Real photos and real product screens, animation kept to a few strong moments, and it opens the finished page in a browser to check desktop and phone. Use for a first draft that already looks designed. |
| 3 | Impeccable (Paul Bakaus) | After it's built | Design reviewer. Knows 68 patterns that make a site look AI-made, finds them and fixes them. Also accepts one-word directions ("bolder", "quieter", "polish"). Use for fixing an existing site and as the last check on a new one. |
| 4 | UI UX Pro Max (Next Level Builder) | Before you build | A direction-picker: 80 styles, 194 colour palettes, 74 font pairs. Use when you know the *feeling* ("calm and luxurious", "loud and playful") but not how to get there. |

**"How you know it works":** the agent shows you a design plan (fonts, colours, layout) *before* it writes code.

**Example:** Casa Momo — one bold font, colours taken from the place itself, nothing generic. The lesson: identity comes from the subject, not from a template.

**Principles extracted (p3):**
- **Plan before code.** The single most important behaviour: a written design plan (fonts, colours, layout, one memorable moment) is reviewed *before* implementation. This is the cheapest place to catch a generic design.
- **Taste needs three moments of intervention, not one:** a plan up front, a guardrail during writing, and a reviewer afterwards. A plan alone decays during implementation; a reviewer alone can't rescue a bad plan.
- **Real imagery over placeholders.** Use real photos and real product screens; generic placeholders are a tell.
- **Restraint in motion:** "keeps animation to a few strong moments" — the designer's job includes *limiting* animation, not adding it.
- **Direction starts from a feeling, not a component list.** When you can't name the design, name the feeling and let a palette/style library translate it.
- **One bold font + colours drawn from the subject** beats a "safe" system-font + neutral-grey default. For Agenstruct, the equivalent is: colours drawn from the product (the deep midnight of the 3D scene, the aqua of the orbit) rather than a generic SaaS palette.

### Page 4 — The animator (skills 5–7)

**What it is.** Three skills that produce the effects that make a site feel expensive. Example screenshot: Santal (santalarch.com) — words appearing one by one as you scroll, on a near-black page.

**The four signature effects (and the page's own mapping table):**

| Effect | Ask for | Skill |
|--------|---------|-------|
| Words that appear as you scroll | a scroll animation (staggered text reveal) | GSAP skills (5) |
| Pictures that move at different speeds | a parallax effect | GSAP skills (5) |
| Sections that hold still while the story moves past | a pinned section | GSAP skills (5) |
| Objects that follow your mouse | a 3D object that turns with the mouse | Three.js skills (7) |

**The three skills:**

| # | Skill | Role |
|---|-------|------|
| 5 | GSAP skills (official, by GSAP) | The animation library behind many award-winning sites; free, plugins included. The skill exists because agents often write GSAP code from old versions and the animation "quietly breaks" — it teaches the *current* way: scroll animations, timelines, performance. |
| 6 | Emil Kowalski's skills (ex-Vercel, ex-Linear design engineer) | Makes motion feel smooth and natural: how things enter, how they react when touched, and *when not to animate at all*. Use for buttons, menus, and the small moments people click on. |
| 7 | Three.js skills (CloudAI-X) | Real 3D on the page — a statue that turns to follow the mouse, a spinning planet, floating objects. The library changes often, so the skill teaches the current version and the mistakes to avoid. Use for any 3D and pointer-responsive objects. |

**"How you know it works":** scroll the page on your phone — everything moves smoothly, nothing jumps or breaks. (Note the test device is the *phone*, not the desktop.)

**Principles extracted (p4):**
- **Motion is a small vocabulary, not a fireworks show.** Four effects cover nearly all "expensive-feeling" motion: staggered reveal, parallax, pinned sections, pointer-responsive 3D.
- **Each effect has a job:** reveals pace the reading; parallax creates depth; pinning creates narrative focus (one thing stays while the story moves); pointer response creates tactility.
- **Version drift is a real failure mode.** Agents write animation code from memory of old API versions; the animation then fails silently. Current-version guidance (a skill, or a pinned dependency + docs) is a correctness measure, not a nicety.
- **Micro-interactions matter as much as hero motion.** Buttons, menus, hover states — the small moments people touch — are where "smooth and natural" is felt. Emil Kowalski's contribution is taste in *easing, duration and restraint*, including knowing when to animate nothing.
- **The phone is the acceptance test for motion.** If it janks, jumps or breaks on a phone, it fails — desktop smoothness doesn't count.

### Page 5 — The library (skills 8–9)

**What it is.** Pre-built animated sections from a single designer, Meng To, who publishes the code behind his own landing pages. Example screenshot: the threeui.com catalogue — a dark grid of landing pages, sections, 3D scenes and shaders. Plus a paid addendum: Scrolltide.

**The two skills:**

| # | Skill | Role |
|---|-------|------|
| 8 | ThreeUI (Meng To) | 160+ ready-made 3D sections, backgrounds and landing pages. Browse, pick one you like, hand it to the agent to add in your fonts and colours. Community edition is free and open source. Install is an npm package (`@designcodeio/threeui`) for React projects — browsing alone needs no install. Use for a 3D hero or background for the first section. |
| 9 | Meng To's Skills (Meng To) | ~270 skills from the same designer: 3D sky backgrounds, ink that paints itself as you scroll, rain running down glass, 14 illustration styles — plus a "No AI Design Slop" skill. Use for *one special effect*: pick the single skill you need, not the whole set. |

**Workflow ("How I use the library"):** 1. Browse threeui.com → 2. Pick one (open it, try its controls) → 3. Give it to the agent (link or source code from the component page) → 4. Fit it in (add it in your fonts and colours).

**Paid addendum — Scrolltide:** templates (whole scroll-animated websites as copy-paste prompts), components (cards, buttons, counters), shaders (moving hero backgrounds as video, still or code). $299 one-time lifetime or $39/month (prices checked 8 Dec 2026). Connects to Claude, Cursor and Codex via its own MCP.

**Principles extracted (p5):**
- **Don't build the hero from scratch.** A finished, proven section — picked by eye, then re-skinned — beats a bespoke first attempt. The creative work moves from *construction* to *selection + adaptation*.
- **Browse before you build.** The catalogue is the design tool: scrolling finished work and reacting to it is faster and more reliable than describing an effect in words.
- **One special effect, not a pile.** The library's failure mode is using five effects because they're there. The guidance is explicit: pick *one*.
- **Re-skinning is mandatory.** A library section only works when it arrives in *your* fonts and colours; dropping it in unmodified is just a different kind of generic.
- **Free tier first, paid only if it earns it.** The Community edition is free; Scrolltide is presented as an optional paid tier, not a requirement.

### Page 6 — Inspiration: "Where I get my ideas"

**What it is.** The research page: seven places to *find* sites, seven specific sites the author keeps returning to, two annotated example screenshots, and a three-step method for using a reference.

**Places to look:**

| Source | Good for |
|--------|----------|
| Details.so | Best web sections, sorted by type (hero, scroll animations, 3D), updated weekly |
| Awwwards | One award-winning site a day, with the tools it was built with |
| recent.design | Motion and interaction studies |
| Codrops | Tutorials with free demo code for the effects you see |
| Hover States | Unusual, experimental sites |
| SiteInspire | Calm, curated sites by category |
| Pinterest | Search "website animation" / "scroll animation", save a board |

**Seven reference sites:** Premotio (premotio.com), Emblematica (emblematica.agency), Agrumea Farm (agrumeafarm.it), Casa Momo (casamomo.at), Seasats (seasats.com), 100 Years Monet (100yearsmonet.com), Lando Norris (landonorris.com).

**Annotated examples:**
- **Agrumea Farm** — jars of Italian preserves float and turn as you scroll. Lesson: *the product itself is the motion*. Ordinary objects (jars) become the spectacle through scroll-linked rotation and float; no abstract decoration needed.
- **Seasats** — an ocean-drone site with layers that move as you scroll. Lesson: *layered parallax creates depth and scale* — a big subject (the sea, the drone) with foreground/background layers moving at different speeds.

**Method ("How I use a site I love"):** 1. Find one that gives you the feeling you want → 2. Say what you love (name the fonts, colours, spacing or motion that make it feel premium) → 3. Give the agent the link (paste it into the starter prompt). The agent studies the *feel* and leaves the content and brand alone.

**Principles extracted (p6):**
- **Showing beats describing.** A reference link is "the single biggest tip" in the whole PDF — more valuable than any skill. The agent learns feel from an example; adjectives alone under-determine a design.
- **Name what you love, precisely.** "It feels premium" is useless; "the huge serif, the tight tracking, the slow parallax on the product shot" is a spec.
- **Copy the feel, never the content or brand.** Study the typography, spacing, motion and composition; leave the copy, logo and identity untouched. (This is also the originality rule from p8.)
- **The product can be the visual.** Agrumea Farm's lesson generalises: for a tool, the *thing itself* (the harness graph, the orbit of primitives, the eval trace) is the most honest spectacle — better than decorative 3D.
- **Keep a small, curated reference set.** Seven sites, revisited, beat an endless inspiration feed. Depth of study beats breadth of browsing.

### Page 7 — The starter prompt (design-first workflow)

**What it is.** A copy-paste prompt to start every site, plus an explainer of what each part does and a "have these ready" checklist. The prompt box is the visual centre of the page (monospace text in a bordered card, "select the text below and copy it").

**The prompt's structure (paraphrased — see the PDF for the exact wording):**
1. **The brief:** a one-page website for [what you sell] for [who buys it].
2. **The reference:** a website you love [link] — study what makes it feel premium (fonts, colours, spacing, motion); don't copy its content or brand.
3. **The plan gate:** before writing any code, write a short design plan — one display font + one body font; 4–6 colours that fit the brand; the layout of each section; the ONE moment on the page that should feel special. Show the plan and wait for OK.
4. **The build:** GSAP for scroll animations and smooth scrolling; Three.js or a ThreeUI component if a section needs 3D.
5. **The rules:** real images only, or clear placeholders to swap later; no made-up logos, numbers or customer reviews; animation only where it adds something, and respect "reduce motion"; it must look good on a phone.
6. **The review:** when done, review the page with Impeccable, fix what it finds, and show screenshots at desktop and phone width.

**What each part does (per the page):** the reference site gives the agent a target; the plan lets you change course early (Frontend Design works best here); naming GSAP/Three.js/ThreeUI lets the animator and library skills do their part; the Impeccable review finds the AI-made parts and fixes them, then proves it with desktop + phone screenshots.

**"Before you paste it, have these ready":** the skills installed (checklist p2, then restart); a website you love (pick from p6, copy its link); two short answers — what you sell and who buys it (one line each is enough).

**Principles extracted (p7):**
- **The plan is a gate, not a formality.** "Show me the plan and wait for my OK" — the human approves direction *before* code exists. This is the highest-leverage sentence in the PDF.
- **One memorable moment, deliberately chosen.** Every page gets exactly one "special" moment, named in advance. Everything else serves it. (For Agenstruct: the 3D harness orbit in the hero is the obvious candidate — see §8.)
- **Honesty rules are part of the brief, not an afterthought.** No invented logos, numbers or reviews; real images or honest placeholders. This matches Agenstruct's own honesty rules (AGENTS.md: no fabricated benchmarks, no fake repo URL, evaluation figures illustrative unless measured).
- **Constraints are stated up front:** animation only where it adds something; reduced-motion respected; phone-first quality bar.
- **The brief is small on purpose.** Two one-line answers (what you sell, who buys it) plus one link is enough to start. Over-specifying the brief is a failure mode; the plan phase is where detail belongs.

### Page 8 — Final checks + master link table

**What it is.** The closing page: three final checks, a complete table of all nine skills with GitHub links, the inspiration-site links again, the sign-off, and the freshness caveat.

**The three checks:**
1. **Open it on your phone.** Most visitors see it there first, and heavy 3D can be slow on phones.
2. **Turn on "reduce motion".** Switch it on in the computer's settings and reload. The site should still work.
3. **Credit what you borrow.** If you copy an idea from a site you love, make it your own.

**Master table:** all nine skills with their GitHub URLs (same as §4). **Idea sites** repeated as link chips (Details.so, Awwwards, recent.design, Codrops, Hover States, SiteInspire, Pinterest; premotio.com, emblematica.agency, agrumeafarm.it, casamomo.at, seasats.com, 100yearsmonet.com, landonorris.com).

**Closing caveat (black bar):** the install lines and numbers were taken from each repo's README and website on 8 December 2026; repos change, so if anything differs, the README is right.

**Principles extracted (p8):**
- **Test the real site, not the code.** All three checks are done by *using* the page (on a phone, with reduced motion on), not by reading code. The PDF's own p7 review step demands screenshots at both widths for the same reason.
- **Accessibility is a ship-blocker, not polish.** Reduced motion is a functional requirement: with it on, the site must "still work" — content readable, navigation usable, nothing dependent on animation.
- **Mobile is the primary viewport.** "Most visitors will see it there first" — and heavy 3D is the specific mobile risk (performance, not just layout).
- **Originality is a transformation, not a source.** Borrowing an idea is fine; the obligation is to make it your own. For Agenstruct this means: take the *composition* of a reference (e.g. Globynk's centred hero + globe + floating cards), never its content.
- **Freshness decays.** Install lines, prices and repo contents rot; the README is the authority. Any checklist derived from this PDF needs a re-verification date.

---

## 2. Design principles extracted (whole PDF)

1. **Taste is pre-loaded, not prompted.** Give the agent design context before code; don't try to fix taste with adjectives mid-build.
2. **Plan → build → review, with a human gate between plan and build.** The plan (fonts, colours, layout, one special moment) is approved before implementation; the review happens on the rendered page.
3. **The AI-default look is a specific, recognisable failure:** purple gradient wash, centred headline, three identical cards, generic stock imagery, made-up stats/testimonials. Every countermeasure in the PDF targets one of these.
4. **One bold idea per page.** One display font, one special moment, one special effect, one reference site. Restraint is the premium signal.
5. **Real over fake.** Real photos, real product screens, real numbers — or clearly-marked placeholders. Never invented logos, stats or reviews.
6. **Motion earns its place.** Animation only where it adds something; a few strong moments, not constant movement. Micro-interactions (buttons, menus) matter as much as hero motion.
7. **Reference-driven design.** A link to a site you love, plus a precise statement of *what* you love about it, is the highest-information input you can give an agent.
8. **The phone is the acceptance device.** Motion smoothness, layout, and 3D performance are all judged on a phone first.
9. **Reduced motion is a functional requirement.** The site must fully work with it on.
10. **Borrow the feel, make it your own.** Study composition, typography, spacing and motion from references; never copy content, brand or copy.

---

## 3. Animation techniques and their appropriate use cases

From p4 (the animator) and p5 (the library), plus the examples on p1/p6:

| Technique | What it is | When to use it | When NOT to use it | PDF's skill |
|-----------|------------|----------------|-------------------|-------------|
| **Staggered text reveal** | Headline words/lines appear one by one as you scroll (Santal example) | Hero headline, section headings — pacing the first read, making the key claim land word by word | On body copy, or everywhere — it becomes noise; never on content the user must scan quickly | GSAP skills (5) |
| **Parallax (multi-speed layers)** | Foreground/background layers move at different scroll speeds, creating depth (Seasats example) | Hero backgrounds, large product imagery, section transitions where depth/scale is the point | On dense information sections; on mobile if it causes jank; when it fights readability | GSAP skills (5) |
| **Pinned sections (scroll-jacking lite)** | A section holds still while the story/content moves past it | A narrative sequence — e.g. walking through the six harness primitives one by one while the diagram stays put; a "how it works" story | Long pins that trap the user; more than one pinned section per page; any place the user needs to scan freely | GSAP skills (5) |
| **Pointer-responsive 3D** | A 3D object rotates/turns to follow the mouse (statue, planet, floating objects) | The hero's centrepiece — the object the page is *about* — where tactility makes it feel real | Decorative 3D with no subject; on touch devices (no pointer); when it costs more performance than it returns in meaning | Three.js skills (7) |
| **Scroll-linked object motion** | Objects float/turn as you scroll (Agrumea Farm jars) | When the *product itself* can be the moving object — the thing you're selling, shown in motion | Abstract decoration; anything that distracts from the content it's supposed to showcase | GSAP + Three.js (5, 7) |
| **Micro-interactions** | How buttons, menus and small controls enter, hover, press and release | Every clickable element — this is where "smooth and natural" is felt most often | Over-animating: every hover doing three things; animations slower than ~200–300 ms on controls | Emil Kowalski's skills (6) |
| **Pre-built 3D sections / shaders** | Finished hero backgrounds, 3D skies, ink-paint scroll effects, rain-on-glass (ThreeUI / Meng To) | One hero background or one signature effect, re-skinned to brand | Dropping in unmodified; stacking several library effects on one page | ThreeUI (8), Meng To's Skills (9) |
| **Smooth scrolling** | Scroll position eased/interpolated rather than native jump | Long one-page sites where scroll is the primary navigation | When it fights the browser's native scroll, accessibility tools, or anchor links | GSAP skills (5) |

**Cross-cutting rules from the PDF:**
- **Few strong moments.** Keep animation to a handful of deliberate moments (Taste, p3; "one special effect", p5).
- **Respect `prefers-reduced-motion`.** All scroll/3D animation must degrade to a static, fully usable page.
- **Test on the phone.** Smoothness is judged on a phone; heavy 3D is the known mobile risk.
- **Current-version code only.** Animation libraries change often; stale API usage fails silently (the stated reason GSAP skills and Three.js skills exist).

---

## 4. Purpose of each recommended skill

All nine, in the PDF's install order (designer → animator → library). Repo existence was verified live against the GitHub API on 2026-12-09 — all nine returned HTTP 200 (see §7).

| # | Skill | Author / source | Install command (per PDF, p2) | Purpose in one line | Phase |
|---|-------|-----------------|-------------------------------|---------------------|-------|
| 1 | **Frontend Design** | Anthropic (official) | `npx skills add anthropics/skills --skill frontend-design` | Makes the agent write a short design plan (fonts, colours, one memorable thing) before any code; steers away from the AI look. The base skill — use on every website. | Before you build |
| 2 | **Taste** | Leonxlnx | `npx skills add Leonxlnx/taste-skill --skill design-taste-frontend` | Runs alongside everything the agent writes so the generic look never gets written; real imagery, few strong animations, and it opens the finished page in a browser to check desktop + phone. | While it builds |
| 3 | **Impeccable** | Paul Bakaus | `npx impeccable install` | Design reviewer: knows 68 patterns that make a site look AI-made, finds and fixes them; also takes one-word directions ("bolder", "quieter", "polish"). The last check on a new site, and the fixer for an existing one. | After it's built |
| 4 | **UI UX Pro Max** | Next Level Builder | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill` | Direction-picker: 80 styles, 194 colour palettes, 74 font pairs. Use when you know the feeling you want but not how to get there. | Before you build |
| 5 | **GSAP skills** | GSAP (official) | `npx skills add greensock/gsap-skills` | Teaches the agent current GSAP: scroll animations, timelines, performance. Exists because agents write GSAP from old versions and animations quietly break. | While it builds |
| 6 | **Emil Kowalski's skills** | Emil Kowalski (ex-Vercel, ex-Linear) | `npx skills@latest add emilkowalski/skills` | Makes motion feel smooth and natural: entrances, touch reactions, and when not to animate. For buttons, menus, small clickable moments. | While it builds |
| 7 | **Three.js skills** | CloudAI-X | `npx skills add cloudai-x/threejs-skills` | Teaches current Three.js and the mistakes to avoid. For any 3D on the page and pointer-following objects. | While it builds |
| 8 | **ThreeUI** | Meng To | `npm install @designcodeio/threeui` | 160+ ready-made 3D sections, backgrounds and landing pages (Community edition free/open source). Pick a finished section, have the agent add it in your fonts/colours. A 3D hero or background for the first section. | While it builds |
| 9 | **Meng To's Skills** | Meng To | `npx skills add MengTo/Skills` | ~270 skills from the same designer: 3D skies, scroll-painting ink, rain on glass, 14 illustration styles, plus a "No AI Design Slop" skill. Use for one special effect — pick the single skill you need. | While it builds |

**Also mentioned (paid, not one of the nine):** Scrolltide — templates (whole scroll-animated sites as prompts), components (cards/buttons/counters), shaders (moving hero backgrounds as video/still/code). $299 one-time lifetime or $39/month (checked 8 Dec 2026), with its own MCP for Claude/Cursor/Codex.

**Skill-count note:** the PDF says "nine skills" but the underlying repos contain far more — e.g. Meng To's repo holds ~270 skills, UI UX Pro Max holds 80 styles. The "nine" is nine *installs*, not nine *rules*.

---

## 5. Role of ThreeUI and Meng To's component library

ThreeUI and Meng To's Skills are the PDF's third foundation — **the library** — and both come from the same designer (Meng To, of DesignCode). Their role is distinct from the designer and animator skills:

- **They are a catalogue, not a teacher.** The designer skills teach judgement; the animator skills teach technique; the library gives you *finished artefacts* to choose from. You browse threeui.com, react to real sections, and pick one — selection replaces invention for the hardest part of the page (the hero/3D moment).
- **ThreeUI is the 3D-first catalogue.** 160+ ready-made 3D sections, backgrounds and landing pages, as an npm package (`@designcodeio/threeui`) for React projects. Its natural Agenstruct use is the hero: a 3D scene or background for the first section. Community edition is free and open source, so evaluation costs nothing but time.
- **Meng To's Skills is the effects catalogue.** ~270 individual skills covering signature effects seen on premium sites (3D sky backgrounds, ink that paints itself on scroll, rain running down glass, 14 illustration styles) plus a "No AI Design Slop" skill. The intended use is surgical: *pick the single skill you need for one special effect*, not the whole repo.
- **The workflow is browse → pick → hand over → re-skin.** The agent's job is adaptation (your fonts, your colours, your content), not creation from zero. The PDF's warning is implicit but clear: a library section dropped in unmodified is just prettier generic.
- **The library is last in install order for a reason.** It only makes sense once the designer skills have fixed the plan (fonts, colours, the one special moment) — otherwise you pick a spectacular section that fights your brand.
- **Paid tier exists but is optional.** Scrolltide ($299 lifetime / $39/mo) is the same idea taken further (whole sites as prompts, shaders as video/still/code, MCP integration). The PDF treats it as an addendum, not a requirement.

**For Agenstruct specifically:** the library's role is *reference and acceleration for the hero*, not a dependency to adopt wholesale. The Agenstruct hero already exists (Milestone 1) with a bespoke R3F scene — the six harness nodes orbiting an agent core. ThreeUI's value here is as a source of *alternative hero treatments and background shaders to study and selectively borrow* (e.g. a subtler starfield/particle treatment, a better glow/fog treatment), re-skinned to the exact brand tokens. Meng To's "No AI Design Slop" skill is the more directly useful half: it is a checklist the landing page can be audited against. Adopting the `@designcodeio/threeui` npm package into the studio would add a dependency and a second 3D idiom alongside the existing hand-built R3F scene — that needs a deliberate decision (see §7, item 8), not a default install.

---

## 6. Which recommendations apply directly to Agenstruct

These transfer with little or no change. Most are already partially true of the Agenstruct landing page — the PDF gives them names and a checklist form.

| PDF recommendation | Agenstruct application |
|--------------------|------------------------|
| **Plan before code; human gate on the plan** (p3, p7) | Already the project norm: PRD §0 requires reading the PRD before implementation; AGENTS.md fixes the hero composition, tokens and typography up front. Keep it: any landing-page redesign starts with a written plan (fonts, colours, section layout, the ONE special moment) approved before code. |
| **The anti-slop diagnosis** (p1) | Directly applicable as a review lens: no purple gradient wash, no centred-headline-plus-three-identical-cards, no generic stock illustration. The current hero (centred headline + panel + floating cards) must be checked against this — it is *not* the slop pattern (the 3D orbit panel is the differentiator), but any new section must be held to the same bar. |
| **One special moment, named in advance** (p7) | The hero 3D orbit — agent core + six labelled harness nodes — is the one special moment. Name it as such in the plan and keep every other section quieter. Do not add a second "special" (e.g. a pinned scroll story *and* a shader hero *and* a 3D product tour). |
| **Real product screens over decoration** (p3, p6) | The strongest Agenstruct asset is the product itself: the Build Studio canvas, the orbit, real eval traces. Agrumea Farm's lesson (the product *is* the motion) maps directly: a scroll-linked section that walks the six primitives while the orbit stays put is more honest than decorative 3D. |
| **Staggered text reveals for the hero claim** (p4) | Apply to the hero headline ("Design the harness. Own the code. Prove it works.") — word-by-word reveal on load/scroll. Framer Motion already in the stack; no new dependency needed. |
| **Pinned section for the narrative** (p4) | Candidate for the "How it works" / pillars section: pin the orbit diagram while BUILD → INTEGRATE → RUN & EVALUATE scroll past. One pinned section maximum on the page. |
| **Parallax for depth in the hero** (p4) | Light parallax on the floating info cards vs. the orbit panel (different scroll speeds) — subtle, desktop-only, disabled on reduced motion and on small screens if it janks. |
| **Pointer-responsive 3D in the hero** (p4) | Already the design: the orbit responds to pointer. Keep the response subtle (small rotation/tilt, not full orbit control) so it feels alive without fighting the auto-orbit. |
| **Micro-interactions with taste** (p4, Emil Kowalski) | Buttons (pink pill CTA), nav, cards: short, eased, single-purpose transitions. The "when not to animate" half matters — e.g. no hover animation on the GitHub "Soon" button that would imply it does something it doesn't. |
| **Honesty rules in the brief** (p7) | Already project policy (AGENTS.md honesty rules; PRD §0.3, §5.20): no fake repo URL, no fake signup/download, evaluation numbers labelled illustrative unless measured, no invented testimonials/stats. The PDF independently confirms this as a *design* requirement, not just an ethics one — fake numbers are also a visual tell of AI slop. |
| **Mobile-first acceptance + reduced motion** (p4, p8) | Already project policy (Milestone 1 verified at 390×844; `prefers-reduced-motion` pauses/slows the orbit and disables reveals). The PDF adds the discipline: re-test on every change, and treat reduced-motion as "site must still work", not "animations off, layout broken". |
| **Reference-driven design** (p6) | Already the project norm: the Globynk composition is the named north star (`docs/reference/visual-reference.png`). The PDF's method (name precisely what you love about the reference) should be applied to it in writing — see checklist item 1. |
| **Review the rendered page, not the code** (p3 Impeccable, p7, p8) | Milestone 1 already did screenshot inspection at desktop + mobile. Keep this as the gate for every landing change: headless-Chromium screenshots at 1440×900 and 390×844, reviewed by eye, before calling a change done. |
| **Credit what you borrow / make it your own** (p8) | Already project policy: translate the Globynk *composition*, never copy its content, never use a photo of hands. Same rule for anything borrowed from ThreeUI/Meng To/Codrops. |

---

## 7. What needs adaptation for this environment

**This is a Muse agent environment, NOT Claude Code or Codex.** The PDF is written for Claude Code. Its install instructions, skill-loading model, and review loop assume that tool. The ideas transfer; the mechanics mostly do not. Each point below was checked against this machine on 2026-12-09 (see the installation audit at the end of this section).

### 7.1 Skill installation does not work as written here

- **There is no `~/.claude/skills/` here** (the directory does not exist), and no Claude Code to restart. The PDF's Option 1 (`npx skills add owner/repo`) targets Claude Code's skill registry; Option 2 (copy folders into `~/.claude/skills/`) targets the same registry. Neither has a Muse equivalent on this machine.
- **The Muse equivalent of a skill is different:** this environment has its own skills in `/opt/muse/skills/` (system, read-only) and `~/workspace/custom-skills/` (user custom skills, e.g. `github_state_verification`, `pr_draft_policy_check`). A Claude Code skill is a folder with a `SKILL.md`; a Muse custom skill follows the template in `/opt/muse/skills/custom-connector-setup/templates/skill/`. Porting a Claude Code skill here means *adapting its SKILL.md content into a Muse custom skill*, not running `npx skills add`.
- **Do NOT run the PDF's install commands blindly.** `npx skills add ...` would fetch an external package and attempt to install into a Claude Code layout that doesn't exist here; `npx impeccable install` has its own installer with unknown behaviour in this environment; `npm install @designcodeio/threeui` would add a dependency to a project (see 7.5) and must never be run casually. Nothing was installed during this analysis, per the task constraint.
- **The `--agent codex` flag is irrelevant here.** There is no Codex agent in this environment; the flag only selects which agent's skill directory the `skills` CLI writes to.

### 7.2 The "agent picks the skill by itself" model doesn't apply

- In Claude Code, installed skills are loaded automatically when a request matches. In Muse, skills are loaded by the agent (or parent) deliberately — the relevant skill must be found (`muse.skill_search`) and its `SKILL.md` read before work starts. There is no auto-loading registry to drop folders into.
- **Practical consequence:** the value of these nine skills for Agenstruct is *their content as guidance documents*, not their installation. The right move is to read the repos' SKILL.md files (or their READMEs) and distil the rules into Agenstruct's own docs (this file, and a future design-plan template) — not to install nine registries.

### 7.3 The starter prompt (p7) needs re-targeting

- The prompt is written for a one-page marketing site built from scratch in Claude Code, with the agent doing everything (plan → build → Impeccable review → screenshots).
- For Agenstruct: the landing page **already exists** (Milestone 1, done 2026-12-08, production build passing, screenshot-verified). The prompt's "build me a site" framing is wrong; the useful residue is its *structure*: brief → reference → plan gate → build rules → honesty rules → rendered-page review. Adapt it into a **redesign/iteration brief** ("here is the existing page, here is the plan change, here are the rules, show me screenshots") rather than a greenfield prompt.
- The prompt names **GSAP** for scroll animation and **Three.js/ThreeUI** for 3D. Agenstruct's stack names **Framer Motion** for animation and **R3F + drei** for 3D (see 7.4). The prompt must name the stack that actually exists.

### 7.4 GSAP is not in the stack — and should not be added by default

- The PDF's animator foundation is GSAP (skills 5). Agenstruct's animation library is **Framer Motion** (`framer-motion ^15.0.2`, already a dependency; AGENTS.md: "Animation: Framer Motion"). Framer Motion covers the PDF's four signature effects in this stack: staggered reveals (`staggerChildren`), parallax (`useScroll` + `useTransform`), pinned sections (sticky positioning + scroll-linked transforms), and pointer response (motion values from pointer events).
- **Do not add GSAP just because the PDF recommends it.** Two animation libraries on one landing page is the opposite of the PDF's restraint principle. GSAP would only be justified if a specific effect proved awkward in Framer Motion (e.g. a complex pinned scroll timeline) — and that would be a deliberate, evidenced decision, not a default install.
- The *content* of the GSAP skills (current API usage, scroll-animation patterns, performance guidance) is still useful as reference reading; the *library* is not needed.
- Same logic for Emil Kowalski's skills: the *principles* (easing, duration, restraint, when not to animate) transfer directly; the skills themselves are Claude Code artefacts that would need porting to be loadable here.

### 7.5 ThreeUI is a package decision, not a skill install

- Unlike the other eight, ThreeUI's install is `npm install @designcodeio/threeui` — a real dependency in `apps/studio/package.json`, not a skill folder. It would sit alongside the existing hand-built R3F scene (`src/components/three/HarnessOrbit.tsx`, `src/components/landing/HeroScene.tsx`).
- **Do not install it speculatively.** Evaluate it first by browsing threeui.com (the PDF's own workflow: browse → pick → fit in), and only adopt it if a specific section is chosen that it serves better than the existing scene. A second 3D idiom + a new dependency + licensing/attribution review is a real cost; the benefit must be a named section, not "general 3D richness".
- The Three.js skills (7) have the same shape as the GSAP point: useful as *current-version reference* for the Three.js/R3F code already in the repo (three `^0.187.0`, `@react-three/fiber ^9.8.2`, `@react-three/drei ^10.7.9`), not as an install.

### 7.6 Impeccable cannot run as the PDF describes

- Impeccable's value is its 68-pattern "AI slop" detector + fixer, run on a rendered page. In Claude Code it is a skill; here there is no such runner. The adaptable form is: **read the 68 patterns** (impeccable.style/slop, linked in the PDF) and turn them into a **manual review checklist** for the Agenstruct landing page (see §8, item 9). The one-word-direction mode ("bolder", "quieter", "polish") is a prompting style that works with any agent and can be used verbatim.
- Similarly, Taste's "opens the finished page in a browser to check desktop and phone" is already how Milestone 1 was verified (headless Chromium screenshots at 1440×900 and 390×844) — the *behaviour* exists here under a different mechanism.

### 7.7 Fonts: the PDF assumes web fonts; Agenstruct is system-stack only

- The PDF's plan step asks for "one display font and one body font" and UI UX Pro Max offers 74 font pairs. Agenstruct uses a **system font stack only** — `next/font/google` is NOT used because `fonts.googleapis.com` is unreachable from this environment and the build must work offline (AGENTS.md).
- **Adaptation:** the "font plan" for Agenstruct is a *system-stack* plan: choose the display/body pairing from installed system fonts (weights, sizes, tracking, line-height), and treat the pairing as a deliberate decision recorded in the plan, not a default. If a distinctive display face is ever wanted, it must be a self-hosted font file, not a Google Fonts link — a separate decision with offline-build implications.

### 7.8 The review loop uses different tools here

- The PDF's loop is: Claude Code builds → Impeccable reviews → screenshots at desktop + phone widths. The Muse equivalent is: agent builds → `next build` + lint + TypeScript checks → production-server smoke test → headless-Chromium screenshots at 1440×900 and 390×844, reviewed by eye (this is exactly how Milestone 1 was verified). The *discipline* is identical; the *commands* differ. Any checklist derived from the PDF must name the Muse commands, not the Claude Code ones.

### Installation audit (checked 2026-12-09, nothing installed)

| Location checked | Result |
|------------------|--------|
| `~/.claude/skills/` | **Does not exist.** No Claude Code skill registry on this machine. |
| `~/.config/` | No skill-related entries. |
| Global npm (`/usr/lib/node_modules`, `npm ls -g`) | **Empty.** No global packages; no `skills` CLI installed (`which skills` → nothing). |
| `/opt/muse/skills/` | 50+ system skills; **none of the nine** (no frontend-design, taste, impeccable, ui-ux-pro-max, gsap, emil-kowalski, threejs-skills, threeui, MengTo). Closest analogues: `form-design`, `smb-product-shots` — not substitutes. |
| `~/workspace/custom-skills/` | 7 custom skills (`email_sweep_completeness`, `github_state_verification`, `oss_issue_filing_pacing`, `oss_issue_repro_gate`, `pr_draft_policy_check`, `recovered-skill-notes`, `relay_commands_for_user`); **none of the nine**. |
| `~/workspace/agenstruct` dependencies (`apps/studio/package.json`) | `three ^0.187.0`, `@react-three/fiber ^9.8.2`, `@react-three/drei ^10.7.9`, `framer-motion ^15.0.2`, `@xyflow/react ^13.0.3`, `lucide-react`, Next 15.5.4, React 19, Tailwind v4. **No `gsap`, no `@designcodeio/threeui`, no `impeccable`.** |
| Repo existence (GitHub API, 2026-12-09) | **All nine repos exist (HTTP 200):** `anthropics/skills`, `Leonxlnx/taste-skill`, `pbakaus/impeccable`, `nextlevelbuilder/ui-ux-pro-max-skill`, `greensock/gsap-skills`, `emilkowalski/skills`, `cloudai-x/threejs-skills`, `MengTo/threeui`, `MengTo/Skills`. Install lines in the PDF are therefore *plausible*, but were **not** executed and must be re-verified against each repo's current README before any future use. |

**Bottom line of §7:** none of the nine skills is installed anywhere on this machine, and the PDF's install path does not map onto this environment. The correct way to "use" this PDF here is as a **design reference document** (this analysis) plus targeted reading of the upstream repos' SKILL.md/README content when a specific decision needs it — not as nine installs.

---

## 8. Checklist: PDF guidance → Agenstruct landing-page implementation decisions

Use this as the gate for any landing-page change. Each item names the PDF source, the Agenstruct decision, and how it is verified. (Stack facts: Next.js 15.5.4, React 19, Tailwind v4, Framer Motion 15, Three.js 0.187 + R3F 9 + drei 10, system font stack only, tokens in `src/app/globals.css` `@theme` + `src/lib/tokens.ts`.)

### A. Before any code — the plan gate (p3, p7)

- [ ] **1. Write the one-page design plan first and get it approved.** Contents: one display face + one body face (from the system stack — see §7.7); the exact brand tokens (Aqua Jade `#74FFED`, Midnight Abyss `#171F44`, Baby Pink `#FF81D1`, Deep Background `#0B1020`, Primary Text `#F4F7FF`); the layout of each section; the ONE special moment. No code until the plan is approved. (PDF p7: "show me the plan and wait for my OK.")
- [ ] **2. Name precisely what you love about the reference.** Write down, for the Globynk north star (`docs/reference/visual-reference.png`), the specific elements being borrowed: centred headline → supporting text → pink pill CTA → large rounded midnight panel with the 3D sphere → two floating cards overlapping the panel's lower corners. Composition only — never content, never a photo of hands. (PDF p6 method, step 2.)
- [ ] **3. Name the ONE special moment.** Decision: the hero 3D orbit (agent core + six labelled harness nodes). Everything else on the page is deliberately quieter. If a proposed change adds a second "special", it needs an explicit decision to demote the orbit or drop the new idea. (PDF p7.)
- [ ] **4. Pick the direction from a feeling, not a component list.** If the direction is unclear, state the feeling in one line (e.g. "midnight, precise, quietly confident — a tool for engineers, not a toy") and derive palette/type/motion from it, rather than assembling sections first. (PDF p3, UI UX Pro Max.)

### B. Layout & visual system (p1, p3, p6)

- [ ] **5. Anti-slop sweep on every new section.** Reject: gradient washes (especially purple), rows of identical cards, generic stock illustration, repetitive glassmorphism. Each section must have a reason to look the way it does — ideally because it shows the product (Build canvas, orbit, real eval output). (PDF p1, p3.)
- [ ] **6. One bold display treatment.** Large bold centred hero type, strong hierarchy, generous spacing (per AGENTS.md). One display face used consistently; do not introduce a second display face for a subsection. (PDF p3, Casa Momo example.)
- [ ] **7. Colours drawn from the subject.** The palette comes from the product/scene (midnight of the orbit, aqua of the nodes, pink reserved for CTAs/selective highlights). "Balance, not neon soup. No excessive gradients or neon outlines." (AGENTS.md + PDF p3.)
- [ ] **8. Real product imagery only.** Hero and sections use the real orbit, real studio screenshots, or real traces. No stock illustration; no invented product shots. Placeholders, if ever needed, must be clearly marked as placeholders. (PDF p3, p7.)

### C. Motion — what, where, and how much (p4, p5)

- [ ] **9. Motion budget: four techniques maximum, each with a named job.**
  - Staggered word reveal — hero headline only.
  - Light parallax — floating info cards vs. orbit panel (desktop only).
  - One pinned section — candidate: pillars/how-it-works, orbit pinned while BUILD → INTEGRATE → RUN & EVALUATE scroll past. Maximum one pinned section per page.
  - Pointer-responsive orbit — small tilt/rotation following the pointer; never full orbit control.
  - Everything else static. If a fifth animation is proposed, something else is removed. (PDF p4 table; p5 "one special effect".)
- [ ] **10. Implement in Framer Motion, not GSAP.** Stagger via `staggerChildren`; parallax via `useScroll` + `useTransform`; pinning via sticky positioning + scroll-linked transforms; pointer response via motion values. No new animation dependency without an evidenced gap. (PDF p4 adapted — see §7.4.)
- [ ] **11. Micro-interactions: short, eased, single-purpose.** CTA, nav, cards: one transition per interaction, ~200–300 ms. No hover animation on anything that implies an action that doesn't exist (e.g. the GitHub "Soon" button). When in doubt, animate nothing. (PDF p4, Emil Kowalski.)
- [ ] **12. 3D performance rules (existing, re-affirmed).** Orbit lazy-loaded (`next/dynamic`, `ssr: false`); CSS/SVG 2D fallback when WebGL fails; DOM-projected labels via `THREE.Vector3.project()` (never reintroduce drei `<Html>`); memoised camera prop. No ThreeUI package install without a named section it serves (see §7.5). (AGENTS.md + PDF p4/p5.)

### D. Honesty & content (p7, p8)

- [ ] **13. No invented content.** No fake logos, numbers, customer reviews, benchmarks or stats. Evaluation figures labelled illustrative unless measured (PRD §5.20). GitHub button links to github.com, labelled "Soon". Unfinished features get anchors or clearly-marked coming-soon states. (PDF p7 rules + AGENTS.md honesty rules.)
- [ ] **14. Credit what you borrow.** Anything adapted from ThreeUI, Meng To, Codrops or another reference is transformed into Agenstruct's own composition/tokens; the *source of the idea* is noted in the plan or docs, the content is never copied. (PDF p8.)

### E. Final quality checks — the ship gate (p4, p8 + Impeccable's 68 patterns)

- [ ] **15. Phone first.** Open the production build on a real phone viewport (390×844 minimum). All motion smooth, nothing jumps or breaks, 3D performant or gracefully degraded. Desktop smoothness does not substitute. (PDF p4 "how you know it works"; p8 check 1.)
- [ ] **16. Reduced motion.** Turn on `prefers-reduced-motion`, reload. The site must still fully work: content readable, navigation usable, orbit paused/slowed, reveals disabled — no layout that depends on animation to be legible. (PDF p8 check 2; AGENTS.md motion rule.)
- [ ] **17. Desktop + phone screenshots, reviewed by eye.** Production-server smoke test (HTTP 200), then headless-Chromium screenshots at 1440×900 and 390×844. Review the *rendered page*, not the code. Record the check in `docs/IMPLEMENTATION_STATUS.md` as Milestone 1 did. (PDF p7 review step.)
- [ ] **18. Impeccable-style slop review (manual, since Impeccable can't run here).** Read the 68 patterns at `impeccable.style/slop` and check the page against them: gradient washes, identical card rows, generic headlines, stock imagery, fake stats, over-animation, emoji-as-design, centred-everything. Fix what is found; one-word directions ("bolder", "quieter", "polish") are acceptable review language. (PDF p3, skill 3 — adapted per §7.6.)
- [ ] **19. No regressions in the existing gates.** `next build` (Turbopack), TypeScript, ESLint all clean; tokens in sync between `globals.css` `@theme` and `src/lib/tokens.ts`; no console errors in the smoke test. (AGENTS.md.)

### F. Process — how this PDF is used going forward

- [ ] **20. This document is the reference; the repos are read on demand.** Do not install the nine skills. When a specific decision needs upstream detail (e.g. GSAP scroll patterns, Three.js version pitfalls, the 68 slop patterns), read that repo's README/SKILL.md at that moment and re-verify its install/usage lines — repos change, and the PDF itself says the README is the authority (p8 caveat, dated 8 Dec 2026).
- [ ] **21. Re-verify before acting on any install line.** If a future decision ever does justify installing something from this PDF (e.g. `@designcodeio/threeui` for a named section), check the repo's current README first, confirm licence/attribution, and get approval — never run a PDF command verbatim months later.

---

## Appendix — Source map

| PDF page | Title | Covered in |
|----------|-------|------------|
| 1 | Cover / philosophy — three foundations | §1 p1, §2 |
| 2 | How to install a skill + 9-command checklist | §1 p2, §4, §7.1 |
| 3 | The designer (skills 1–4) | §1 p3, §4 |
| 4 | The animator (skills 5–7) + effect→skill table | §1 p4, §3, §4 |
| 5 | The library (skills 8–9) + Scrolltide | §1 p5, §5 |
| 6 | Where I get my ideas (7 sources, 7 sites) | §1 p6 |
| 7 | My starter prompt + what each part does | §1 p7, §7.3 |
| 8 | Three checks + master link table | §1 p8, §4 |

**Source file:** `~/workspace/user/files/Website-Skills-Joanna-Stoffregen.pdf` (md5 `df6129351e48351c81666753b2e99acc`; an identical copy also exists at `~/workspace/agenstruct/docs/reference/website-redesign/website-design-skills-guide.pdf`). Author: Joanna Stoffregen, Labsbit AI. All nine linked GitHub repos verified to exist (HTTP 200) on 2026-12-09. No skill was installed and no other file was modified in producing this analysis.
