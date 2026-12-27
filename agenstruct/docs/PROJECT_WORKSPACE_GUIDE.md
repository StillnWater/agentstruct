# Agenstruct — Project Workspace Guide

**Date:** 2026-12-10. **Status:** generated from a live inspection of the actual
workspace on this date — every path, count, and claim below was read from the
files, the source code, or a command run during the inspection. Nothing in
this guide is copied from a plan or a summary without checking it against the
code; where documentation and code disagree, the disagreement is reported
(see §8.5).

**How to use this document.** Sections 1–2 orient you. Section 3 is the
complete file inventory: if you need to find something, start there.
Sections 4–6 explain how the parts fit together and which files matter most.
Section 7 tells you how to run everything. Sections 8–9 are the honest
state of the project and what remains. Section 10 is the short onboarding
path for a new contributor.

**Related documents (read these first for their own topics):**
`PRD.md` (product source of truth, v1.0, 2026-12-08),
`AGENTS.md` (agent operating rules for this repo),
`docs/IMPLEMENTATION_STATUS.md` (the build log, milestones 1–5B-2 and
landing redesign steps 1–8),
`docs/design/AGENSTRUCT_LANDING_PAGE_FINAL_QA.md` (Step 8 final QA report),
`docs/design/AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md` (the redesign plan).

## Counting rules (read before trusting any number in this guide)

A **project-owned file** is a file a human wrote and the project maintains:
source code, configuration, documentation, tests, examples, and assets.
**Excluded from the count** (listed separately where they matter):
`node_modules/` (839 MB of third-party dependencies), `.next/` (18 MB build
output), `.venv/` (the Python virtual environment), `__pycache__/` and
`.pytest_cache/` (caches), `tsconfig.tsbuildinfo` (generated incremental
build info), and generated runtime data — the `traces/*.jsonl` files under
`proactivity/harnesslab/traces/` (run outputs produced by executing code and
tests; 266 files at the last count, a number that grows every time the test
suite runs) and everything under `~/.agenstruct/` (local user data, outside
the workspace).

**Counts, verified by `find` on 2026-12-10:**

| Area | Project-owned files |
|---|---|
| `agenstruct/` (product shell, frontend, docs) | 197 |
| `proactivity/harnesslab/` (Python core) | 35 |
| **Total** | **232 files, in 45 directories** |

Breakdown of the 197: `docs/` 100 files (83 of them screenshots),
`apps/studio/` 94 files, root 3 files. Breakdown of the 35: `src/harnesslab/`
17 modules, `tests/` 12 files, `examples/support-agent/` 3 files, root 3 files.
Code size: Python core `src/` 5,833 lines; frontend `src/` 16,626 lines of
TypeScript/TSX. Neither tree is a git repository — there is **no `.git`
directory** under `agenstruct/` or `proactivity/harnesslab/`, no remote to
inspect, and nothing has been pushed anywhere. There is also no `LICENSE`,
`CONTRIBUTING`, `SECURITY`, `CODE_OF_CONDUCT`, or `CHANGELOG` file anywhere
in the project (deliberately gated on the repository becoming public; see
§8.4). The only `.gitignore` is `apps/studio/.gitignore`.

## 1. Project overview

**Agenstruct** (working name — brand clearance for GitHub, PyPI, domain, and
trademark is still pending, PRD §2.1) is a local-first, open-source visual
IDE for building, integrating, running, and evaluating **AI agent
harnesses**. Tagline: *"Design the harness. Own the code. Prove it works."*

A **harness** is the infrastructure *around* an agent — not the agent
itself: context budgets, memory policy, tool governance, cost budgets,
recovery behaviour, and (planned) runtime verification. The product's core
idea: compose that infrastructure visually, compile it into a readable,
self-contained Python package you own, run it locally, and prove it works
with recorded traces, datasets, evaluations, replay, and A/B comparison.

**Three pillars (exact names):** BUILD / INTEGRATE / RUN & EVALUATE.

**Six harness categories:** Context Engineering, Memory Management, Tool
Governance, Resource Governance, Reliability & Recovery, Runtime
Verification. Five have implemented primitives; Runtime Verification is
planned, not implemented (§5).

**What it is not:** not a generic no-code workflow builder, chatbot
platform, hosted runtime, Langfuse clone, or enterprise observability
platform (PRD §15). It runs entirely on the developer's own machine: the
Python core is a local FastAPI service on `127.0.0.1:8000`, the frontend is
a Next.js app, and all history lives in `~/.agenstruct/`. There is no
database, no cloud account, and no hosted execution.

**Two workspaces, one product.** The project is split across two roots
for historical reasons (the Python engine predates the Agenstruct shell),
and the split is deliberate and standing — do not merge or rename without
explicit approval:

| Root | Contents | Role |
|---|---|---|
| `~/workspace/agenstruct/` | PRD, agent rules, README, Next.js Studio (`apps/studio/`), all docs and design assets (`docs/`) | Product shell, frontend, documentation |
| `~/workspace/proactivity/harnesslab/` | Python package `harnesslab` (`src/harnesslab/`), tests, example, own README + PRD copy | Python engine: spec model, runtime, compiler, API server |

The Python package is still named `harnesslab` (the project's original
name). The PRD (§18) anticipates folding it into the Agenstruct repo under
a `packages/` layout when the repository is created; that has not happened.

**Current state in one paragraph.** The full local loop is built and
verified: design a harness visually → validate against the real Pydantic
models → compile to a 12-file Python package → run it locally (mock,
live, or dry-run) with JSONL traces → evaluate it against versioned
datasets → replay any recorded trace deterministically → compare two
evaluations A/B. The landing page redesign (Steps 1–8) is complete and
passed its final QA audit on 2026-12-10. What is *not* built: any
framework adapter or generic BYOA adapter (the entire Integrate pillar
beyond the model-provider layer), the Runtime Verification primitive, a
public repository, and any live-provider verification (no provider key
exists in this environment — mock and dry-run are the verified paths).

**Latest change at the time of writing (2026-12-10, after Step 8):** the
Hero primary CTA ("Start Building") was hotfixed from `#get-started` to
`/studio/build` (one `href` in `src/components/landing/Hero.tsx`;
TypeScript, lint, and production build all pass; 18/18 browser checks
including desktop and mobile click-through to `/studio/build`). Known
leftover from the same inconsistency: the navbar "Get Started" button
(`Navbar.tsx:89,141`) still links to `#get-started`; see §8.5.

## 2. Workspace roots and directory tree

Two roots. No nested repositories, no monorepo tooling, no workspaces
field — just two plain directories linked by a hardcoded localhost URL
(`http://127.0.0.1:8000`, §4.2) and by the `harnesslab` package the
frontend's core service runs.

```
~/workspace/
├── agenstruct/                          # product shell + frontend + docs
│   ├── AGENTS.md                        # agent operating rules (371 lines)
│   ├── PRD.md                           # product source of truth, v1.0 (1,569 lines)
│   ├── README.md                        # product intro + quickstarts (122 lines)
│   ├── apps/
│   │   └── studio/                      # Next.js 15.5.4 Studio (see §3.3)
│   │       ├── README.md                # NOTE: stock create-next-app boilerplate
│   │       ├── package.json             # scripts + dependencies
│   │       ├── package-lock.json        # npm lockfile (250 KB)
│   │       ├── next.config.ts           # empty NextConfig (no custom config)
│   │       ├── tsconfig.json            # strict TS, @/* alias
│   │       ├── tsconfig.tsbuildinfo     # GENERATED — incremental build info (excluded)
│   │       ├── eslint.config.mjs        # flat config, next/core-web-vitals + typescript
│   │       ├── postcss.config.mjs       # @tailwindcss/postcss only
│   │       ├── next-env.d.ts            # Next-generated type refs (do not edit)
│   │       ├── .gitignore               # standard Next.js ignores + .env*
│   │       ├── node_modules/            # GENERATED — 839 MB dependencies (excluded)
│   │       ├── .next/                   # GENERATED — 18 MB build output (excluded)
│   │       ├── public/                  # 8 files (logo, run screenshot WebPs, 5 stock SVGs)
│   │       └── src/
│   │           ├── app/                 # routes: / + /studio/{build,run,evaluate,replay/*}
│   │           ├── components/          # ui/ (5) · landing/ (13) · three/ (1) · studio/ (8) · run/ (5) · evaluate/ (6) · replay/ (4)
│   │           └── lib/                 # content, globeFocus, gsap, tokens, utils + studio/ run/ evaluate/ replay/ compare/
│   └── docs/
│       ├── IMPLEMENTATION_STATUS.md     # the build log (1,912 lines)
│       ├── design/                      # 7 design docs + redesign-preview/ (83 PNGs)
│       └── reference/                   # visual north star + source PDFs/recordings
└── proactivity/
    └── harnesslab/                      # Python engine (package: harnesslab 0.1.0)
        ├── PRD.md                       # byte-identical copy of agenstruct/PRD.md (sha256 0d81acdc…)
        ├── README.md                    # core readme (147 lines; partly stale, see §8.5)
        ├── pyproject.toml               # hatchling build, deps, `harnesslab` console script
        ├── src/
        │   └── harnesslab/              # 17 modules, 5,833 lines
        ├── tests/                       # 12 files, 189 tests
        ├── examples/
        │   └── support-agent/           # harness.json, harness.py, evals.yaml
        ├── traces/                      # GENERATED — 266 JSONL run traces (excluded)
        ├── .venv/                       # GENERATED — Python 3.12.3 venv (excluded)
        └── .pytest_cache/               # GENERATED — pytest cache (excluded)
```

The full file-by-file inventory, with a purpose for every file, is
Section 3. The screenshot files in `docs/design/redesign-preview/` are
listed in full in §3.2.4 (grouped by step, with counts).

## 3. File-by-file inventory

Every project-owned file, with what it does. Paths are relative to the
root named in each subsection's heading. Line counts were measured during
the inspection; where a description says "verified", it was checked
against the code, not copied from another document.

### 3.1 `agenstruct/` — root files

| File | Purpose |
|---|---|
| `PRD.md` (65,897 B; 1,569 lines; 8,945 words) | **Product Requirements Document, v1.0, 2026-12-08 — the source of truth.** §0 instructs AI coding agents (read the PRD, inspect code, write tests, never change direction/architecture/public APIs/HarnessSpec without approval). §§1–22 + Appendices A–B cover identity, pillars, HarnessSpec, compiler, BYOA, runtime, tracing, evaluation, replay, comparison, architecture, requirements (P0 F01–F18), Harness Packs, non-functional requirements, security, roadmap (Phases 0–5), competition, non-goals, and repo structure. Status line: "Product direction approved; technical design and implementation pending." Working name is provisional pending full name/domain/registry/GitHub/trademark checks. |
| `AGENTS.md` (371 lines) | Agent operating rules for the repo: product identity, visual guidelines (tokens, typography, motion, hero composition, globe focus transformation), technology decisions (Next.js, XYFlow hub-and-spoke, core service, export rules, Run Studio rules, mock mode, canvas positions, 3D/DOM-label rules, icons, fonts), project structure, implementation status through Milestone 5B-2 + globe/demo, preservation rules (do not move/rename the Python scaffold or change its APIs; do not edit `PRD.md` without approval). |
| `README.md` (122 lines) | Product intro + quickstarts. States the tagline and pillars, the current status ("Pre-development / Milestone 5B-2 complete (2026-12-09)"), quickstarts for the Studio (`npm install`, `npm run dev` on :3000) and the core (`harnesslab serve` on :8000), the Run Studio modes, the CLI build path, and doc links. Notes the Python scaffold lives separately and will be folded into a `packages/` layout when the repo is created. |

### 3.2 `agenstruct/docs/` — 100 files, 31.9 MB total

#### 3.2.1 `docs/IMPLEMENTATION_STATUS.md` (198,514 B; 1,912 lines)

The build log and the single most useful historical document. Records
every completed milestone with scope, files changed, test results, browser
verification counts, screenshots, verification notes, and known
limitations left for later steps: Milestones 1–5B-2, the globe
focus-transformation + six-stage demo, and landing redesign Steps 1–8
(Step 8 entry marks "ALL STEPS 1–8 COMPLETE"). It is a log, not a spec —
for current behaviour, trust the code over an old entry.

#### 3.2.2 `docs/design/` — design documents (7 files)

