"""Milestone 5B-2 — harness A/B comparison (PRD §5.20, F19).

Covers: per-case classification (improved / regressed / unchanged /
incomparable, paired by case name, never by position), aggregate
metrics (pass rates over comparable cases only, cost/latency/token
deltas over the same paired subset, zero distinguished from
unavailable, percentage deltas with a zero baseline), compatibility
validation (dataset identity incl. the recorded snapshot, harness
identity, mode, live model, partial evidence, no usable evidence),
persistence + API (immutable records, history survives a restart,
corrupt-record tolerance, path traversal, invalid ids), and the
no-execution proofs (comparison creation invokes no subprocess, no
provider, no tool — and modifies neither source evaluation nor its
traces).

No test here needs a real API key; live comparisons are exercised
with recorded live-mode records, never with a provider call.
"""
import hashlib
import json
import subprocess
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from harnesslab.comparisons import (
    COMPARISON_ID_RE,
    build_comparison,
    check_compatibility,
    classify_case,
    get_comparison_manager,
    reset_comparison_manager,
)
from harnesslab.evaluations import EvalRecord, compute_metrics, reset_evaluation_manager
from harnesslab.server import app

CASES = [
    {"name": "order-status", "prompt": "Where is order #4821?",
     "must_contain": ["order #4821"]},
    {"name": "refund-policy", "prompt": "How do I get a refund?",
     "must_contain": ["refund"]},
    {"name": "unmeetable", "prompt": "What is the weather today?",
     "must_contain": ["sunny"]},
]


def result(name, status="passed", cost=0.01, duration=120, tokens=100,
           output="answer", trace_id=None, failures=None):
    return {
        "name": name,
        "passed": status == "passed",
        "status": status,
        "cost_usd": cost,
        "cost_estimated": False,
        "failures": failures or [],
        "output": output,
        "duration_ms": duration,
        "prompt_tokens": (tokens or 0) // 2 if tokens is not None else None,
        "completion_tokens": (tokens or 0) // 2 if tokens is not None else None,
        "total_tokens": tokens,
        "trace_id": trace_id,
    }


def make_record(eval_id, spec_hash="aaa111", exporter="0.1.0", mode="mock",
                model="mock", status="completed", cases=None, results=None,
                dataset_id="dataset_abc", dataset_version=2,
                dataset_fingerprint="fp-dataset-v2"):
    cases = cases if cases is not None else CASES
    results = results if results is not None else []
    return EvalRecord(
        eval_id=eval_id,
        harness_name="support-agent",
        package="support_agent",
        spec_hash=spec_hash,
        exporter_version=exporter,
        dataset_id=dataset_id,
        dataset_name="Support cases",
        dataset_fingerprint=dataset_fingerprint,
        dataset_version=dataset_version,
        mode=mode,
        model=model,
        status=status,
        created_at="2026-12-09T10:00:00+00:00",
        started_at="2026-12-09T10:00:01+00:00",
        finished_at="2026-12-09T10:00:05+00:00",
        duration_ms=4000,
        cases=cases,
        results=results,
        metrics=compute_metrics(results, 4000, mode),
    )


def all_passed_results(names=("order-status", "refund-policy", "unmeetable")):
    return [result(n) for n in names]


def build_pair(**overrides):
    """Two compatible records (different harness builds) with all
    cases passing on both sides, unless overridden."""
    base = make_record("aaaa00000001", spec_hash="aaa111", **overrides.get("base", {}))
    cand = make_record("aaaa00000002", spec_hash="bbb222", **overrides.get("cand", {}))
    base.results = overrides.get("base_results", all_passed_results())
    cand.results = overrides.get("cand_results", all_passed_results())
    base.metrics = compute_metrics(base.results, 4000, base.mode)
    cand.metrics = compute_metrics(cand.results, 4000, cand.mode)
    return base, cand


# ---------------------------------------------------------------------------
# Classification
# ---------------------------------------------------------------------------

def test_failed_to_passed_is_improved():
    assert classify_case(result("x", "failed"), result("x", "passed"))[0] == "improved"


