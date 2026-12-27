# Agenstruct — SWOC / Community Contribution Guide

## Project description

Agenstruct is an open-source, local-first visual IDE for building, integrating, running and evaluating AI agent harnesses.

**Design the harness. Own the code. Prove it works.**

Developers visually compose harness components and policies, compile the design into readable Python they own, run it locally, inspect structured traces, evaluate it against reusable datasets, replay recorded executions, and compare harness versions using recorded evidence.

## Problem statement

Agent reliability depends on more than a model and tools. Context, memory, tool governance, resource budgets, recovery, and verification determine whether an agent behaves safely and consistently. Today that infrastructure is often hand-rolled, scattered through framework boilerplate, or locked inside hosted platforms.

Agenstruct makes the harness itself visible, compilable, runnable, and measurable without requiring a cloud account for core workflows.

## Implemented today

- Landing page and product walkthrough.
- Build Studio with hub-and-spoke canvas and five live primitives.
- HarnessSpec validation against the authoritative Python Pydantic schema.
- Harness Lint with 20 rules.
- Compiler generating a modular, independently runnable Python package.
- Run Studio executing built artifacts in a separate subprocess.
- Mock runs and dry-run evaluation without provider keys.
- JSONL traces, run history, and Trace Explorer.
- Versioned datasets with JSONL import/export.
- Evaluation records with per-case results and metrics.
- Deterministic read-only trace replay.
- Evidence-based A/B comparison.
- Failure Autopsy and CLI A/B experiment.

## Planned, not yet implemented

- Runtime Verification primitive.
- Generic Python callable BYOA adapter.
- Public Python SDK and Custom Component SDK.
- MCP integration and framework adapters.
- Component versioning and Harness Packs.
- Live provider verification.
- Repeated-evaluation statistics and GitHub Actions evaluation workflows.

Contributors must not describe planned features as available.

## Technology stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS, React Flow, Three.js, GSAP, Framer Motion.
- Python core: Python, Pydantic, FastAPI, Uvicorn, LiteLLM, PyYAML, pytest.
- Persistence: local JSON/JSONL files under `~/.agenstruct/`; no database.

## Developer setup

Start the Python core:

```bash
cd harnesslab
python3 -m venv .venv
.venv/bin/pip install -e ".[dev]" fastapi uvicorn httpx
.venv/bin/harnesslab serve
```

Start the Studio:

```bash
cd agenstruct/apps/studio
npm install
npm run dev
```

Open http://localhost:3000. See the root README and CONTRIBUTING.md for Windows commands and tests.

## Expected contributor skills

Useful skills include TypeScript/React, Next.js, Python, Pydantic, FastAPI, pytest, accessibility, technical writing, and careful product reasoning. Beginner contributors can start with documentation, examples, small UI states, and focused tests. Architecture issues require design discussion before implementation.

## Contribution guidelines

- Read `PRD.md` and `AGENTS.md` before implementation.
- Claim an issue before starting substantial work.
- Keep pull requests small and scoped.
- Add tests for meaningful code changes.
- Label mock, dry-run, illustrative, and live behaviour accurately.
- Never commit secrets, private traces, or generated runtime data.
- Do not change HarnessSpec, public APIs, or architecture without maintainer approval.

## Suggested labels

- `good first issue`
- `help wanted`
- `documentation`
- `frontend`
- `python-core`
- `build-studio`
- `run-studio`
- `evaluation`
- `replay`
- `accessibility`
- `testing`
- `design-needed`
- `hard`

## Starter issues

### 1. Add a second example harness with documentation

- **Problem:** The support-agent example is the only complete example, so new users cannot see how Agenstruct applies to another domain.
- **Expected outcome:** Add one small, safe example harness, such as a research-notes or ticket-triage harness, with spec/example files, mock eval cases, and a short README explaining each primitive.
- **Relevant files/modules:** `harnesslab/examples/`, root `README.md`, `agenstruct/docs/`.
- **Acceptance criteria:** Example validates and lints without errors; mock/dry-run commands in its README work; no provider key required; no claim that planned features exist.
- **Required skills:** Python basics, Markdown, JSON/YAML.
- **Difficulty:** Beginner / good first issue.
- **Testing expectations:** Run relevant Python tests and the documented mock/dry-run commands.

