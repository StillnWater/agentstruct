"""Harness A/B comparison (Milestone 5B-2, PRD §5.20, F19).

A comparison is a deterministic, local computation over *already
recorded* evaluation evidence — it never executes a harness, never
calls a provider, never starts a subprocess, never rebuilds anything
and never mutates an evaluation record, a trace, a dataset or a spec.
It answers, from the two persisted evaluation records alone: which
cases improved, regressed, stayed the same or cannot be compared, and
how the recorded cost and latency differ — with the sample size and
the limits of the evidence stated next to every number.

Compatibility is the gate, not an afterthought. Both evaluations
must pin the exact same dataset version (id, version, fingerprint
*and* the canonical case snapshot they recorded), run in the same
mode, and represent different harness builds (different spec
fingerprints, or the same spec under a different exporter version).
Live comparisons additionally require the same model. Anything that
fails a mandatory check refuses the comparison with the precise
field that differs — the frontend may preview the checks, but this
module is authoritative.

Storage: ``~/.agenstruct/comparisons/<comparison_id>/record.json``
(``AGENSTRUCT_COMPARISONS_DIR`` overrides it, used by the tests) —
the same convention as datasets (5A) and evaluations (5A): atomic
writes, server-generated ids, strict id validation, no database, no
index file (history is the directory listing, tolerant of a corrupt
individual record).

Honesty rules, enforced here so the UI cannot drift from them:
* Cases are paired by stable identity (the case *name*), never by
  array position; a case with no recorded result on one or both
  sides is ``incomparable`` with a reason, never silently dropped.
* An ``error`` result is never classified as a failure — the
  evaluator never got an answer to check.
* Pass rates use only cases with a genuinely comparable pass/fail
  outcome on both sides; errors and missing results never enter a
  denominator, and the denominator is always shown with the rate.
* Cost, latency and token deltas use the *same paired subset* on
  both sides. A missing value stays missing (``None``) — it is
  never zero. ``Delta = candidate - baseline`` everywhere.
* No statistical significance, confidence level, reliability score
  or universal winner is computed or implied. The analysis is
  descriptive; below 30 comparable cases the record carries the
  small-sample warning, and mock/dry-run comparisons carry their
  mode disclaimers.
"""
from __future__ import annotations

import json
import os
import re
import threading
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

from .evaluations import EvalRecord, TERMINAL_EVAL_STATUSES

COMPARISON_SCHEMA_VERSION = 1
SMALL_SAMPLE_THRESHOLD = 30

COMPARISON_ID_RE = re.compile(r"^cmp_[0-9a-f]{12}$")
_EVAL_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$")

CLASSIFICATIONS = ("improved", "regressed", "unchanged", "incomparable")
COMPARABLE_STATUSES = ("passed", "failed")


def get_comparisons_dir() -> Path:
    """Local comparison-record directory (PRD §5.20: local persistence)."""
    override = os.environ.get("AGENSTRUCT_COMPARISONS_DIR")
    if override:
        return Path(override)
    return Path.home() / ".agenstruct" / "comparisons"


def _median(values: list[float]) -> float | None:
    """Median of a non-empty list, else None. No invented values."""
    if not values:
        return None
    ordered = sorted(values)
    n = len(ordered)
    mid = n // 2
    if n % 2:
        return float(ordered[mid])
    return (ordered[mid - 1] + ordered[mid]) / 2.0


def _canonical_cases(cases: list[dict]) -> str:
    """The exact recorded case snapshot, in canonical form. Order
    matters — it is part of the dataset fingerprint (datasets.py)."""
    return json.dumps(cases, sort_keys=True)


def _result_by_name(record: EvalRecord) -> dict[str, dict]:
    return {
        r["name"]: r
        for r in record.results
        if isinstance(r, dict) and r.get("name")
    }


def _status_of(result: dict | None) -> str | None:
    """A result's outcome status, deriving it from ``passed`` only
    when the record predates the explicit status field."""
    if result is None:
        return None
    status = result.get("status")
    if status:
        return str(status)
    return "passed" if result.get("passed") else "failed"


# ---------------------------------------------------------------------------
# Compatibility
# ---------------------------------------------------------------------------

