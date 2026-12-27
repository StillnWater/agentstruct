"""Bring Your Own Agent (BYOA): Level 1 outer-wrapper adapter (PRD §5.8–5.9).

Agenstruct must not force developers to rebuild an agent they already
have. This module wraps an existing Python callable — sync or async —
with the harness policies that can *actually* be enforced from outside
the callable:

Enforced (outer boundary):
- Pre-run cost-estimate gate against ``spec.cost`` (estimate only; the
  callable's real spend is unknown unless it reports it).
- Tool policy *if the agent cooperates*: the callable receives an
  :class:`AgentContext` and can call ``ctx.check_tool(name)`` before
  invoking a tool. Blocked / approval-required tools raise.
- Wall-clock timeout (async: task cancellation; sync: the caller stops
  waiting, but the worker thread cannot be killed — documented, not
  hidden).
- Structured JSONL trace with the same event schema as the native
  runtime, redacted before writing.
- Opt-in retries (``retry_safe=True``) using ``spec.recovery`` limits.
  Retrying an arbitrary callable can duplicate side effects, so it is
  never the default.

NOT enforced (honest contract, PRD §5.9 Level 1):
- Internal model calls, memory access, or tool calls the agent does
  not route through ``ctx.check_tool``.
- Real cost/token accounting unless the callable returns
  :class:`AgentOutput` with those fields. Unknown stays unknown
  (``None``), never zero.
- Streaming: a callable returning an async iterator is rejected with
  a clear error rather than silently consumed.

Capability matrix: :data:`CAPABILITY_MATRIX`.
"""
from __future__ import annotations

import asyncio
import inspect
import json
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from concurrent.futures import TimeoutError as FutureTimeoutError
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Awaitable, Callable, Union

from .primitives import HarnessSpec
from .runtime import RunResult, estimate_cost_usd, redact_text
from .verification import verify_output

CAPABILITY_MATRIX: dict[str, str] = {
    "integration_level": "1 (outer wrapper)",
    "pre_run_cost_estimate_gate": "supported (estimate only)",
    "tool_policy_via_context": "supported if agent calls ctx.check_tool",
    "internal_tool_interception": "unavailable",
    "internal_model_call_interception": "unavailable",
    "memory_interception": "unavailable",
    "timeout_async": "supported (task cancellation)",
    "timeout_sync": "partial (caller stops waiting; thread not killed)",
    "retries": "opt-in only (retry_safe=True)",
    "cost_token_accounting": "only if callable returns AgentOutput",
    "streaming": "unavailable",
    "trace": "supported (outer events + ctx.emit)",
}

AgentCallable = Callable[..., Union[Any, Awaitable[Any]]]


class ToolBlockedError(RuntimeError):
    """Raised by ctx.check_tool when guardrails block a tool."""


class ApprovalRequiredError(RuntimeError):
    """Raised by ctx.check_tool when a tool needs human approval.

    There is no interactive pause-and-resume flow; approval-required
    stops the run, matching the native runtime's behaviour.
    """


class AgentTimeoutError(TimeoutError):
    """The wrapped callable exceeded the configured timeout."""


@dataclass
class AgentOutput:
    """Optional structured return value for wrapped callables.

    Plain ``str`` returns are accepted; cost/tokens then stay unknown.
    """

    text: str
    cost_usd: float | None = None
    prompt_tokens: int | None = None
    completion_tokens: int | None = None


@dataclass
class AgentContext:
    """Cooperation surface handed to the wrapped callable.

    Callables may accept ``(task)`` or ``(task, ctx)``; arity is
    detected once at wrap time.
    """

    spec: HarnessSpec
    run_id: str
    _log: Callable[[dict], None]

    def check_tool(self, tool: str) -> str:
        """Apply guardrail policy before invoking ``tool``.

        Returns ``"allow"``; raises :class:`ToolBlockedError` or
        :class:`ApprovalRequiredError` otherwise. Every check is
        traced, including allowed ones.
        """
        verdict = self.spec.guardrails.check(tool)
        self._log({"event": "tool_check", "tool": tool, "verdict": verdict})
        if verdict == "block":
            raise ToolBlockedError(f"tool '{tool}' is blocked by guardrails")
        if verdict == "approve":
            raise ApprovalRequiredError(f"tool '{tool}' needs human approval")
        return verdict

    def emit(self, name: str, **fields: Any) -> None:
        """Record an agent-reported event in the trace (redacted)."""
        safe = {
            k: redact_text(v) if isinstance(v, str) else v
            for k, v in fields.items()
        }
        self._log({"event": "agent_event", "name": name, **safe})


