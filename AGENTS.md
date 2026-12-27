# AGENTS.md — Agenstruct

Agent instructions for this repository. Read `PRD.md` in full before
implementing anything; this file is the short operating summary, not a
replacement for the PRD.

## Product identity

- **Name:** Agenstruct (working name — pending brand clearance, PRD §2.1).
- **Tagline:** Design the harness. Own the code. Prove it works.
- **What it is:** An open-source, local-first visual IDE for building,
  integrating, running and evaluating AI agent harnesses.
- **Three pillars (use these exact names):** BUILD / INTEGRATE /
  RUN & EVALUATE.
- **Six harness categories:** Context Engineering, Memory Management,
  Tool Governance, Resource Governance, Reliability & Recovery,
  Runtime Verification.
- **Audience first:** AI engineers, independent developers, students.
  Researchers and teams later.
- **Source of truth:** `PRD.md` (v1.0, 2026-12-08, 1,569 lines).
  Section 0 ("Instructions for AI Coding Agents") governs every
  implementation task: read the PRD, inspect existing code, write
  tests, never change product direction / architecture / public APIs /
  HarnessSpec format without approval.

## What Agenstruct is NOT

Not a generic no-code workflow builder, chatbot platform, hosted
runtime, Langfuse clone, or enterprise observability platform.
No fabricated benchmarks, simulated traces, or mock features
presented as working functionality. Evaluation figures are
illustrative only unless measured (PRD §0.3, §5.20).

## Frontend visual guidelines

- **North star:** `docs/reference/visual-reference.png` (received
  2026-12-08 17:42 IST) — Globynk composition: dark midnight-blue
  cinematic page, large bold centred headline, small centred
  supporting text, single baby-pink pill CTA, luminous aqua
  globe/network sphere with pink-labelled nodes, two floating
  translucent info cards overlapping a rounded midnight panel.
  Translate the composition to Agenstruct; never copy Globynk
  content, never use a photo of hands.
- **Hero composition:** split 100svh layout — editorial display type
  on the left (~40%), the real 3D "harness machine" on the right
  (~60%, full height), visible immediately at 1440×900. The machine
  is the visual anchor: luminous agent core, six labelled harness
  nodes, orbit rings, energy pulses travelling the spokes. No
  floating cards. The globe carries a **focus transformation**: it
  starts as scattered, disconnected signals and resolves into the
  organised network — an intro tween to 0.7 on load (the glasses
  beat: the hero visual gains focus, like Ratel's badger gaining its
  goggles), completed to 1.0 by a scroll scrub as the hero exits; a
  small caption under the scene narrates the state. Reduced motion
  renders the organised final state immediately.
- **Colour tokens (exact):** Aqua Jade `#74FFED` (primary accent),
  Midnight Abyss `#171F44` (dominant environment), Baby Pink
  `#FF81D1` (CTAs / selective highlights only), Deep Background
  `#0B1020`, Primary Text `#F4F7FF`. Balance, not neon soup. No
  excessive gradients or neon outlines. No generic SaaS landing
  page, no repetitive glassmorphism cards, no stock illustration.
- **Typography:** Space Grotesk Variable (display) + Inter Variable
  (body), self-hosted via `@fontsource-variable/*` (bundled woff2,
  no runtime fetch, builds work offline). Mono is the system stack.
  Large bold display hero type, generous spacing, strong hierarchy.
- **Motion:** GSAP + ScrollTrigger for scroll choreography (hero
  entrance, globe focus transformation, How It Works progress, demo
  trace rail and stage tracker); Framer Motion for small UI
  interactions. `prefers-reduced-motion` renders final states and
  the organised globe.

## Technology decisions

- **Frontend:** Next.js 15.5.4 (App Router, Turbopack) + React 19 +
  TypeScript, in `apps/studio/` (PRD §18). Tailwind CSS v4
  (CSS-first `@theme` tokens in `src/app/globals.css`).
- **Build Studio (`/studio/build`, Milestone 2):** React Flow /
  XYFlow v13 (`@xyflow/react` ^13.0.3). **Hub-and-spoke graph
  semantics (PRD §17.2, resolved):** primitives are singleton fields
  of one HarnessSpec — one hub node (the harness) with one derived
  membership edge per primitive; no primitive-to-primitive edges.
  Primitives have no target handles, so an invalid edge is
  structurally impossible. Deleting a membership edge removes that
  primitive. The draft spec is the single source of truth
  (`src/lib/studio/store.tsx`); nodes, edges, inspector and Spec
  panel are derived from it.