@dataclass
class CompatibilityCheck:
    id: str
    label: str
    passed: bool
    severity: str  # "error" (blocks creation) or "warning" (recorded, shown)
    message: str

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "label": self.label,
            "passed": self.passed,
            "severity": self.severity,
            "message": self.message,
        }


def check_compatibility(
    baseline: EvalRecord, candidate: EvalRecord
) -> list[CompatibilityCheck]:
    """Every compatibility rule, in the order the UI presents them.

    Pure: reads the two records, computes nothing else. An "error"
    check that fails blocks comparison creation; a "warning" check
    that fails is recorded on the comparison and shown, but does not
    block it.
    """
    checks: list[CompatibilityCheck] = []

    def check(check_id: str, label: str, passed: bool, severity: str, message: str) -> None:
        checks.append(CompatibilityCheck(check_id, label, passed, severity, message))

    check(
        "same_evaluation",
        "Different evaluations",
        baseline.eval_id != candidate.eval_id,
        "error",
        "Baseline and candidate are the same evaluation — pick two different records."
        if baseline.eval_id == candidate.eval_id
        else "Baseline and candidate are two different evaluation records.",
    )
    for side, rec in (("baseline", baseline), ("candidate", candidate)):
        check(
            f"{side}_terminal",
            f"{side.capitalize()} evaluation finished",
            rec.status in TERMINAL_EVAL_STATUSES,
            "error",
            f"The {side} evaluation is still {rec.status} — wait for it to finish before comparing."
            if rec.status not in TERMINAL_EVAL_STATUSES
            else f"The {side} evaluation reached a terminal status ({rec.status}).",
        )
    check(
        "dataset_id",
        "Same dataset",
        baseline.dataset_id == candidate.dataset_id,
        "error",
        f"Dataset id differs: baseline ran {baseline.dataset_id or '—'}, "
        f"candidate ran {candidate.dataset_id or '—'}."
        if baseline.dataset_id != candidate.dataset_id
        else f"Both evaluations ran dataset {baseline.dataset_id}.",
    )
    check(
        "dataset_version",
        "Same dataset version",
        baseline.dataset_version == candidate.dataset_version,
        "error",
        f"Dataset version differs: baseline ran v{baseline.dataset_version}, "
        f"candidate ran v{candidate.dataset_version}."
        if baseline.dataset_version != candidate.dataset_version
        else f"Both evaluations ran dataset version {baseline.dataset_version}.",
    )
    check(
        "dataset_fingerprint",
        "Same dataset fingerprint",
        baseline.dataset_fingerprint == candidate.dataset_fingerprint,
        "error",
        "Dataset fingerprint differs — the datasets are not the same version, "
        "even if their names match."
        if baseline.dataset_fingerprint != candidate.dataset_fingerprint
        else "Dataset fingerprints match.",
    )
    check(
        "dataset_snapshot",
        "Same recorded case snapshot",
        _canonical_cases(baseline.cases) == _canonical_cases(candidate.cases),
        "error",
        "The recorded case snapshots differ — the two evaluations did not "
        "run the same cases, even though the dataset identity fields match."
        if _canonical_cases(baseline.cases) != _canonical_cases(candidate.cases)
        else "The recorded case snapshots are identical.",
    )
    same_build = (
        baseline.spec_hash == candidate.spec_hash
        and baseline.exporter_version == candidate.exporter_version
    )
    check(
        "harness_identity",
        "Different harness builds",
        not same_build,
        "error",
        "Both records represent the same harness build identity (same spec "
        "fingerprint and same exporter version) — there is nothing to compare."
        if same_build
        else "The two records represent different harness builds.",
    )
    check(
        "exporter_version",
        "Exporter version",
        baseline.exporter_version == candidate.exporter_version,
        "warning",
        f"Exporter version differs (baseline v{baseline.exporter_version}, "
        f"candidate v{candidate.exporter_version}) — the difference may come "
        "from the exporter, not the harness."
        if baseline.exporter_version != candidate.exporter_version
        else f"Both builds used exporter v{baseline.exporter_version}.",
    )
    check(
        "mode",
        "Same execution mode",
        baseline.mode == candidate.mode,
        "error",
        f"Execution mode differs: baseline ran {baseline.mode}, candidate ran "
        f"{candidate.mode} — a live run cannot be compared with a mock or "
        "dry-run one."
        if baseline.mode != candidate.mode
        else f"Both evaluations ran in {baseline.mode} mode.",
    )
    if baseline.mode == "live" and candidate.mode == "live":
        check(
            "model",
            "Same provider model",
            baseline.model == candidate.model,
            "error",
            f"Model differs for a live comparison: baseline used {baseline.model}, "
            f"candidate used {candidate.model} — a model change is not a "
            "harness change."
            if baseline.model != candidate.model
            else f"Both live evaluations used model {baseline.model}.",
        )
    elif baseline.model != candidate.model:
        check(
            "model",
            "Model",
            True,
            "warning",
            f"Models differ (baseline {baseline.model or '—'}, candidate "
            f"{candidate.model or '—'}). In {baseline.mode} mode this does not "
            "block the comparison, but mock outputs embed the model name, so "
            "an outcome difference may reflect the model label rather than "
            "the harness."
            if baseline.mode == "mock"
            else f"Models differ (baseline {baseline.model or '—'}, candidate "
            f"{candidate.model or '—'}). Dry-run costs are model-priced, so "
            "the cost delta partly reflects the model change.",
        )
    for side, rec in (("baseline", baseline), ("candidate", candidate)):
        check(
            f"{side}_complete",
            f"{side.capitalize()} evaluation completed",
            rec.status == "completed",
            "warning",
            f"The {side} evaluation did not complete (status: {rec.status}) — "
            "only its available evidence is compared."
            if rec.status != "completed"
            else f"The {side} evaluation completed.",
        )

    # Usable evidence: at least one case with a comparable pass/fail
    # outcome on both sides. Without it there is nothing to compare,
    # and an empty comparison would be worse than a refusal.
    base_by_name = _result_by_name(baseline)
    cand_by_name = _result_by_name(candidate)
    names = {c.get("name") for c in baseline.cases if isinstance(c, dict) and c.get("name")}
    names |= {c.get("name") for c in candidate.cases if isinstance(c, dict) and c.get("name")}
    usable = sum(
        1
        for name in names
        if _status_of(base_by_name.get(name)) in COMPARABLE_STATUSES
        and _status_of(cand_by_name.get(name)) in COMPARABLE_STATUSES
    )
    check(
        "usable_evidence",
        "Comparable evidence exists",
        usable > 0,
        "error",
        "No case has a comparable pass/fail outcome on both sides — "
        "every shared case is missing a result or errored on at least one side."
        if usable == 0
        else f"{usable} case{'s' if usable != 1 else ''} have a comparable "
        "pass/fail outcome on both sides.",
    )
    return checks


