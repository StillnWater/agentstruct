"""Milestone 5B-1 — deterministic trace replay (PRD §5.19, F18).

Covers: trace validation + normalization (invalid lines, empty
traces, missing/out-of-order/identical timestamps, redaction
preservation), the two read-only replay endpoints (run + evaluation
case traces), identity + fingerprint verification, integrity
warnings, and — critically — the proof that replay executes nothing:
no subprocess is started, no provider is called, and the stored
trace file is byte-for-byte unchanged after replay. No test here
needs a real API key.
"""
import hashlib
import json
import subprocess
import time
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from harnesslab.package import EXPORTER_VERSION, spec_fingerprint
from harnesslab.primitives import HarnessSpec
from harnesslab.replay import build_replay_trace, validate_trace_text
from harnesslab.runs import reset_manager
from harnesslab.server import app

EXAMPLE = Path(__file__).resolve().parents[1] / "examples" / "support-agent" / "harness.json"


def _line(event: str, t: float, **extra) -> str:
    return json.dumps({"id": "a1b2c3d4e5f6", "run_id": "r1", "t": t,
                       "ts": "2026-12-09T00:00:00+00:00", "event": event, **extra})


MOCK_TRACE = "\n".join([
    _line("run_started", 1000.0, model="mock", prompt="Where is order #4821?"),
    _line("estimate", 1000.4, cost_usd=0.000301),
    _line("done", 1000.9, cost_usd=0.0, mock=True),
    _line("run_completed", 1001.2, cost_usd=0.0, mock=True, duration_ms=1200),
]) + "\n"


# ---------------------------------------------------------------------------
# Pure validation + normalization
# ---------------------------------------------------------------------------

def test_valid_trace_parses_with_offsets_and_fingerprint():
    payload = validate_trace_text(MOCK_TRACE)
    assert payload.sha256 == hashlib.sha256(MOCK_TRACE.encode()).hexdigest()
    assert payload.raw == MOCK_TRACE
    assert payload.total_lines == 4
    assert len(payload.events) == 4
    assert payload.invalid_lines == []
    assert payload.warnings == []
    assert payload.timing_available is True
    assert payload.duration_ms == 1200
    assert payload.missing_timestamps == 0
    assert payload.out_of_order == 0
    assert payload.reordered is False
    # Offsets are relative to the earliest timestamp, in stored order.
    assert [e["_offset_ms"] for e in payload.events] == [0, 400, 900, 1200]
    assert [e["_line"] for e in payload.events] == [1, 2, 3, 4]
    assert payload.events[0]["event"] == "run_started"
    assert payload.events[-1]["event"] == "run_completed"


def test_invalid_json_line_is_reported_and_valid_events_survive():
    raw = (
        _line("run_started", 1000.0) + "\n"
        + '{"id": "x", "event": "estimate", broken json\n'
        + _line("run_completed", 1001.0) + "\n"
    )
    payload = validate_trace_text(raw)
    assert len(payload.events) == 2
    assert payload.total_lines == 3
    assert len(payload.invalid_lines) == 1
    assert payload.invalid_lines[0].line == 2
    assert "invalid JSON" in payload.invalid_lines[0].error
    assert any("incomplete" in w for w in payload.warnings)
    # The valid events keep their original line numbers.
    assert [e["_line"] for e in payload.events] == [1, 3]


def test_non_object_and_missing_event_lines_are_invalid():
    raw = (
        _line("run_started", 1000.0) + "\n"
        + '"just a string"\n'
        + json.dumps({"id": "x", "t": 1001.0}) + "\n"
        + "42\n"
    )
    payload = validate_trace_text(raw)
    assert len(payload.events) == 1
    assert len(payload.invalid_lines) == 3
    assert [item.error for item in payload.invalid_lines] == [
        "not a JSON object",
        "missing event type",
        "not a JSON object",
    ]


def test_blank_lines_are_skipped_not_invalid():
    raw = _line("run_started", 1000.0) + "\n\n\n" + _line("done", 1001.0) + "\n"
    payload = validate_trace_text(raw)
    assert payload.total_lines == 2
    assert payload.invalid_lines == []
    assert len(payload.events) == 2


