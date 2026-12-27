"""Milestone 5A — external datasets through the real evaluator (PRD §5.18, F17).

Covers: run_all_evals with an explicit ``cases=`` collection (the
spec's embedded evals are never mutated), the enriched EvalResult
(output / duration / tokens / trace id / status), dry-run estimates,
blocked cases, and per-case error isolation (one raising case must not
lose the rest). Mock mode keeps everything offline — no test here
needs a real API key.
"""
import json
from pathlib import Path

from harnesslab.evals import EvalResult, load_cases_jsonl, run_all_evals
from harnesslab.primitives import EvalCase, HarnessSpec
from harnesslab.runtime import Harness


def mock_spec(**overrides) -> HarnessSpec:
    kwargs = {"name": "eval-harness", "model": "mock"}
    kwargs.update(overrides)
    return HarnessSpec(**kwargs)


def test_external_cases_replace_embedded_cases_without_mutating_spec():
    embedded = EvalCase(name="embedded", prompt="embedded prompt", must_contain=["x"])
    external = [
        EvalCase(name="ext-one", prompt="Where is order #4821?", must_contain=["order #4821"]),
        EvalCase(name="ext-two", prompt="How do I get a refund?", must_contain=["refund"]),
    ]
    spec = mock_spec(evals=[embedded])
    results = run_all_evals(Harness(spec=spec), cases=external)
    assert [r.name for r in results] == ["ext-one", "ext-two"]
    # The spec still carries only its embedded case — evaluation never
    # overwrites the built harness's configuration.
    assert [c.name for c in spec.evals] == ["embedded"]
    # And the default call still uses the embedded cases.
    assert [r.name for r in run_all_evals(Harness(spec=spec))] == ["embedded"]


def test_mock_case_carries_real_evidence():
    case = EvalCase(name="order-status", prompt="Where is order #4821?",
                    must_contain=["order #4821"])
    result = run_all_evals(Harness(spec=mock_spec()), cases=[case])[0]
    assert result.passed is True and result.status == "passed"
    # The mock answer echoes the prompt, so the evidence is real text
    # from the run — not a placeholder.
    assert result.output is not None and "order #4821" in result.output
    assert result.output.startswith("[mock]")
    assert result.duration_ms is not None and result.duration_ms >= 0
    assert result.trace_id  # the runtime run id, so the trace is findable
    assert result.prompt_tokens is None  # mock runs make no model call
    assert result.cost_usd == 0.0
    assert result.cost_estimated is False
    assert result.failures == []
    # to_dict is the shape the generated package's eval --json prints.
    payload = result.to_dict()
    assert payload["name"] == "order-status" and payload["status"] == "passed"
    assert payload["trace_id"] == result.trace_id


def test_mock_case_failure_reports_the_missing_needle():
    case = EvalCase(name="refund", prompt="How do I get a refund?",
                    must_contain=["we will refund you"])
    result = run_all_evals(Harness(spec=mock_spec()), cases=[case])[0]
    assert result.passed is False and result.status == "failed"
    assert any("missing" in f and "we will refund you" in f for f in result.failures)
    assert result.output is not None  # the answer exists; it just fails the check


def test_blocked_case_is_failed_not_error_and_keeps_its_trace():
    # A per-run cap far below any estimate blocks the case at the gate.
    spec = mock_spec(cost={"max_usd_per_run": 0.000001, "max_usd_per_user_per_day": 5.0,
                           "on_cap": "stop"})
    case = EvalCase(name="blocked", prompt="Where is order #4821?", must_contain=["order"])
    result = run_all_evals(Harness(spec=spec), cases=[case])[0]
    assert result.passed is False and result.status == "failed"
    assert result.output is None  # no answer was ever produced
    assert any("exceeds per-run cap" in f for f in result.failures)
    assert result.trace_id  # the blocked run still has a trace
    assert result.cost_usd == 0.0


def test_dry_run_is_estimates_only_and_never_a_quality_score():
    case = EvalCase(name="order-status", prompt="Where is order #4821?",
                    must_contain=["order #4821"])
    result = run_all_evals(Harness(spec=mock_spec()), dry_run=True, cases=[case])[0]
    assert result.passed is True and result.status == "passed"
    assert result.cost_estimated is True
    assert result.cost_usd > 0  # the estimate, not a measured cost
    assert result.output is None
    assert result.duration_ms is None
    assert result.total_tokens is None


def test_dry_run_blocked_by_budget():
    spec = mock_spec(cost={"max_usd_per_run": 0.000001, "max_usd_per_user_per_day": 5.0,
                           "on_cap": "stop"})
    case = EvalCase(name="order-status", prompt="Where is order #4821?")
    result = run_all_evals(Harness(spec=spec), dry_run=True, cases=[case])[0]
    assert result.passed is False and result.status == "failed"
    assert result.cost_usd == 0.0
    assert any("over budget" in f for f in result.failures)


class _FlakyHarness:
    """A harness stand-in whose run() raises for one prompt and works
    for the rest — run_all_evals is duck-typed over spec + run()."""

    def __init__(self, spec):
        self.spec = spec

    def run(self, prompt):
        if prompt == "boom":
            raise RuntimeError("provider exploded")
        return Harness(spec=self.spec).run(prompt)