# ---------------------------------------------------------------------------
# Per-case comparison
# ---------------------------------------------------------------------------

def classify_case(
    baseline_result: dict | None, candidate_result: dict | None
) -> tuple[str, str | None]:
    """Classify one case from its two recorded results.

    Returns (classification, reason). ``reason`` is None for a
    comparable outcome and a human-readable explanation otherwise.
    An error is never a failure: the evaluator never got an answer
    to check, so there is no outcome to compare.
    """
    base_status = _status_of(baseline_result)
    cand_status = _status_of(candidate_result)
    if baseline_result is None and candidate_result is None:
        return "incomparable", "No result recorded on either side."
    if baseline_result is None:
        return "incomparable", "No result recorded on the baseline."
    if candidate_result is None:
        return "incomparable", "No result recorded on the candidate."
    if base_status == "error" and cand_status == "error":
        return "incomparable", "Both sides errored — no outcome to compare."
    if base_status == "error":
        failures = baseline_result.get("failures") or []
        detail = f" {failures[0]}" if failures else ""
        return "incomparable", f"Baseline errored, so no outcome was recorded.{detail}"
    if cand_status == "error":
        failures = candidate_result.get("failures") or []
        detail = f" {failures[0]}" if failures else ""
        return "incomparable", f"Candidate errored, so no outcome was recorded.{detail}"
    if base_status not in COMPARABLE_STATUSES or cand_status not in COMPARABLE_STATUSES:
        return "incomparable", (
            f"Outcome statuses ({base_status or '—'} / {cand_status or '—'}) "
            "do not support a fair pass/fail comparison."
        )
    if base_status == "failed" and cand_status == "passed":
        return "improved", None
    if base_status == "passed" and cand_status == "failed":
        return "regressed", None
    return "unchanged", None