- **Python core service (Milestone 2):** the studio validates
  against the real core over local HTTP — `harnesslab serve`
  (127.0.0.1:8000) in `~/workspace/proactivity/harnesslab/`
  (`server.py` + `registry.py`). Schemas come from the live Pydantic
  models; the committed `schema.snapshot.json` is only the offline
  fallback for palette/inspector — validation is NEVER faked from
  it. When the core is down, Validate is disabled and the UI says so.
  Regenerate the snapshot after any model change:
  `.venv/bin/python -m harnesslab.server --dump-schema
  ../../agenstruct/apps/studio/src/lib/studio/schema.snapshot.json`
  (run from the scaffold dir). Scaffold venv:
  `~/workspace/proactivity/harnesslab/.venv`.
- **React Flow v13 notes:** `onNodesChange`/`onEdgesChange` receive
  `NodeChangeset`/`EdgeChangeset` — call `.toArray()`, they are not
  arrays. No `colorMode` prop in v13 — set
  `style={{ colorScheme: "dark" }}` on the canvas wrapper instead.
  Selection changes arrive batched (deselect + select); resolve
  them in the reducer (`select-changes`), never one by one, or the
  deselect clobbers the new selection.
- **Build / Export (Milestone 3):** the studio's Build button calls
  `POST /api/export/preview` (manifest + sources) and `POST
  /api/export/download` (zip) on the core. The package builder is
  `src/harnesslab/package.py` (`build_package` / `package_zip_bytes`
  / `write_package`, `harnesslab build <project>`). **The generated
  package vendors the real runtime** — `primitives.py`, `runtime.py`,
  `evals.py`, `lint.py` copied verbatim from the installed
  `harnesslab` sources at export time — so it imports nothing from
  `harnesslab` and runs without the frontend or scaffold. The legacy
  `export_harness` (single `harness.py`, `from harnesslab import
  ...`) is preserved for the CLI only; never use it as the package.
  Export refuses Pydantic-invalid specs and specs with lint *errors*
  (warnings allowed, shown with the build). Preview returns HTTP 200
  with `valid:false` on refusal; download returns 422. The preview
  payload nests the manifest under `manifest` — do not spread it flat
  again (broke every build once). CORS must expose
  `Content-Disposition` + `X-Export-*`, or the browser hides the
  download filename. Build states in `store.tsx`: draft / validated /
  compiled / downloaded are distinct; the browser re-verifies every
  file's sha256 against the manifest before success; downloads post
  the *built* spec; a failed build never replaces a previous success.
- **Run Studio / execution (Milestone 4):** `/studio/run` executes
  a *successfully built* harness, never a draft. The studio never
  executes a harness inside the FastAPI server process:
  `src/harnesslab/runs.py` rebuilds the generated package from the
  immutable built spec and runs it as a subprocess
  (`python -m <pkg> run|eval`) with a fixed argv, an env allowlist
  and a per-run temp dir; the server only supervises (timeout,
  cancellation, output capture, exit code, trace collection). The
  server re-checks the spec fingerprint + exporter version at run
  creation and refuses mismatches (422). A successful build is
  persisted in the browser (`agenstruct.studio.build.v1`, with
  `builtDraft`); the Run Studio compares `builtDraft` with the
  current draft to decide outdated-ness. **Subprocess execution is
  NOT a hardened sandbox** — it runs with the developer's own user,
  filesystem and network access; never claim Docker/container
  isolation. Provider status (`GET /api/providers/status`) returns
  booleans + env var names only; key values never reach the
  frontend, localStorage, traces or API responses, and prompts /
  answers / errors are redacted before logging (`redact_text`).
  Traces and run records live in `~/.agenstruct/traces/`
  (`runs.json` index + one `<run_id>.jsonl` per run, no database);
  the runs dir is recreated if deleted under a running server.
  Trace schema (runtime.py): every event carries `id`, `run_id`,
  `t` (unix) and `ts` (ISO), plus `run_started` / `run_completed` /
  `run_failed` / `model_request` / `model_response` (with real token
  counts). Blocked runs return their `trace_path` (previously
  None). Only events the runtime actually observes are logged —
  never fabricate timeline events in the UI. Live updates are SSE
  (`GET /api/runs/{run_id}/events`) with polling fallback.
- **Draft autosave (Milestone 4 fix):** `load-draft` sets
  `dirty: true` unless it restores from storage (`fromStorage`).
  Loading the example or a new harness therefore autosaves 800 ms
  later; without this, leaving `/studio/build` and coming back
  silently dropped the loaded draft.