def test_passed_to_failed_is_regressed():
    assert classify_case(result("x", "passed"), result("x", "failed"))[0] == "regressed"


def test_passed_to_passed_is_unchanged():
    assert classify_case(result("x", "passed"), result("x", "passed"))[0] == "unchanged"


def test_failed_to_failed_is_unchanged():
    assert classify_case(result("x", "failed"), result("x", "failed"))[0] == "unchanged"


def test_missing_result_is_incomparable_with_reason():
    classification, reason = classify_case(None, result("x", "passed"))
    assert classification == "incomparable"
    assert "baseline" in reason
    classification, reason = classify_case(result("x", "passed"), None)
    assert classification == "incomparable"
    assert "candidate" in reason
    classification, reason = classify_case(None, None)
    assert classification == "incomparable"
    assert "either side" in reason


def test_error_is_incomparable_not_a_failure():
    # The evaluator never got an answer to check, so there is no
    # outcome to compare — an error must not be read as "failed".
    classification, reason = classify_case(
        result("x", "error", failures=["error: provider exploded"]),
        result("x", "passed"),
    )
    assert classification == "incomparable"
    assert "errored" in reason
    classification, _ = classify_case(
        result("x", "passed"),
        result("x", "error", failures=["error: boom"]),
    )
    assert classification == "incomparable"
    classification, _ = classify_case(result("x", "error"), result("x", "error"))
    assert classification == "incomparable"


def test_pairing_uses_case_name_not_position():
    # Candidate results deliberately shuffled: the same case names
    # must still pair up, and the outcome must follow the names.
    base, cand = build_pair(
        base_results=[result("order-status", "failed"), result("refund-policy", "passed")],
        cand_results=[result("refund-policy", "failed"), result("order-status", "passed")],
    )
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    by_name = {c["name"]: c for c in record["cases"]}
    assert by_name["order-status"]["classification"] == "improved"
    assert by_name["refund-policy"]["classification"] == "regressed"
    # The third snapshot case has no result on either side.
    assert by_name["unmeetable"]["classification"] == "incomparable"


def test_case_missing_from_one_side_is_visible_and_incomparable():
    base, cand = build_pair(
        base_results=[result("order-status", "passed"), result("refund-policy", "passed")],
        cand_results=[result("order-status", "passed")],
    )
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    by_name = {c["name"]: c for c in record["cases"]}
    assert by_name["refund-policy"]["classification"] == "incomparable"
    assert "candidate" in (by_name["refund-policy"]["reason"] or "")
    assert record["metrics"]["incomparable"] == 2  # refund-policy + unmeetable


def test_aggregate_counts_match_per_case_classifications():
    base, cand = build_pair(
        base_results=[
            result("order-status", "failed"), result("refund-policy", "passed"),
            result("unmeetable", "failed"),
        ],
        cand_results=[
            result("order-status", "passed"), result("refund-policy", "failed"),
            result("unmeetable", "failed"),
        ],
    )
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    m = record["metrics"]
    assert (m["improved"], m["regressed"], m["unchanged"], m["incomparable"]) == (1, 1, 1, 0)
    assert m["comparable"] == 3
    assert m["total_cases"] == 3


def test_pass_rates_use_only_comparable_outcomes():
    base, cand = build_pair(
        base_results=[
            result("order-status", "passed"), result("refund-policy", "failed"),
            result("unmeetable", "error", failures=["error: boom"]),
        ],
        cand_results=[
            result("order-status", "passed"), result("refund-policy", "passed"),
            result("unmeetable", "error", failures=["error: boom"]),
        ],
    )
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    m = record["metrics"]
    # Only the 2 comparable cases enter the denominator — the error
    # case is excluded, not counted as a failure.
    assert m["baseline_pass_rate"] == pytest.approx(0.5)
    assert m["candidate_pass_rate"] == pytest.approx(1.0)
    assert m["pass_rate_delta_pp"] == pytest.approx(50.0)
    assert m["comparable"] == 2


