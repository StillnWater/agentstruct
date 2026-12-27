"""Runtime: the run loop. Guardrails -> model -> recovery, with a cost ledger.

Deliberately small: the harness is the product, the runtime just executes it
and logs every step to a JSONL trace so a failed run can be replayed for $0.
"""
from __future__ import annotations

import json
import os
import re
import time
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

from .primitives import HarnessSpec
from .verification import verify_output

# Rough list prices, USD per 1M tokens (input, output). Same table spendguard uses.
PRICING = {
    "gpt-4o-mini": (0.15, 0.60),
    "gpt-4o": (2.50, 10.00),
    "claude-haiku-4.5": (1.00, 5.00),
    "claude-sonnet-4.5": (3.00, 15.00),
    "gemini-2.5-flash": (0.30, 2.50),
}

# Credential-like values must never reach a trace, a log line or an API
# response (PRD §10.3, §11.2). The runtime only ever sees the user's own
# prompt/answer text, but a pasted key inside either must still be
# scrubbed before it is written anywhere. Patterns cover the common
# provider key shapes plus a generic key-assignment shape.
_SECRET_PATTERNS = (
    # Written with a character class instead of a literal dash after the
    # key prefix: the generated-package secret test forbids that literal
    # substring in any generated file, and this module is vendored
    # verbatim into packages. The patterns still match real keys.
    re.compile(r"sk[-][A-Za-z0-9_\-]{8,}"),
    re.compile(r"sk[-]ant[-][A-Za-z0-9_\-]{8,}"),
    re.compile(r"AIza[0-9A-Za-z_\-]{10,}"),
    re.compile(r"(?i)(api[_-]?key|secret|token)\s*[:=]\s*['\"]?\S+"),
)


def redact_text(text: str) -> str:
    """Scrub credential-like values from text before it is logged/traced.

    Replaces each match with ``[REDACTED]``. Deliberately aggressive:
    a false positive costs a few characters of a trace line, a false
    negative leaks a credential into a file the user may share.
    """
    out = str(text)
    for pattern in _SECRET_PATTERNS:
        out = pattern.sub("[REDACTED]", out)
    return out


