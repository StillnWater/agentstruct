"""Runtime Verification primitive (PRD §5.3.6, schema 1.1)."""
import json

from harnesslab import Harness, HarnessSpec, Verification, verify_output, wrap_agent
from harnesslab.lint import lint_spec
from harnesslab.primitives import load_harness_spec
from harnesslab.registry import REGISTRY


def test_checks_pass_and_fail():
    cfg = Verification(enabled=True, must_contain=["order"], must_not_contain=["error"],
                       min_chars=5, max_chars=100)
    assert verify_output(cfg, "your order shipped").passed
    bad = verify_output(cfg, "error")
    assert not bad.passed
    assert {c.name for c in bad.failures} >= {"must_contain:order",
                                              "must_not_contain:error"}


def test_json_checks():
    cfg = Verification(enabled=True, require_json=True, json_required_keys=["status"])
    assert verify_output(cfg, '{"status": "ok"}').passed
    assert not verify_output(cfg, '{"other": 1}').passed
    assert not verify_output(cfg, "not json").passed


def test_disabled_or_unconfigured_passes_with_no_checks():
    assert verify_output(Verification(enabled=False, must_contain=["x"]), "y").passed
    result = verify_output(Verification(), "anything")
    assert result.passed and result.checks == []


def test_mock_run_gated_by_verification(tmp_path):
    spec = HarnessSpec(name="x", model="mock",
                       verification=Verification(enabled=True, must_contain=["4821"]))
    ok = Harness(spec=spec, trace_dir=tmp_path).run("order 4821?")
    assert not ok.blocked
    events = [json.loads(l) for l in ok.trace_path.read_text().splitlines()]
    assert any(e["event"] == "verification" and e["passed"] for e in events)

    spec2 = HarnessSpec(name="x", model="mock",
                        verification=Verification(enabled=True, must_contain=["never-present"]))
    bad = Harness(spec=spec2, trace_dir=tmp_path).run("hello")
    assert bad.blocked and "verification failed" in bad.block_reason


def test_warn_mode_continues_but_traces(tmp_path):
    spec = HarnessSpec(name="x", model="mock", verification=Verification(enabled=True,
        must_contain=["never-present"], on_failure="warn"))
    result = Harness(spec=spec, trace_dir=tmp_path).run("hello")
    assert not result.blocked
    events = [json.loads(l) for l in result.trace_path.read_text().splitlines()]
    assert any(e["event"] == "verification_warning" for e in events)


def test_byoa_run_gated(tmp_path):
    spec = HarnessSpec(name="x", verification=Verification(enabled=True, min_chars=100))
    result = wrap_agent(spec, lambda task: "short", trace_dir=tmp_path).run("q")
    assert result.blocked and "verification failed" in result.block_reason


def test_schema_1_0_spec_migrates_to_1_1():
    spec = load_harness_spec({"name": "x", "schema_version": "1.0"})
    assert spec.schema_version == "1.1"
    assert not spec.verification.enabled and not spec.verification.has_checks
    legacy = load_harness_spec({"name": "x"})
    assert legacy.schema_version == "1.1"


def test_registry_lists_verification_as_supported():
    entry = next(e for e in REGISTRY if e.id == "verification")
    assert entry.status == "supported"
    assert entry.field == "verification"
    payload = entry.to_dict()
    assert "must_contain" in payload["schema"]["properties"]


def test_lint_rules():
    spec = HarnessSpec(name="x", verification=Verification(
        must_contain=["a"], must_not_contain=["a"], min_chars=10, max_chars=5))
    rules = {f.rule for f in lint_spec(spec)}
    assert "contain-overlap" in rules and "min-chars>max-chars" in rules
    empty = HarnessSpec(name="x", verification=Verification(enabled=True))
    assert "no-checks-configured" in {f.rule for f in lint_spec(empty)}