def test_one_raising_case_is_an_error_and_the_rest_still_run():
    spec = mock_spec()
    cases = [
        EvalCase(name="boom-case", prompt="boom"),
        EvalCase(name="ok-case", prompt="Where is order #4821?", must_contain=["order #4821"]),
    ]
    results = run_all_evals(_FlakyHarness(spec), cases=cases)
    assert [r.name for r in results] == ["boom-case", "ok-case"]
    boom, ok = results
    assert boom.passed is False and boom.status == "error"
    assert any("provider exploded" in f for f in boom.failures)
    assert boom.duration_ms is not None
    assert ok.passed is True and ok.status == "passed"


def test_output_is_redacted_before_it_leaves_the_evaluator():
    # A pasted key inside the prompt is echoed by the mock answer — the
    # stored result must carry the redaction, never the key.
    secret = "sk-test-SECRET-VALUE-1234567890"
    case = EvalCase(name="leak", prompt=f"my key is {secret}", must_contain=["key"])
    result = run_all_evals(Harness(spec=mock_spec()), cases=[case])[0]
    assert secret not in (result.output or "")
    assert "[REDACTED]" in (result.output or "")


def test_eval_result_defaults_derive_status():
    ok = EvalResult(name="t", passed=True, cost_usd=0.0, failures=[])
    assert ok.status == "passed"
    bad = EvalResult(name="t", passed=False, cost_usd=0.0, failures=["x"])
    assert bad.status == "failed"
    err = EvalResult(name="t", passed=False, cost_usd=0.0, failures=["x"], status="error")
    assert err.status == "error"


def test_load_cases_jsonl_validates_lines(tmp_path):
    path = tmp_path / "cases.jsonl"
    path.write_text(
        '{"name": "a", "prompt": "hi"}\n'
        '{"name": "b", "prompt": "yo", "must_contain": ["yo"]}\n'
    )
    cases = load_cases_jsonl(str(path))
    assert [c.name for c in cases] == ["a", "b"]
    assert cases[1].must_contain == ["yo"]


def test_load_cases_jsonl_fails_fast_with_line_numbers(tmp_path):
    path = tmp_path / "cases.jsonl"
    path.write_text('{"name": "a", "prompt": "hi"}\n{"name": "b"}\n')
    try:
        load_cases_jsonl(str(path))
    except ValueError as exc:
        assert "line 2" in str(exc)
    else:
        raise AssertionError("expected ValueError for the invalid line")


def test_load_cases_jsonl_rejects_duplicate_names(tmp_path):
    path = tmp_path / "cases.jsonl"
    path.write_text(
        '{"name": "a", "prompt": "hi"}\n{"name": "a", "prompt": "yo"}\n'
    )
    try:
        load_cases_jsonl(str(path))
    except ValueError as exc:
        assert "duplicate" in str(exc)
    else:
        raise AssertionError("expected ValueError for duplicate names")


def test_generated_eval_json_output(tmp_path):
    """The generated package's eval --cases --json prints one JSON
    object per case plus a summary — the shape the evaluation service
    parses. This runs the *built* package in a separate process."""
    import subprocess
    import sys

    from harnesslab.package import write_package

    spec = mock_spec(evals=[
        EvalCase(name="embedded", prompt="embedded", must_contain=["x"]),
    ])
    cases_path = tmp_path / "dataset.jsonl"
    cases_path.write_text(
        json.dumps({"name": "ext-one", "prompt": "Where is order #4821?",
                    "must_contain": ["order #4821"]}) + "\n"
        # The mock answer echoes the prompt, so a passing needle must be
        # in the prompt — and a failing needle must be genuinely absent
        # from it (the prompt says "refund?", the answer never promises
        # "we will refund you").
        + json.dumps({"name": "ext-two", "prompt": "refund?",
                      "must_contain": ["we will refund you"]}) + "\n"
    )
    build = write_package(spec, tmp_path)
    pkg_dir = tmp_path / build.root_dir
    env = {"PATH": __import__("os").environ["PATH"], "PYTHONPATH": str(pkg_dir / "src")}
    proc = subprocess.run(
        [sys.executable, "-m", build.package, "eval", "--cases", str(cases_path),
         "--json", "--mock"],
        cwd=str(pkg_dir), env=env, capture_output=True, text=True, timeout=60,
    )
    lines = [json.loads(line) for line in proc.stdout.splitlines() if line.strip()]
    cases_out = [l for l in lines if l["type"] == "case"]
    summary = [l for l in lines if l["type"] == "summary"]
    assert proc.returncode == 1  # one case failed — a result, not a crash
    assert [c["name"] for c in cases_out] == ["ext-one", "ext-two"]
    assert cases_out[0]["passed"] is True and cases_out[0]["status"] == "passed"
    assert cases_out[0]["output"] is not None and "[mock]" in cases_out[0]["output"]
    assert cases_out[1]["passed"] is False and cases_out[1]["status"] == "failed"
    assert len(summary) == 1
    assert summary[0]["passed"] == 1 and summary[0]["total"] == 2
    assert summary[0]["failed"] == 1 and summary[0]["error"] == 0
    assert summary[0]["total_cost_usd"] == 0.0