def _evidence_value(result: dict | None, field: str) -> int | float | str | None:
    """One recorded per-case value, or None when there is no usable
    evidence for it. A cost on an errored case is not evidence — the
    case never ran, so its recorded $0.00 is not a cost."""
    if result is None:
        return None
    if field == "cost_usd" and _status_of(result) == "error":
        return None
    value = result.get(field)
    return value if isinstance(value, (int, float, str)) else None


def _compare_case(
    name: str, baseline_result: dict | None, candidate_result: dict | None
) -> dict:
    classification, reason = classify_case(baseline_result, candidate_result)
    return {
        "name": name,
        "classification": classification,
        "reason": reason,
        "baseline_status": _status_of(baseline_result),
        "candidate_status": _status_of(candidate_result),
        "baseline_output": _evidence_value(baseline_result, "output"),
        "candidate_output": _evidence_value(candidate_result, "output"),
        "baseline_duration_ms": _evidence_value(baseline_result, "duration_ms"),
        "candidate_duration_ms": _evidence_value(candidate_result, "duration_ms"),
        "baseline_cost_usd": _evidence_value(baseline_result, "cost_usd"),
        "candidate_cost_usd": _evidence_value(candidate_result, "cost_usd"),
        "baseline_total_tokens": _evidence_value(baseline_result, "total_tokens"),
        "candidate_total_tokens": _evidence_value(candidate_result, "total_tokens"),
        "baseline_trace_id": _evidence_value(baseline_result, "trace_id"),
        "candidate_trace_id": _evidence_value(candidate_result, "trace_id"),
        "baseline_failures": list(baseline_result.get("failures") or [])
        if baseline_result else [],
        "candidate_failures": list(candidate_result.get("failures") or [])
        if candidate_result else [],
    }


def _paired_values(
    cases: list[dict], field: str
) -> tuple[list[float], list[float]]:
    """(baseline, candidate) values for the same paired subset: both
    sides recorded the field *and* both sides have a comparable
    pass/fail outcome. A missing value on either side drops the pair
    from both sides — the delta is never computed over mismatched
    subsets."""
    base_values: list[float] = []
    cand_values: list[float] = []
    for case in cases:
        if case["classification"] not in ("improved", "regressed", "unchanged"):
            continue
        base_field = f"baseline_{field}"
        cand_field = f"candidate_{field}"
        base_value = case.get(base_field)
        cand_value = case.get(cand_field)
        if isinstance(base_value, (int, float)) and isinstance(cand_value, (int, float)):
            base_values.append(float(base_value))
            cand_values.append(float(cand_value))
    return base_values, cand_values