- **Mock mode (Milestone 3):** `model == "mock"` or
  `HARNESSLAB_MOCK_MODEL=1` runs the real gates with a canned `[mock]`
  answer, $0, no key. A test mode only — never describe it as a live
  model run.
- **Canvas node positions (Milestone 3 fix):** a node without a stored
  position falls back to its fixed `PRIMITIVE_SLOTS` slot, never
  (0,0) — loading the example once stacked all five primitives and
  only the topmost was clickable.
- **Animation:** GSAP + ScrollTrigger for scroll choreography;
  Framer Motion for small UI interactions. **3D:** Three.js + React
  Three Fiber v9 + drei, lazy-loaded (`next/dynamic`, `ssr: false`),
  with a CSS/SVG 2D fallback when WebGL fails. The globe's
  focus-transformation state lives in `src/lib/globeFocus.ts`
  (`intro` tweened by GSAP on load, `scroll` written by a
  ScrollTrigger scrub, `smooth` lerped per frame inside the Canvas);
  focus changes light/opacity/scale/ring inclination only — node
  world positions never move, so the DOM label projection stays
  correct. **Hero labels are plain DOM
  projected via `THREE.Vector3.project()` — do NOT reintroduce drei
  `<Html>`:** its first-mounted portal reliably rendered empty
  (verified 2026-12-08). The camera prop must stay memoised —
  R3F re-applies a fresh camera object on re-render and clobbers
  `CameraRig`'s responsive position; project only after
  `updateMatrixWorld()`.
- **Icons:** lucide-react (no brand icons in v1.89 — the GitHub mark
  is an inline SVG in `src/components/ui/GithubIcon.tsx`).
- **Fonts:** Space Grotesk Variable (display) + Inter Variable
  (body), self-hosted via `@fontsource-variable/*` — bundled woff2,
  no runtime fetch, builds work offline. `next/font/google` is NOT
  used — `fonts.googleapis.com` is unreachable from this environment
  and the build must work offline.
- **No backend in Milestone 1:** landing page only. No runtime,
  SDK, compiler, Build Studio, auth, database, or APIs.
- **Honesty rules for the landing page:** no fake repo URL (GitHub
  button links to github.com, labelled "Soon"); no fake signup /
  download; unfinished features get section anchors or
  clearly-marked coming-soon states; evaluation numbers are
  labelled illustrative (PRD §5.20).

## Project structure

```text
agenstruct/
├── PRD.md                      # source of truth
├── README.md                   # product intro + quickstart
├── AGENTS.md                   # this file
├── docs/
│   ├── IMPLEMENTATION_STATUS.md
│   └── reference/visual-reference.png
└── apps/
    └── studio/                 # Next.js landing page (Milestone 1)
        ├── src/app/            # layout, page, globals.css
        ├── src/lib/            # tokens, content (copy source of truth), utils
        ├── src/components/
        │   ├── ui/             # Button, Badge, SectionHeading, Reveal, GithubIcon
        │   ├── landing/        # Navbar, Hero, HeroScene, Pillars, Components,
        │   │                   # Integrations, HowItWorks, EvaluationProof,
        │   │                   # Documentation, FinalCta, Footer, BrandIcon
        │   └── three/          # HarnessOrbit (R3F scene)
        └── public/agenstruct.svg
```

## Implementation status

- **Milestone 1 (2026-12-08): DONE** — frontend foundation +
  premium landing page. Production build passes, TypeScript clean,
  lint clean, production server smoke-tested (HTTP 200), rendered
  screenshot inspection passed at desktop 1440×900 and mobile
  390×844 (headless Chromium; no overflow, no console errors,
  all six hero labels visible).
  See `docs/IMPLEMENTATION_STATUS.md` for the full record.
- **Milestone 2 (2026-12-09): DONE** — Build Studio foundation at
  `/studio/build`: hub-and-spoke React Flow canvas, schema-driven
  inspector, real Python-core validation over a local FastAPI
  service (`harnesslab serve`, 127.0.0.1:8000), canonical Spec panel,
  localStorage draft persistence. Verified live: online 27/27,
  offline 11/11, supplementary 8/8, Python tests 30/30.
  See `docs/IMPLEMENTATION_STATUS.md` for the full record.