def test_cost_and_latency_deltas_use_the_same_paired_subset():
    base, cand = build_pair(
        base_results=[
            result("order-status", "passed", cost=0.10, duration=100, tokens=100),
            result("refund-policy", "passed", cost=0.20, duration=200, tokens=200),
            # No duration/tokens on this one: it must drop out of the
            # latency and token pairs, not drag them to zero.
            result("unmeetable", "passed", cost=0.30, duration=None, tokens=None),
        ],
        cand_results=[
            result("order-status", "passed", cost=0.05, duration=150, tokens=150),
            result("refund-policy", "passed", cost=0.10, duration=250, tokens=250),
            result("unmeetable", "passed", cost=0.15, duration=None, tokens=None),
        ],
    )
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    m = record["metrics"]
    # Cost: all three pairs have costs.
    assert m["baseline_cost_usd"] == pytest.approx(0.60)
    assert m["candidate_cost_usd"] == pytest.approx(0.30)
    assert m["cost_delta_usd"] == pytest.approx(-0.30)
    assert m["cost_delta_pct"] == pytest.approx(-50.0)
    assert m["cost_pairs"] == 3
    # Latency: only the two pairs with durations on both sides.
    # Median of [100, 200] = 150; median of [150, 250] = 200.
    assert m["baseline_median_duration_ms"] == pytest.approx(150)
    assert m["candidate_median_duration_ms"] == pytest.approx(200)
    assert m["latency_delta_ms"] == pytest.approx(50)
    assert m["latency_pairs"] == 2
    # Tokens: same two pairs.
    assert m["baseline_total_tokens"] == 300
    assert m["candidate_total_tokens"] == 400
    assert m["token_pairs"] == 2


def test_missing_metrics_stay_unavailable_not_zero():
    base, cand = build_pair(
        base_results=[result("order-status", "passed", duration=None, tokens=None)],
        cand_results=[result("order-status", "passed", duration=None, tokens=None)],
    )
    # Only one case has results; the other snapshot cases are missing
    # on both sides, so they are incomparable — the comparison still
    # builds because one comparable case exists.
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    m = record["metrics"]
    assert m["latency_pairs"] == 0
    assert m["baseline_median_duration_ms"] is None
    assert m["candidate_median_duration_ms"] is None
    assert m["latency_delta_ms"] is None
    assert m["token_pairs"] == 0
    assert m["baseline_total_tokens"] is None
    assert m["candidate_total_tokens"] is None
    # Cost is recorded (0.01 on both sides) even though duration and
    # tokens are unavailable — zero cost here is real, not a default.
    assert m["cost_pairs"] == 1
    assert m["baseline_cost_usd"] == pytest.approx(0.01)


def test_percentage_delta_handles_zero_baseline_cost():
    base, cand = build_pair(
        base_results=[result("order-status", "passed", cost=0.0)],
        cand_results=[result("order-status", "passed", cost=0.05)],
    )
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    m = record["metrics"]
    assert m["cost_delta_usd"] == pytest.approx(0.05)
    assert m["cost_delta_pct"] is None  # undefined against a $0 baseline, not 0 or inf


def test_small_sample_note_uses_the_actual_comparable_count():
    base, cand = build_pair()
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    assert any("3 comparable cases" in n for n in record["notes"])
    assert any("Small sample" in n for n in record["notes"])
    assert any("Descriptive analysis only" in n for n in record["notes"])
    assert any("Mock comparison" in n for n in record["notes"])


def test_comparison_record_is_json_serializable():
    base, cand = build_pair()
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    text = json.dumps(record)
    assert json.loads(text)["comparison_id"] == "cmp_0123456789ab"


def test_per_case_evidence_preserves_missing_values():
    base, cand = build_pair(
        base_results=[result("order-status", "passed", duration=None, tokens=None, output=None)],
        cand_results=[result("order-status", "passed", duration=90, tokens=80, output="hi")],
    )
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    case = next(c for c in record["cases"] if c["name"] == "order-status")
    assert case["baseline_duration_ms"] is None
    assert case["baseline_total_tokens"] is None
    assert case["baseline_output"] is None
    assert case["candidate_duration_ms"] == 90
    assert case["candidate_total_tokens"] == 80