def _compute_metrics(
    cases: list[dict], mode: str, cost_estimated: bool
) -> dict:
    """Aggregate metrics from the per-case comparisons only. Every
    number derives from recorded evidence; a metric with no usable
    pairs is None, never zero."""
    improved = sum(1 for c in cases if c["classification"] == "improved")
    regressed = sum(1 for c in cases if c["classification"] == "regressed")
    unchanged = sum(1 for c in cases if c["classification"] == "unchanged")
    incomparable = sum(1 for c in cases if c["classification"] == "incomparable")
    comparable = improved + regressed + unchanged
    base_passed = sum(
        1 for c in cases
        if c["classification"] in ("improved", "regressed", "unchanged")
        and c["baseline_status"] == "passed"
    )
    cand_passed = sum(
        1 for c in cases
        if c["classification"] in ("improved", "regressed", "unchanged")
        and c["candidate_status"] == "passed"
    )
    base_rate = (base_passed / comparable) if comparable else None
    cand_rate = (cand_passed / comparable) if comparable else None
    delta_pp = (
        round((cand_rate - base_rate) * 100, 2)
        if base_rate is not None and cand_rate is not None
        else None
    )

    base_costs, cand_costs = _paired_values(cases, "cost_usd")
    base_cost = round(sum(base_costs), 6) if base_costs else None
    cand_cost = round(sum(cand_costs), 6) if cand_costs else None
    cost_delta = (
        round(cand_cost - base_cost, 6)
        if base_cost is not None and cand_cost is not None
        else None
    )
    cost_delta_pct = None
    if base_cost is not None and cand_cost is not None and base_cost != 0:
        cost_delta_pct = round((cand_cost - base_cost) / base_cost * 100, 2)

    base_durations, cand_durations = _paired_values(cases, "duration_ms")
    base_median = _median(base_durations)
    cand_median = _median(cand_durations)
    latency_delta = (
        round(cand_median - base_median, 2)
        if base_median is not None and cand_median is not None
        else None
    )

    base_tokens, cand_tokens = _paired_values(cases, "total_tokens")
    base_tokens_total = int(sum(base_tokens)) if base_tokens else None
    cand_tokens_total = int(sum(cand_tokens)) if cand_tokens else None

    return {
        "total_cases": len(cases),
        "improved": improved,
        "regressed": regressed,
        "unchanged": unchanged,
        "incomparable": incomparable,
        "comparable": comparable,
        "baseline_pass_rate": base_rate,
        "candidate_pass_rate": cand_rate,
        "pass_rate_delta_pp": delta_pp,
        "baseline_cost_usd": base_cost,
        "candidate_cost_usd": cand_cost,
        "cost_delta_usd": cost_delta,
        "cost_delta_pct": cost_delta_pct,
        "cost_pairs": len(base_costs),
        "cost_estimated": bool(cost_estimated),
        "baseline_median_duration_ms": base_median,
        "candidate_median_duration_ms": cand_median,
        "latency_delta_ms": latency_delta,
        "latency_pairs": len(base_durations),
        "baseline_total_tokens": base_tokens_total,
        "candidate_total_tokens": cand_tokens_total,
        "token_pairs": len(base_tokens),
    }


def build_comparison(
    baseline: EvalRecord, candidate: EvalRecord,
    comparison_id: str, created_at: str,
) -> tuple[dict | None, dict | None]:
    """Build the immutable comparison record from two evaluation
    records, or refuse. Returns (record, None) or (None, error dict
    with ``error`` / ``code`` / ``checks``). Pure computation — no
    I/O, no execution, no mutation of either source record."""
    checks = check_compatibility(baseline, candidate)
    errors = [c for c in checks if not c.passed and c.severity == "error"]
    if errors:
        return None, {
            "error": errors[0].message,
            "code": "incompatible",
            "checks": [c.to_dict() for c in checks],
        }

    base_by_name = _result_by_name(baseline)
    cand_by_name = _result_by_name(candidate)
    # Build against the exact recorded snapshot so a missing result
    # is visible as incomparable, not silently absent. Snapshot
    # order is kept; a result with no snapshot entry (which should
    # not happen) is appended so its evidence is not lost.
    names: list[str] = []
    for case in baseline.cases:
        if isinstance(case, dict) and case.get("name") and case["name"] not in names:
            names.append(case["name"])
    for case in candidate.cases:
        if isinstance(case, dict) and case.get("name") and case["name"] not in names:
            names.append(case["name"])
    for name in list(base_by_name) + list(cand_by_name):
        if name not in names:
            names.append(name)
    cases = [
        _compare_case(name, base_by_name.get(name), cand_by_name.get(name))
        for name in names
    ]

    mode = baseline.mode
    cost_estimated = bool(
        mode == "dry-run"
        or (baseline.metrics or {}).get("cost_estimated")
        or (candidate.metrics or {}).get("cost_estimated")
    )
    metrics = _compute_metrics(cases, mode, cost_estimated)
    complete = baseline.status == "completed" and candidate.status == "completed"

    warnings: list[str] = []
    for c in checks:
        if not c.passed and c.severity == "warning":
            warnings.append(c.message)
    if metrics["incomparable"] > 0:
        warnings.append(
            f"{metrics['incomparable']} of {metrics['total_cases']} cases could "
            "not be compared (missing or error evidence) — they are excluded "
            "from the pass rates and deltas."
        )
    if not complete:
        warnings.append(
            "At least one evaluation did not complete — this comparison "
            "covers only the evidence that was recorded."
        )

    notes: list[str] = [
        "Descriptive analysis only — this comparison reports recorded "
        "outcomes; it does not establish statistical significance.",
    ]
    if metrics["comparable"] < SMALL_SAMPLE_THRESHOLD:
        notes.append(
            f"Small sample — {metrics['comparable']} comparable cases. Treat "
            "outcome differences as directional evidence, not a "
            "statistically established improvement."
        )
    if mode == "mock":
        notes.append(
            "Mock comparison: a plumbing and integration check, not a "
            "model-quality benchmark. The canned answers prove the "
            "harness and evaluator ran; they say nothing about real "
            "model quality."
        )
    elif mode == "dry-run":
        notes.append(
            "Dry-run comparison: structural and estimate-only evidence, "
            "not a model-quality benchmark. Costs are pre-run estimates; "
            "cases blocked by the cost gate contribute $0 to the total."
        )
    elif mode == "live":
        notes.append(
            "Live model executions can vary between runs — a repeated "
            "evaluation of the same harness may give different results."
        )
    if cost_estimated and metrics["cost_pairs"]:
        notes.append(
            "Costs are estimates from reported usage and list prices — "
            "not billed expenditure."
        )

    def side(rec: EvalRecord) -> dict:
        return {
            "eval_id": rec.eval_id,
            "harness_name": rec.harness_name,
            "package": rec.package,
            "spec_hash": rec.spec_hash,
            "exporter_version": rec.exporter_version,
            "status": rec.status,
            "model": rec.model,
            "created_at": rec.created_at,
        }

    record = {
        "comparison_id": comparison_id,
        "schema_version": COMPARISON_SCHEMA_VERSION,
        "created_at": created_at,
        "baseline_eval_id": baseline.eval_id,
        "candidate_eval_id": candidate.eval_id,
        "baseline": side(baseline),
        "candidate": side(candidate),
        "dataset_id": baseline.dataset_id,
        "dataset_name": baseline.dataset_name,
        "dataset_version": baseline.dataset_version,
        "dataset_fingerprint": baseline.dataset_fingerprint,
        "mode": mode,
        "baseline_model": baseline.model,
        "candidate_model": candidate.model,
        "complete": complete,
        "warnings": warnings,
        "notes": notes,
        "cases": cases,
        "metrics": metrics,
    }
    return record, None