def test_empty_trace_reports_no_timing():
    payload = validate_trace_text("")
    assert payload.events == []
    assert payload.total_lines == 0
    assert payload.timing_available is False
    assert payload.duration_ms is None
    assert any("empty" in w for w in payload.warnings)


def test_missing_timestamps_fall_back_to_manual_stepping():
    raw = "\n".join([
        json.dumps({"id": "a", "run_id": "r1", "event": "run_started"}),
        json.dumps({"id": "b", "run_id": "r1", "event": "done", "cost_usd": 0.0}),
    ]) + "\n"
    payload = validate_trace_text(raw)
    assert payload.missing_timestamps == 2
    assert payload.timing_available is False
    assert payload.duration_ms is None
    assert all(e["_offset_ms"] is None for e in payload.events)
    # Stored order is preserved — nothing is invented.
    assert [e["event"] for e in payload.events] == ["run_started", "done"]
    assert any("timestamp" in w for w in payload.warnings)


def test_iso_ts_only_timestamps_are_usable():
    raw = "\n".join([
        json.dumps({"id": "a", "run_id": "r1", "ts": "2026-12-09T00:00:01+00:00", "event": "run_started"}),
        json.dumps({"id": "b", "run_id": "r1", "ts": "2026-12-09T00:00:03+00:00", "event": "done"}),
    ]) + "\n"
    payload = validate_trace_text(raw)
    assert payload.timing_available is True
    assert [e["_offset_ms"] for e in payload.events] == [0, 2000]
    assert payload.duration_ms == 2000


def test_out_of_order_events_replay_in_timestamp_order():
    raw = "\n".join([
        _line("run_started", 1000.0),
        _line("done", 1002.0),
        _line("estimate", 1001.0),
    ]) + "\n"
    payload = validate_trace_text(raw)
    assert payload.reordered is True
    assert payload.out_of_order == 1
    assert [e["event"] for e in payload.events] == ["run_started", "estimate", "done"]
    assert [e["_offset_ms"] for e in payload.events] == [0, 1000, 2000]
    assert any("out of order" in w for w in payload.warnings)


def test_identical_timestamps_keep_stored_order():
    raw = "\n".join([
        _line("run_started", 1000.0),
        _line("estimate", 1000.0),
        _line("done", 1000.0),
    ]) + "\n"
    payload = validate_trace_text(raw)
    assert [e["event"] for e in payload.events] == ["run_started", "estimate", "done"]
    assert [e["_offset_ms"] for e in payload.events] == [0, 0, 0]
    assert payload.duration_ms == 0
    assert payload.reordered is False


def test_redacted_values_pass_through_unchanged():
    raw = _line("run_started", 1000.0, prompt="key is [REDACTED] here") + "\n"
    payload = validate_trace_text(raw)
    assert payload.events[0]["prompt"] == "key is [REDACTED] here"


def test_build_replay_trace_is_json_ready():
    payload = build_replay_trace(MOCK_TRACE)
    json.dumps(payload)  # must serialize
    assert payload["sha256"] == hashlib.sha256(MOCK_TRACE.encode()).hexdigest()
    assert payload["valid_events"] == 4


# ---------------------------------------------------------------------------
# Replay endpoints (run traces)
# ---------------------------------------------------------------------------

@pytest.fixture
def runs_dir(tmp_path):
    return tmp_path / "traces"


@pytest.fixture
def manager(runs_dir):
    mgr = reset_manager(runs_dir)
    yield mgr
    reset_manager()  # back to the default ~/.agenstruct/traces


@pytest.fixture
def client(manager):
    return TestClient(app)


def example_spec() -> HarnessSpec:
    return HarnessSpec.model_validate_json(EXAMPLE.read_text())


def run_body(spec: HarnessSpec, mode: str = "mock", prompt: str = "Where is order #4821?"):
    return {
        "spec": json.loads(spec.model_dump_json()),
        "spec_hash": spec_fingerprint(spec),
        "exporter_version": EXPORTER_VERSION,
        "mode": mode,
        "prompt": prompt,
    }


def wait_terminal(client, run_id: str, timeout_s: float = 30.0) -> dict:
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        res = client.get(f"/api/runs/{run_id}")
        assert res.status_code == 200, res.text
        run = res.json()["run"]
        if run["status"] in ("completed", "failed", "cancelled", "timed_out"):
            return run
        time.sleep(0.2)
    raise AssertionError(f"run {run_id} did not finish within {timeout_s}s")


