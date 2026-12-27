"""Runtime Verification: prove this run finished before claiming success.

PRD §5.3 category 6. Runtime verification checks *a particular
execution* against its completion requirements; offline evaluation
measures performance across a dataset. They are separate subsystems —
this module never computes dataset metrics, and evals never gate a
single run's success claim.

Checks are deterministic assertions over the run's output text:
required/forbidden substrings, length bounds, and optional JSON
structure. No model call, no fabricated judgement: every check either
ran and passed, ran and failed, or was not configured.
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field

from .primitives import Verification


@dataclass
class CheckResult:
    name: str
    passed: bool
    detail: str = ""


@dataclass
class VerificationResult:
    passed: bool
    checks: list[CheckResult] = field(default_factory=list)

    @property
    def failures(self) -> list[CheckResult]:
        return [c for c in self.checks if not c.passed]

    def summary(self) -> str:
        if not self.checks:
            return "no verification checks configured"
        failed = self.failures
        if not failed:
            return f"all {len(self.checks)} verification checks passed"
        return "; ".join(f"{c.name}: {c.detail}" for c in failed)

    def to_event(self) -> dict:
        """Trace event payload: evidence, not just a verdict."""
        return {
            "event": "verification",
            "passed": self.passed,
            "checks": [
                {"name": c.name, "passed": c.passed, "detail": c.detail}
                for c in self.checks
            ],
        }


def verify_output(config: Verification, text: str) -> VerificationResult:
    """Run every configured deterministic check against ``text``."""
    checks: list[CheckResult] = []
    if not config.enabled:
        return VerificationResult(passed=True, checks=[])

    for needle in config.must_contain:
        checks.append(CheckResult(
            name=f"must_contain:{needle}",
            passed=needle in text,
            detail="" if needle in text else f"output does not contain {needle!r}",
        ))
    for needle in config.must_not_contain:
        checks.append(CheckResult(
            name=f"must_not_contain:{needle}",
            passed=needle not in text,
            detail="" if needle not in text else f"output contains forbidden {needle!r}",
        ))
    if config.min_chars > 0:
        checks.append(CheckResult(
            name="min_chars",
            passed=len(text) >= config.min_chars,
            detail="" if len(text) >= config.min_chars
            else f"output is {len(text)} chars, minimum is {config.min_chars}",
        ))
    if config.max_chars is not None:
        checks.append(CheckResult(
            name="max_chars",
            passed=len(text) <= config.max_chars,
            detail="" if len(text) <= config.max_chars
            else f"output is {len(text)} chars, maximum is {config.max_chars}",
        ))
    if config.require_json or config.json_required_keys:
        try:
            parsed = json.loads(text)
        except (ValueError, TypeError):
            checks.append(CheckResult(
                name="require_json", passed=False,
                detail="output is not valid JSON"))
        else:
            checks.append(CheckResult(name="require_json", passed=True))
            for key in config.json_required_keys:
                present = isinstance(parsed, dict) and key in parsed
                checks.append(CheckResult(
                    name=f"json_key:{key}",
                    passed=present,
                    detail="" if present else f"JSON output missing key {key!r}",
                ))
    return VerificationResult(
        passed=all(c.passed for c in checks), checks=checks)