# ---------------------------------------------------------------------------
# Compatibility
# ---------------------------------------------------------------------------

def _check_by_id(base, cand):
    return {c.id: c for c in check_compatibility(base, cand)}


def test_matching_records_are_compatible():
    base, cand = build_pair()
    checks = _check_by_id(base, cand)
    assert all(c.passed for c in checks.values()), checks
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    assert record["dataset_id"] == "dataset_abc"
    assert record["dataset_version"] == 2


def test_dataset_id_mismatch_is_rejected():
    base, cand = build_pair()
    cand.dataset_id = "dataset_other"
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert error["code"] == "incompatible"
    assert "dataset_abc" in error["error"] or "Dataset id" in error["error"]


def test_dataset_version_mismatch_is_rejected():
    base, cand = build_pair()
    cand.dataset_version = 3
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert "v2" in error["error"] and "v3" in error["error"]


def test_dataset_fingerprint_mismatch_is_rejected():
    base, cand = build_pair()
    cand.dataset_fingerprint = "fp-something-else"
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert "fingerprint" in error["error"]


def test_case_snapshot_mismatch_is_rejected_even_when_fingerprint_matches():
    # The fingerprint fields agree, but the recorded snapshots differ
    # (e.g. one record was hand-edited, or redaction diverged) — the
    # snapshot check must still refuse.
    base, cand = build_pair()
    cand.cases = [dict(c, prompt="A different prompt") for c in cand.cases]
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert "snapshot" in error["error"]


def test_mode_mismatch_is_rejected():
    base, cand = build_pair()
    cand.mode = "dry-run"
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert "mock" in error["error"] and "dry-run" in error["error"]


def test_live_model_mismatch_is_rejected():
    base, cand = build_pair()
    base.mode = cand.mode = "live"
    base.model, cand.model = "gpt-4o-mini", "gpt-4o"
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert "gpt-4o-mini" in error["error"] and "gpt-4o" in error["error"]


def test_live_model_match_is_accepted():
    base, cand = build_pair()
    base.mode = cand.mode = "live"
    base.model = cand.model = "gpt-4o-mini"
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    assert record["mode"] == "live"
    assert any("Live model executions can vary" in n for n in record["notes"])


def test_identical_harness_build_identity_is_rejected():
    base, cand = build_pair()
    cand.spec_hash = base.spec_hash
    cand.exporter_version = base.exporter_version
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert "same harness build identity" in error["error"]


def test_same_spec_different_exporter_is_accepted_with_warning():
    base, cand = build_pair()
    cand.spec_hash = base.spec_hash
    cand.exporter_version = "0.2.0"
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    assert any("Exporter version differs" in w for w in record["warnings"])