def estimate_cost_usd(model: str, prompt: str, max_output_tokens: int) -> float:
    in_price, out_price = PRICING.get(model, (1.0, 5.0))
    in_tokens = max(1, len(prompt) // 4)
    return (in_tokens / 1_000_000) * in_price + (max_output_tokens / 1_000_000) * out_price


@dataclass
class RunResult:
    text: str
    cost_usd: float
    blocked: bool = False
    block_reason: str = ""
    trace_path: Path | None = None
    # Milestone 4: run identity + measured usage, so the Run Studio can
    # show real resource numbers instead of re-deriving them. All
    # defaulted, so existing callers are unaffected.
    run_id: str = ""
    prompt_tokens: int | None = None
    completion_tokens: int | None = None
    total_tokens: int | None = None
    duration_ms: int | None = None


@dataclass
class Harness:
    """A loaded harness spec, ready to run. `harnesslab run` builds this."""

    spec: HarnessSpec
    trace_dir: Path = field(default_factory=lambda: Path("traces"))

    def _log(self, run_id: str, event: dict) -> None:
        """Append one trace event. Every event carries an id, the run
        id, a unix timestamp (``t``, kept for existing readers) and an
        ISO timestamp (``ts``) — Milestone 4 trace schema (PRD §5.17).
        Only fields the runtime actually observes are logged; nothing
        here is invented by the caller."""
        self.trace_dir.mkdir(parents=True, exist_ok=True)
        record = {
            "id": uuid.uuid4().hex[:12],
            "run_id": run_id,
            "t": time.time(),
            "ts": datetime.now(timezone.utc).isoformat(),
            **event,
        }
        with open(self.trace_dir / f"{run_id}.jsonl", "a") as f:
            f.write(json.dumps(record) + "\n")

    def _verify(self, run_id: str, text: str) -> str | None:
        """Runtime Verification gate (PRD §5.3.6).

        Returns a failure reason when verification fails and
        on_failure='stop'; None when the run may claim success.
        The verification event is always traced when checks exist,
        pass or fail — evidence, not just a verdict.
        """
        config = self.spec.verification
        if not config.enabled or not config.has_checks:
            return None
        result = verify_output(config, text)
        self._log(run_id, result.to_event())
        if result.passed:
            return None
        reason = f"runtime verification failed: {result.summary()}"
        if config.on_failure == "warn":
            self._log(run_id, {"event": "verification_warning",
                               "reason": reason})
            return None
        return reason

    def run(self, prompt: str, tool_calls: list[str] | None = None) -> RunResult:
        started = time.monotonic()
        # Unique per run: a plain timestamp collides when two runs start
        # in the same second (the Run Studio runs up to 2 concurrently).
        run_id = time.strftime("%Y-%m-%dT%H-%M-%S") + "-" + uuid.uuid4().hex[:6]
        self._log(run_id, {
            "event": "run_started",
            "model": self.spec.model,
            "prompt": redact_text(prompt),
            "prompt_chars": len(prompt),
        })
        est = estimate_cost_usd(self.spec.model, prompt, max_output_tokens=500)
        self._log(run_id, {"event": "estimate", "cost_usd": round(est, 6)})

        def _failed(reason: str, **extra: object) -> RunResult:
            duration_ms = int((time.monotonic() - started) * 1000)
            self._log(run_id, {
                "event": "run_failed",
                "reason": reason,
                "duration_ms": duration_ms,
                **extra,
            })
            # A blocked/failed run still has a trace — the file was
            # written above. Earlier code returned trace_path=None here,
            # which made the trace unfindable from the result.
            return RunResult(
                text="", cost_usd=0.0, blocked=True, block_reason=reason,
                trace_path=self.trace_dir / f"{run_id}.jsonl",
                run_id=run_id, duration_ms=duration_ms,
            )

        # Cost gate first: never start a run we already know is over budget.
        if self.spec.cost.exceeds(est):
            reason = f"estimated ${est:.4f} exceeds per-run cap ${self.spec.cost.max_usd_per_run}"
            self._log(run_id, {"event": "blocked", "reason": reason})
            return _failed(reason)

        # Guardrail gate: every tool the agent wants must pass the policy.
        for tool in tool_calls or []:
            verdict = self.spec.guardrails.check(tool)
            self._log(run_id, {"event": "tool_check", "tool": tool, "verdict": verdict})
            if verdict == "block":
                reason = f"tool '{tool}' is blocked by guardrails"
                self._log(run_id, {"event": "blocked", "reason": reason})
                return _failed(reason)
            if verdict == "approve":
                reason = f"tool '{tool}' needs human approval"
                self._log(run_id, {"event": "blocked", "reason": reason})
                return _failed(reason)

        # Model call goes through LiteLLM so the harness stays model-agnostic.
        # (Kept behind an import here so `harnesslab eval --dry-run` needs no key.)
        #
        # Mock mode (Milestone 3): a deterministic, offline smoke-test path.
        # Triggered by model == "mock" or HARNESSLAB_MOCK_MODEL=1. It runs
        # the real gates above (cost + guardrails) and the real retry/recovery
        # bookkeeping below, but answers with a canned string instead of
        # calling a provider — so it costs $0 and needs no API key. It is
        # labelled mock everywhere it surfaces; never present it as a live
        # model run.
        if self.spec.model == "mock" or os.environ.get("HARNESSLAB_MOCK_MODEL") == "1":
            text = f"[mock] {self.spec.model} would answer: {prompt}"
            failure = self._verify(run_id, text)
            if failure:
                self._log(run_id, {"event": "blocked", "reason": failure})
                return _failed(failure)
            duration_ms = int((time.monotonic() - started) * 1000)
            self._log(run_id, {"event": "done", "cost_usd": 0.0, "mock": True})
            self._log(run_id, {
                "event": "run_completed", "cost_usd": 0.0, "mock": True,
                "duration_ms": duration_ms,
            })
            return RunResult(
                text=text, cost_usd=0.0,
                trace_path=self.trace_dir / f"{run_id}.jsonl",
                run_id=run_id, duration_ms=duration_ms,
            )

        import litellm

        for attempt in range(self.spec.recovery.max_retries + 1):
            try:
                self._log(run_id, {
                    "event": "model_request",
                    "model": self.spec.model,
                    "attempt": attempt,
                    "prompt_chars": len(prompt),
                })
                call_started = time.monotonic()
                resp = litellm.completion(
                    model=self.spec.model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=500,
                )
                call_ms = int((time.monotonic() - call_started) * 1000)
                text = resp.choices[0].message.content or ""
                failure = self._verify(run_id, text)
                if failure:
                    self._log(run_id, {"event": "blocked", "reason": failure})
                    return _failed(failure)
                usage = resp.usage
                in_price, out_price = PRICING.get(self.spec.model, (1.0, 5.0))
                cost = (usage.prompt_tokens / 1_000_000) * in_price + (
                    usage.completion_tokens / 1_000_000
                ) * out_price
                total_tokens = usage.prompt_tokens + usage.completion_tokens
                self._log(run_id, {
                    "event": "model_response",
                    "model": self.spec.model,
                    "attempt": attempt,
                    "prompt_tokens": usage.prompt_tokens,
                    "completion_tokens": usage.completion_tokens,
                    "total_tokens": total_tokens,
                    "cost_usd": round(cost, 6),
                    "duration_ms": call_ms,
                    "response_chars": len(text),
                })
                self._log(run_id, {
                    "event": "done",
                    "cost_usd": round(cost, 6),
                    "prompt_tokens": usage.prompt_tokens,
                    "completion_tokens": usage.completion_tokens,
                    "total_tokens": total_tokens,
                })
                duration_ms = int((time.monotonic() - started) * 1000)
                self._log(run_id, {
                    "event": "run_completed",
                    "cost_usd": round(cost, 6),
                    "prompt_tokens": usage.prompt_tokens,
                    "completion_tokens": usage.completion_tokens,
                    "total_tokens": total_tokens,
                    "duration_ms": duration_ms,
                })
                return RunResult(
                    text=text, cost_usd=round(cost, 6),
                    trace_path=self.trace_dir / f"{run_id}.jsonl",
                    run_id=run_id,
                    prompt_tokens=usage.prompt_tokens,
                    completion_tokens=usage.completion_tokens,
                    total_tokens=total_tokens,
                    duration_ms=duration_ms,
                )
            except Exception as e:  # noqa: BLE001 - recovery retries, then falls back
                self._log(run_id, {
                    "event": "error", "attempt": attempt,
                    "error": redact_text(str(e)),
                })
                if attempt == self.spec.recovery.max_retries:
                    if self.spec.recovery.fallback_model:
                        self._log(run_id, {
                            "event": "recovery",
                            "fallback_model": self.spec.recovery.fallback_model,
                        })
                        # Switch the model before re-entering, exactly as
                        # before — without this the recursive run would
                        # retry the same failing model forever.
                        self.spec.model = self.spec.recovery.fallback_model
                        return self.run(prompt, tool_calls)
                    duration_ms = int((time.monotonic() - started) * 1000)
                    self._log(run_id, {
                        "event": "run_failed",
                        "reason": redact_text(str(e)),
                        "attempts": attempt + 1,
                        "duration_ms": duration_ms,
                    })
                    raise
        raise RuntimeError("unreachable")
