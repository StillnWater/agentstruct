"""BYOA Level 1 adapter tests: no provider key, no network."""
import asyncio
import json
import time

import pytest

from harnesslab.byoa import (
    CAPABILITY_MATRIX,
    AgentOutput,
    AgentTimeoutError,
    wrap_agent,
)
from harnesslab.primitives import CostBudget, Guardrails, HarnessSpec, Recovery


def spec(**kw):
    return HarnessSpec(name="support", **kw)


def events(result):
    return [json.loads(line) for line in result.trace_path.read_text().splitlines()]


def test_plain_sync_callable(tmp_path):
    agent = wrap_agent(spec(), lambda task: f"answer: {task}", trace_dir=tmp_path)
    result = agent.run("where is order #4821?")
    assert result.text == "answer: where is order #4821?"
    assert not result.blocked
    names = [e["event"] for e in events(result)]
    assert names[0] == "run_started"
    assert "run_completed" in names
    started = events(result)[0]
    assert started["mode"] == "byoa"
    assert started["integration_level"] == 1


def test_unknown_cost_stays_unknown(tmp_path):
    agent = wrap_agent(spec(), lambda task: "hi", trace_dir=tmp_path)
    result = agent.run("x")
    done = [e for e in events(result) if e["event"] == "done"][0]
    assert done["cost_usd"] is None
    assert done["cost_known"] is False
    assert result.prompt_tokens is None


def test_agent_output_reports_cost_and_tokens(tmp_path):
    fn = lambda task: AgentOutput(text="hi", cost_usd=0.01,
                                  prompt_tokens=10, completion_tokens=5)
    result = wrap_agent(spec(), fn, trace_dir=tmp_path).run("x")
    assert result.cost_usd == 0.01
    assert result.total_tokens == 15


def test_context_tool_allowed_and_traced(tmp_path):
    def agent_fn(task, ctx):
        assert ctx.check_tool("search_orders") == "allow"
        ctx.emit("searched", query=task)
        return "found"

    s = spec(guardrails=Guardrails(allowed_tools=["search_orders"]))
    result = wrap_agent(s, agent_fn, trace_dir=tmp_path).run("order?")
    assert result.text == "found"
    names = [e["event"] for e in events(result)]
    assert "tool_check" in names and "agent_event" in names


def test_blocked_tool_stops_run(tmp_path):
    def agent_fn(task, ctx):
        ctx.check_tool("delete_account")
        return "unreachable"

    s = spec(guardrails=Guardrails(blocked=["delete_account"]))
    result = wrap_agent(s, agent_fn, trace_dir=tmp_path).run("delete it")
    assert result.blocked
    assert "delete_account" in result.block_reason
    assert events(result)[-1]["event"] == "run_failed"


def test_approval_tool_stops_run(tmp_path):
    def agent_fn(task, ctx):
        ctx.check_tool("issue_refund")
        return "unreachable"

    s = spec(guardrails=Guardrails(needs_approval=["issue_refund"]))
    result = wrap_agent(s, agent_fn, trace_dir=tmp_path).run("refund")
    assert result.blocked
    assert "approval" in result.block_reason


def test_estimate_gate_blocks_before_calling_agent(tmp_path):
    called = []
    s = spec(cost=CostBudget(max_usd_per_run=0.0))
    agent = wrap_agent(s, lambda task: called.append(task), trace_dir=tmp_path)
    result = agent.run("hello")
    assert result.blocked
    assert called == []  # agent never invoked


def test_exception_traced_and_reraised(tmp_path):
    def boom(task):
        raise ValueError("kaboom")

    agent = wrap_agent(spec(), boom, trace_dir=tmp_path)
    with pytest.raises(ValueError, match="kaboom"):
        agent.run("x")
    traces = list(tmp_path.glob("*.jsonl"))
    lines = [json.loads(l) for l in traces[0].read_text().splitlines()]
    assert lines[-1]["event"] == "run_failed"


def test_no_retry_by_default(tmp_path):
    calls = []

    def flaky(task):
        calls.append(1)
        raise RuntimeError("nope")

    agent = wrap_agent(spec(recovery=Recovery(max_retries=3)),
                       flaky, trace_dir=tmp_path)
    with pytest.raises(RuntimeError):
        agent.run("x")
    assert len(calls) == 1


def test_retry_only_when_retry_safe(tmp_path):
    calls = []

    def flaky(task):
        calls.append(1)
        if len(calls) < 3:
            raise RuntimeError("nope")
        return "ok"

    agent = wrap_agent(spec(recovery=Recovery(max_retries=3)),
                       flaky, trace_dir=tmp_path, retry_safe=True)
    assert agent.run("x").text == "ok"
    assert len(calls) == 3


def test_sync_timeout(tmp_path):
    agent = wrap_agent(spec(), lambda task: time.sleep(0.5),
                       trace_dir=tmp_path, timeout_s=0.05)
    with pytest.raises(AgentTimeoutError):
        agent.run("x")


def test_async_callable(tmp_path):
    async def agent_fn(task, ctx):
        ctx.check_tool("search_orders")
        return "async answer"

    s = spec(guardrails=Guardrails(allowed_tools=["search_orders"]))
    result = asyncio.run(wrap_agent(s, agent_fn, trace_dir=tmp_path).arun("q"))
    assert result.text == "async answer"


def test_async_timeout_cancels(tmp_path):
    async def slow(task):
        await asyncio.sleep(1)
        return "late"

    agent = wrap_agent(spec(), slow, trace_dir=tmp_path, timeout_s=0.05)
    with pytest.raises(AgentTimeoutError):
        asyncio.run(agent.arun("x"))


def test_sync_run_rejects_async_callable(tmp_path):
    async def agent_fn(task):
        return "x"

    with pytest.raises(TypeError, match="arun"):
        wrap_agent(spec(), agent_fn, trace_dir=tmp_path).run("x")


def test_streaming_callable_rejected_honestly(tmp_path):
    def gen(task):
        yield "chunk"

    result = wrap_agent(spec(), gen, trace_dir=tmp_path).run("x")
    assert result.blocked
    assert "streaming" in result.block_reason


def test_secrets_redacted_in_trace(tmp_path):
    agent = wrap_agent(spec(), lambda task: "ok", trace_dir=tmp_path)
    result = agent.run("my key is sk-abcdefgh12345678 please")
    raw = result.trace_path.read_text()
    assert "sk-abcdefgh" not in raw
    assert "[REDACTED]" in raw


def test_capability_matrix_is_honest():
    assert CAPABILITY_MATRIX["internal_tool_interception"] == "unavailable"
    assert "outer wrapper" in CAPABILITY_MATRIX["integration_level"]
