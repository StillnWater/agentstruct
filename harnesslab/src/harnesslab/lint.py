"""Harness Lint: ESLint for harnesses.

Checks a HarnessSpec for broken configs *before* you run anything — the kind
of mistake every visual builder lets you make and only finds out at runtime,
after you've paid for the model call.

Rules are ordered from most to least expensive to discover at runtime.
Each finding names the primitive it belongs to and a one-line fix, so the
canvas can paint it red/yellow on the node itself.
"""
from __future__ import annotations

from dataclasses import dataclass

from .primitives import HarnessSpec
from .runtime import PRICING, estimate_cost_usd


@dataclass
class LintFinding:
    severity: str  # "error" | "warning"
    primitive: str  # Memory | Context Budget | Guardrails | Cost Budget | Recovery | Evals
    rule: str
    message: str
    fix: str

    def __str__(self) -> str:
        mark = "ERROR" if self.severity == "error" else "warn "
        return f"[{mark}] {self.primitive}: {self.message} — {self.fix}"


def lint_spec(spec: HarnessSpec) -> list[LintFinding]:
    findings: list[LintFinding] = []
    ctx, mem, grd, cost, rec = spec.context, spec.memory, spec.guardrails, spec.cost, spec.recovery

    # --- Context Budget -------------------------------------------------
    if ctx.max_tokens <= 0:
        findings.append(LintFinding("error", "Context Budget", "max_tokens<=0",
            f"max_tokens is {ctx.max_tokens}, so no context can ever fit.",
            "Set max_tokens to a positive number (e.g. 8000)."))
    if ctx.compact_at >= ctx.max_tokens > 0:
        findings.append(LintFinding("error", "Context Budget", "compact_at>=max_tokens",
            f"compact_at ({ctx.compact_at}) is >= max_tokens ({ctx.max_tokens}) — compaction never triggers, so the run dies at the cap instead.",
            f"Set compact_at below max_tokens (e.g. {max(1, ctx.max_tokens * 3 // 4)})."))
    if ctx.compact_at <= 0 and ctx.max_tokens > 0:
        findings.append(LintFinding("error", "Context Budget", "compact_at<=0",
            "compact_at is 0 or negative — compaction is effectively off.",
            "Set compact_at to ~75% of max_tokens."))
    if not ctx.never_drop:
        findings.append(LintFinding("warning", "Context Budget", "never_drop-empty",
            "never_drop is empty — compaction may drop the system prompt itself.",
            'Add "system" to never_drop.'))

    # --- Memory ---------------------------------------------------------
    if mem.store == "none" and mem.persist:
        findings.append(LintFinding("error", "Memory", "persist-without-store",
            f"persist lists {mem.persist} but store is 'none' — nothing is actually kept.",
            'Set store to "sqlite" or "json", or clear persist.'))
    if mem.store not in ("sqlite", "json", "none"):
        findings.append(LintFinding("warning", "Memory", "unknown-store",
            f"store is {mem.store!r} — the runtime only knows sqlite, json and none.",
            'Use "sqlite" for local-first persistence.'))
    if mem.forget_after_days == 0 and mem.persist:
        findings.append(LintFinding("warning", "Memory", "forget-immediately",
            f"forget_after_days is 0 while persist is on — everything is forgotten immediately.",
            "Set forget_after_days to 30, or clear persist if you want no memory."))
    if mem.forget_after_days < 0:
        findings.append(LintFinding("error", "Memory", "forget-negative",
            "forget_after_days is negative.",
            "Set it to 0 (forget immediately) or a positive number of days."))

    # --- Guardrails -----------------------------------------------------
    both = set(grd.allowed_tools) & set(grd.blocked)
    for tool in sorted(both):
        findings.append(LintFinding("error", "Guardrails", "allowed-and-blocked",
            f"tool {tool!r} is in both allowed_tools and blocked — the check can never pass it.",
            f"Remove {tool!r} from one of the two lists."))
    both = set(grd.needs_approval) & set(grd.blocked)
    for tool in sorted(both):
        findings.append(LintFinding("error", "Guardrails", "approval-and-blocked",
            f"tool {tool!r} is in both needs_approval and blocked — it will be blocked, never approved.",
            f"Remove {tool!r} from blocked if a human should be able to approve it."))
    if not grd.allowed_tools and not grd.blocked:
        findings.append(LintFinding("warning", "Guardrails", "no-guardrail",
            "No allowlist and no blocklist — every tool the model invents is allowed.",
            "Add the tools your agent may call to allowed_tools."))

    # --- Cost Budget ----------------------------------------------------
    if cost.max_usd_per_run <= 0:
        findings.append(LintFinding("error", "Cost Budget", "cap<=0",
            f"max_usd_per_run is {cost.max_usd_per_run} — every run is over budget before it starts.",
            "Set max_usd_per_run to a positive amount (e.g. 0.50)."))
    else:
        one_call = estimate_cost_usd(spec.model, "x" * 100, 500)
        if cost.max_usd_per_run < one_call:
            findings.append(LintFinding("warning", "Cost Budget", "cap-below-one-call",
                f"max_usd_per_run (${cost.max_usd_per_run:.4f}) is below the cost of a single short call (~${one_call:.4f}) — no run can ever succeed.",
                "Raise max_usd_per_run, or switch to a cheaper model."))
    if cost.max_usd_per_user_per_day < cost.max_usd_per_run:
        findings.append(LintFinding("warning", "Cost Budget", "daily-below-per-run",
            f"daily cap (${cost.max_usd_per_user_per_day:.2f}) is below the per-run cap (${cost.max_usd_per_run:.2f}) — the first run can exhaust the whole day.",
            "Set the daily cap above the per-run cap."))
    if spec.model not in PRICING:
        findings.append(LintFinding("warning", "Cost Budget", "unknown-model-price",
            f"model {spec.model!r} has no price in the table — cost estimates are guesses.",
            "Add its price to the pricing table, or use a listed model."))

    # --- Recovery -------------------------------------------------------
    if rec.max_retries == 0 and rec.fallback_model is None:
        findings.append(LintFinding("warning", "Recovery", "no-retry-no-fallback",
            "max_retries is 0 and there is no fallback_model — one failed model call kills the run.",
            "Set max_retries to 2, or add a fallback_model."))
    if rec.max_retries < 0:
        findings.append(LintFinding("error", "Recovery", "retries-negative",
            "max_retries is negative.", "Set it to 0 or more."))
    if rec.stop_on_loop <= 0:
        findings.append(LintFinding("warning", "Recovery", "loop-detection-off",
            "stop_on_loop is 0 or negative — an agent looping forever is never stopped.",
            "Set stop_on_loop to 3."))

    # --- Evals ----------------------------------------------------------
    if not spec.evals:
        findings.append(LintFinding("warning", "Evals", "no-evals",
            "No eval cases — you can run the harness but never measure whether a change helped.",
            "Add at least one eval case with a success criterion."))
    for case in spec.evals:
        if not case.must_contain and not case.must_not_contain and case.max_cost_usd is None:
            findings.append(LintFinding("warning", "Evals", "eval-no-criteria",
                f"eval {case.name!r} has no success criteria — it passes no matter what the answer is.",
                "Add must_contain, must_not_contain, or a max_cost_usd."))
    # --- Runtime Verification -------------------------------------------
    ver = spec.verification
    if ver.enabled and not ver.has_checks:
        findings.append(LintFinding("warning", "Runtime Verification", "no-checks-configured",
            "Verification is enabled but no checks are configured, so no gate is applied.",
            "Add must_contain / length / JSON checks, or disable verification."))
    if ver.max_chars is not None and ver.min_chars > ver.max_chars:
        findings.append(LintFinding("error", "Runtime Verification", "min-chars>max-chars",
            f"min_chars ({ver.min_chars}) exceeds max_chars ({ver.max_chars}) — no output can pass.",
            "Set min_chars at or below max_chars."))
    overlap = sorted(set(ver.must_contain) & set(ver.must_not_contain))
    if overlap:
        findings.append(LintFinding("error", "Runtime Verification", "contain-overlap",
            f"{overlap} must both appear and not appear — verification can never pass.",
            "Remove the overlap from one list."))
    if ver.on_failure not in ("stop", "warn"):
        findings.append(LintFinding("error", "Runtime Verification", "unknown-on-failure",
            f"on_failure is {ver.on_failure!r}; only 'stop' and 'warn' are honoured.",
            "Set on_failure to 'stop' or 'warn'."))

    return findings
