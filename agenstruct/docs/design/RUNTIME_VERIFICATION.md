# Runtime Verification Primitive Design

Status: implemented 2026-12-27 (schema 1.1). Closes issue #10.
PRD §5.3 category 6 — the last of the six harness categories.

## Distinction that matters

Runtime verification checks **one execution** against its completion
requirements before success is reported. Offline evaluation measures
performance **across a dataset**. Separate subsystems: verification
never computes dataset metrics; evals never gate a single run.

## Model (`Verification` in primitives.py, schema 1.1)

- `enabled` (default **false** — opt-in gate; migrated 1.0 specs
  behave exactly as before)
- `must_contain` / `must_not_contain`: substring assertions
- `min_chars` / `max_chars`: output length bounds
- `require_json` + `json_required_keys`: output structure
- `on_failure`: `stop` (run fails, blocked result) or `warn`
  (failure traced, run continues)

No checks configured = no gate applied, even when enabled (lint
warns). Deterministic only: no model-judged verification in this
version, so a pass is proof, not opinion.

## Enforcement points

- Native runtime (`Harness.run`): mock and live paths, after the
  model answer, before `done`/`run_completed`.
- BYOA wrapper (`wrap_agent`): same gate on the callable's output.
- Generated packages: `verification.py` is vendored with the other
  runtime modules, so exported harnesses carry the gate.

Every gate run emits a `verification` trace event with per-check
pass/fail evidence. Failure with `stop` returns a blocked result
whose reason names the failed checks.

## Lint rules (22 total now)

- `no-checks-configured` (warning): enabled but nothing to check.
- `min-chars>max-chars` (error): unsatisfiable bounds.
- `contain-overlap` (error): same string required and forbidden.
- `unknown-on-failure` (error): only stop/warn honoured.

## Studio

Registry entry is now `supported` with live schema/defaults/field
help; Build Studio palette, canvas slot (hub-left), inspector and
node summary cover the sixth primitive. Offline schema snapshot
regenerated from the live registry payload.

## Future

- Tool-result validation and command/test execution checks (PRD
  §5.3) — need a trust boundary design before running commands.
- Model-judged verification as an explicitly-labelled, opt-in check
  type — never conflated with deterministic proof.