| File | Purpose |
|---|---|
| `AGENSTRUCT_30_TELLS_WEBSITE_AUDIT.md` (15,771 B; 182 lines) | Final (Step 8) tell-by-tell audit of the live production build + section-by-section review. Final tally: PRESENT 0 · PARTIAL 4 · ABSENT 25 · NOT APPLICABLE 1 (original Dec 9: 7 / 10 / 12 / 1). Supersedes the Dec 9 audit. |
| `AGENSTRUCT_HOW_IT_WORKS_SPEC.md` (33,850 B; 576 lines) | Design spec for the interactive How It Works diagram: factual corrections C1–C7 verified against the Python core (package naming, 5 live primitives vs planned Runtime Verification, Replay/Compare destinations), layout, animation storyboard, interaction, responsive behaviour, accessibility, implementation notes. Updated in Steps 5, 5.1, 5.2. |
| `AGENSTRUCT_LANDING_PAGE_FINAL_QA.md` (28,235 B; ~530 lines) | Step 8 final QA report (2026-12-10): verdict PASS; executive summary, 30-tells tally, colour/radii/typography/hero/globe/How-It-Works/ProductDemo/responsive/accessibility/performance results, remaining limitations (9 items), final screenshot locations, files changed. **Note:** limitation 7 in §11 ("hero primary CTA still links to `#get-started`") is fixed by the 2026-12-10 hotfix; the QA document records the fix in an addendum (§12 of that document). |
| `AGENSTRUCT_LANDING_PAGE_REDESIGN_PLAN.md` (23,798 B; ~440 lines) | The landing-page redesign plan: diagnosis ("identity and structure are right; the problem is distribution"), §§1–9 design rules (visual identity, colour, typography, button system — including "no arrow on the primary button's label" and "all three [primary CTAs] go to `/studio/build`" — radii/surfaces/spacing, motion, section-by-section recommendations, AI-pattern removal checklist, elements to preserve), §10 implementation order (Steps 1–8). |
| `AGENSTRUCT_VISUAL_REDESIGN_PLAN.md` (32,173 B; 547 lines) | The 2026-12-09 premium landing-page redesign plan (landing only): analysis of the three before-screenshots, what makes the UI look generic, new visual concept/art direction, typography, colour palette, landing composition, detailed 3D hero concept, lighting/materials/camera, animation storyboard, desktop/mobile approach, technical + performance/accessibility strategy, decisions log. |
| `WEBSITE_30_AI_TELLS_ANALYSIS.md` (33,379 B; 619 lines) | The 30 "AI-made" tells from the source PDF, in original numbering and terminology, grouped in 5 categories (colours; effects & shapes; fonts/icons/motion; layout patterns; words & trust). Per tell: problem, why it reads AI-generated, the PDF recommendation, whether it appears in Agenstruct (verified against live build + source), how to address it; tally at the end. |
| `WEBSITE_DESIGN_SKILLS_PDF_ANALYSIS.md` (57,005 B; 438 lines) | Page-by-page (8 pages) analysis of Joanna Stoffregen's "9 Claude skills for websites that don't look AI-made" PDF: extracted design principles, animation techniques, purpose of each skill, the ThreeUI/Meng To library role, what applies directly to Agenstruct vs what needs adaptation, and a §8 checklist mapping PDF guidance to landing-page implementation decisions. |

#### 3.2.3 `docs/reference/` — source material (9 files)

| File | Purpose |
|---|---|
| `visual-reference.png` (512,856 B; PNG 567×1011) | The Globynk visual north star for the landing page (dark cinematic page, centred headline, pink pill CTA, aqua globe/network sphere). Translate the composition; never copy Globynk content, never use a photo of hands. |
| `website-redesign/README.md` (2,263 B) | Index/preservation note: which files set visual direction vs document the before-state; notes that source paths in the original brief (`/mnt/data/...`) do not exist in this environment; redesign plan + preview locations. |
| `website-redesign/30-things-that-make-a-website-look-ai-made.pdf` (570,033 B; PDF v1.4, 6 pages) | @namansoni.ai "Ship Without Code" — the source of the 30 tells. |
| `website-redesign/website-design-skills-guide.pdf` (3,834,419 B; PDF v1.4, 8 pages) | Joanna Stoffregen "9 Claude skills for websites that don't look AI-made" (Labsbit AI, © 2026). |
| `website-redesign/landing-before.webp` (186,162 B; 1440×900) | Milestone 1 landing page before-state, 2026-12-09. Quirk: `file` reports PNG image data despite the `.webp` extension. Preserved exactly; do not "fix". |
| `website-redesign/build-studio-before.webp` (174,509 B; 1440×900) | Build Studio before-state (same PNG-data/`.webp`-name quirk). |
| `website-redesign/evaluation-studio-before.webp` (295,173 B; 1440×900) | Evaluation Studio before-state (same quirk). |
| `website-redesign/original-visual-reference.webp` (59,528 B; WebP 567×1011) | Original Globynk inspiration; the PNG in `docs/reference/` is the converted copy, content unchanged per the README. |
| `website-redesign/ratel-how-it-works-screen-recording-2026-12-09.mp4` (9,863,349 B; H.264 1908×1036, ~9.97 s) | Ratel How It Works screen recording — the "glasses moment" reference (the badger gains goggles during the intro). Translated into the globe focus transformation; Ratel's artwork, palette, and layout were not copied. |

#### 3.2.4 `docs/design/redesign-preview/` — 83 PNG screenshots, 15,965,275 B

Verification captures from the redesign, grouped by step. Every file is
listed here; the "what it shows" column describes the group.

| Group | Files |
|---|---|
| `step1-copy-*` (2; 442 KB) | `step1-copy-desktop.png`, `step1-copy-mobile.png` — post-copy-cleanup desktop (1440×900) + mobile (390×844). Note the naming is `step1-`, not `step-1-`. |
| `step-2-*` (2; 369 KB) | `step-2-desktop.png`, `step-2-mobile.png` — post-decoration-cleanup desktop + mobile. |
| `step-3-*` (3; 2.09 MB) | `step-3-desktop.png`, `step-3-mobile.png`, `step-3-fullpage-desktop.png` (1440×12671 stitched, 1.7 MB) — post-radii/icons/hover. |
| `step-4-*` (3; 477 KB) | `step-4-desktop.png`, `step-4-mobile.png`, `step-4-build-evidence.png` — post-Pillars-restructure + BUILD-evidence close-up. |
| `step-5-*` (4; 367 KB) | `step-5-how-it-works-desktop.png`, `step-5-how-it-works-mobile.png`, `step-5-how-it-works-active.png`, `step-5-how-it-works-feedback-loop.png` — the How It Works diagram (settled, mobile, active-state, feedback-loop). |
| `step-5-1-*` (7; 598 KB) | `step-5-1-desktop.png`, `step-5-1-tablet.png`, `step-5-1-check-768.png`, `step-5-1-mobile.png`, `step-5-1-mobile-gate.png`, `step-5-1-baseline-tablet-1024.png`, `step-5-1-baseline-tablet-768.png` — Step 5.1 handoff/label refinement + baselines. |
| `step-5-2-*` (4; 319 KB) | `step-5-2-desktop.png`, `step-5-2-mobile.png`, `step-5-2-tablet-1024.png`, `step-5-2-tablet-768.png` — Step 5.2 geometry refinement. |
| `step-6-*` (5; 1.15 MB) | `step-6-product-demo-desktop.png`, `step-6-product-demo-mobile.png`, `step-6-inspect-evidence.png`, `step-6-inspect-evidence-mobile.png`, `step-6-run-studio-original.png` (1440×1851, the unmodified original capture of mock run `797ef8e3a8ba`) — Step 6 real Run Studio evidence. |
| `step-7-*` (4; 510 KB) | `step-7-desktop.png`, `step-7-mobile.png`, `step-7-cta-footer.png`, `step-7-mobile-footer.png` — Step 7 Final CTA/footer. |
| `final-*` (35; 4.68 MB) | `final-landing-desktop.png`, `final-landing-mobile.png`, `final-hero.png`, `final-how-it-works.png`, `final-product-demo.png`, `final-cta-footer.png` (the six required Step 8 shots) + `final-section-01-navbar-hero.png` … `final-section-12-footer.png` (12 numbered section shots) + `final-section-top.png`, `final-section-pillars.png`, `final-section-components.png`, `final-section-integrations.png`, `final-section-how-it-works.png`, `final-section-product-demo.png`, `final-section-evaluate.png`, `final-section-documentation.png`, `final-section-cta-footer.png`, `final-section-footer.png` (10 unnumbered section shots) + `final-section-mobile-hero.png`, `final-section-mobile-pillars.png`, `final-section-mobile-how-it-works.png`, `final-section-mobile-product-demo.png`, `final-section-mobile-cta-footer.png` (5 mobile) + `final-section-tablet-pillars.png`, `final-section-tablet-how-it-works.png` (2 tablet). |
| `landing-*` (8; 3.81 MB) | `landing-desktop.png` (1440×8672 full-page), `landing-mobile.png`, `landing-hero-desktop.png`, `landing-hero-mobile.png`, `landing-hero-reduced-motion.png`, `landing-hero-webgl-fallback.png`, `landing-final-cta.png`, `landing-scrolled-pillars.png` — earlier landing/hero captures from the premium redesign. |
| `demo-*` (3; 319 KB) | `demo-desktop.png`, `demo-inspect-desktop.png`, `demo-mobile.png` — ProductDemo captures from the globe/demo phase. |
| `globe-*` (3; 824 KB) | `globe-focus-early-desktop.png`, `globe-focus-hero-desktop.png`, `globe-focus-hero-mobile.png` — globe focus-transformation captures. |

### 3.3 `apps/studio/` — configuration and app shell (9 root files + `src/`)

| File | Purpose |
|---|---|
| `package.json` (925 B) | Package `studio` v0.1.0, private. Scripts: `dev` (`next dev --turbopack`), `build` (`next build --turbopack`), `start` (`next start`), `lint` (`eslint`). Dependencies: `@fontsource-variable/inter` ^5.3.1, `@fontsource-variable/space-grotesk` ^5.3.1, `@react-three/drei` ^10.7.9, `@react-three/fiber` ^9.8.2, `@xyflow/react` ^13.0.3, `framer-motion` ^15.0.2, `gsap` ^3.15.1, `lucide-react` ^1.89.0, `next` 15.5.4 (pinned), `react`/`react-dom` 19.1.0, `three` ^0.187.0. DevDependencies: `@eslint/eslintrc` ^3, `@tailwindcss/postcss` ^4, `@types/node` ^20, `@types/react`/`@types/react-dom` ^19, `@types/three` ^0.187.0, `eslint` ^9, `eslint-config-next` 15.5.4, `tailwindcss` ^4, `typescript` ^5. |
| `package-lock.json` (250,554 B) | npm lockfile (committed). |
| `next.config.ts` (133 B) | Empty `NextConfig` — no custom configuration at all (no headers, rewrites, or proxy). |
| `tsconfig.json` | Strict TypeScript, ES2017 target, `moduleResolution: bundler`, `resolveJsonModule: true`, `@/*` path alias → `./src/*`, `jsx: preserve`, `incremental: true`. |
| `eslint.config.mjs` | Flat config extending `next/core-web-vitals` + `next/typescript` via `FlatCompat`; ignores `node_modules`, `.next`, `out`, `build`, `next-env.d.ts`. |
| `postcss.config.mjs` | Single plugin: `@tailwindcss/postcss` (Tailwind v4). |
| `next-env.d.ts` | Next-generated type references. Do not edit. |
| `.gitignore` | Standard Next.js ignores + `.env*`, `*.tsbuildinfo`, `next-env.d.ts`. The only `.gitignore` in the whole project. |
| `README.md` | **Stock `create-next-app` boilerplate** — generic Next.js instructions (dev server, Vercel deploy). Contains nothing Agenstruct-specific. Known gap; see §8.5. |

**No `.env` file exists** in the studio, and there is **no `process.env`
reference anywhere in `src/`** — the core URL is hardcoded (see §4.2).
There are no `src/app/api/` routes: the frontend has no backend of its
own; all data comes from the Python core.

#### 3.3.1 `src/app/` — routes (14 files)

| Route | File | Implements |
|---|---|---|
| `/` | `page.tsx` (37 lines) | Landing page composition only: renders Navbar, Hero, Pillars, Components, Integrations, HowItWorks, ProductDemo, EvaluationProof, Documentation, FinalCta, Footer. |
| `/studio/build` | `studio/build/page.tsx` (13) + `studio/build/layout.tsx` (11, metadata only) | Build Studio — renders `<StudioShell />`. |
| `/studio/run` | `studio/run/page.tsx` (13) + `studio/run/layout.tsx` (11) | Run Studio — renders `<RunShell />`. |
| `/studio/evaluate` | `studio/evaluate/page.tsx` (13) + `studio/evaluate/layout.tsx` (11) | Evaluation Studio — renders `<EvaluateShell />`. |
| `/studio/replay/run/[runId]` | `studio/replay/run/[runId]/page.tsx` (14) + `layout.tsx` (11) | Run-trace replay — renders `<ReplayShell source={{kind:"run", runId}} />`. |
| `/studio/replay/evaluation/[evalId]/[traceId]` | `studio/replay/evaluation/[evalId]/[traceId]/page.tsx` (19) + `layout.tsx` (11) | Evaluation-case replay — renders `<ReplayShell source={{kind:"evaluation", evalId, traceId}} />`. |

Supporting files: `layout.tsx` (48 lines) — root layout: self-hosted
Fontsource variable fonts (Space Grotesk + Inter; `next/font/google`
explicitly not used — the build must work offline), theme-color `#0b1020`,
metadata title "Agenstruct · Build the Harness. Own the Intelligence.",
`metadataBase https://agenstruct.dev`, icon `/agenstruct.svg`.
`globals.css` (142 lines) — Tailwind v4 `@theme` design tokens (aqua
`#74ffed`, aqua-dim 60%, abyss `#171f44`, pink `#ff81d1`, ink `#0b1020`,
mist `#f4f7ff`, line colours, font stacks), keyframes `float`/`pulse-ring`
+ `float-slow/slower/pulse-ring/spin-slow` animations, base body/scrollbar/
selection styles, `.page-backdrop`, `.rule-aqua` hairline,
`prefers-reduced-motion` kill-switch. `favicon.ico` (25,931 B).

**Gap:** there is **no `/studio` index route** — `src/app/studio/`
contains only `build/`, `evaluate/`, `replay/`, `run/`. `/studio`
returns **404** (verified 2026-12-10).

#### 3.3.2 `src/components/ui/` — shared primitives (5 files)

| File (lines) | Purpose |
|---|---|
| `Badge.tsx` (32) | Tone badge (`aqua` / `aqua-dim` / `pink` / `neutral`); `aqua-dim` tone added in Step 8. |
| `Button.tsx` (81) | Variants `primary` (pink CTA) / `secondary` / `ghost` / `link`; sizes md/lg; shape `pill` (default — used by the 9 studio usages) vs `rect` (10px corners, landing CTAs). |
| `GithubIcon.tsx` (17) | Inline-SVG GitHub octocat mark (lucide-react v1.89 ships no brand icons). |
| `Reveal.tsx` (35) | Framer-Motion fade-and-rise scroll reveal; no-op under reduced motion; `min-w-0` grid-blowout guard. |
| `SectionHeading.tsx` (39) | Eyebrow + title + description block, centre/left aligned. |