### 2. Add empty, loading, and error-state tests or stories for history panels

- **Problem:** Run/evaluation history UI states are easy to regress because there is no frontend test suite.
- **Expected outcome:** Document or implement a lightweight way to verify empty, loading, offline-core, and error states for one history panel without changing product behaviour.
- **Relevant files/modules:** `agenstruct/apps/studio/src/components/run/RunHistory.tsx`, `agenstruct/apps/studio/src/components/evaluate/`.
- **Acceptance criteria:** States are reproducible; core-offline messaging remains honest; no fake data is presented as real history.
- **Required skills:** React, TypeScript, basic testing.
- **Difficulty:** Beginner to intermediate.
- **Testing expectations:** TypeScript, lint, production build, and manual state checks.

### 3. Add search and filtering to run history

- **Problem:** Run history is capped and difficult to scan as local runs accumulate.
- **Expected outcome:** Add client-side search/filter by run id, harness name, mode, and status, with clear empty results.
- **Relevant files/modules:** `agenstruct/apps/studio/src/components/run/RunHistory.tsx`, `agenstruct/apps/studio/src/lib/run/`.
- **Acceptance criteria:** Filtering does not mutate run records; unavailable values remain unavailable; keyboard-accessible controls; mobile layout does not overflow.
- **Required skills:** React, TypeScript, accessibility basics.
- **Difficulty:** Beginner to intermediate.
- **Testing expectations:** TypeScript, lint, build, manual checks with mock/dry-run records.

### 4. Add search and filtering to evaluation history

- **Problem:** Evaluation records become hard to find by dataset, harness, mode, or status.
- **Expected outcome:** Add client-side search/filter and clear empty states to evaluation history.
- **Relevant files/modules:** `agenstruct/apps/studio/src/components/evaluate/`, `agenstruct/apps/studio/src/lib/evaluate/`.
- **Acceptance criteria:** Compatibility/comparison behaviour unchanged; filters are accessible; no metric is invented or coerced from missing to zero.
- **Required skills:** React, TypeScript.
- **Difficulty:** Beginner to intermediate.
- **Testing expectations:** TypeScript, lint, build, manual checks with existing records.

### 5. Improve keyboard and screen-reader coverage in one Studio flow

- **Problem:** Complex Studio interactions need continued accessibility verification beyond landing-page checks.
- **Expected outcome:** Audit one flow, such as dataset editing or replay controls, fix focus order/labels/live-region issues, and document manual checks.
- **Relevant files/modules:** `agenstruct/apps/studio/src/components/evaluate/`, `agenstruct/apps/studio/src/components/replay/`.
- **Acceptance criteria:** All controls reachable by keyboard; visible focus; accessible names; status changes announced where appropriate; reduced-motion behaviour preserved.
- **Required skills:** React, accessibility, HTML semantics.
- **Difficulty:** Intermediate.
- **Testing expectations:** TypeScript, lint, build, keyboard-only manual test notes.

### 6. Introduce frontend unit-test infrastructure

- **Problem:** There is no frontend test framework, so state and formatting regressions rely on manual/browser checks.
- **Expected outcome:** Propose and add a minimal test setup for pure TypeScript logic first, with a few meaningful tests and CI integration.
- **Relevant files/modules:** `agenstruct/apps/studio/package.json`, `agenstruct/apps/studio/src/lib/`, `.github/workflows/ci.yml`.
- **Acceptance criteria:** Tests run without provider keys or a live core; dependency choice justified; existing tsc/lint/build still pass; no snapshot-only theatre.
- **Required skills:** TypeScript, testing tools, CI.
- **Difficulty:** Intermediate.
- **Testing expectations:** New test command, tsc, lint, build, CI workflow review.