def _completed_mock_run(client, runs_dir):
    spec = example_spec()
    res = client.post("/api/runs", json=run_body(spec))
    assert res.status_code == 202, res.text
    run_id = res.json()["run_id"]
    run = wait_terminal(client, run_id)
    assert run["status"] == "completed", run
    return run_id, runs_dir / f"{run_id}.jsonl"


def test_replay_run_returns_identity_and_validated_trace(client, runs_dir):
    run_id, trace_path = _completed_mock_run(client, runs_dir)
    raw_before = trace_path.read_bytes()

    res = client.get(f"/api/replay/run/{run_id}")
    assert res.status_code == 200, res.text
    payload = res.json()
    assert payload["kind"] == "run"
    assert payload["run_id"] == run_id
    assert payload["harness_name"] == "support-agent"
    assert payload["mode"] == "mock"
    assert payload["status"] == "completed"
    assert payload["spec_hash"] == spec_fingerprint(example_spec())
    trace = payload["trace"]
    assert trace["sha256"] == hashlib.sha256(raw_before).hexdigest()
    assert trace["raw"] == raw_before.decode()
    assert trace["total_lines"] == 4
    assert trace["invalid_lines"] == []
    assert trace["timing_available"] is True
    events = trace["events"]
    assert [e["event"] for e in events] == [
        "run_started", "estimate", "done", "run_completed",
    ]
    assert all("_line" in e and "_offset_ms" in e for e in events)
    assert events[0]["_offset_ms"] == 0

    # The stored trace is byte-for-byte unchanged after replay.
    assert trace_path.read_bytes() == raw_before


def test_replay_run_unknown_run_is_404(client):
    res = client.get("/api/replay/run/does-not-exist")
    assert res.status_code == 404


def test_replay_run_missing_trace_is_404(client, runs_dir):
    run_id, trace_path = _completed_mock_run(client, runs_dir)
    trace_path.unlink()
    res = client.get(f"/api/replay/run/{run_id}")
    assert res.status_code == 404
    assert "no trace" in res.json()["detail"]["error"]


def test_replay_run_empty_trace_is_reported_not_an_error(client, runs_dir):
    run_id, trace_path = _completed_mock_run(client, runs_dir)
    trace_path.write_text("")
    res = client.get(f"/api/replay/run/{run_id}")
    assert res.status_code == 200, res.text
    trace = res.json()["trace"]
    assert trace["events"] == []
    assert trace["timing_available"] is False
    assert any("empty" in w for w in trace["warnings"])


def test_replay_run_tampered_trace_flags_incomplete(client, runs_dir):
    run_id, trace_path = _completed_mock_run(client, runs_dir)
    with open(trace_path, "a") as f:
        f.write('{"event": "estimate", broken\n')
    res = client.get(f"/api/replay/run/{run_id}")
    assert res.status_code == 200, res.text
    trace = res.json()["trace"]
    assert len(trace["invalid_lines"]) == 1
    assert trace["invalid_lines"][0]["line"] == 5
    assert len(trace["events"]) == 4  # the valid events still replay
    assert any("incomplete" in w for w in trace["warnings"])


def test_replay_starts_no_subprocess_and_writes_nothing(client, runs_dir, monkeypatch):
    """The proof: replay is a pure file read. With Popen rigged to
    explode, the replay endpoints must still answer — and the runs
    directory must gain no new files."""
    run_id, trace_path = _completed_mock_run(client, runs_dir)
    raw_before = trace_path.read_bytes()

    def _boom(*args, **kwargs):
        raise AssertionError("replay must not start a subprocess")

    monkeypatch.setattr(subprocess, "Popen", _boom)
    before = sorted(p.name for p in runs_dir.iterdir())

    res = client.get(f"/api/replay/run/{run_id}")
    assert res.status_code == 200, res.text
    res = client.get(f"/api/replay/run/{run_id}")
    assert res.status_code == 200, res.text

    assert sorted(p.name for p in runs_dir.iterdir()) == before
    assert trace_path.read_bytes() == raw_before  # unchanged