def test_same_evaluation_twice_is_rejected():
    base, cand = build_pair()
    record, error = build_comparison(base, base, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert "same evaluation" in error["error"]


def test_non_terminal_evaluation_is_rejected():
    base, cand = build_pair()
    cand.status = "running"
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert "running" in error["error"]


def test_partial_evaluation_is_compared_with_a_warning_not_a_refusal():
    base, cand = build_pair()
    cand.status = "failed"
    cand.error = "Process exited with code 1."
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert error is None, error
    assert record["complete"] is False
    assert any("did not complete" in w for w in record["warnings"])
    assert record["candidate"]["status"] == "failed"


def test_no_common_usable_cases_is_refused():
    base, cand = build_pair(
        base_results=[result("order-status", "error", failures=["error: boom"])],
        cand_results=[result("order-status", "error", failures=["error: boom"])],
    )
    record, error = build_comparison(base, cand, "cmp_0123456789ab", "2026-12-09T11:00:00+00:00")
    assert record is None
    assert "No case has a comparable" in error["error"]


# ---------------------------------------------------------------------------
# Persistence + API
# ---------------------------------------------------------------------------

@pytest.fixture
def dirs(tmp_path, monkeypatch):
    evals_dir = tmp_path / "evaluations"
    comparisons_dir = tmp_path / "comparisons"
    monkeypatch.setenv("AGENSTRUCT_EVALUATIONS_DIR", str(evals_dir))
    monkeypatch.setenv("AGENSTRUCT_COMPARISONS_DIR", str(comparisons_dir))
    return evals_dir, comparisons_dir


def seed_evaluation(evals_dir: Path, record: EvalRecord) -> None:
    record_dir = evals_dir / record.eval_id
    record_dir.mkdir(parents=True, exist_ok=True)
    (record_dir / "record.json").write_text(json.dumps(record.to_dict(), indent=2))


@pytest.fixture
def seeded(dirs):
    evals_dir, comparisons_dir = dirs
    base, cand = build_pair(
        base_results=[
            result("order-status", "failed", cost=0.10, duration=100, tokens=100),
            result("refund-policy", "passed", cost=0.20, duration=200, tokens=200),
            result("unmeetable", "passed", cost=0.05, duration=50, tokens=50),
        ],
        cand_results=[
            result("order-status", "passed", cost=0.05, duration=150, tokens=150),
            result("refund-policy", "passed", cost=0.10, duration=250, tokens=250),
            result("unmeetable", "failed", cost=0.05, duration=60, tokens=60),
        ],
    )
    seed_evaluation(evals_dir, base)
    seed_evaluation(evals_dir, cand)
    # A trace file belonging to the baseline evaluation, to prove
    # comparison creation leaves it untouched.
    traces_dir = evals_dir / base.eval_id / "traces"
    traces_dir.mkdir(parents=True, exist_ok=True)
    (traces_dir / "run-1.jsonl").write_text('{"event": "run_started"}\n')
    from harnesslab.comparisons import reset_comparison_manager as reset_cmp

    reset_evaluation_manager(evals_dir)
    reset_cmp(comparisons_dir)
    yield {
        "evals_dir": evals_dir,
        "comparisons_dir": comparisons_dir,
        "base": base,
        "cand": cand,
        "client": TestClient(app),
    }
    reset_evaluation_manager()
    reset_cmp()


def test_create_persists_and_history_survives_recreation(seeded):
    client = seeded["client"]
    res = client.post("/api/comparisons", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "aaaa00000002",
    })
    assert res.status_code == 201, res.text
    record = res.json()["comparison"]
    assert COMPARISON_ID_RE.match(record["comparison_id"])
    assert record["metrics"]["improved"] == 1
    assert record["metrics"]["regressed"] == 1
    assert record["metrics"]["unchanged"] == 1
    assert record["metrics"]["pass_rate_delta_pp"] == pytest.approx(0.0)
    assert record["metrics"]["cost_delta_usd"] == pytest.approx(-0.15)
    # The persisted record is on disk, under its own directory.
    stored = json.loads(
        (seeded["comparisons_dir"] / record["comparison_id"] / "record.json").read_text()
    )
    assert stored == record
    # History survives a manager recreation (server restart).
    from harnesslab.comparisons import reset_comparison_manager as reset_cmp

    reset_cmp(seeded["comparisons_dir"])
    res = client.get("/api/comparisons")
    assert res.status_code == 200
    assert len(res.json()["comparisons"]) == 1
    assert res.json()["comparisons"][0]["comparison_id"] == record["comparison_id"]
    # The list summary drops the per-case table; the detail endpoint has it.
    assert "cases" not in res.json()["comparisons"][0]
    res = client.get(f"/api/comparisons/{record['comparison_id']}")
    assert res.status_code == 200
    assert len(res.json()["comparison"]["cases"]) == 3


def test_create_does_not_modify_source_evaluations_or_traces(seeded):
    client = seeded["client"]
    evals_dir = seeded["evals_dir"]
    before = {}
    for path in sorted(evals_dir.rglob("*")):
        if path.is_file():
            before[str(path)] = hashlib.sha256(path.read_bytes()).hexdigest()
    res = client.post("/api/comparisons", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "aaaa00000002",
    })
    assert res.status_code == 201, res.text
    after = {
        str(path): hashlib.sha256(path.read_bytes()).hexdigest()
        for path in sorted(evals_dir.rglob("*")) if path.is_file()
    }
    assert before == after, "comparison creation modified a source evaluation or trace"


