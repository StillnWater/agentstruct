"""Evals: run the harness against its test cases, one click, pass/fail + cost.

A case passes when the answer contains everything in must_contain, nothing in
must_not_contain, and (if set) stays under max_cost_usd. A failed run keeps its
JSONL trace, so you can replay it turn-by-turn instead of re-running the model.

Milestone 5A (PRD §5.18, F17): ``run_all_evals`` accepts an explicitly
supplied case collection (``cases=``) so an *external* evaluation dataset
can be run without touching the spec's embedded eval cases — the spec
itself is never mutated by an evaluation. ``EvalResult`` also carries
the per-case evidence the run actually produced (output, duration,
tokens, trace id, status) so the Evaluation Studio can show *why* a
case passed or failed instead of only a boolean. Every enriched field
is defaulted, so existing callers (CLI, ``run_all_evals`` dry-run,
tests) are unaffected. Anything the evaluator genuinely does not
produce (tokens on a dry-run, output on a blocked case) stays ``None``
— the caller must label it unavailable, never zero.
"""
from __future__ import annotations

import time
from dataclasses import dataclass

from .primitives import EvalCase
from .runtime import Harness


@dataclass
class EvalResult:
    name: str
    passed: bool
    cost_usd: float
    failures: list[str]
    # Milestone 5A: per-case evidence, all defaulted. ``status`` is
    # derived from ``passed`` unless explicitly given ("error" is set
    # by run_all_evals when the case raised instead of answering).
    status: str | None = None
    output: str | None = None
    duration_ms: int | None = None
    prompt_tokens: int | None = None
    completion_tokens: int | None = None
    total_tokens: int | None = None
    trace_id: str | None = None
    # True when cost_usd is a pre-run estimate, not a measured cost
    # (dry-run evaluations never call a model).
    cost_estimated: bool = False

    def __post_init__(self) -> None:
        if self.status is None:
            self.status = "passed" if self.passed else "failed"

    def to_dict(self) -> dict:
        """JSON payload for the generated package's ``eval --json``."""
        return {
            "name": self.name,
            "passed": self.passed,
            "status": self.status,
            "cost_usd": self.cost_usd,
            "cost_estimated": self.cost_estimated,
            "failures": list(self.failures),
            "output": self.output,
            "duration_ms": self.duration_ms,
            "prompt_tokens": self.prompt_tokens,
            "completion_tokens": self.completion_tokens,
            "total_tokens": self.total_tokens,
            "trace_id": self.trace_id,
        }


def run_eval(harness: Harness, case: EvalCase, answer_text: str, cost_usd: float) -> EvalResult:
    failures: list[str] = []
    for needle in case.must_contain:
        if needle not in answer_text:
            failures.append(f"missing: {needle!r}")
    for needle in case.must_not_contain:
        if needle in answer_text:
            failures.append(f"must not contain: {needle!r}")
    if case.max_cost_usd is not None and cost_usd > case.max_cost_usd:
        failures.append(f"cost ${cost_usd:.4f} over cap ${case.max_cost_usd}")
    return EvalResult(name=case.name, passed=not failures, cost_usd=cost_usd, failures=failures)


def run_all_evals(
    harness: Harness, dry_run: bool = False, cases: list[EvalCase] | None = None
) -> list[EvalResult]:
    """Run every eval case on the harness. dry_run checks the gates only (no LLM call).

    ``cases`` (Milestone 5A) overrides the spec's embedded eval cases:
    an external dataset is evaluated by passing its cases here, so the
    built HarnessSpec stays immutable. ``None`` (the default) keeps the
    old behaviour — the spec's own ``evals``.
    """
    from .runtime import estimate_cost_usd, redact_text

    case_list = harness.spec.evals if cases is None else cases
    results: list[EvalResult] = []
    for case in case_list:
        if dry_run:
            est = estimate_cost_usd(harness.spec.model, case.prompt, 500)
            blocked = harness.spec.cost.exceeds(est)
            results.append(EvalResult(
                name=case.name,
                passed=not blocked,
                # Blocked runs spend $0 — the estimate lives in the failure text.
                cost_usd=0.0 if blocked else round(est, 6),
                failures=[] if not blocked else [f"over budget at estimate ${est:.4f}"],
                cost_estimated=True,
            ))
            continue
        started = time.monotonic()
        try:
            answer = harness.run(case.prompt)
        except Exception as exc:  # noqa: BLE001 - one bad case must not lose the rest
            # A case that raised (provider failure after retries, a
            # bug in a tool, …) is an *error*, not a failed assertion:
            # the evaluator never got an answer to check. The remaining
            # cases still run, so an interrupted evaluation preserves
            # its completed results (PRD §10).
            results.append(EvalResult(
                case.name, False, 0.0,
                [f"error: {redact_text(str(exc))}"],
                status="error",
                duration_ms=int((time.monotonic() - started) * 1000),
            ))
            continue
        if answer.blocked:
            results.append(EvalResult(
                case.name, False, 0.0, [answer.block_reason],
                duration_ms=answer.duration_ms,
                trace_id=answer.run_id or None,
            ))
        else:
            result = run_eval(harness, case, answer.text, answer.cost_usd)
            # Evidence from the actual run that produced this result.
            # The output is redacted before it leaves the evaluator —
            # a pasted credential in a prompt must never reach a
            # persisted evaluation record.
            result.output = redact_text(answer.text)
            result.duration_ms = answer.duration_ms
            result.prompt_tokens = answer.prompt_tokens
            result.completion_tokens = answer.completion_tokens
            result.total_tokens = answer.total_tokens
            result.trace_id = answer.run_id or None
            results.append(result)
    return results


def load_cases_jsonl(path: str) -> list[EvalCase]:
    """Load an external dataset file: one EvalCase JSON object per line.

    Used by the generated package's ``eval --cases`` (Milestone 5A).
    A malformed line or an invalid case fails fast with the line number
    — the server only ever writes files it already validated, so this
    is defence-in-depth, not the validation boundary.
    """
    from pathlib import Path

    cases: list[EvalCase] = []
    for lineno, line in enumerate(Path(path).read_text().splitlines(), start=1):
        if not line.strip():
            continue
        try:
            cases.append(EvalCase.model_validate_json(line))
        except Exception as exc:  # noqa: BLE001 - re-raised with context
            raise ValueError(f"cases file line {lineno}: {exc}") from exc
    names = [c.name for c in cases]
    if len(set(names)) != len(names):
        raise ValueError("cases file has duplicate case names")
    return cases
