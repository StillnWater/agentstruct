"""Exported from HarnessLab — support-agent. Clean Python you own.
Runs with just LiteLLM + Pydantic. Edit it freely; the canvas is optional.
"""
from harnesslab import Harness, Memory, ContextBudget, Guardrails, CostBudget, Recovery

harness = Harness(
    model="gpt-4o-mini",
    memory=Memory(store="sqlite", persist=['user_prefs', 'open_tickets'], forget_after_days=30),
    context=ContextBudget(max_tokens=8000, compact_at=6000, never_drop=['system', 'user_prefs']),
    guardrails=Guardrails(
        allowed_tools=['search_orders', 'get_ticket'],
        needs_approval=['issue_refund'],
        blocked=['delete_account'],
    ),
    cost=CostBudget(max_usd_per_run=0.5, max_usd_per_user_per_day=5.0, on_cap="stop"),
    recovery=Recovery(max_retries=2, fallback_model='gpt-4o-mini', stop_on_loop=3),
)

if __name__ == "__main__":
    import sys

    answer = harness.run(" ".join(sys.argv[1:]) or "Hello — what can you do?")
    if answer.blocked:
        print("BLOCKED:", answer.block_reason)
    else:
        print(answer.text)
        print(f"| cost ${answer.cost_usd:.4f}")