def _accepts_context(fn: AgentCallable) -> bool:
    try:
        params = [
            p
            for p in inspect.signature(fn).parameters.values()
            if p.kind
            in (p.POSITIONAL_ONLY, p.POSITIONAL_OR_KEYWORD, p.VAR_POSITIONAL)
        ]
    except (TypeError, ValueError):
        return False
    return len(params) >= 2 or any(
        p.kind == p.VAR_POSITIONAL for p in params
    )


@dataclass
class WrappedAgent:
    """A user callable plus the harness policies enforceable outside it."""

    spec: HarnessSpec
    fn: AgentCallable
    trace_dir: Path = field(default_factory=lambda: Path("traces"))
    timeout_s: float | None = None
    retry_safe: bool = False
    estimate_gate: bool = True

    # -- tracing -----------------------------------------------------
    def _log(self, run_id: str, event: dict) -> None:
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

    # -- shared run scaffolding --------------------------------------
    def _begin(self, task: str) -> tuple[str, float, AgentContext, RunResult | None]:
        started = time.monotonic()
        run_id = time.strftime("%Y-%m-%dT%H-%M-%S") + "-" + uuid.uuid4().hex[:6]
        self._log(run_id, {
            "event": "run_started",
            "mode": "byoa",
            "integration_level": 1,
            "harness": self.spec.name,
            "prompt": redact_text(task),
            "prompt_chars": len(task),
        })
        ctx = AgentContext(
            spec=self.spec, run_id=run_id,
            _log=lambda e: self._log(run_id, e),
        )
        if self.estimate_gate:
            est = estimate_cost_usd(self.spec.model, task, max_output_tokens=500)
            self._log(run_id, {
                "event": "estimate", "cost_usd": round(est, 6),
                "basis": "spec model list price; agent spend unknown",
            })
            if self.spec.cost.exceeds(est):
                reason = (
                    f"estimated ${est:.4f} exceeds per-run cap "
                    f"${self.spec.cost.max_usd_per_run}"
                )
                self._log(run_id, {"event": "blocked", "reason": reason})
                return run_id, started, ctx, self._finish_failed(
                    run_id, started, reason)
        return run_id, started, ctx, None

    def _finish_failed(self, run_id: str, started: float, reason: str,
                       **extra: Any) -> RunResult:
        duration_ms = int((time.monotonic() - started) * 1000)
        self._log(run_id, {
            "event": "run_failed", "reason": redact_text(reason),
            "duration_ms": duration_ms, **extra,
        })
        return RunResult(
            text="", cost_usd=0.0, blocked=True,
            block_reason=redact_text(reason),
            trace_path=self.trace_dir / f"{run_id}.jsonl",
            run_id=run_id, duration_ms=duration_ms,
        )

    def _finish_ok(self, run_id: str, started: float, raw: Any) -> RunResult:
        if inspect.isasyncgen(raw) or inspect.isgenerator(raw):
            return self._finish_failed(
                run_id, started,
                "streaming callables are not supported by the Level 1 "
                "adapter; return a complete result instead")
        out = raw if isinstance(raw, AgentOutput) else AgentOutput(text=str(raw))
        config = self.spec.verification
        if config.enabled and config.has_checks:
            verdict = verify_output(config, out.text)
            self._log(run_id, verdict.to_event())
            if not verdict.passed:
                reason = f"runtime verification failed: {verdict.summary()}"
                if config.on_failure == "warn":
                    self._log(run_id, {"event": "verification_warning",
                                       "reason": reason})
                else:
                    self._log(run_id, {"event": "blocked", "reason": reason})
                    return self._finish_failed(run_id, started, reason)
        duration_ms = int((time.monotonic() - started) * 1000)
        total = None
        if out.prompt_tokens is not None and out.completion_tokens is not None:
            total = out.prompt_tokens + out.completion_tokens
        self._log(run_id, {
            "event": "done",
            "cost_usd": out.cost_usd,
            "cost_known": out.cost_usd is not None,
            "response_chars": len(out.text),
        })
        self._log(run_id, {
            "event": "run_completed",
            "cost_usd": out.cost_usd,
            "cost_known": out.cost_usd is not None,
            "duration_ms": duration_ms,
        })
        return RunResult(
            text=out.text,
            cost_usd=out.cost_usd if out.cost_usd is not None else 0.0,
            trace_path=self.trace_dir / f"{run_id}.jsonl",
            run_id=run_id,
            prompt_tokens=out.prompt_tokens,
            completion_tokens=out.completion_tokens,
            total_tokens=total,
            duration_ms=duration_ms,
        )

    def _call(self, task: str, ctx: AgentContext) -> Any:
        return self.fn(task, ctx) if _accepts_context(self.fn) else self.fn(task)

    @property
    def _max_attempts(self) -> int:
        return self.spec.recovery.max_retries + 1 if self.retry_safe else 1

    # -- sync ---------------------------------------------------------
    def run(self, task: str) -> RunResult:
        """Run a sync callable. Async callables must use :meth:`arun`."""
        if inspect.iscoroutinefunction(self.fn):
            raise TypeError(
                "wrapped callable is async; use `await agent.arun(task)`")
        run_id, started, ctx, early = self._begin(task)
        if early is not None:
            return early
        last_error: Exception | None = None
        for attempt in range(self._max_attempts):
            try:
                if self.timeout_s is None:
                    raw = self._call(task, ctx)
                else:
                    # Honest limit: on timeout the caller stops waiting
                    # but the worker thread keeps running (Python
                    # threads cannot be killed). Documented in the
                    # capability matrix.
                    pool = ThreadPoolExecutor(max_workers=1)
                    future = pool.submit(self._call, task, ctx)
                    try:
                        raw = future.result(timeout=self.timeout_s)
                    except FutureTimeoutError:
                        pool.shutdown(wait=False)
                        raise AgentTimeoutError(
                            f"agent exceeded timeout of {self.timeout_s}s "
                            "(worker thread may still be running)")
                    pool.shutdown(wait=False)
                return self._finish_ok(run_id, started, raw)
            except (ToolBlockedError, ApprovalRequiredError) as e:
                self._log(run_id, {"event": "blocked", "reason": str(e)})
                return self._finish_failed(run_id, started, str(e))
            except Exception as e:  # noqa: BLE001 - traced, then retried/raised
                last_error = e
                self._log(run_id, {
                    "event": "error", "attempt": attempt,
                    "error": redact_text(str(e)),
                })
        assert last_error is not None
        self._finish_failed(run_id, started, str(last_error),
                            attempts=self._max_attempts)
        raise last_error

    # -- async --------------------------------------------------------
    async def arun(self, task: str) -> RunResult:
        """Run an async (or sync) callable with real cancellation."""
        run_id, started, ctx, early = self._begin(task)
        if early is not None:
            return early
        last_error: Exception | None = None
        for attempt in range(self._max_attempts):
            try:
                raw = self._call(task, ctx)
                if inspect.isawaitable(raw):
                    if self.timeout_s is None:
                        raw = await raw
                    else:
                        try:
                            raw = await asyncio.wait_for(
                                raw, timeout=self.timeout_s)
                        except asyncio.TimeoutError:
                            raise AgentTimeoutError(
                                f"agent exceeded timeout of "
                                f"{self.timeout_s}s (task cancelled)")
                return self._finish_ok(run_id, started, raw)
            except (ToolBlockedError, ApprovalRequiredError) as e:
                self._log(run_id, {"event": "blocked", "reason": str(e)})
                return self._finish_failed(run_id, started, str(e))
            except Exception as e:  # noqa: BLE001 - traced, then retried/raised
                last_error = e
                self._log(run_id, {
                    "event": "error", "attempt": attempt,
                    "error": redact_text(str(e)),
                })
        assert last_error is not None
        self._finish_failed(run_id, started, str(last_error),
                            attempts=self._max_attempts)
        raise last_error


def wrap_agent(
    spec: HarnessSpec,
    fn: AgentCallable,
    *,
    trace_dir: Path | str = Path("traces"),
    timeout_s: float | None = None,
    retry_safe: bool = False,
    estimate_gate: bool = True,
) -> WrappedAgent:
    """Wrap an existing Python agent callable with harness policies.

    >>> spec = HarnessSpec(name="support")
    >>> agent = wrap_agent(spec, lambda task: f"answer: {task}")
    >>> agent.run("where is my order?").text
    'answer: where is my order?'
    """
    return WrappedAgent(
        spec=spec, fn=fn, trace_dir=Path(trace_dir),
        timeout_s=timeout_s, retry_safe=retry_safe,
        estimate_gate=estimate_gate,
    )
