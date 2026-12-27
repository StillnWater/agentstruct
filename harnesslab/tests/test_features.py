"""Lint + Autopsy + A/B checks. No network, no API key — dry-run only."""
import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from harnesslab import HarnessSpec, lint_spec, autopsy_for_result, run_ab
from harnesslab.evals import EvalResult
from harnesslab.runtime import Harness


def _example_spec() -> HarnessSpec:
    return HarnessSpec.model_validate_json(
        (Path(__file__).resolve().parents[1] / "examples" / "support-agent" / "harness.json").read_text()
    )


# --- Lint -----------------------------------------------------------------

def test_clean_harness_lints_clean():
    assert lint_spec(_example_spec()) == []


def test_compact_at_above_max_tokens_is_error():
    spec = _example_spec()
    spec.context.compact_at = 9000  # max_tokens is 8000
    findings = lint_spec(spec)
    assert any(f.severity == "error" and f.primitive == "Context Budget" for f in findings)


def test_forget_immediately_with_persist_is_warning():
    spec = _example_spec()
    spec.memory.forget_after_days = 0
    findings = lint_spec(spec)
    assert any(f.rule == "forget-immediately" for f in findings)


def test_tool_in_allowed_and_blocked_is_error():
    spec = _example_spec()
    spec.guardrails.blocked.append("search_orders")
    findings = lint_spec(spec)
    assert any(f.rule == "allowed-and-blocked" for f in findings)


def test_cap_below_one_call_is_warning():
    spec = _example_spec()
    spec.cost.max_usd_per_run = 0.0000001
    findings = lint_spec(spec)
    assert any(f.rule == "cap-below-one-call" for f in findings)


def test_no_retry_no_fallback_is_warning():
    spec = _example_spec()
    spec.recovery.max_retries = 0
    spec.recovery.fallback_model = None
    findings = lint_spec(spec)
    assert any(f.rule == "no-retry-no-fallback" for f in findings)


def test_eval_without_criteria_is_warning():
    spec = _example_spec()
    spec.evals[0].must_contain = []
    spec.evals[0].must_not_contain = []
    spec.evals[0].max_cost_usd = None
    findings = lint_spec(spec)
    assert any(f.rule == "eval-no-criteria" for f in findings)


# --- Autopsy --------------------------------------------------------------

def test_autopsy_blames_cost_budget_on_over_cap():
    result = EvalResult(name="t", passed=False, cost_usd=0.02,
                        failures=["cost $0.0200 over cap $0.01"])
    a = autopsy_for_result(_example_spec(), result)
    assert a.primitive == "Cost Budget"


def test_autopsy_blames_guardrails_on_blocked_tool():
    result = EvalResult(name="t", passed=False, cost_usd=0.0,
                        failures=["tool 'delete_account' is blocked by guardrails"])
    a = autopsy_for_result(_example_spec(), result,
                           trace_events=[{"event": "blocked", "reason": "tool 'delete_account' is blocked by guardrails"}])
    assert a.primitive == "Guardrails"


def test_autopsy_blames_memory_when_persisted_fact_missing():
    # "user_prefs" is in memory.persist for the support-agent example.
    result = EvalResult(name="t", passed=False, cost_usd=0.001,
                        failures=["missing: 'user_prefs'"])
    a = autopsy_for_result(_example_spec(), result)
    assert a.primitive == "Memory"


def test_autopsy_blames_context_when_never_drop_fact_missing():
    # "system" is in context.never_drop for the support-agent example.
    result = EvalResult(name="t", passed=False, cost_usd=0.001,
                        failures=["missing: 'system'"])
    a = autopsy_for_result(_example_spec(), result)
    assert a.primitive == "Context Budget"


def test_autopsy_falls_back_to_verification():
    result = EvalResult(name="t", passed=False, cost_usd=0.001,
                        failures=["missing: 'some random fact'"])
    a = autopsy_for_result(_example_spec(), result)
    assert a.primitive == "Verification"


# --- A/B ------------------------------------------------------------------

def _variant_with_tiny_cap() -> Harness:
    spec = _example_spec()
    spec.name = "support-agent-tight-cap"
    spec.cost.max_usd_per_run = 0.0000001  # every estimate exceeds it
    return Harness(spec=spec)


def test_ab_diff_shows_regression_and_cost_delta():
    a = Harness(spec=_example_spec())
    b = _variant_with_tiny_cap()
    diff = run_ab(a, b, dry_run=True)
    assert diff.a_passed == 3 and diff.b_passed == 0
    assert diff.total == 3
    assert all(r.direction == "regressed" for r in diff.rows)
    assert "worse" in diff.verdict
    assert "n=3" in diff.confidence_note
    assert "Dry-run" in diff.confidence_note


def test_ab_same_harness_is_no_difference():
    a = Harness(spec=_example_spec())
    b = Harness(spec=_example_spec())
    diff = run_ab(a, b, dry_run=True)
    assert diff.verdict == "No difference."


# --- CLI smoke ------------------------------------------------------------

def test_cli_lint_and_ab(capsys):
    from harnesslab.cli import main

    with tempfile.TemporaryDirectory() as tmp:
        good = Path(tmp) / "good"
        bad = Path(tmp) / "bad"
        good.mkdir()
        bad.mkdir()
        (good / "harness.json").write_text(_example_spec().model_dump_json())
        broken = _example_spec()
        broken.name = "bad"
        broken.context.compact_at = 9000
        (bad / "harness.json").write_text(broken.model_dump_json())

        assert main(["lint", str(good)]) == 0
        assert main(["lint", str(bad)]) == 1  # error present
        assert main(["ab", str(good), str(bad), "--dry-run"]) == 0
        out = capsys.readouterr().out
        assert "compact_at" in out
        assert "TOTAL" in out