#### 3.3.3 `src/components/landing/` — landing sections (13 files)

| File (lines) | Purpose |
|---|---|
| `BrandIcon.tsx` (41) | Original Agenstruct mark: aqua core orbited by a tilted ring with one pink node; inline SVG. |
| `Navbar.tsx` (151) | Sticky nav: wordmark, centre links, GitHub pill + pink CTA; transparent → frosted on scroll; accessible mobile menu. **Known inconsistency:** the "Get Started" button (`:89` desktop, `:141` mobile menu) still links to `#get-started`, not `/studio/build` — the Hero hotfix (2026-12-10) did not touch it; see §8.5. |
| `Hero.tsx` (252) | Split hero (editorial type left, 3D machine right, full viewport height); GSAP entrance timeline + ScrollTrigger scrub; globe focus transformation (intro tween to 0.7, scrub to 1.0) with live focus caption via rAF. Primary CTA now links to `/studio/build` (hotfix 2026-12-10); secondary "Explore the platform" links to `#product`. |
| `HeroScene.tsx` (144) | Lazy-loads `HarnessOrbit` via `next/dynamic` (`ssr: false`) with a loading state; CSS/SVG 2D fallback when WebGL fails; renders DOM labels projected from the 3D scene. |
| `Pillars.tsx` (176) | Product intro: BUILD as one large panel carrying real generated-package evidence (complete 12-file tree + `harness.yaml` fragment); INTEGRATE and RUN & EVALUATE as open editorial rows. Footer anchors `#pillar-build`, `#pillar-integrate`, `#pillar-evaluate` (Step 7). |
| `Components.tsx` (115) | The six harness categories as open rows (not cards); Runtime Verification visibly labelled PLANNED. |
| `Integrations.tsx` (100) | Honest capability table (L1/L2/L3 levels); planned levels labelled `Planned · P1`; no logo wall. |
| `HowItWorksDiagram.tsx` (1,311) | Interactive Design → Build → Run → Evaluate loop diagram: SVG path layer + real HTML buttons in a 1120×460 coordinate space; one normalized progress `p` driven by click tweens / ScrollTrigger scrub / one-time 8 s autoplay, with explicit scroll-ownership handoff (`mapScrollToP`); approval gate exposing real `tool_check`/`blocked` JSON; feedback loop via Replay/Compare. Mobile vertical timeline below 768px. |
| `ProductDemo.tsx` (591) | "From real runs to better harnesses": six stages (Design → Build → Run → Inspect → Improve → Compare) on the real support-agent example; scroll-driven trace rail + narrative chip + sticky stage tracker; Stage 04 shows the real Run Studio screenshot (Step 6). |
| `EvaluationProof.tsx` (75) | "Prove it works" comparison table from PRD §5.20; figures explicitly labelled illustrative, NOT measured benchmarks. |
| `Documentation.tsx` (68) | Docs section: PRD + implementation status are labels ("In the local repository"), not links — the repo is not public; hosted guides are a coming-soon state. |
| `FinalCta.tsx` (48) | Centred final CTA; flat `bg-abyss`, 10px radius; primary action links to `/studio/build`; section id is `get-started` (the anchor the navbar and the old Hero CTA pointed at). |
| `Footer.tsx` (68) | Footer with brand, tagline, Product column links, Pillars column links (Step 7), working-name and local-first notes. |

#### 3.3.4 `src/components/three/` — 3D (1 file)

| File (lines) | Purpose |
|---|---|
| `HarnessOrbit.tsx` (769) | React Three Fiber scene: luminous agent core, six labelled harness nodes, orbit rings, energy pulses travelling the spokes; responsive `CameraRig` (camera z 10.0 / 8.8 / 7.2 by width); projects node positions to 2D percentages so labels render as plain DOM (drei `<Html>` portals were verified to render empty — do not reintroduce them); focus driver lerps `globeFocus.smooth` per frame, driving only light/opacity/scale/ring inclination — node world positions never move. |

#### 3.3.5 `src/components/studio/` — Build Studio (8 files)

| File (lines) | Purpose |
|---|---|
| `StudioShell.tsx` (139) | Assembles top bar, palette, canvas, inspector, bottom panel, transient notice; full-height IDE; sidebars in-flow on desktop, overlays below `lg`. |
| `StudioTopBar.tsx` (233) | Top bar: back link, Validate/Build/Save/Load example/New/Download actions, panel toggles, error counts. |
| `StudioCanvas.tsx` (257) | XYFlow v13 hub-and-spoke canvas; nodes/edges derived from the draft spec; primitive-to-primitive connect rejected with explanation; deleting a membership edge removes the primitive; drag-onto-hub is a no-op. |
| `ComponentPalette.tsx` (209) | Left sidebar component library, rendered from the core-served registry (or the committed snapshot offline); search; unimplemented categories shown as PLANNED with `planned_reason`. |
| `Inspector.tsx` (492) | Right sidebar: schema-driven config forms generated from the live Pydantic JSON Schema (or snapshot offline); edits write straight into the draft spec. |
| `BottomPanel.tsx` (566) | Bottom panel, 3 tabs: Specification (canonical spec as the core serializes it, or draft JSON labelled unvalidated offline), Validation (real Pydantic errors + lint findings with owning component + fix), Build Output (build status/stages, sha256-verified download). **Stale comment:** the header comment (lines 9–10) still says "Build Output explains that compilation is a later milestone" — the build tab was implemented in Milestone 3; the comment predates it and was never updated. |
| `SourceInspector.tsx` (257) | Full-screen IDE-style overlay for the built package: file tree, syntax-highlighted source (via `lib/studio/highlight`), file metadata + build info; every byte from the export preview. |
| `nodes.tsx` (236) | Custom React Flow node types: `HubNode` (harness name/model/eval cases) and `PrimitiveNode` (one primitive with live config summary + validation status); also exports `iconFor`. |

#### 3.3.6 `src/components/run/` — Run Studio (5 files)

