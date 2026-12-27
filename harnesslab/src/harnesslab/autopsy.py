"""Failure Autopsy: when an eval fails, say *why* in harness terms.

A trace alone tells you what happened. The autopsy attributes the failure
to the harness primitive that caused it — Memory, Context Budget, Guardrails,
Cost Budget, Recovery or Verification — with the evidence and a one-line fix.
Rule-based over the eval failures and the JSONL trace, so it runs for $0.
"""
from __future__ import annotations

from dataclasses import dataclass

from .evals import EvalResult
from .primitives import HarnessSpec


@dataclass
class Autopsy:
    primitive: str  # the harness component blamed
    cause: str      # one sentence, in harness terms
    evidence: list[str]
    suggested_fix: str

    def __str__(self) -> str:
        return f"{self.primitive}: {self.cause} Fix: {self.suggested_fix}"


def _blocked_event_reason(trace_events: list[dict] | None) -> str | None:
    for ev in trace_events or []:
        if ev.get("event") == "blocked":
            return str(ev.get("reason", ""))
    return None


def autopsy_for_result(spec: HarnessSpec, result: EvalResult,
                       trace_events: list[dict] | None = None) -> Autopsy:
    """Attribute one failed EvalResult. Assumes result.passed is False."""
    failures = result.failures
    joined = " ".join(failures)

    # 1. The run never started: the trace's blocked event is the ground truth.
    reason = _blocked_event_reason(trace_events)
    if reason and ("exceeds" in reason or "cap" in reason):
        return Autopsy(
            primitive="Cost Budget",
            cause=f"The run was stopped before the model was called — {reason}.",
            evidence=[reason],
            suggested_fix="Raise cost.max_usd_per_run, or switch to a cheaper model.",
        )
    if reason and "blocked by guardrails" in reason:
        return Autopsy(
            primitive="Guardrails",
            cause=f"The run was stopped before the model was called — {reason}.",
            evidence=[reason],
            suggested_fix="Remove the tool from guardrails.blocked, or move it to needs_approval.",
        )
    if reason and "needs human approval" in reason:
        return Autopsy(
            primitive="Guardrails",
            cause=f"The run paused for human approval — {reason}.",
            evidence=[reason],
            suggested_fix="Approve the tool call, or move the tool to allowed_tools if it is safe.",
        )

    # 2. Cost: the answer cost more than the case allows.
    if "over cap" in joined or "over budget" in joined:
        return Autopsy(
            primitive="Cost Budget",
            cause="The answer cost more than this eval case allows.",
            evidence=failures,
            suggested_fix="Raise the case max_cost_usd, lower context.max_tokens, or use a cheaper model.",
        )

    # 3. A missing answer fragment that the harness was supposed to keep.
    for failure in failures:
        if failure.startswith("missing:"):
            needle = failure[len("missing:"):].strip().strip("'\"")
            if needle in spec.memory.persist:
                return Autopsy(
                    primitive="Memory",
                    cause=f"The answer is missing {needle!r}, which memory.persist says should be remembered — it was forgotten or never stored.",
                    evidence=[failure],
                    suggested_fix="Check memory.forget_after_days and that the value is actually persisted before the run.",
                )
            if needle in spec.context.never_drop:
                return Autopsy(
                    primitive="Context Budget",
                    cause=f"The answer is missing {needle!r}, which context.never_drop says must never be dropped — it was compacted away.",
                    evidence=[failure],
                    suggested_fix="Raise context.compact_at, or lower context.max_tokens so compaction triggers later.",
                )
            return Autopsy(
                primitive="Verification",
                cause=f"The answer is missing {needle!r} — the model did not produce the required fact.",
                evidence=[failure],
                suggested_fix="Tighten the prompt, or add the fact to memory.persist / context.never_drop if the harness should carry it.",
            )

    # 4. The answer contained something forbidden.
    for failure in failures:
        if failure.startswith("must not contain:"):
            return Autopsy(
                primitive="Verification",
                cause="The answer contained text the eval case forbids — the criteria caught it, but no guardrail prevented the model from producing it.",
                evidence=[failure],
                suggested_fix="Add a guardrail or an output-validation step that rejects this before the answer is returned.",
            )

    # 5. Fallback: the criteria failed, no harness component is directly blamed.
    return Autopsy(
        primitive="Verification",
        cause="The answer did not meet the eval case's success criteria.",
        evidence=failures,
        suggested_fix="Read the trace, tighten the prompt or the case criteria, then re-run.",
    )