# ---------------------------------------------------------------------------
# Replay endpoints (evaluation case traces)
# ---------------------------------------------------------------------------

CASES = [
    {"name": "order-status", "prompt": "Where is order #4821?",
     "must_contain": ["order #4821"]},
    {"name": "refund-policy", "prompt": "How do I get a refund?",
     "must_contain": ["refund"]},
]


@pytest.fixture
def eval_dirs(tmp_path, monkeypatch):
    datasets_dir = tmp_path / "datasets"
    evals_dir = tmp_path / "evaluations"
    monkeypatch.setenv("AGENSTRUCT_DATASETS_DIR", str(datasets_dir))
    monkeypatch.setenv("AGENSTRUCT_EVALUATIONS_DIR", str(evals_dir))
    return datasets_dir, evals_dir


@pytest.fixture
def eval_manager(eval_dirs):
    from harnesslab.evaluations import reset_evaluation_manager

    _, evals_dir = eval_dirs
    mgr = reset_evaluation_manager(evals_dir)
    yield mgr
    reset_evaluation_manager()


def _mock_evaluation_with_trace(client, eval_manager):
    """Run a mock evaluation through the real API; return
    (eval_id, trace_id, dataset fingerprint)."""
    res = client.post("/api/datasets", json={
        "name": "Replay cases", "description": "test", "cases": CASES,
    })
    assert res.status_code == 201, res.text
    dataset = res.json()["dataset"]
    spec = example_spec()
    res = client.post("/api/evaluations", json={
        "spec": json.loads(spec.model_dump_json()),
        "spec_hash": spec_fingerprint(spec),
        "exporter_version": EXPORTER_VERSION,
        "dataset_id": dataset["id"],
        "dataset_fingerprint": dataset["fingerprint"],
        "mode": "mock",
    })
    assert res.status_code == 202, res.text
    eval_id = res.json()["evaluation_id"]
    deadline = time.monotonic() + 60.0
    while time.monotonic() < deadline:
        res = client.get(f"/api/evaluations/{eval_id}")
        assert res.status_code == 200, res.text
        evaluation = res.json()["evaluation"]
        if evaluation["status"] in ("completed", "failed", "cancelled", "timed_out"):
            break
        time.sleep(0.2)
    else:
        raise AssertionError(f"evaluation {eval_id} did not finish")
    assert evaluation["status"] == "completed", evaluation
    traced = next(
        (r for r in evaluation["results"] if r.get("trace_id")),
        None,
    )
    assert traced is not None, "expected at least one case with a trace"
    return eval_id, traced["trace_id"], traced["name"], dataset["fingerprint"]


def test_replay_evaluation_case_trace(client, eval_manager, runs_dir, manager):
    eval_id, trace_id, case_name, dataset_fp = _mock_evaluation_with_trace(
        client, eval_manager)
    res = client.get(f"/api/replay/evaluation/{eval_id}/trace/{trace_id}")
    assert res.status_code == 200, res.text
    payload = res.json()
    assert payload["kind"] == "evaluation"
    assert payload["evaluation_id"] == eval_id
    assert payload["case_name"] == case_name
    assert payload["dataset_fingerprint"] == dataset_fp
    assert payload["harness_name"] == "support-agent"
    assert payload["mode"] == "mock"
    trace = payload["trace"]
    assert trace["timing_available"] is True
    assert len(trace["events"]) >= 2
    assert trace["events"][0]["event"] == "run_started"
    assert trace["sha256"] == hashlib.sha256(trace["raw"].encode()).hexdigest()


def test_replay_evaluation_unknown_trace_is_404(client, eval_manager):
    eval_id, trace_id, _, _ = _mock_evaluation_with_trace(client, eval_manager)
    res = client.get(f"/api/replay/evaluation/{eval_id}/trace/no-such-trace")
    assert res.status_code == 404
    # A trace from another evaluation cannot be fetched here either.
    res = client.get("/api/replay/evaluation/no-such-eval/trace/" + trace_id)
    assert res.status_code == 404


def test_replay_evaluation_path_traversal_rejected(client, eval_manager):
    eval_id, _, _, _ = _mock_evaluation_with_trace(client, eval_manager)
    res = client.get(f"/api/replay/evaluation/{eval_id}/trace/..%2Fsecret")
    assert res.status_code == 404