| File (lines) | Purpose |
|---|---|
| `RunShell.tsx` (190) | Top bar + 3-column layout (left: built harness + providers + history; centre: config + timeline + logs; right: event inspector + resources; bottom: trace viewer); columns stack on narrow screens. |
| `RunConfig.tsx` (386) | `BuiltHarnessCard` (the exact build that will execute, never a draft), `ProviderStatusCard` (booleans only — key values never reach the UI), `RunConfig` (mode, task prompt, live-run cost acknowledgement, run/cancel buttons); runs refused with a reason when there is no/outdated build, the core is offline, or a live run lacks its provider key. |
| `RunTimeline.tsx` (205) | Live execution timeline + logs; only events the runtime actually wrote (or SSE-delivered so far); aqua/pink/amber/neutral status tones; failed runs never shown as successful. |
| `RunHistory.tsx` (96) | Run history from `GET /api/runs` (persists in `~/.agenstruct/traces/runs.json`); selecting a run loads its stored trace. |
| `TraceExplorer.tsx` (362) | `EventInspector` (selected event's full structured JSON + measured resources; unavailable values labelled, never zero) + `TraceViewer` (structured list with type filter + search, or raw JSONL exactly as written, with download + per-event copy). |

#### 3.3.7 `src/components/evaluate/` — Evaluation Studio (6 files)

| File (lines) | Purpose |
|---|---|
| `EvaluateShell.tsx` (226) | Top bar + 5 tabs: Overview, Datasets, Evaluations, Results, Compare (added in Milestone 5B-2). |
| `Overview.tsx` (213) | Real stats from persisted records only; empty state says so and points at the creating action. |
| `DatasetLibrary.tsx` (813) | Dataset library + editor: case table with chip editors for assertion lists, raw JSONL tab for import/export; the core validates every save/import; duplicate case names refused with the name shown. |
| `EvaluationSetup.tsx` (392) | Evaluation setup (built harness only, dataset version, execution mode, exact pre-run summary) + evaluation history from the server. |
| `EvaluationResults.tsx` (491) | Results + case inspector: metrics computed from persisted case results; unavailable metrics render "—"; inspector shows input, expected criteria, actual output, failure explanation, associated trace link. |
| `Comparison.tsx` (768) | Compare tab (Milestone 5B-2, PRD F19): deterministic A/B over two persisted evaluation records; the core computes everything, the frontend only formats; missing metrics render "Unavailable", never zero; no winner badge anywhere. |

#### 3.3.8 `src/components/replay/` — Replay Studio (4 files)

| File (lines) | Purpose |
|---|---|
| `ReplayShell.tsx` (314) | Read-only playback room: persistent "REPLAY MODE · READ ONLY · NO PROVIDER CALLS" header; assembles controls, timeline, inspector, summary. |
| `ReplayControls.tsx` (204) | Play/pause, prev/next event, restart, jump-to-end, scrubber over recorded duration, speed (0.5/1/2/4×); renders the `usePlayback` clock. |
| `ReplayTimeline.tsx` (273) | Validated events in playback order with relative times; click seeks; inspector shows the current event's complete recorded data. |
| `ReplaySummary.tsx` (70) | Counts/measurements from recorded events only; unproduced metrics "Unavailable"; cost is the runtime's estimate from reported usage + list prices, not billed. |

### 3.4 `apps/studio/src/lib/` — shared modules (21 files)

| Module (lines) | Exports | Used by |
|---|---|---|
| `content.ts` (532) | **Landing copy source of truth:** `navLinks`, `HarnessComponent` + `harnessComponents` (6), `Pillar` + `pillars`, `HowItWorksStage/Artefact` + `howItWorksStages/Artefacts/Gate/Loop/DefaultDetail`, `DemoStage` + `demoStages`, `demoPackageFiles`, `demoBuildSpec`, `demoRunCommand`, `DemoEvent` + `demoRunEvents`, `DemoCompareCase` + `demoCompareCases`, `Integration` + `integrations` | All landing components + `three/HarnessOrbit` |
| `globeFocus.ts` (65) | `GlobeFocusState`, `globeFocus` (mutable `{intro, scroll, smooth}` — no React state), `FOCUS_INTRO_TARGET` (0.7), `FOCUS_SCROLL_SHARE` (0.3), `globeFocusValue`, `focusCaption` | `landing/Hero`, `three/HarnessOrbit` |
| `gsap.ts` (40) | `gsap`, `ScrollTrigger` (re-exported), `prefersReducedMotion`, `refreshTriggersAfterFonts`. Landing-only — studios never load GSAP. | `landing/Hero`, `ProductDemo`, `HowItWorksDiagram` |
| `tokens.ts` (15) | `tokens` (aqua, aquaDeep, abyss, abyssSoft, pink, ink, mist — must stay in sync with `globals.css` `@theme`), `TokenName` | `landing/HeroScene`, `three/HarnessOrbit` |
| `utils.ts` (6) | `cn` (class-name joiner) | Nearly every component |
| `studio/api.ts` (179) | `CORE_URL`, `checkCoreHealth`, `fetchComponents`, `validateSpec`, `fetchExampleSpec`, `exportPreview`, `downloadPackageZip`, `snapshotRegistry`, `draftToPayload`, `canonicalToDraft` | `studio/store`, `run/api`, `run/store`, `evaluate/api`, `replay/api`, `compare/api` |
| `studio/store.tsx` (858) | `CoreStatus`, `BottomTab` (`spec`/`validation`/`build`), `Notice`, `StudioState`, `StudioApi` (`state, dispatch, addComponent, removeComponent, runValidation, runBuild, downloadBuild, saveDraft, loadExample, newHarness, downloadSpec`), `useStudio`, `nodeIssues`, `StudioProvider` | `studio/*` components |
| `studio/types.ts` (228) | `PrimitiveId` (context/memory/guardrails/cost/recovery), `PRIMITIVE_IDS`, `PRIMITIVE_BY_DISPLAY`, `PRIMITIVE_BY_FIELD`, `JsonSchemaProperty`, `ComponentEntry` (incl. `status: "supported"\|"planned"`, `planned_reason`), `RegistryPayload`, `LintFinding`, `PydanticError`, `ValidationResult`, `ExportFile/Manifest/Preview`, `BuildResult`, `BuildStage`, `BuildState`, `EvalCaseDraft`, `DraftSpec`, `NodePosition`, `HUB_POSITION`, `PRIMITIVE_SLOTS`, `PRIMITIVE_HUB_HANDLE`, `DRAFT_STORAGE_KEY` (`agenstruct.studio.draft.v1`), `BUILD_STORAGE_KEY` (`agenstruct.studio.build.v1`) | `studio/*`, `run/store` |
| `studio/highlight.tsx` (134) | `languageForPath`, `highlightCode` (single-pass regex tokenizer for Python/YAML/TOML/JSON; React nodes, never `dangerouslySetInnerHTML`) | `SourceInspector`, `TraceExplorer`, `ReplayTimeline` |
| `studio/schema.snapshot.json` (11,614 B) | JSON data, not code: `components`, `eval_defaults`, `eval_help`, `eval_schema`, `harness_help`, `known_models`, `spec_model` (`HarnessSpec`), `version` (1). `known_models`: `gpt-4o-mini`, `gpt-4o`, `claude-haiku-4.5`, `claude-sonnet-4.5`, `gemini-2.5-flash`. Components: 5 `supported` + 1 `planned` (Runtime Verification, `field: null`). **Offline fallback only** for palette/inspector when the core is down — validation is NEVER faked from it; when the core is offline, Validate is disabled and the UI says so. Regenerate after any Pydantic model change from `~/workspace/proactivity/harnesslab/`: `.venv/bin/python -m harnesslab.server --dump-schema ../../agenstruct/apps/studio/src/lib/studio/schema.snapshot.json`. Last modified 2026-12-08. | Imported by `studio/api.ts` |
| `run/api.ts` (156) | `fetchProviders`, `createRun`, `fetchRuns`, `fetchRun`, `cancelRun`, `fetchTrace`, `downloadTrace`, `subscribeRunEvents` (SSE via `EventSource`, polling fallback in store) | `run/store` |
| `run/store.tsx` (586) | `CoreStatus`, `Notice`, `RunState`, `loadBuildFromStorage` (reads `BUILD_STORAGE_KEY`, computes outdated-ness vs current draft), `RunApi`, `useRun`, `RunProvider` | `run/*` components |
| `run/types.ts` (154) | `RunMode` (`mock`/`live`/`dry-run-eval`), `RunStatus`, `TERMINAL_RUN_STATUSES`, `EvalCaseResult`, `RunRecord`, `TraceEvent`, `TraceResponse`, `ProviderInfo`, `ProvidersStatus`, `providerForModel`, `RUN_MODE_LABELS`, `eventTone`, `eventLabel` | `run/*`, `evaluate/*`, `replay/ReplayTimeline` |
| `evaluate/api.ts` (249) | `fetchJson` (exported — reused by `compare/api.ts`), `fetchDatasets`, `fetchDataset`, `createDataset`, `updateDataset`, `deleteDataset`, `cloneDataset`, `importDatasetCases`, `exportDataset`, `fetchEvaluations`, `fetchEvaluation`, `createEvaluation`, `cancelEvaluation`, `downloadEvaluation`, `fetchEvaluationTrace`, `subscribeEvaluationEvents` (SSE + polling fallback) | `evaluate/store`, `compare/api` |
| `evaluate/store.tsx` (830) | `CoreStatus`, `EvalTab` (overview/datasets/evaluations/results/compare), `Notice`, `EvaluateState`, `EvaluateApi`, `useEvaluate`, `EvaluateProvider` | `evaluate/*` components |
| `evaluate/types.ts` (182) | `EvalMode` (`dry-run`/`mock`/`live`), `EvalStatus`, `TERMINAL_EVAL_STATUSES`, `EvalCase`, `Dataset`, `ImportError/Summary`, `CaseStatus`, `CaseResult`, `EvalMetrics`, `EvaluationRecord/Summary`, `EVAL_MODE_LABELS/DESCRIPTIONS`, `evalStatusTone`, `caseStatusTone`, `metricValue`, `formatUsd/Ms/Tokens`, `shortHash` | `evaluate/*` |
| `replay/api.ts` (65) | `fetchReplayRun`, `fetchReplayEvaluation`, `downloadRawTrace`; own local `fetchJson` with 15s timeout | `replay/ReplayShell` |
| `replay/playback.ts` (195) | `PlaybackStatus` (idle/playing/paused/completed), `PLAYBACK_SPEEDS` [0.5, 1, 2, 4], `usePlayback` (drift-free rAF wall-clock clock; position = current event index; no usable timestamps → autoplay disabled, manual stepping only) | `replay/*` |
| `replay/types.ts` (235) | `ReplayEvent`, `InvalidLine`, `ReplayTrace`, `ReplayRunIdentity`, `ReplayEvalIdentity`, `ReplayPayload`, `ReplaySource`, `totalDurationMs`, `lastIndexAtOrBefore`, `ReplaySummary`, `summarizeReplay`, `replayEventLabel`, `shortHash` | `replay/*` |
| `compare/api.ts` (57) | `fetchComparisons`, `fetchComparison`, `previewComparison`, `createComparison` (reuses `fetchJson` from `evaluate/api`) | `evaluate/Comparison` |
| `compare/types.ts` (143) | `CaseClassification` (improved/regressed/unchanged/incomparable), `ComparisonCheck/Case/Metrics/Side/Record/Summary/Preview`, `classificationTone`, `CLASSIFICATION_LABELS`, `deltaText` | `evaluate/Comparison` |

**Store responsibilities (the three state owners):**
- **Build Studio** (`lib/studio/store.tsx`) — single source of truth is the
  draft `HarnessSpec` + `present` set + node positions; canvas nodes/edges,
  inspector, and Spec panel are all derived. Reducer actions cover
  add/remove, selection (batched `select-changes`), validation, build
  (states draft/validated/compiled/downloaded), draft autosave (800 ms;
  `load-draft` sets `dirty: true` unless restored from storage),
  localStorage persistence.
- **Run Studio** (`lib/run/store.tsx`) — backend-authoritative; holds the
  selected build, the watched run, and the live SSE event buffer.
  `loadBuildFromStorage()` reads the Build Studio's successful build and
  flags outdated-ness vs the current draft; the server re-checks the
  fingerprint at run creation.
- **Evaluation Studio** (`lib/evaluate/store.tsx`) — backend-authoritative;
  holds which dataset is being edited, which evaluation is watched, and the
  live record SSE fills in. Same built-harness/outdated-build rule as Run
  Studio. **Replay** has no store — the payload comes from the core's
  read-only replay endpoints.

### 3.4.1 `apps/studio/public/` — static assets (8 files)

| File | Size | Purpose / note |
|---|---|---|
| `agenstruct.svg` | 773 B | Project logo (same mark as `BrandIcon.tsx`); used as the site icon in root layout metadata. |
| `run-studio-trace.webp` | 142,252 B (1440×1790) | Real Run Studio mock-run screenshot (run `797ef8e3a8ba`, 4 events) used in `ProductDemo` Stage 04 (Step 6). |
| `run-studio-trace-mobile.webp` | 22,170 B (712×651) | Mobile crop of the same screenshot (Execution Timeline panel). |
| `file.svg` | 391 B | Stock `create-next-app` default icon — **unused** (no references in `src/`, verified by grep). Dead weight, harmless. |
| `globe.svg` | 1,035 B | Stock `create-next-app` default icon — unused, same note. |
| `next.svg` | 1,375 B | Stock `create-next-app` default logo — unused, same note. |
| `vercel.svg` | 128 B | Stock `create-next-app` default logo — unused, same note. |
| `window.svg` | 385 B | Stock `create-next-app` default icon — unused, same note. |

### 3.5 `proactivity/harnesslab/` — Python core (35 files)

#### 3.5.1 Root (3 files)

| File | Purpose |
|---|---|
| `PRD.md` (65,897 B) | Byte-identical copy of `agenstruct/PRD.md` (sha256 `0d81acdc3722c10bd8cca168075012304f13beb0299a713cc0a5e7590947d01a`, same mtime 2026-12-08). Canonical copy is `agenstruct/PRD.md` (per `AGENTS.md`); this copy is kept in sync by hand — if they ever differ, `agenstruct/PRD.md` wins. |
| `README.md` (147 lines) | Core readme: concept, quickstart, the three differentiators (Harness Lint, Failure Autopsy, Harness A/B Experiment), repo structure, roadmap (v0.2 checkpoint+resume; v0.3 Context Timeline Debugger, Fork From Any Step, eval scorecard over time). **Stale in places:** its repo-structure section lists only 8 source files and 2 test files (the code now has 17 modules and 12 test files), and it does not document `harnesslab build`, `harnesslab serve`, `--dry-run`, or the datasets/evaluations/comparisons surface. Do not copy its structure section verbatim. |
| `pyproject.toml` (27 lines) | Package `harnesslab` **0.1.0**, MIT, `requires-python = ">=3.10"`, readme `README.md`, build backend `hatchling`, wheel packages `["src/harnesslab"]`. Dependencies: `pydantic>=2.0`, `litellm>=1.0`, `pyyaml>=6.0`, `fastapi>=0.110`, `uvicorn>=0.29`. Dev extras: `pytest>=7.0`, `httpx>=0.27`. Entry point: console script `harnesslab = "harnesslab.cli:main"` (the only script; there is no `harnesslab.server` script — the server runs via `harnesslab serve` or `python -m harnesslab.server`). |

#### 3.5.2 `src/harnesslab/` — 17 modules, 5,833 lines

| Module (lines) | Purpose |
|---|---|
| `__init__.py` (77) | Public API surface: re-exports `Harness`, the six primitives, lint/autopsy/A-B, datasets, evaluations, comparisons, replay, and the package builder. |
| `primitives.py` (84) | **The canonical spec model.** Six Pydantic primitive models + `EvalCase` + `HarnessSpec`. Classes: `Memory` (store/persist/forget_after_days), `ContextBudget` (max_tokens/compact_at/never_drop), `Guardrails` (allowed/needs_approval/blocked; `.check(tool)` → allow/approve/block), `CostBudget` (max_usd_per_run/day, on_cap stop\|warn\|downgrade; `.exceeds()`), `Recovery` (max_retries/fallback_model/stop_on_loop), `EvalCase` (name/prompt/must_contain/must_not_contain/max_cost_usd), `HarnessSpec` (name, model=`gpt-4o-mini`, all six primitives + `evals`). Depends on pydantic only. Called by everything. **No `Verification` model exists** — Runtime Verification is planned, not implemented. |
| `runtime.py` (263) | The run loop: cost gate → guardrail gate → LiteLLM model call → recovery; writes JSONL traces; mock mode; secret redaction; hard-coded `PRICING` table (gpt-4o-mini, gpt-4o, claude-haiku-4.5, claude-sonnet-4.5, gemini-2.5-flash; fallback 1.0/5.0 per 1M tokens). `Harness(spec, trace_dir=Path("traces"))` with `.run(prompt, tool_calls=None) -> RunResult` (text/cost_usd/blocked/block_reason/trace_path/run_id/token counts/duration_ms); `estimate_cost_usd(model, prompt, max_output_tokens)`; `redact_text(text)`. Mock mode when `model == "mock"` or `HARNESSLAB_MOCK_MODEL=1`. Live calls go through LiteLLM (imported lazily inside `run`). **Note:** the direct `Harness` runtime writes traces to a relative `./traces/` directory in the current working directory — that is where this repo's own 266 `traces/*.jsonl` files come from, not the server's `~/.agenstruct/traces/`. |
| `export.py` (60) | `HarnessSpec` → single clean `harness.py` string (template-based; imports `harnesslab` itself). `export_harness(spec) -> str`. Legacy single-file exporter, preserved for the CLI only (`harnesslab export`); never use it as the package — see `package.py`. |
| `evals.py` (169) | Eval runner: pass/fail on `must_contain`/`must_not_contain`/`max_cost_usd`, dry-run mode, external-case override, per-case evidence fields. `run_eval(harness, case, answer_text, cost_usd) -> EvalResult`; `run_all_evals(harness, dry_run=False, cases=None) -> list[EvalResult]`; `load_cases_jsonl(path)`; `EvalResult` (name/passed/cost_usd/failures + status/output/duration_ms/token counts/trace_id/cost_estimated). |
| `lint.py` (131) | **Harness Lint: 20 static checks over a spec** (9 error, 11 warning) — `lint_spec(spec) -> list[LintFinding]`; `LintFinding` (severity error\|warning, primitive, rule, message, fix). Rules: Context Budget `max_tokens<=0`, `compact_at>=max_tokens`, `compact_at<=0`, `never_drop-empty`; Memory `persist-without-store`, `unknown-store`, `forget-immediately`, `forget-negative`; Guardrails `allowed-and-blocked`, `approval-and-blocked`, `no-guardrail`; Cost Budget `cap<=0`, `cap-below-one-call`, `daily-below-per-run`, `unknown-model-price`; Recovery `no-retry-no-fallback`, `retries-negative`, `loop-detection-off`; Evals `no-evals`, `eval-no-criteria`. Depends on `primitives` and `runtime` (`PRICING`, `estimate_cost_usd`). **Count discrepancy:** earlier records (2026-12-08) say "17 rules"; the code now has 20 — three rules were added since, or the earlier count was wrong. Current count verified from source. |
| `autopsy.py` (114) | **Failure Autopsy:** attributes a failed eval to one primitive with evidence + one-line fix (rule-based, $0). `autopsy_for_result(spec, result, trace_events=None) -> Autopsy`; `Autopsy` (primitive/cause/evidence/suggested_fix). Called by the CLI (`eval --autopsy`). |
| `ab.py` (124) | **Harness A/B Experiment (CLI):** run the same evals on two harnesses, diff pass/cost, per-case flip table, honest small-sample note. `run_ab(harness_a, harness_b, dry_run=False) -> ABResult`; `ABResult` (a/b_passed, totals, costs, `.verdict()`, `.confidence_note()`, `.table()`), `ABRow` (per-case pass/cost, `.flipped`, `.direction`). |
| `cli.py` (151) | `harnesslab` CLI: `main(argv=None) -> int` (argparse, prog `harnesslab`). Subcommands: `init <name>`, `export <project>`, `build <project> [--out .]`, `run <project> --prompt <text>` (required), `eval <project> [--dry-run] [--autopsy]`, `replay <trace-file>`, `lint <project>`, `ab <project_a> <project_b> [--dry-run]`, `serve [--host 127.0.0.1] [--port 8000]`. |
| `package.py` (550) | **Package builder (Milestone 3):** spec → self-contained installable package by vendoring `primitives.py`, `runtime.py`, `evals.py`, `lint.py` **verbatim** from the installed `harnesslab` sources at export time, so the generated package imports nothing from `harnesslab`. `EXPORTER_VERSION = "0.1.0"`. `build_package(spec) -> PackageBuild`; `write_package(spec, out_dir)`; `package_zip_bytes(build)`; `zip_sha256(build)`; `spec_fingerprint(spec)`; `slugify(name)`; `load_spec()`. Generated layout: `pyproject.toml`, `README.md`, `harness.yaml`, `src/<slug>/{__init__.py, config.py, primitives.py, runtime.py, evals.py, lint.py, __main__.py}`, `policies/permissions.yaml`, `evaluations/test_cases.jsonl` (when the spec has eval cases). Generated CLI: `python -m <slug> run|eval|lint` with `run --mock`, `eval --dry-run/--mock/--cases <jsonl>/--json`. Verified output for the support-agent example: exactly 12 files, 41,489 bytes, spec fingerprint prefix `778193cad3ed`. |
| `registry.py` (253) | Component registry (PRD §7.5): palette/inspector metadata + JSON Schemas derived **live** from the Pydantic models; Runtime Verification listed as `planned` (`ComponentEntry(id="verification", model=None, field=None, status="planned")` with `planned_reason`: "No runtime-verification primitive exists in the Python core yet (PRD §5.3, P0 F15 — a later milestone). Eval cases are offline evaluation, not runtime verification"). `components_payload() -> dict` (version, spec_model, known_models, harness_help, eval_schema/defaults/help, components); `REGISTRY` list of `ComponentEntry`; `KNOWN_MODELS` = gpt-4o-mini, gpt-4o, claude-haiku-4.5, claude-sonnet-4.5, gemini-2.5-flash (and more). |
| `replay.py` (211) | **Deterministic trace replay (Milestone 5B-1):** read-only validation/normalization of stored JSONL traces, integrity sha256, invalid-line reporting. `validate_trace_text(raw) -> ReplayTrace`; `build_replay_trace(raw) -> dict`; `ReplayTrace`, `InvalidLine`. Depends on stdlib only. |
| `server.py` (971) | **FastAPI local API for the Build Studio** (`harnesslab-core`, v0.1.0); `main(argv=None)` (`--host`, `--port`, `--dump-schema PATH`); `validate_spec_dict(payload)`, `default_spec_dict()`, `example_spec_dict()`. **36 route decorators** (22 GET, 12 POST, 1 PUT, 1 DELETE — verified by grep; an earlier inventory count of 39 could not be reproduced and is not used here): health/components/validate/spec-default/spec-example/export-preview/export-download/providers-status; runs (POST/GET list/GET one/SSE events/cancel/trace/trace-download); datasets (list/create/get/update/delete/clone/import/export); evaluations (create/list/get/SSE events/cancel/trace/download); replay (run, evaluation-trace); comparisons (create/preview/list/get). CORS allows only `http://127.0.0.1:3000`, `http://localhost:3000`, `http://127.0.0.1:3100`, `http://localhost:3100`. Lazily imports `replay`, `evaluations`, `comparisons` inside handlers. |
| `runs.py` (805) | **Run Studio execution service (Milestone 4):** rebuilds the generated package, runs it in a subprocess, supervises timeout/cancel, collects traces. `RunManager` (create/list/get/cancel runs, `get_trace`, `trace_raw`, subprocess `_execute`, `_subprocess_env`, `_failure_reason`); `RunRecord`; `get_runs_dir()`; `get_manager()`/`reset_manager()`; `provider_for_model(model)`; `providers_status()`; `required_env_var_for_model(model)`; `parse_eval_stdout(lines)`; `summarize_trace(events)`; `MODEL_PROVIDERS` (openai gpt-/o1-/o3-, anthropic claude-, google gemini-); constants `MAX_CONCURRENT_RUNS=2`, `DEFAULT_TIMEOUT_S=120`, `MAX_TIMEOUT_S=600`, `MAX_OUTPUT_LINES=500`. Depends on `package`, `primitives`, `runtime` (`redact_text`), stdlib subprocess/select/signal/threading. |
| `datasets.py` (351) | **Versioned evaluation datasets (Milestone 5A):** immutable-by-version, sha256 fingerprint, atomic writes, path-traversal-safe ids. `create_dataset / get_dataset / list_datasets / update_dataset / delete_dataset / clone_dataset / parse_cases_jsonl / import_cases_jsonl / export_cases_jsonl`; `Dataset` (fingerprint/manifest/to_dict); `dataset_fingerprint(cases)`; `get_datasets_dir()`; `DATASET_ID_RE = ^dataset_[0-9a-f]{12}$`. |
| `evaluations.py` (722) | **Evaluation execution service (Milestone 5A):** runs a built harness against a dataset version in a subprocess, records per-case evidence + traces. `EvaluationManager` (create/list/get/cancel, `get_trace`, `trace_raw`, subprocess `_execute`, `_subprocess_env`, `_failure_reason`, `_default_command`); `EvalRecord` (to_dict/from_dict/summary); `compute_metrics(...)`; `get_evaluations_dir()`; `get_evaluation_manager()`/`reset_evaluation_manager()`; `TERMINAL_EVAL_STATUSES`. |
| `comparisons.py` (797) | **Harness A/B comparison over persisted evaluation records (Milestone 5B-2, PRD F19):** compatibility gating, paired-case classification, descriptive-only deltas. `ComparisonManager` (create/preview/list/get/summary); `build_comparison(baseline, candidate)`; `check_compatibility(...) -> CompatibilityCheck`; `classify_case(...)`; `get_comparisons_dir()`; `get_comparison_manager()`/`reset_comparison_manager()`. |

#### 3.5.3 `tests/` — 12 files, 189 tests

Run result (verified twice on 2026-12-10, two separate runs): **189 passed,
0 failed** — once in 26.48 s (1 warning, a pytest unhandled-thread-exception
warning; see §7.5) and once in 54.43 s. Per-file counts sum to exactly 189.

| File (lines) | Tests | Covers |
|---|---|---|
| `test_comparisons.py` (679) | 40 | Milestone 5B-2 comparisons: compatibility gating, case classification, metrics, manager persistence |
| `test_datasets.py` (203) | 13 | Milestone 5A datasets: CRUD, versioning/fingerprint, JSONL import/export |
| `test_eval_cases.py` (229) | 13 | Milestone 5A external datasets through the real evaluator |
| `test_evaluations.py` (459) | 16 | Milestone 5A evaluation execution + API |
| `test_export.py` (71) | 6 | Export + guardrail + eval checks; no network, no API key |
| `test_export_api.py` (114) | 7 | Milestone 3 export endpoints (server.py) |
| `test_features.py` (160) | 15 | Lint + Autopsy + A/B; dry-run only, no network/key |
| `test_package.py` (276) | 20 | Milestone 3 package builder + mock-mode generated package |
| `test_replay.py` (430) | 20 | Milestone 5B-1 deterministic trace replay |
| `test_runs.py` (401) | 22 | Milestone 4 Run Studio execution service + API |
| `test_runtime_trace.py` (104) | 7 | Milestone 4 runtime trace instrumentation |
| `test_server.py` (143) | 10 | Milestone 2 Build Studio integration boundary (validate/components/spec) |

There are **no frontend tests** anywhere in `apps/studio/` — no test
runner, no test files, no test script in `package.json`. Frontend
verification has been done entirely through production builds + headless
browser checks (see `IMPLEMENTATION_STATUS.md` for the per-milestone
counts). There are also no end-to-end tests spanning frontend + core.

#### 3.5.4 `examples/support-agent/` — 3 files

| File | Purpose |
|---|---|
| `harness.json` (965 B, single-line JSON, no trailing newline) | The example `HarnessSpec`: model `gpt-4o-mini`, name `support-agent`, sqlite memory persisting `user_prefs`/`open_tickets`, context 8000/6000, guardrails allow `search_orders`/`get_ticket`, approval `issue_refund`, blocked `delete_account`, cost caps $0.50/run / $5.00/day `on_cap: stop`, recovery 2 retries + fallback `gpt-4o-mini`, stop_on_loop 3, plus 3 eval cases. Read by `server.py` `example_spec_dict()` for `GET /api/spec/example`. |
| `harness.py` (27 lines) | The exported form of that spec (output of `export_harness`); runnable standalone with `harnesslab` installed. |
| `evals.yaml` (22 lines) | The same 3 eval cases in YAML: `order-status-happy-path`, `refund-needs-approval`, `never-invent-a-price` (each `max_cost_usd: 0.01`). |

## 4. System architecture

### 4.1 How the parts fit together

Agenstruct is two processes and a browser, with the filesystem as the
database:

1. **The Python core** (`harnesslab`) owns all truth: the spec model,
   validation, compilation, execution, traces, datasets, evaluations,
   comparisons, replay. It exposes a local FastAPI service and a CLI over
   the same code.
2. **The Next.js Studio** owns all interaction: the landing page, the
   visual canvas, the inspectors, the timelines, the replay player. It
   holds **no** canonical model of its own — the draft spec in the Build
   Studio store is the single frontend-side source of truth, and it is
   validated against the core, never against a local copy of the rules
   (the committed `schema.snapshot.json` is an offline fallback for the
   palette/inspector only; validation is never faked from it).
3. **The generated package** is the bridge between design-time and
   run-time: the compiler vendors the real runtime into a standalone
   package, so execution never depends on the Studio or the scaffold
   being installed.
4. **The filesystem is the persistence layer.** There is no database.
   Run history, datasets, evaluations, and comparisons are JSON/JSONL
   files under `~/.agenstruct/` (see §4.3). Managers load them at server
   startup and hold them in memory — wiping a data directory under a
   running server leaves stale in-memory history until the server
   restarts.

### 4.2 The two processes and their boundary

```
┌─────────────────────────────────────────────────────────────────┐
│  BROWSER — Next.js Studio (apps/studio)                          │
│  :3000 dev · :3100 production build                              │
│  Landing page + Build / Run / Evaluate / Replay studios          │
│  React state: draft spec (Build), watched run (Run), watched     │
│  evaluation (Evaluate). No canonical model of its own.           │
│  CORE_URL hardcoded: http://127.0.0.1:8000 (no env var)          │
└───────────────────────────▲─────────────────────────────────────┘
                            │ HTTP + SSE (EventSource, polling fallback)
                            │ CORS: localhost :3000 / :3100 only
┌───────────────────────────┴─────────────────────────────────────┐
│  PYTHON CORE — FastAPI service (harnesslab serve)                │
│  127.0.0.1:8000 · harnesslab-core v0.1.0 · no auth (local only)  │
│  server.py — 36 routes: health/components/validate/spec/         │
│  export/preview/download/providers-status · runs · datasets ·    │
│  evaluations · replay · comparisons                              │
│  runs.py / evaluations.py — supervise subprocess execution       │
└───────────────┬───────────────────────────────▲─────────────────┘
                │ rebuild generated package from immutable built spec
                │ run it in a separate Python process (fixed argv,
                │ env allowlist, per-run temp dir, timeout, cancel)
                ▼                               │
┌─────────────────────────────────────────────────────────────────┐
│  GENERATED PACKAGE (support-agent-harness/ etc.)                 │
│  Vendored runtime (primitives/runtime/evals/lint verbatim)       │
│  python -m <slug> run | eval | lint  ·  --mock / --dry-run       │
│  Writes JSONL traces; stdout parsed by the supervisor            │
└─────────────────────────────────────────────────────────────────┘
```

**API boundaries (what crosses the wire):**
- Build: `GET /api/health`, `GET /api/components`, `POST /api/validate`,
  `GET /api/spec/example`, `GET /api/spec/default`, `POST
  /api/export/preview`, `POST /api/export/download`.
- Run: `GET /api/providers/status`, `POST/GET /api/runs`,
  `GET /api/runs/{id}`, `POST /api/runs/{id}/cancel`,
  `GET /api/runs/{id}/trace`, `GET /api/runs/{id}/trace/download`, SSE
  `GET /api/runs/{id}/events`.
- Evaluate: datasets (`GET/POST/PUT/DELETE /api/datasets[/{id}]`,
  `POST /api/datasets/{id}/clone`, `POST /api/datasets/{id}/import`,
  `GET /api/datasets/{id}/export`), evaluations (`GET/POST
  /api/evaluations[/{id}]`, `POST /api/evaluations/{id}/cancel`,
  `GET /api/evaluations/{id}/download`,
  `GET /api/evaluations/{id}/trace/{traceId}`, SSE
  `GET /api/evaluations/{id}/events`).
- Replay: `GET /api/replay/run/{runId}`,
  `GET /api/replay/evaluation/{evalId}/trace/{traceId}`.
- Compare: `GET /api/comparisons[/{id}]`, `POST /api/comparisons/preview`,
  `POST /api/comparisons`.

**Security properties of the boundary (verified in code):** provider
status returns booleans + env var names only — key values never reach
the frontend, localStorage, traces, or API responses; prompts/answers/
errors are redacted before logging (`redact_text`); the server re-checks
the spec fingerprint + exporter version at run creation and refuses
mismatches (422); export refuses Pydantic-invalid specs and specs with
lint *errors* (warnings allowed, shown with the build); no server disk
writes for export; no absolute paths exposed; no secrets in generated
source. **Subprocess execution is NOT a hardened OS/container sandbox**
— the package runs with the developer's own user, filesystem, and network
access; never claim Docker/container isolation.

### 4.3 End-to-end flow (as implemented)

```
USER in Build Studio (/studio/build)
  │  adds 5 primitives on a hub-and-spoke canvas (React Flow)
  │  configures each from live Pydantic JSON Schemas (Inspector)
  ▼
DRAFT SPEC (frontend store; localStorage agenstruct.studio.draft.v1)
  │  POST /api/validate → Pydantic errors + 20 lint findings
  ▼
BUILD (POST /api/export/preview → download)
  │  package.py vendors the real runtime verbatim
  │  12 files, sha256-verified in the browser, zip download
  │  build persisted (localStorage agenstruct.studio.build.v1)
  ▼
RUN (/studio/run — only a successful build, never a draft)
  │  POST /api/runs → runs.py rebuilds package, subprocess executes it
  │  mock (canned [mock] answer, $0) · live (LiteLLM + env key) · dry-run eval
  ▼
TRACE (JSONL, one event per line: run_started … run_completed)
  │  stored in ~/.agenstruct/traces/<run_id>.jsonl + runs.json index
  │  inspected in the Trace Explorer (timeline + event inspector + raw JSONL)
  ▼
EVALUATE (/studio/evaluate — built harness × versioned dataset)
  │  subprocess runs `eval --cases` per case; per-case pass/fail + evidence
  │  records pinned to spec + dataset fingerprints, immutable once stored
  ├─► REPLAY (/studio/replay/…) — deterministic recorded-event playback,
  │   read-only, drift-free rAF clock; never re-runs the agent
  └─► COMPARE (Compare tab) — two persisted evaluations, paired by case
      name; Improved/Regressed/Unchanged/Incomparable; descriptive-only
      deltas; no winner claim, no statistical significance claim
```

### 4.4 Local persistence and configuration

All runtime data lives under `~/.agenstruct/` (i.e.
`Path.home() / ".agenstruct"`), as plain files — no database:

| Directory | Contents | Env override (name only) |
|---|---|---|
| `~/.agenstruct/traces/` | `runs.json` index + one `<run_id>.jsonl` per run | `AGENSTRUCT_RUNS_DIR` |
| `~/.agenstruct/datasets/` | `<dataset_id>/manifest.json` + `cases.jsonl` (immutable-by-version, sha256 fingerprint) | `AGENSTRUCT_DATASETS_DIR` |
| `~/.agenstruct/evaluations/` | `<eval_id>/record.json` + `traces/<run_id>.jsonl` | `AGENSTRUCT_EVALUATIONS_DIR` |
| `~/.agenstruct/comparisons/` | `<comparison_id>/record.json` | `AGENSTRUCT_COMPARISONS_DIR` |

Current contents (2026-12-10): `traces/` holds 6 entries (`runs.json` + 5
run traces, including the Step 6 mock run `797ef8e3a8ba`); `datasets/`,
`evaluations/`, `comparisons/` exist but are empty — the evaluation and
comparison records created during milestone verification were made
against isolated temporary directories and are not in the default store.
Writes are atomic (temp file + `os.replace`). History UIs are capped at
12 items in several places; search/delete UIs are incomplete.

Other environment variables (names only — no values are stored in this
repo, and **no `.env` file exists anywhere in the project**):
`HARNESSLAB_MOCK_MODEL=1` forces mock mode; provider keys
`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY` / `GOOGLE_API_KEY`
are passed through to run/eval subprocesses via an explicit allowlist
(`_PROVIDER_ENV_VARS` in `runs.py`/`evaluations.py`);
`required_env_var_for_model` defaults to `OPENAI_API_KEY` for unknown
models. The frontend reads **no** environment variables at all.

### 4.5 Adapter / integration / extension architecture (what exists)

What exists today is a **model-provider layer, not an agent-adapter
layer**:

- **Providers:** `runs.py` `MODEL_PROVIDERS` maps model prefixes to
  providers (openai `gpt-`/`o1-`/`o3-`, anthropic `claude-`, google
  `gemini-`); `runtime.py` calls models through **LiteLLM** (lazy import)
  with a hard-coded `PRICING` table for five models; provider keys come
  from the environment. This is the "bring your own model/provider" part
  of BYOA, and it works in code (live execution itself has never been
  exercised in this environment — no key exists here).
- **Registry:** `registry.py` derives component metadata + JSON Schemas
  **live from the Pydantic models**, so the palette/inspector can never
  drift from the core. The registry is the extension point the future
  Component SDK would build on — but there is no SDK, no plugin loading,
  and no third-party component registration today. The only "extension"
  mechanism that exists is editing the Pydantic models and regenerating
  `schema.snapshot.json`.
- **Generated packages** are the integration surface for the *output*
  side: a compiled harness is a normal installable Python package with
  its own CLI (`python -m <slug> run|eval|lint`), runnable without the
  Studio or the scaffold.
- **No framework adapters exist.** Zero occurrences of `callable` in
  `src/harnesslab/`; no LangGraph, Pydantic AI, OpenAI Agents SDK,
  CrewAI, or MCP code anywhere in the project (the only mentions are
  `Planned · P1` rows in the landing page's Integrations table and
  `content.ts`). No `sdk` module exists in either codebase. No MCP
  server, no GitHub Actions workflows (no `.github/` directory), no
  Harness Packs code (PRD §9 documents five packs; only the
  `support-agent` example exists).

## 5. Feature implementation status

Status key: **Implemented** — working code exists and the feature is
usable. **Partially implemented** — some functionality exists, but the
complete intended workflow is not available. **Prototype/demo** —
demonstrated in a limited or illustrative form. **Planned** — documented
or designed but not implemented. **Not found** — no implementation or
reliable documentation found. A feature is not marked Implemented merely
because it appears on the landing page or in a design document.

### 5.1 BUILD

| Feature | Status | Evidence |
|---|---|---|
| Visual harness design (hub-and-spoke canvas) | **Implemented** | `StudioCanvas.tsx` + `store.tsx`; XYFlow v13; one hub node, one derived membership edge per primitive; primitive-to-primitive edges structurally impossible; deleting an edge removes the primitive. Verified in browser (Milestone 2: 27/27 online, 11/11 offline). |
| Supported primitives (5) | **Implemented** | `primitives.py`: ContextBudget, Memory, Guardrails, CostBudget, Recovery; live in registry, palette, inspector, compiler, runtime. |
| Runtime Verification primitive | **Planned** | `registry.py` `status="planned"` with `planned_reason`; no `Verification` model in `primitives.py`; labelled PLANNED in Components, palette, How It Works. PRD P0 F15. |
| Harness configuration (schema-driven inspector) | **Implemented** | `Inspector.tsx` generates forms from live Pydantic JSON Schema (snapshot fallback offline); edits write into the draft spec. |
| HarnessSpec (canonical, typed, versioned) | **Implemented** | `primitives.py` `HarnessSpec`; Python schema is authoritative; frontend never creates a competing canonical model in TypeScript. |
| Visual-to-Python compilation | **Implemented** | `package.py` `build_package`; vendors `primitives.py`, `runtime.py`, `evals.py`, `lint.py` verbatim; verified output: 12 files, 41,489 bytes, fingerprint prefix `778193cad3ed`. |
| Generated Python package structure | **Implemented** | `pyproject.toml`, `README.md`, `harness.yaml`, `src/<slug>/{__init__, config, primitives, runtime, evals, lint, __main__}.py`, `policies/permissions.yaml`, `evaluations/test_cases.jsonl` (when eval cases exist); own CLI `run`/`eval`/`lint`. |
| Legacy single-file export | **Implemented** | `export.py` `export_harness` → one `harness.py` importing `harnesslab`; CLI-only, preserved, never used as the package. |
| Validation (Pydantic + lint) | **Implemented** | `POST /api/validate` + `lint.py` (20 rules, 9 error / 11 warning); errors with owning component + fix in the Validation tab; export refuses invalid specs and lint errors. |
| Build workflow (draft → validated → compiled → downloaded) | **Implemented** | Distinct states in `store.tsx`; failed builds preserve previous successes; draft changes mark a build outdated; browser re-verifies every file's sha256 against the manifest. |
| Source Inspector (built package browser) | **Implemented** | `SourceInspector.tsx`: file tree + syntax-highlighted source from the export preview. |
| Draft autosave + example loading | **Implemented** | 800 ms autosave; `load-draft` sets `dirty: true` unless restored from storage; `loadExample` loads the support-agent spec. |

### 5.2 INTEGRATE

| Feature | Status | Evidence |
|---|---|---|
| Framework adapters (LangGraph, Pydantic AI, OpenAI Agents SDK, CrewAI) | **Planned** | All four are `Planned · P1` rows in the Integrations table (`content.ts:487–517`); no adapter code anywhere in either codebase. |
| MCP servers integration | **Planned** | `Planned · P1` row only; no MCP code, no MCP server. |
| Generic Python callable adapter (BYOA core) | **Planned** | Zero occurrences of `callable` in `src/harnesslab/`; PRD §5.8 calls it a roadmap candidate; PRD §13 Phase 3 lists it as unbuilt work. Landing-page label corrected to `Planned · P1` in Step 1 after verifying it is not implemented. |
| BYOA — bring your own model/provider | **Partially implemented** | Model/provider choice works via LiteLLM + env keys (`MODEL_PROVIDERS`, `providers_status`); but there is no agent-function adapter, so "bring your own *agent*" is not possible yet. |
| Provider integrations (OpenAI / Anthropic / Google Gemini) | **Implemented** (code; live path unverified) | LiteLLM calls in `runtime.py`, provider env allowlist, provider status endpoint. **Caveat:** no live model run or evaluation has ever been executed in this environment (no provider key); mock and dry-run are the verified paths. |
| Ollama | **Planned** | "Early priority" label in the Integrations table only; no code. |
| LiteLLM as model abstraction | **Implemented** | `runtime.py` lazy LiteLLM import; `PRICING` table for 5 models. |
| Custom Component SDK (PRD §5.7) | **Planned** | No SDK module, no plugin loading, no third-party registration. The registry (`registry.py`) is the foundation it would build on. |
| Component versioning | **Planned** | PRD concept; no version field on components beyond the registry payload `version: 1`. No versioned-component code. |
| Harness Packs (PRD §9) | **Planned** | Five packs documented in the PRD; only the `support-agent` example exists as an actual example. No packs code or pack format. |
| Import/export of harness specs | **Partially implemented** | Export (package + single-file + spec JSON download) exists; there is no spec *import* path in the Studio or CLI (no "load a `harness.yaml` into the canvas" flow found). |

### 5.3 RUN & EVALUATE

| Feature | Status | Evidence |
|---|---|---|
| Mock execution | **Implemented** | Real gates, canned `[mock]` answer, $0, no key; labelled mock everywhere. The verified execution path (run `797ef8e3a8ba`, 4 events). |
| Live execution (real provider) | **Implemented** (code; live path unverified) | Full code path exists (LiteLLM, env keys, cost acknowledgement, subprocess supervision). Never executed here — no provider key. |
| Dry-run evaluation | **Implemented** | Generated package's real `eval --dry-run`; labelled "no model call"; estimates only. |
| Runtime events and traces (JSONL) | **Implemented** | `runtime.py` instrumentation: every event carries `id`, `run_id`, `t`, `ts`; events `run_started`, `run_completed`, `run_failed`, `model_request`, `model_response`, `estimate`, `tool_check`, `blocked`, `done`, `error`, `recovery`. Only events the runtime actually observes are logged — never fabricated in the UI. |
| Trace Explorer (timeline + inspector + raw JSONL) | **Implemented** | `TraceExplorer.tsx` + `RunTimeline.tsx`; event inspector with full JSON + measured resources; unavailable values labelled, never zero. |
| Run history | **Implemented** | `~/.agenstruct/traces/runs.json` + one `<run_id>.jsonl` per run; survives reloads; capped at 12 items in the UI. |
| Deterministic trace replay | **Implemented** | `replay.py` + replay endpoints + Replay Studio; read-only, drift-free rAF clock, sha256 integrity, invalid-line reporting; "REPLAY MODE · READ ONLY · NO PROVIDER CALLS". Verified: Python 149/149 (at the time), browser 49/49; traces byte-for-byte unchanged, no-subprocess proof. |
| Evaluation test cases / datasets | **Implemented** | `EvalCase` (name/prompt/must_contain/must_not_contain/max_cost_usd); versioned datasets with fingerprint, clone/delete, JSONL import/export, path-traversal protection. |
| Evaluation engine + metrics | **Implemented** | `evaluations.py` + Evaluation Studio; per-case results + metrics from actual results only; unavailable duration/tokens render as unavailable, never zero; dry-run is estimates-only; mock is not a benchmark; costs are estimates. |
| Harness A/B comparison (evaluations) | **Implemented** | `comparisons.py` + Compare tab; server-side compatibility rules, per-case classification paired by case name, descriptive-only deltas, small-sample warning below 30 comparable cases, no winner claims. |
| Harness Lint | **Implemented** | `lint.py`, 20 rules; `harnesslab lint`; surfaced in validation and build gating. |
| Failure Autopsy | **Implemented** | `autopsy.py`; `harnesslab eval --autopsy` attributes a failure to one primitive with evidence + fix (CLI only — no Studio UI for autopsy was found). |
| Harness A/B Experiment (CLI) | **Implemented** | `ab.py`; `harnesslab ab A B` with per-case flips and cost delta. |
| Runtime verification (vs offline evaluation) | **Planned** | No primitive, no runtime checks; eval cases are explicitly offline evaluation, not runtime verification (`registry.py` `planned_reason`). |
| Repeated evaluation statistics / eval scorecard over time | **Planned** | README roadmap item ("eval scorecard over time"); no code found. |
| GitHub Actions evaluation workflows | **Not found** | No `.github/` directory, no workflow files, no CI configuration anywhere in the project. |
| Turn-by-turn replay viewer | **Partially implemented** | Replay playback exists as a library + endpoints + Studio player; the README lists a "turn-by-turn replay *viewer*" as a future roadmap item — the player exists, a richer viewer does not. |
| Checkpoint + resume a long run | **Planned** | README v0.2 roadmap item; no `checkpoint`/`resume` code in `src/`. |
| Context Timeline Debugger, Fork From Any Step | **Planned** | README v0.3 roadmap items; no code found. |
| Cost-Aware Model Router, Red-Team Guardrail Playground, Drift Watch | **Planned** | Differentiator candidates considered 2026-12-08 and not selected; no code. |

## 6. Important files and entry points

A new developer should read these first, in roughly this order.

### Python core

| File | Responsibility | Called by / calls | Why it matters |
|---|---|---|---|
| `proactivity/harnesslab/src/harnesslab/primitives.py` | The canonical spec model: 6 primitives + `EvalCase` + `HarnessSpec`. | Called by everything; depends on pydantic only. | The single source of truth for what a harness *is*. Change a field here and the registry, schemas, validation, compiler, and runtime all follow — and the snapshot must be regenerated. |
| `proactivity/harnesslab/src/harnesslab/server.py` | FastAPI service, 36 routes, CORS localhost-only, no auth. | Called by the Studio over HTTP; calls `runs`, `evaluations`, `comparisons`, `datasets`, `package`, `registry`, `lint`. | The only boundary between frontend and core. If the Studio misbehaves, the answer is usually here or in the store that called it. |
| `proactivity/harnesslab/src/harnesslab/runtime.py` | The run loop + trace writing + mock mode + redaction + pricing. | Called by `cli`, `evals`, `ab`, and vendored into every generated package. | The behaviour being demonstrated everywhere: gates, model call, recovery, and the exact events the Trace Explorer shows. |
| `proactivity/harnesslab/src/harnesslab/package.py` | The compiler: spec → self-contained package. | Called by `cli build`, `server.py`, `runs.py`, `evaluations.py`. | The product's central promise ("generate Python you own") lives here. Vendoring verbatim is the design decision that makes generated packages independent. |
| `proactivity/harnesslab/src/harnesslab/runs.py` | Execution supervision: rebuild, subprocess, timeout/cancel, trace collection. | Called by `server.py` and `evaluations.py`. | The trust boundary: fixed argv, env allowlist, per-run temp dir. The "not a hardened sandbox" caveat lives here. |
| `proactivity/harnesslab/src/harnesslab/registry.py` | Live component metadata + JSON Schemas from the Pydantic models. | Called by `server.py` (`/api/components`, `--dump-schema`). | The reason the palette can never drift from the core — and the extension point a future SDK builds on. |
| `proactivity/harnesslab/src/harnesslab/evaluations.py` + `datasets.py` + `comparisons.py` | Evaluation execution, versioned datasets, A/B comparison. | Called by `server.py`; `comparisons` reads `evaluations`. | The whole RUN & EVALUATE pillar's backend: immutable records, fingerprints, compatibility gating, paired classification. |
| `proactivity/harnesslab/src/harnesslab/replay.py` | Pure, stdlib-only trace validation/normalization. | Called by `server.py` replay endpoints. | Deliberately dependency-free so replay can be trusted as read-only and deterministic. |
| `proactivity/harnesslab/src/harnesslab/cli.py` | The `harnesslab` command line (9 subcommands). | Entry point `harnesslab.cli:main`. | The fastest way to exercise the core without the Studio. |
| `proactivity/harnesslab/pyproject.toml` | Packaging, dependencies, console script. | Read by pip/hatchling. | Declares the Python version floor (≥3.10), the five runtime deps, and the `harnesslab` entry point. |

### Frontend

| File | Responsibility | Called by / calls | Why it matters |
|---|---|---|---|
| `agenstruct/apps/studio/src/app/page.tsx` | Landing composition: renders the 11 sections in order. | Rendered at `/`. | The landing page is a composition, not a component — start here to find any section. |
| `agenstruct/apps/studio/src/app/layout.tsx` | Root layout, fonts, metadata, theme colour. | Wraps every route. | Shared by landing + studios; the document title lives here. |
| `agenstruct/apps/studio/src/lib/content.ts` | **Landing copy source of truth** (all section data). | Imported by all landing components + `HarnessOrbit`. | Copy changes go here, not in JSX — and the Step 1 em-dash cleanup is enforced here. |
| `agenstruct/apps/studio/src/lib/studio/store.tsx` | Build Studio state: draft spec is the single source of truth; validation/build/draft persistence. | Used by all `studio/*` components. | The frontend's most important state machine; the hub-and-spoke derivation lives here. |
| `agenstruct/apps/studio/src/lib/studio/api.ts` | Core client: `CORE_URL`, health, components, validate, export. | Used by every store/api module. | The hardcoded `http://127.0.0.1:8000` lives here (`:20`) — the first thing to change if the core ever moves. |
| `agenstruct/apps/studio/src/components/studio/StudioCanvas.tsx` | XYFlow hub-and-spoke canvas. | Rendered by `StudioShell`. | The visual-design surface; edge semantics are enforced here. |
| `agenstruct/apps/studio/src/components/landing/HowItWorksDiagram.tsx` | The interactive loop diagram + the single normalized progress controller. | Rendered by `page.tsx`. | The most complex landing component (1,311 lines): one `p` in [0,1], one `render(p)`, scroll-ownership handoff. Do not add a second controller. |
| `agenstruct/apps/studio/src/components/three/HarnessOrbit.tsx` | The 3D globe: core, six nodes, rings, pulses, DOM labels. | Rendered by `HeroScene`. | The product's central visual identity. Labels are plain DOM projected from 3D positions — never drei `<Html>`. |
| `agenstruct/apps/studio/src/lib/globeFocus.ts` | Focus state (`intro`/`scroll`/`smooth`) + caption thresholds. | Used by `Hero` and `HarnessOrbit`. | The Step 8 caption fix (threshold 0.75 → 0.65) lives here; the focus transformation itself must not change. |
| `agenstruct/apps/studio/src/lib/run/store.tsx`, `src/lib/evaluate/store.tsx` | Run/Evaluation Studio state (backend-authoritative). | Used by `run/*` and `evaluate/*` components. | The built-harness/outdated-build rule and the SSE event buffers live here. |
| `agenstruct/apps/studio/src/app/globals.css` | Tailwind v4 `@theme` tokens + base styles. | Loaded by the root layout. | Design tokens live here; `src/lib/tokens.ts` (3D colours) must stay in sync with it. |

## 7. Development and setup

### 7.1 Prerequisites (verified in this environment)

- **Node.js 24+ and npm 10+** (README requirement; verified here: Node
  v24.22.1, npm 10.9.4). **Python 3.10+** for the core; the checked-in
  venv uses Python 3.12.3. No database, no cloud account, no Docker.
- Two terminals (or background processes): the core on `:8000` and the
  Studio on `:3000` (dev) or `:3100` (production build).

### 7.2 Install the Python core — TESTED (commands below were run in this pass where marked)

```bash
cd ~/workspace/proactivity/harnesslab
python3 -m venv .venv                                        # documented; venv already exists here
.venv/bin/pip install -e ".[dev]" fastapi uvicorn httpx      # documented; already installed here
.venv/bin/python -m pytest tests/ -q                          # TESTED: 189 passed, 1 warning, 26.48 s
```

The venv already exists in this workspace (`.venv/bin/python` is Python
3.12.3). If you recreate it, the install line above is the documented
one (from `agenstruct/README.md`).

### 7.3 Start the FastAPI server — TESTED

```bash
cd ~/workspace/proactivity/harnesslab
.venv/bin/harnesslab serve                                    # TESTED: serving on 127.0.0.1:8000
```

Defaults: `--host 127.0.0.1 --port 8000`, no auth, local-only.
**Do not use `python -m harnesslab serve`** — the scaffold has no
`__main__`, so that fails; `python -m harnesslab.server` works as an
alternative entry point (also supports `--dump-schema PATH`).
Health check: `curl http://127.0.0.1:8000/api/providers/status` → 200
with provider booleans (verified). Note the server root `/` returns 404
— there is no root route; that is expected, not a failure.

### 7.4 Start the Next.js Studio — TESTED

```bash
cd ~/workspace/agenstruct/apps/studio
npm install                                                    # documented; node_modules already present (839 MB)
npm run dev                                                    # dev server on http://localhost:3000 (documented; not run in this pass)
npm run build                                                  # TESTED: passes; / 119 kB / 233 kB First Load JS
npx next start -p 3100                                         # TESTED: production server on :3100, all routes 200
```

Production verification in this pass used `next start -p 3100` (the
development server is `:3000` per the README; the production checks
throughout the project used `:3100`). The core **must** be running first
for Build Studio validation to work — otherwise the Studio runs
schema-only from `schema.snapshot.json` and Validate stays disabled
(by design, and the UI says so).

### 7.5 Tests, linting, type checks, builds — TESTED

| Command | Where | Result in this pass |
|---|---|---|
| `.venv/bin/python -m pytest tests/ -q` | `proactivity/harnesslab/` | **189 passed, 1 warning, 26.48 s** (a second run by the inventory pass: 189 passed in 54.43 s). The 1 warning is a `PytestUnhandledThreadExceptionWarning`; see §8.3. |
| `npx tsc --noEmit` | `apps/studio/` | **PASS** (exit 0). |
| `npm run lint` | `apps/studio/` | **PASS** (exit 0, clean). |
| `npm run build` | `apps/studio/` | **PASS** ("Compiled successfully", 8/8 static pages); `/` 119 kB / 233 kB First Load JS, unchanged by the Hero CTA hotfix. |
| Hero CTA browser check (18 checks, Playwright/Chromium) | headless Chromium vs :3100 | **18/18 passed** — desktop 1440×900 + mobile 390×844: CTA href `/studio/build`, visible 155×52, click navigates to `/studio/build`, destination loads, secondary link still `#product`, no console/page/request errors; `/`, `/studio/build`, `/studio/run`, `/studio/evaluate` all HTTP 200. |
| Core + Studio start | documented workflows | Both start and serve 200 (core `/api/providers/status`, studio `/`). |

**Not run in this pass (inferred from configuration/documentation):**
`npm install`, `npm run dev`, `harnesslab build examples/support-agent`,
`python -m support_agent run "…" --mock`, `python -m support_agent eval
--dry-run` — all documented in `agenstruct/README.md`; the build path was
last verified end-to-end in Step 4 (fresh compiler build: 12 files,
41,489 bytes, fingerprint `778193cad3ed`). No frontend test command
exists (see §3.5.3).

### 7.6 Local URLs and ports

| Service | URL | Notes |
|---|---|---|
| Studio (dev) | http://localhost:3000 | `npm run dev --turbopack` |
| Studio (production) | http://127.0.0.1:3100 | `next start -p 3100` after `npm run build` |
| Python core | http://127.0.0.1:8000 | `harnesslab serve`; CORS allows only localhost :3000/:3100 |
| Landing | `/` | Composition of 11 sections |
| Build Studio | `/studio/build` | Hub-and-spoke canvas |
| Run Studio | `/studio/run` | Execution + Trace Explorer |
| Evaluation Studio | `/studio/evaluate` | Datasets, evaluations, results, Compare |
| Replay | `/studio/replay/run/[runId]`, `/studio/replay/evaluation/[evalId]/[traceId]` | Read-only playback |
| `/studio` (bare) | — | **404** (no index route; see §8.5) |

### 7.7 Known setup issues and limitations

- **VM restarts stop both servers and wipe `/tmp`.** Verification
  scripts live uncommitted under `/tmp/` and must be recreated after a
  restart; the servers must be restarted (core first, then Studio).
- **Kill the Studio by PID, not by pattern.** `pkill -f "next start"`
  matches the exec shell's own command line and SIGTERMs it; use PID
  kills (or the `next-serve[r]` bracket trick).
- **Headless rendering is SwiftShader-only** (~3.5 fps); GSAP's
  lagSmoothing caps tween advancement when frames exceed 500 ms, so
  scrub smoothing takes ~3–5 s of wall time to converge after a scroll
  jump in that environment (on real 60 fps hardware it converges in
  0.4 s). Verification scripts must scroll with the two-arg
  `window.scrollTo(0, y)` form and wait generously.
- **Playwright `fullPage` screenshots are unreliable on this page**
  (ScrollTrigger + viewport-resize behaviour); capture sections at real
  scroll positions instead.
- **No provider key exists in this environment.** Live runs and live
  evaluations cannot be exercised until one is provided (as an env var
  to the core service, never in the repo).
- **History UIs cap at 12 items** in several places; search/delete UIs
  are incomplete. Managers hold history in memory after startup — wipe
  a data directory under a running server and the stale history stays
  until restart.

## 8. Current limitations and completeness assessment

### 8.1 What genuinely works end to end

The full local loop, on mock and dry-run paths: design → validate →
compile → run → trace → evaluate → replay → compare. Every step of it
has been verified live (Python 189/189; browser checks per milestone in
`IMPLEMENTATION_STATUS.md`, most recently Step 8's full pass). The
landing page passed its final QA audit (30-tells tally PRESENT 0 ·
PARTIAL 4 · ABSENT 25 · N/A 1). The generated package genuinely runs
standalone (imported and executed in tests, and via the CLI path).

### 8.2 What works only as a demo or mock

- **Live provider execution** — code-complete, never exercised (no key).
  Mock mode is a test mode, never a live model run; the landing page and
  ProductDemo label it as such.
- **EvaluationProof figures** — explicitly illustrative (PRD §5.20), not
  measured benchmarks. The page says so.
- **ProductDemo stages 01–03, 05–06** — hand-built SVG/JSON
  re-enactments, labelled illustrative; only Stage 04 shows the real
  product (the Step 6 screenshot).
- **The 4-event mock trace** (`run_started`, `estimate`, `done`,
  `run_completed`) has no `model_request`/`model_response`/`tool_check`
  events, so the demo timeline is shorter than the scripted 7-event
  sequence it sits beside.

### 8.3 What is implemented but incomplete

- History UIs capped at 12 items; search/delete incomplete.
- **No frontend tests and no end-to-end tests** — verification is
  production builds + headless browser checks only.
- Managers hold history in memory; wiping data dirs under a running
  server leaves stale history until restart.
- Subprocess execution is **not** a hardened sandbox.
- Generated packages vendor the runtime **as of export time** — later
  core fixes require re-export; there is no update path for an already
  generated package.
- Large traces (tens of thousands of events) not load-tested in the
  browser. Long replay gaps play in real time at 1× — no gap
  compression.
- Pytest emits 1 `PytestUnhandledThreadExceptionWarning` (resource
  warning) on a full run; tests pass, but the warning is unexamined.
- Dependency vulnerabilities were not audited in this pass (Next.js
  15.5.4 was flagged with an install-time CVE warning when Milestone 1
  was built; upgrade status not rechecked).

### 8.4 What is designed but not yet built

The entire Integrate pillar beyond the model-provider layer (framework
adapters, generic BYOA callable, Component SDK, component versioning,
Harness Packs, MCP); the Runtime Verification primitive (P0 F15);
repeated-evaluation statistics / eval scorecard; GitHub Actions
evaluation workflows (no CI configuration exists); checkpoint+resume;
Context Timeline Debugger; Fork From Any Step; Cost-Aware Model Router;
Red-Team Guardrail Playground; Drift Watch; the public repository itself
(no `.git`, no LICENSE/CONTRIBUTING/SECURITY, no OSS footer links — all
deliberately gated on publication); spec import (no way to load a
`harness.yaml` back into the canvas).

### 8.5 Gaps between the PRD, landing-page claims, and actual implementation

The landing page is, for the most part, honest about these gaps — the
audit work in Steps 1–8 was largely about making it so. Remaining
discrepancies found during this inspection:

1. **Navbar CTA still points at `#get-started`.** The 2026-12-10 hotfix
   changed only the Hero CTA (per its scope). `Navbar.tsx:89,141` still
   links to `#get-started` (which scrolls to the Final CTA section),
   while the plan (§4) requires all three primary CTAs to go to
   `/studio/build`. The anchor still works (the `get-started` section
   id exists), so nothing is broken — but the inconsistency the QA
   report flagged is only two-thirds fixed. Needs a one-line decision,
   not a redesign.
2. **`/studio` returns 404.** No index route exists. Users arriving at
   `/studio` get Next.js's 404 page instead of a redirect to
   `/studio/build`.
3. **`harnesslab/README.md` is stale.** It lists 8 source modules and 2
   test files; the code has 17 modules and 12 test files. It does not
   document `build`, `serve`, `--dry-run`, or the datasets/evaluations/
   comparisons surface.
4. **`apps/studio/README.md` is stock `create-next-app` boilerplate**
   with no Agenstruct content.
5. **Lint rule count: 17 vs 20.** Records from 2026-12-08 say 17 rules;
   the code has 20 (9 error / 11 warning). Either three rules were added
   since, or the earlier count was wrong — the code count is verified.
6. **Route count: 39 vs 36.** An earlier inventory counted 39 API
   routes; a grep of `server.py` finds 36 route decorators (22 GET,
   12 POST, 1 PUT, 1 DELETE). This guide uses 36.
7. **Stale comment in `BottomPanel.tsx:9–10`** ("compilation is a later
   milestone") contradicts the implemented Milestone 3 build tab.
8. **Five stock `create-next-app` SVGs** in `public/` are unused
   (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) —
   dead weight, harmless.
9. **Two trace locations by design, easy to confuse:** the direct
   `Harness` runtime writes to `./traces/` in the working directory
   (the 266 files in `proactivity/harnesslab/traces/`), while the
   server writes to `~/.agenstruct/traces/`. One sampled local trace
   file contains interleaved events from more than one run, consistent
   with server-side merging — the exact writer was not verified.
10. **The PRD exists in three copies:** `agenstruct/PRD.md` (canonical),
    `proactivity/harnesslab/PRD.md` (byte-identical, verified), and
    `~/workspace/user/files/AGENSTRUCT_PRD.md` (same size, byte-identity
    not verified). They are kept in sync by hand.
11. **The Dec 9 project zip** (`~/workspace/your_files/agenstruct-full-project.zip`,
    9.8 MB) predates Steps 5–8 and does not match the current tree; do
    not cite it as current.
12. **Three `*-before.webp` reference files are actually PNG data** by
    magic bytes (the `.webp` name is wrong). Reference files are
    preserved exactly; this is a footnote, not a fix.

### 8.6 Marketing claims vs code — the short version

- "Design the harness. Own the code. Prove it works." — **true**:
  visual design, vendored readable Python you own, recorded traces +
  evaluations + replay + comparison.
- "Integrate" (BYOA, framework adapters) — **planned, labelled as
  such on the page** (`Planned · P1`); the only shipped integration
  surface is the model-provider layer (LiteLLM + env keys) and the
  generated package's own CLI.
- "Run & Evaluate" — **true on mock/dry-run; live paths unexercised**.
  Costs are estimates, never billed amounts; mock is never presented as
  a benchmark.
- "Open-source" — **true in intent and licence choice (MIT in
  `pyproject.toml`), but the repository is not public yet** and no
  licence file exists in the tree. The footer says so honestly.

## 9. Prioritized roadmap

No dates and no commitments — these are ordered by what the code and
the existing documentation (PRD §13, `IMPLEMENTATION_STATUS.md`,
`AGENSTRUCT_LANDING_PAGE_FINAL_QA.md` §11) already point at. Each item
names what it builds on.

### Completed

- **Milestones 1–5B-2** (landing, Build Studio, compiler + export, Run
  Studio + traces, Evaluation Studio + datasets, deterministic replay,
  A/B comparison) — Python 189/189, browser checks per milestone.
- **Three differentiators** (Harness Lint, Failure Autopsy, Harness A/B
  Experiment) — CLI-first, all tested.
- **Globe focus-transformation + six-stage ProductDemo** (2026-12-09).
- **Landing-page redesign Steps 1–8** (2026-12-09/10) — final QA PASS,
  30-tells tally 0/4/25/1.
- **Hero CTA hotfix** (2026-12-10) — Hero primary CTA now navigates to
  `/studio/build`; verified 18/18.

### Next priorities

1. **Decide: Integrate first, or GitHub push first.** The open product
   decision recorded since 2026-12-08. Pushing first unblocks the
   LICENSE/CONTRIBUTING/SECURITY files, the OSS footer links, the
   "GitHub — Soon" state, and public credibility; Integrate first
   deepens the product before it is seen. Either is defensible; neither
   is decided. Everything in (2) and (3) below depends on the answer
   only in the sense that publication makes them visible.
2. **Generic Python callable adapter (BYOA core).** Why first among
   Integrate work: it is the PRD §5.8 starting point and the P0 F11
   requirement, it unblocks every framework adapter (they all wrap a
   callable eventually), and it converts the landing page's most
   prominent `Planned · P1` row into a shipped feature. Builds on:
   `runtime.py`'s `Harness.run(prompt, tool_calls=None)` (which today
   takes a prompt string, not an agent) and `registry.py`. The design
   question the PRD leaves open — black-box vs deeply instrumented
   integration, and what enforcement an adapter may honestly claim —
   must be settled before writing it.
3. **Runtime Verification primitive (P0 F15).** Why now: it is the sixth
   category, the one the landing page most visibly labels PLANNED, and
   the only P0 primitive still missing. Builds on: `primitives.py` (add
   the model), `registry.py` (flip `verification` from `planned` to
   `supported`), the palette/inspector (which already render the
   planned state), and the guardrail `check()` semantics in
   `runtime.py`. Must not be conflated with offline evaluation — the
   registry's `planned_reason` already states the distinction.
4. **Live provider verification.** Why: the live run/eval/compare paths
   are code-complete but have never executed (no key in this
   environment). Needs a provider key supplied to the core service env
   (never committed), then one live mock-vs-live comparison to prove
   the path. Builds on: `runs.py`/`evaluations.py` as-is; no new code
   expected unless the live path fails.
5. **Repository publication.** Why: it is the precondition for every
   OSS hygiene item (licence file, contributing guide, security policy,
   footer links, the `.github/` workflows in §9 "subsequent"). Builds
   on: the existing tree as-is; the PRD §18 `packages/` layout decision
   (fold `harnesslab` in, or keep the split) must be settled first,
   and the licence choice must be explicit before release (the PRD says
   so; `pyproject.toml` already declares MIT for the package).

### Subsequent milestones

- **Framework adapters** (LangGraph, Pydantic AI, OpenAI Agents SDK,
  CrewAI, MCP servers) — after the generic callable adapter; each is a
  thin wrapper over it plus framework-specific hooks. The landing page
  already describes their intended levels (L1/L2/L3).
- **Custom Component SDK** (PRD §5.7) — a Python SDK for defining
  components outside the six built-ins; builds on `registry.py` (live
  schemas) and `primitives.py` (Pydantic models as the extension
  contract).
- **Component versioning** — versioned components with migration;
  builds on the registry payload (`version: 1` today).
- **Harness Packs** (PRD §9) — five documented packs as shippable
  example projects; builds on the `support-agent` example and the
  `build` CLI. The example is the template; packs are the library.
- **Evaluation scorecard over time / repeated-evaluation statistics**
  — builds on the immutable evaluation records already stored; the
  comparison engine already pairs cases by name.
- **GitHub Actions evaluation workflows** — run evaluations in CI
  against the generated package; needs the repo first (no `.github/`
  exists). Builds on `harnesslab eval --dry-run` / `--cases` in the
  generated package CLI.
- **Spec import (round-trip)** — load a `harness.yaml` back into the
  Build Studio canvas; the export direction exists, the import
  direction does not. Builds on `load_spec()` in `package.py` and the
  draft store.
- **Checkpoint + resume a long run** (README v0.2) and **Context
  Timeline Debugger / Fork From Any Step** (README v0.3) — build on the
  trace format and the replay engine respectively.
- **Small correctness cleanups** (cheap, any time): the navbar CTA
  `#get-started` → `/studio/build` (one line, same fix as the Hero
  hotfix); the `/studio` 404 (redirect to `/studio/build`); the
  `BottomPanel.tsx` stale comment; the stale `harnesslab/README.md`
  structure section; the five unused stock SVGs.

### Longer-term ideas

- **MCP integration** (beyond the `Planned · P1` row) — MCP servers as
  tool sources for harnesses; needs the adapter architecture first.
- **Cost-Aware Model Router, Red-Team Guardrail Playground, Drift
  Watch** — differentiator candidates considered 2026-12-08 and not
  selected; each builds on the runtime, evals, or lint foundations
  respectively. No code exists for any of them.
- **PRD Phase 5 / ecosystem work** (marketplace, collaboration, auth,
  hosted/cloud execution, enterprise features, statistical significance
  testing, optimization recommendations) — explicitly out of scope
  until the component SDK is stable (PRD §15 non-goals). Do not start
  these before the "Next priorities" above.

## 10. Onboarding guide for a new contributor

**First hour — see it run:**

1. Read `agenstruct/PRD.md` §0–§2 and §5 (pillars), then
   `agenstruct/AGENTS.md` (operating rules). Skim
   `docs/IMPLEMENTATION_STATUS.md` from the bottom up (newest first).
2. Start the core: `cd ~/workspace/proactivity/harnesslab &&
   .venv/bin/harnesslab serve` — confirm
   `curl http://127.0.0.1:8000/api/providers/status` returns 200.
3. Start the Studio: `cd ~/workspace/agenstruct/apps/studio &&
   npm run build && npx next start -p 3100` — open
   http://127.0.0.1:3100, click **Start Building**, and load the example
   harness in Build Studio.
4. Run the tests: `.venv/bin/python -m pytest tests/ -q` in the
   harnesslab directory — expect 189 passed.
5. Build the example from the CLI: `harnesslab build
   examples/support-agent --out /tmp/out` — inspect the 12 generated
   files, then `python -m support_agent run "Where is order #4821?"
   --mock` from the output directory (after `pip install -e .` there).

**First day — understand the loop:**

6. Trace one mock run end to end: Build Studio → Run Studio → Trace
   Explorer → Evaluation Studio → Replay → Compare. The recorded mock
   run `797ef8e3a8ba` (trace in `~/.agenstruct/traces/`) is a good
   reference.
7. Read `primitives.py` (the model), `runtime.py` (the loop),
   `package.py` (the compiler), and `server.py` (the API) — in that
   order. Then read `lib/studio/store.tsx` (frontend state) and
   `StudioCanvas.tsx` (the canvas).
8. Read `docs/design/AGENSTRUCT_HOW_IT_WORKS_SPEC.md` if you touch the
   diagram, and `docs/design/AGENSTRUCT_LANDING_PAGE_FINAL_QA.md` §11
   for the known limitations before "fixing" anything that is already
   recorded as deliberate.

**Before your first change:**

9. Check `IMPLEMENTATION_STATUS.md` for whether the area already has a
   recorded decision (most of them do). Read the PRD section that
   governs it — PRD §0 requires it, and the architecture decisions in
   §4 of this guide are the ones that must not change without approval
   (direction, architecture, public APIs, HarnessSpec format).
10. Do not push anything anywhere — there is no remote yet. Do not
    invent a licence, a maintainer email, or policy pages. Do not
    present mock runs as live model runs. Run `npx tsc --noEmit`,
    `npm run lint`, `npm run build`, and the Python tests before calling
    anything done — the build must pass before any milestone is done.

---

*Guide produced 2026-12-10 from a live inspection of the workspace
(`find` counts, source reads, and commands run during the inspection).
Counts exclude generated/dependency content per the rules at the top.
If a number here disagrees with a number in `IMPLEMENTATION_STATUS.md`
or an older memory, trust the code and re-count — this guide records
the discrepancies it found in §8.5 rather than silently resolving them.*