- **Milestone 3 (2026-12-09): DONE** — Harness compiler, build &
  Python export: the studio's Build button compiles a valid spec
  into a modular, independently runnable Python package (vendored
  runtime, source inspector, zip download), with sha256 artifact
  verification and mock-mode offline execution. Verified live:
  Python 57/57, browser 21/21 online + 4/4 offline, generated
  package imports + runs in a separate process.
  See `docs/IMPLEMENTATION_STATUS.md` for the full record.
- **Milestone 4 (2026-12-09): DONE** — Run Studio foundation at
  `/studio/run`: executes the exact built harness in a separate
  Python process (mock / live with env-provided keys / dry-run
  eval), captures JSONL traces to `~/.agenstruct/traces/`, run
  history that survives reloads, and a Trace Explorer (timeline +
  event inspector + resource info + raw JSONL view + download).
  Verified live: Python 86/86, browser 35/35 (mock run + dry-run
  eval through the studio path). A live model run has not been
  executed (no provider key in this environment).
  See `docs/IMPLEMENTATION_STATUS.md` for the full record.
- **Milestone 5A (2026-12-09): DONE** — Evaluation Studio at
  `/studio/evaluate`: datasets (library + structured editor +
  JSONL import/export, stored in `~/.agenstruct/datasets/` with
  version + sha256 fingerprint), evaluation engine (built harness
  × dataset version × dry-run/mock/live, executed as the generated
  package's `eval --cases --json` in a separate subprocess under
  M4 supervision), per-case results + metrics + case inspector
  with associated traces, immutable evaluation records in
  `~/.agenstruct/evaluations/`. Verified live: Python 129/129,
  browser 47/47 (mock + dry-run evaluations through the studio
  path), Run Studio regression smoke 7/7, offline check 5/5. Two
  bugs found by verification and fixed in-milestone: CORS
  `allow_methods` now covers PUT/DELETE (the editor save was
  silently failing at the preflight), and new evaluation records
  start with the zero-case metrics aggregate (an empty `metrics`
  crashed the page on render). A live model evaluation has not
  been executed (no provider key in this environment).
  See `docs/IMPLEMENTATION_STATUS.md` for the full record.
- **Milestone 5B-1 (2026-12-09): DONE** — Deterministic trace
  replay at `/studio/replay/run/[runId]` and
  `/studio/replay/evaluation/[evalId]/[traceId]`: read-only
  recorded-event playback with a drift-free rAF clock, trace
  validation (`replay.py`, pure, no I/O), sha256 integrity,
  persistent `REPLAY MODE · READ ONLY · NO PROVIDER CALLS`
  indicator, and two read-only endpoints
  (`GET /api/replay/run/{run_id}`,
  `GET /api/replay/evaluation/{eval_id}/trace/{trace_id}`).
  Verified live: Python 149/149, browser 49/49 (mock-run +
  evaluation-case replay, tampered/empty/missing traces,
  traces byte-for-byte unchanged, no-subprocess proof).
  See `docs/IMPLEMENTATION_STATUS.md` for the full record.
- **Milestone 5B-2 (2026-12-09): DONE** — Harness A/B comparison
  (PRD Phase 4, F19) as a Compare tab in the Evaluation Studio:
  deterministic computation over two persisted evaluation records
  (never re-executes a harness, provider, tool or subprocess),
  server-side compatibility (dataset ID/version/fingerprint/
  snapshot, harness identity, mode, live model), per-case
  Improved/Regressed/Unchanged/Incomparable paired by case name,
  aggregate cost/latency/token deltas from recorded evidence only,
  small-sample + descriptive-only notes, no winner claims,
  immutable records in `~/.agenstruct/comparisons/` (env
  `AGENSTRUCT_COMPARISONS_DIR`), `POST /api/comparisons` +
  `/preview` + `GET /api/comparisons[/{id}]`, per-side replay
  links reusing 5B-1. Verified live: Python 189/189, browser
  48/48 desktop + 9/9 mobile (genuine mock + dry-run records;
  source evaluations/traces byte-for-byte unchanged).
  See `docs/IMPLEMENTATION_STATUS.md` for the full record.
- **Globe focus-transformation + six-stage demo (2026-12-09): DONE**
  — landing page only; studios/backend untouched. The globe gains
  focus in the hero (scattered signals → organised network): GSAP
  intro tween to 0.7 on load (the Ratel glasses beat, translated —
  the hero visual gains focus in the first viewport), ScrollTrigger
  scrub to 1.0 as the hero exits, focus caption under the scene,
  reduced motion renders the organised state. New `ProductDemo`
  section ("From real runs to better harnesses") after How It Works:
  six stages (Design → Build → Run → Inspect → Improve → Compare)
  on the real support-agent example, with a scroll-driven trace rail
  + narrative chip and a sticky stage tracker; scripted walkthrough
  labelled illustrative, no invented metrics. See
  `docs/IMPLEMENTATION_STATUS.md` for the full record.