### 7. Paginate or virtualize large trace rendering

- **Problem:** Traces with tens of thousands of events have not been load-tested and may make Trace Explorer/Replay slow.
- **Expected outcome:** Add pagination, windowing, or another measured rendering strategy while preserving event order, selection, search, and replay integrity.
- **Relevant files/modules:** `agenstruct/apps/studio/src/components/run/TraceExplorer.tsx`, `agenstruct/apps/studio/src/components/replay/`, `harnesslab/src/harnesslab/replay.py`.
- **Acceptance criteria:** Large synthetic trace remains usable; invalid-line reporting still works; replay remains read-only; no event is silently dropped.
- **Required skills:** React performance, TypeScript, data structures.
- **Difficulty:** Intermediate to hard.
- **Testing expectations:** Python replay tests, frontend checks, documented large-trace manual benchmark.

### 8. Design HarnessSpec schema versioning and migrations

- **Problem:** HarnessSpec has no explicit `schema_version` or migration system, despite the PRD requiring versioned compatibility.
- **Expected outcome:** Produce a design proposal first, then implement only after maintainer approval: version field, unknown-field behaviour, deterministic serialization, migration tests, and frontend/core compatibility.
- **Relevant files/modules:** `harnesslab/src/harnesslab/primitives.py`, `registry.py`, `package.py`, `agenstruct/apps/studio/src/lib/studio/`.
- **Acceptance criteria:** Existing specs continue to load or migrate explicitly; invalid versions fail clearly; generated packages remain runnable; tests cover old/new/invalid specs.
- **Required skills:** Python, Pydantic, API design, TypeScript.
- **Difficulty:** Hard / design-needed. Not a good first issue.
- **Testing expectations:** Python tests, frontend checks, generated-package smoke test.

### 9. Design and implement the generic Python callable BYOA adapter

- **Problem:** Developers cannot yet bring an existing Python agent function into Agenstruct without rebuilding it.
- **Expected outcome:** Define the callable protocol and honest enforcement contract, then implement an outer-wrapper adapter with tracing/budget behaviour that can actually be intercepted.
- **Relevant files/modules:** `harnesslab/src/harnesslab/runtime.py`, `registry.py`, `server.py`, PRD sections 5.8-5.10.
- **Acceptance criteria:** Sync/async behaviour, streaming, cancellation, exceptions, and event hooks are specified; black-box limits are explicit; mock tests require no provider key; docs do not overclaim enforcement.
- **Required skills:** Python API design, async, testing, security reasoning.
- **Difficulty:** Hard / design-needed. Not a good first issue.
- **Testing expectations:** New Python tests, existing suite, example callable, documentation.

### 10. Design and implement the Runtime Verification primitive

- **Problem:** Runtime Verification is one of six categories but remains planned.
- **Expected outcome:** Define runtime checks that are distinct from offline evaluation, add the primitive to HarnessSpec/registry/runtime/compiler/UI, and emit trace evidence for verification outcomes.
- **Relevant files/modules:** `harnesslab/src/harnesslab/primitives.py`, `runtime.py`, `registry.py`, `package.py`, Build Studio components.
- **Acceptance criteria:** Verification behaviour is real and testable; failure modes are explicit; offline evaluation is not conflated with runtime verification; generated packages include the behaviour.
- **Required skills:** Python, Pydantic, runtime design, React/TypeScript.
- **Difficulty:** Hard / design-needed. Not a good first issue.
- **Testing expectations:** Python unit/integration tests, frontend checks, generated-package mock run.

## SWOC submission summary draft

Agenstruct is a local-first visual IDE for agent harness engineering. Contributors can work on a Next.js/TypeScript Studio, a Python/FastAPI core, HarnessSpec/compiler/runtime engineering, trace replay, evaluation tooling, accessibility, documentation, and examples. The project already has a working Build → Run → Evaluate → Replay → Compare loop for mock/dry-run execution, with clearly scoped beginner, intermediate, and design-needed issues for community contributors.
