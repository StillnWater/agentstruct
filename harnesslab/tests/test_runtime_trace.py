"""Milestone 4 — runtime trace instrumentation (PRD §5.17, F16).

The trace is the evidence the Run Studio shows. These tests pin the
schema the explorer relies on: every event carries an id, a run id and
timestamps, and the lifecycle events (started/completed/failed) are
always present — including for blocked runs, whose trace used to be
unreachable (trace_path=None).
"""
import json
import tempfile
from pathlib import Path

from harnesslab.primitives import HarnessSpec
from harnesslab.runtime import Harness, redact_text


def _events(trace_path: Path) -> list[dict]:
    return [json.loads(line) for line in trace_path.read_text().splitlines()]


def _mock_harness(tmp: Path, **overrides) -> Harness:
    spec = HarnessSpec(name="trace-test", model="mock")
    for key, value in overrides.items():
        setattr(spec, key, value)
    return Harness(spec=spec, trace_dir=tmp)


def test_mock_run_trace_has_lifecycle_events():
    with tempfile.TemporaryDirectory() as d:
        result = _mock_harness(Path(d)).run("hello")
        assert result.trace_path is not None
        events = _events(result.trace_path)
        names = [e["event"] for e in events]
        assert names[0] == "run_started"
        assert "estimate" in names
        assert "done" in names
        assert names[-1] == "run_completed"
        assert result.cost_usd == 0.0
        assert result.duration_ms is not None and result.duration_ms >= 0
        assert result.run_id


def test_every_event_has_id_run_id_and_timestamps():
    with tempfile.TemporaryDirectory() as d:
        result = _mock_harness(Path(d)).run("hello")
        events = _events(result.trace_path)
        assert events, "a run must write at least one event"
        for event in events:
            assert event["id"], event
            assert event["run_id"] == result.run_id, event
            assert isinstance(event["t"], float), event
            assert isinstance(event["ts"], str) and "T" in event["ts"], event


def test_blocked_tool_run_has_trace_and_failed_event():
    with tempfile.TemporaryDirectory() as d:
        spec = HarnessSpec(name="trace-test", model="mock")
        spec.guardrails.blocked = ["delete_account"]
        result = Harness(spec=spec, trace_dir=Path(d)).run(
            "delete it", tool_calls=["delete_account"]
        )
        assert result.blocked
        # Milestone 4 fix: a blocked run keeps its trace (it used to
        # return trace_path=None, so the evidence was unfindable).
        assert result.trace_path is not None
        events = _events(result.trace_path)
        names = [e["event"] for e in events]
        assert "blocked" in names
        assert names[-1] == "run_failed"
        assert "delete_account" in result.block_reason


def test_cost_gate_blocked_run_has_trace():
    with tempfile.TemporaryDirectory() as d:
        spec = HarnessSpec(name="trace-test", model="mock")
        spec.cost.max_usd_per_run = 0.0  # any estimate exceeds the cap
        result = Harness(spec=spec, trace_dir=Path(d)).run("hello")
        assert result.blocked
        assert result.trace_path is not None
        assert any(e["event"] == "run_failed" for e in _events(result.trace_path))


def test_run_ids_are_unique_within_a_second():
    with tempfile.TemporaryDirectory() as d:
        harness = _mock_harness(Path(d))
        first = harness.run("one").run_id
        second = harness.run("two").run_id
        assert first and second and first != second


def test_redact_text_scrubs_provider_keys():
    assert redact_text("key sk-abc123XYZ456 here") == "key [REDACTED] here"
    assert redact_text("key sk-ant-api03-abcdefghij here") == "key [REDACTED] here"
    assert redact_text("AIzaSyAbcdefghij1234567890") == "[REDACTED]"
    assert redact_text("api_key = hunter2") == "[REDACTED]"
    assert redact_text("nothing secret here") == "nothing secret here"


def test_prompt_with_key_is_redacted_in_trace():
    with tempfile.TemporaryDirectory() as d:
        result = _mock_harness(Path(d)).run("my key is sk-abc123XYZ456")
        raw = result.trace_path.read_text()
        assert "sk-abc123XYZ456" not in raw
        assert "[REDACTED]" in raw