- **Next milestone (proposed):** SDK / framework adapters
  (Integrate pillar). Do not start it without a new
  implementation prompt.

## Preserve existing architecture

- **Python scaffold at `~/workspace/proactivity/harnesslab/` is
  the core.** Milestone 2 added to it (additive only): `registry.py`,
  `server.py`, `tests/test_server.py`, a `serve` CLI subcommand and
  FastAPI/Uvicorn dependencies. Milestone 3 added (additive only):
  `package.py` (package builder), `tests/test_package.py` +
  `tests/test_export_api.py`, a `build` CLI subcommand, export
  endpoints on the service, and mock mode in `runtime.py`. Milestone
  4 added (additive only): `runs.py` (RunManager, subprocess
  execution, provider status, trace persistence, redaction),
  `tests/test_runtime_trace.py` + `tests/test_runs.py`, trace
  instrumentation in `runtime.py`, and the `/api/providers/status`
  + `/api/runs*` endpoints (incl. SSE) on the service. Do not
  move, delete, rename or break it, and do not change its existing
  Python APIs. It holds the HarnessSpec/runtime/eval work (lint,
  autopsy, A/B) that the frontend sits on top of.
- **Evaluation Studio (Milestone 5A):** `datasets.py` (dataset
  store: `~/.agenstruct/datasets/<id>/manifest.json` +
  `cases.jsonl`, version + sha256 fingerprint) and `evaluations.py`
  (EvaluationManager: subprocess execution of the generated
  package's `eval --cases --json`, records in
  `~/.agenstruct/evaluations/<eval_id>/record.json`), `evals.py`
  (`run_all_evals(..., cases=None)` — external datasets are
  additive, the built spec is never rewritten; enriched
  `EvalResult`), plus the `/api/datasets*` and
  `/api/evaluations*` endpoints (incl. SSE). CORS `allow_methods`
  must cover every method the API defines (GET/POST/PUT/DELETE —
  PUT/DELETE were missing and silently broke dataset editing).
  Evaluation records are created with the zero-case metrics
  aggregate, never `metrics={}` — the studio renders the create
  response immediately. Replay arrived in Milestone 5B-1 (read-only
  replay endpoints + `/studio/replay/*` routes, see
  `docs/IMPLEMENTATION_STATUS.md`); A/B comparison arrived in
  Milestone 5B-2 (`comparisons.py`: pure compatibility +
  classification + metrics over persisted records, immutable
  records in `~/.agenstruct/comparisons/`, `POST /api/comparisons`
  + `/preview`, `GET /api/comparisons[/{id}]` — creation never
  executes a harness, provider, tool or subprocess, and never
  mutates a source evaluation or trace).
- **Manager state is loaded from disk at startup and held in
  memory:** evaluation/comparison history survives a server
  restart, but wiping a data dir under a running server leaves
  stale in-memory history until the server restarts — always
  restart the core after touching its data dirs by hand.
- **Do not edit `PRD.md`** except when the user explicitly approves
  a product-level change; then update it and this file together.
- New work goes in `apps/studio/` (frontend) or the Python scaffold
  (core) — never mixed into the other.
- Keep design tokens in sync between `globals.css` (`@theme`) and
  `src/lib/tokens.ts` (3D scene colours).


## Public-release staging structure (2026-12-27)

The GitHub-ready staging tree places the canonical `PRD.md`, this file,
community docs, and `.github/` at the repository root. The frontend/docs live
under `agenstruct/` (`agenstruct/apps/studio/`, `agenstruct/docs/`), and the
Python core lives under `harnesslab/` with its package name unchanged.
Original development roots were preserved during staging. Do not rename the
Python package or migrate to `packages/` without explicit approval.

Public-release preparation added root README/CONTRIBUTING/SECURITY/CHANGELOG,
CI, issue/PR templates, SWOC starter issues, navbar CTA fix, `/studio`
redirect, unused stock SVG removal, BottomPanel comment correction, and
`NEXT_PUBLIC_AGENSTRUCT_CORE_URL` configuration. No LICENSE was created and
no Git repository was initialized in staging because the project-wide license
and publication owner/name/visibility still require explicit owner approval.
