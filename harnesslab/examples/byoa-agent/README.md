# BYOA example: wrap an existing Python agent

You already have an agent function. You do not rebuild it — you wrap it
with a harness spec and get guardrails, a cost-estimate gate, timeout
and a structured trace around it.

```python
from harnesslab import HarnessSpec, Guardrails, wrap_agent

# Your existing agent. It cooperates by asking ctx before tool use.
def my_agent(task, ctx):
    ctx.check_tool("search_orders")   # raises if policy blocks it
    ctx.emit("searched", query=task)  # optional trace event
    return f"Order status for: {task}"

spec = HarnessSpec(
    name="support-agent",
    guardrails=Guardrails(
        allowed_tools=["search_orders", "get_ticket"],
        needs_approval=["issue_refund"],
        blocked=["delete_account"],
    ),
)

agent = wrap_agent(spec, my_agent, trace_dir="traces", timeout_s=30)
result = agent.run("Where is order #4821?")
print(result.text)        # Order status for: Where is order #4821?
print(result.trace_path)  # traces/<run_id>.jsonl
```

Async agents use `await agent.arun(task)`. Plain `lambda task: ...`
callables (no `ctx`) also work — they just cannot use tool policy.

## Honest limits (Level 1 outer wrapper)

- Tool policy applies only to tools the agent routes through
  `ctx.check_tool`. Internal model/tool calls are **not** intercepted.
- The cost gate is a pre-run *estimate* from the spec model's list
  price. Real spend is unknown unless your callable returns
  `AgentOutput(text=..., cost_usd=..., prompt_tokens=..., ...)`.
- Sync timeout stops the caller waiting; the worker thread cannot be
  killed. Async timeout cancels the task.
- Retries are off unless you pass `retry_safe=True` (retrying can
  duplicate side effects).
- Streaming callables are rejected with a clear error.

Full contract: `harnesslab.CAPABILITY_MATRIX` and
`agenstruct/docs/design/BYOA_ADAPTER_DESIGN.md`.
