# BYOA Adapter Design — Level 1 Generic Python Callable

Status: implemented 2026-12-27 (`harnesslab/src/harnesslab/byoa.py`,
tests `harnesslab/tests/test_byoa.py`, example
`harnesslab/examples/byoa-agent/`). Closes the design half of issue #9;
framework adapters remain future work.

## Why

PRD §5.8: BYOA is a first-class adoption strategy — developers must not
rebuild an agent they already have. PRD §5.9: adapters are classified
by integration depth and must never advertise enforcement beyond their
actual interception boundary. This is the Level 1 (outer-wrapper)
adapter for a generic Python callable.

## API

```python
from harnesslab import HarnessSpec, wrap_agent

agent = wrap_agent(spec, my_callable, trace_dir="traces",
                   timeout_s=30, retry_safe=False, estimate_gate=True)
result = agent.run(task)          # sync callable
result = await agent.arun(task)   # async callable
```

Callable shapes: `fn(task) -> str | AgentOutput`, or
`fn(task, ctx) -> ...` where `ctx` is an `AgentContext` with
`check_tool(name)` and `emit(name, **fields)`. Arity is detected once
via `inspect.signature`. `AgentOutput` optionally reports real
`cost_usd` / token counts; plain strings leave cost unknown (`None` in
the trace, never coerced to zero).

## Enforcement contract (what is real)

| Capability | Status |
| --- | --- |
| Pre-run cost-estimate gate vs `spec.cost` | Supported — estimate from spec model list price, labelled as such |
| Tool policy | Supported **only** for tools routed through `ctx.check_tool`; blocked/approval tools raise and stop the run |
| Timeout | Async: task cancellation. Sync: caller stops waiting; worker thread cannot be killed (documented) |
| Retries | Opt-in `retry_safe=True`, bounded by `spec.recovery.max_retries`; never default (side-effect duplication) |
| Trace | Same JSONL schema as native runtime (`run_started` with `mode: byoa`, `integration_level: 1`, `estimate`, `tool_check`, `agent_event`, `done`, `run_completed`/`run_failed`); secrets redacted |
| Cost/token accounting | Only if callable returns `AgentOutput` |
| Internal model/tool/memory interception | **Unavailable** at Level 1 |
| Streaming | **Unavailable** — generator/async-generator returns are rejected with a clear error |

Machine-readable copy: `harnesslab.CAPABILITY_MATRIX`.

## Decisions

- **Approval-required stops the run.** Matches native runtime; no
  interactive pause/resume exists anywhere yet. Building one is a
  separate design (needs UI + persistence of suspended state).
- **Exceptions propagate** after tracing `run_failed`. The wrapper
  must not swallow agent bugs into a fake result. Policy blocks are
  the exception: they return a `blocked` `RunResult`, matching the
  native runtime's gate behaviour.
- **Estimate gate can be disabled** (`estimate_gate=False`) because a
  wrapped agent may not use the spec model at all; the estimate basis
  is recorded in the trace either way.
- **No HarnessSpec changes.** BYOA configuration (timeout, retry
  safety) lives on the wrapper, not the spec, until a second adapter
  proves what belongs in the canonical format.

## Next levels

- Level 2 (instrumented): framework adapters (LangGraph first
  candidate) receiving tool/model events, deeper tracing and usage
  accounting, capability matrix per framework.
- Level 3 (native): agent loop implemented through Agenstruct runtime
  contracts — the existing `Harness.run` path.
- Evaluation integration: run BYOA agents against datasets through
  the existing evaluation engine (needs subprocess/import design —
  arbitrary callables cannot be rebuilt from a spec alone).
