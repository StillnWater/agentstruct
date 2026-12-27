"""Export: HarnessSpec -> clean, readable harness.py that the user owns.

The canvas saves a spec (JSON). Export renders it as plain Python using only
LiteLLM + Pydantic, so the exported file runs anywhere with no HarnessLab
runtime dependency and no lock-in.
"""
from __future__ import annotations

from .primitives import HarnessSpec

_TEMPLATE = '''"""Exported from HarnessLab — {name}. Clean Python you own.
Runs with just LiteLLM + Pydantic. Edit it freely; the canvas is optional.
"""
from harnesslab import Harness, Memory, ContextBudget, Guardrails, CostBudget, Recovery

harness = Harness(
    model="{model}",
    memory=Memory(store="{memory_store}", persist={memory_persist}, forget_after_days={forget_days}),
    context=ContextBudget(max_tokens={ctx_max}, compact_at={ctx_compact}, never_drop={ctx_never_drop}),
    guardrails=Guardrails(
        allowed_tools={allowed_tools},
        needs_approval={needs_approval},
        blocked={blocked},
    ),
    cost=CostBudget(max_usd_per_run={cost_run}, max_usd_per_user_per_day={cost_day}, on_cap="{on_cap}"),
    recovery=Recovery(max_retries={retries}, fallback_model={fallback!r}, stop_on_loop={stop_loop}),
)

if __name__ == "__main__":
    import sys

    answer = harness.run(" ".join(sys.argv[1:]) or "Hello — what can you do?")
    if answer.blocked:
        print("BLOCKED:", answer.block_reason)
    else:
        print(answer.text)
        print(f"| cost ${{answer.cost_usd:.4f}}")
'''


def export_harness(spec: HarnessSpec) -> str:
    return _TEMPLATE.format(
        name=spec.name,
        model=spec.model,
        memory_store=spec.memory.store,
        memory_persist=spec.memory.persist,
        forget_days=spec.memory.forget_after_days,
        ctx_max=spec.context.max_tokens,
        ctx_compact=spec.context.compact_at,
        ctx_never_drop=spec.context.never_drop,
        allowed_tools=spec.guardrails.allowed_tools,
        needs_approval=spec.guardrails.needs_approval,
        blocked=spec.guardrails.blocked,
        cost_run=spec.cost.max_usd_per_run,
        cost_day=spec.cost.max_usd_per_user_per_day,
        on_cap=spec.cost.on_cap,
        retries=spec.recovery.max_retries,
        fallback=spec.recovery.fallback_model,
        stop_loop=spec.recovery.stop_on_loop,
    )
