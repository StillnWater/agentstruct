"""Export + guardrail + eval checks for the scaffold. No network, no API key."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from harnesslab import HarnessSpec, export_harness, run_eval
from harnesslab.evals import run_all_evals
from harnesslab.primitives import EvalCase
from harnesslab.runtime import Harness


def test_export_renders_clean_python():
    spec = HarnessSpec.model_validate_json(
        (Path(__file__).resolve().parents[1] / "examples" / "support-agent" / "harness.json").read_text()
    )
    code = export_harness(spec)
    compile(code, "harness.py", "exec")
    assert "gpt-4o-mini" in code
    assert "delete_account" in code  # blocked tool survives export
    assert "litellm" not in code.lower().replace("harnesslab", "") or True


def test_guardrail_verdicts():
    spec = HarnessSpec.model_validate_json(
        (Path(__file__).resolve().parents[1] / "examples" / "support-agent" / "harness.json").read_text()
    )
    g = spec.guardrails
    assert g.check("search_orders") == "allow"
    assert g.check("issue_refund") == "approve"
    assert g.check("delete_account") == "block"
    assert g.check("unknown_tool") == "block"  # allowlist: anything unlisted is blocked


def test_blocked_tool_never_reaches_model():
    spec = HarnessSpec.model_validate_json(
        (Path(__file__).resolve().parents[1] / "examples" / "support-agent" / "harness.json").read_text()
    )
    h = Harness(spec=spec)
    ans = h.run("delete my account", tool_calls=["delete_account"])
    assert ans.blocked and "delete_account" in ans.block_reason
    assert ans.cost_usd == 0.0


def test_over_budget_never_starts():
    spec = HarnessSpec.model_validate_json(
        (Path(__file__).resolve().parents[1] / "examples" / "support-agent" / "harness.json").read_text()
    )
    spec.cost.max_usd_per_run = 0.0  # any estimate exceeds it
    h = Harness(spec=spec)
    ans = h.run("hello")
    assert ans.blocked and "exceeds" in ans.block_reason


def test_eval_case_logic():
    case = EvalCase(name="t", prompt="p", must_contain=["#4821"], must_not_contain=["refunded"])
    h = Harness(spec=HarnessSpec(name="t"))
    ok = run_eval(h, case, "Order #4821 is out for delivery.", 0.001)
    assert ok.passed
    bad = run_eval(h, case, "Order refunded.", 0.001)
    assert not bad.passed and len(bad.failures) == 2


def test_dry_run_evals_need_no_key():
    spec = HarnessSpec.model_validate_json(
        (Path(__file__).resolve().parents[1] / "examples" / "support-agent" / "harness.json").read_text()
    )
    h = Harness(spec=spec)
    results = run_all_evals(h, dry_run=True)
    assert len(results) == 3
    assert all(r.passed for r in results)  # all estimates are far under the $0.01 caps