def test_create_refuses_incompatible_records_with_checks(seeded):
    client = seeded["client"]
    # Same harness build identity: evaluate the baseline against itself.
    res = client.post("/api/comparisons", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "aaaa00000001",
    })
    assert res.status_code == 422, res.text
    detail = res.json()["detail"]
    assert detail["code"] == "incompatible"
    assert "same evaluation" in detail["error"]
    assert any(c["id"] == "same_evaluation" for c in detail["checks"])


def test_unknown_evaluation_is_404(seeded):
    client = seeded["client"]
    res = client.post("/api/comparisons", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "deadbeef0000",
    })
    assert res.status_code == 404, res.text
    assert "deadbeef0000" in res.json()["detail"]["error"]


def test_invalid_ids_are_rejected(seeded):
    client = seeded["client"]
    for bad in ["", "../escape", "a/b", "x" * 100]:
        res = client.post("/api/comparisons", json={
            "baseline_eval_id": bad, "candidate_eval_id": "aaaa00000002",
        })
        assert res.status_code == 422, (bad, res.text)


def test_path_traversal_comparison_id_is_404(seeded):
    client = seeded["client"]
    res = client.get("/api/comparisons/..%2F..%2Fetc")
    assert res.status_code in (404, 422)


def test_corrupt_comparison_record_does_not_crash_history(seeded):
    client = seeded["client"]
    res = client.post("/api/comparisons", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "aaaa00000002",
    })
    assert res.status_code == 201, res.text
    # Corrupt one record on disk (and add a directory with no record).
    comparisons_dir = seeded["comparisons_dir"]
    first = next(comparisons_dir.iterdir())
    (first / "record.json").write_text("{not json")
    (comparisons_dir / "cmp_deadbeef0001").mkdir(exist_ok=True)
    from harnesslab.comparisons import reset_comparison_manager as reset_cmp

    reset_cmp(comparisons_dir)
    res = client.get("/api/comparisons")
    assert res.status_code == 200
    assert res.json()["comparisons"] == []


def test_preview_reports_compatibility_without_persisting(seeded):
    client = seeded["client"]
    res = client.post("/api/comparisons/preview", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "aaaa00000002",
    })
    assert res.status_code == 200, res.text
    preview = res.json()
    assert preview["compatible"] is True
    assert any(c["id"] == "dataset_snapshot" and c["passed"] for c in preview["checks"])
    assert preview["metrics"]["improved"] == 1
    assert len(client.get("/api/comparisons").json()["comparisons"]) == 0
    # And an incompatible pair previews as incompatible.
    res = client.post("/api/comparisons/preview", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "aaaa00000001",
    })
    assert res.status_code == 200, res.text
    assert res.json()["compatible"] is False


def test_comparison_creation_invokes_no_subprocess(seeded, monkeypatch):
    client = seeded["client"]

    def _boom(*args, **kwargs):
        raise AssertionError("subprocess.Popen must not be called during comparison")

    monkeypatch.setattr(subprocess, "Popen", _boom)
    res = client.post("/api/comparisons", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "aaaa00000002",
    })
    assert res.status_code == 201, res.text
    # And nothing new appeared under the evaluations dir.
    eval_files = list(seeded["evals_dir"].rglob("*"))
    assert all(p.is_dir() or p.name in ("record.json", "run-1.jsonl") for p in eval_files)


def test_repeated_creation_is_deterministic(seeded):
    client = seeded["client"]
    first = client.post("/api/comparisons", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "aaaa00000002",
    }).json()["comparison"]
    second = client.post("/api/comparisons", json={
        "baseline_eval_id": "aaaa00000001", "candidate_eval_id": "aaaa00000002",
    }).json()["comparison"]
    assert first["cases"] == second["cases"]
    assert first["metrics"] == second["metrics"]
    assert first["comparison_id"] != second["comparison_id"]