# ---------------------------------------------------------------------------
# Persistence
# ---------------------------------------------------------------------------

@dataclass
class ComparisonManager:
    """Owns comparison records. Read/write over persisted files only —
    creating a comparison never executes anything, so there is no
    subprocess, no provider and no concurrency limit to manage."""

    comparisons_dir: Path | None = None

    def __post_init__(self) -> None:
        self.comparisons_dir = self.comparisons_dir or get_comparisons_dir()
        self.comparisons_dir.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._records: dict[str, dict] = {}
        self._load_records()

    def _record_dir(self, comparison_id: str) -> Path:
        return self.comparisons_dir / comparison_id

    def _load_records(self) -> None:
        if not self.comparisons_dir.is_dir():
            return
        for child in sorted(self.comparisons_dir.iterdir(), key=lambda p: p.name):
            if not child.is_dir():
                continue
            record_path = child / "record.json"
            try:
                record = json.loads(record_path.read_text())
                if not isinstance(record, dict) or "comparison_id" not in record:
                    continue
            except (FileNotFoundError, json.JSONDecodeError, OSError):
                # A corrupt individual record must not crash history.
                continue
            self._records[record["comparison_id"]] = record

    def _save_record(self, record: dict) -> None:
        record_dir = self._record_dir(record["comparison_id"])
        record_dir.mkdir(parents=True, exist_ok=True)
        tmp = record_dir / "record.json.tmp"
        tmp.write_text(json.dumps(record, indent=2))
        os.replace(tmp, record_dir / "record.json")

    def list_comparisons(self) -> list[dict]:
        with self._lock:
            return sorted(
                self._records.values(),
                key=lambda r: r.get("created_at", ""),
                reverse=True,
            )

    def get_comparison(self, comparison_id: str) -> dict | None:
        if not COMPARISON_ID_RE.match(comparison_id):
            return None
        with self._lock:
            return self._records.get(comparison_id)

    @staticmethod
    def summary(record: dict) -> dict:
        """List-view shape: everything except the per-case table (the
        detail endpoint returns the full record)."""
        data = dict(record)
        data.pop("cases", None)
        return data

    def create_comparison(
        self, baseline_eval_id: str, candidate_eval_id: str,
        evaluation_manager=None,
    ) -> tuple[dict | None, dict | None]:
        """Validate ids, load both records, run the compatibility
        checks, build and persist. Returns (record, None) or
        (None, error dict). Never executes, never mutates a source
        record — the comparison is a new file in its own directory."""
        from .evaluations import get_evaluation_manager

        if not isinstance(baseline_eval_id, str) or not _EVAL_ID_RE.match(baseline_eval_id):
            return None, {"error": f"invalid evaluation id: {baseline_eval_id!r}", "code": "invalid_id"}
        if not isinstance(candidate_eval_id, str) or not _EVAL_ID_RE.match(candidate_eval_id):
            return None, {"error": f"invalid evaluation id: {candidate_eval_id!r}", "code": "invalid_id"}
        manager = evaluation_manager or get_evaluation_manager()
        baseline = manager.get_evaluation(baseline_eval_id)
        if baseline is None:
            return None, {"error": f"unknown evaluation: {baseline_eval_id}", "code": "not_found"}
        candidate = manager.get_evaluation(candidate_eval_id)
        if candidate is None:
            return None, {"error": f"unknown evaluation: {candidate_eval_id}", "code": "not_found"}
        comparison_id = f"cmp_{uuid.uuid4().hex[:12]}"
        created_at = datetime.now(timezone.utc).isoformat()
        record, error = build_comparison(baseline, candidate, comparison_id, created_at)
        if record is None:
            return None, error
        with self._lock:
            self._records[record["comparison_id"]] = record
            self._save_record(record)
        return record, None

    def preview(
        self, baseline_eval_id: str, candidate_eval_id: str,
        evaluation_manager=None,
    ) -> tuple[dict | None, dict | None]:
        """Compatibility feedback without persisting anything: the
        checks, plus — when compatible — the warnings and metrics the
        created comparison would carry. Returns (preview, None) or
        (None, error dict)."""
        from .evaluations import get_evaluation_manager

        if not isinstance(baseline_eval_id, str) or not _EVAL_ID_RE.match(baseline_eval_id):
            return None, {"error": f"invalid evaluation id: {baseline_eval_id!r}", "code": "invalid_id"}
        if not isinstance(candidate_eval_id, str) or not _EVAL_ID_RE.match(candidate_eval_id):
            return None, {"error": f"invalid evaluation id: {candidate_eval_id!r}", "code": "invalid_id"}
        manager = evaluation_manager or get_evaluation_manager()
        baseline = manager.get_evaluation(baseline_eval_id)
        if baseline is None:
            return None, {"error": f"unknown evaluation: {baseline_eval_id}", "code": "not_found"}
        candidate = manager.get_evaluation(candidate_eval_id)
        if candidate is None:
            return None, {"error": f"unknown evaluation: {candidate_eval_id}", "code": "not_found"}
        checks = check_compatibility(baseline, candidate)
        errors = [c for c in checks if not c.passed and c.severity == "error"]
        if errors:
            return {
                "compatible": False,
                "checks": [c.to_dict() for c in checks],
                "warnings": [],
                "metrics": None,
            }, None
        record, error = build_comparison(
            baseline, candidate, "cmp_preview", datetime.now(timezone.utc).isoformat()
        )
        if record is None:
            return None, error
        return {
            "compatible": True,
            "checks": [c.to_dict() for c in checks],
            "warnings": record["warnings"],
            "metrics": record["metrics"],
        }, None


# Module-level manager (one per server process). Tests replace it via
# reset_manager() with temp dirs.
_manager: ComparisonManager | None = None
_manager_lock = threading.Lock()


def get_comparison_manager() -> ComparisonManager:
    global _manager
    with _manager_lock:
        if _manager is None:
            _manager = ComparisonManager()
        return _manager


def reset_comparison_manager(
    comparisons_dir: Path | None = None, **kwargs
) -> ComparisonManager:
    """Test seam: drop the cached manager (a fresh one reads the
    records from ``comparisons_dir`` — used to prove history survives
    a restart)."""
    global _manager
    with _manager_lock:
        _manager = ComparisonManager(comparisons_dir=comparisons_dir, **kwargs)
        return _manager
