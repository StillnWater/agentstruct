"""HarnessLab — the visual builder for harness primitives, not agent workflows.

The 6 primitives are the whole product. Everything else (runtime, evals,
export) exists to make them testable and portable.
"""
from __future__ import annotations

from pydantic import BaseModel, Field


class Memory(BaseModel):
    """What persists across sessions, what gets forgotten."""

    store: str = "sqlite"  # sqlite | json | none
    persist: list[str] = Field(default_factory=list)
    forget_after_days: int = 30


class ContextBudget(BaseModel):
    """Max tokens, when to compact/summarize, what never gets dropped."""

    max_tokens: int = 8000
    compact_at: int = 6000
    never_drop: list[str] = Field(default_factory=lambda: ["system"])


class Guardrails(BaseModel):
    """Which tools are allowed, what needs human approval, what gets blocked."""

    allowed_tools: list[str] = Field(default_factory=list)
    needs_approval: list[str] = Field(default_factory=list)
    blocked: list[str] = Field(default_factory=list)

    def check(self, tool: str) -> str:
        """Return 'allow', 'approve' or 'block' for a tool call."""
        if tool in self.blocked:
            return "block"
        if tool in self.needs_approval:
            return "approve"
        if self.allowed_tools and tool not in self.allowed_tools:
            return "block"
        return "allow"


class CostBudget(BaseModel):
    """Max $ / tokens per run and per user, what happens at the cap."""

    max_usd_per_run: float = 0.50
    max_usd_per_user_per_day: float = 5.0
    on_cap: str = "stop"  # stop | warn | downgrade

    def exceeds(self, cost_usd: float) -> bool:
        return cost_usd > self.max_usd_per_run


class Recovery(BaseModel):
    """Retry, fallback model, stop rules when it loops or fails."""

    max_retries: int = 2
    fallback_model: str | None = None
    stop_on_loop: int = 3


class EvalCase(BaseModel):
    """One test case: a prompt, what the answer must (not) contain."""

    name: str
    prompt: str
    must_contain: list[str] = Field(default_factory=list)
    must_not_contain: list[str] = Field(default_factory=list)
    max_cost_usd: float | None = None


class HarnessSpec(BaseModel):
    """The whole harness, as the canvas saves it. Export renders this to harness.py."""

    name: str
    model: str = "gpt-4o-mini"
    memory: Memory = Field(default_factory=Memory)
    context: ContextBudget = Field(default_factory=ContextBudget)
    guardrails: Guardrails = Field(default_factory=Guardrails)
    cost: CostBudget = Field(default_factory=CostBudget)
    recovery: Recovery = Field(default_factory=Recovery)
    evals: list[EvalCase] = Field(default_factory=list)
