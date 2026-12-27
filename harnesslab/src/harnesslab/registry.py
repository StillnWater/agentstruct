"""Component registry (PRD §7.5) — the display + schema metadata for the
Build Studio palette and inspector.

This is metadata only, never a second spec model: every supported
component's JSON Schema and defaults come from its Pydantic model in
``primitives.py`` via ``model_json_schema()``. The registry adds the
human layer the Pydantic models do not carry — category, display name,
short description, icon, scope note and per-field help text.

The six PRD categories (§5.3) map onto the Python core honestly:

- Context Engineering  -> ContextBudget   (supported)
- Memory Management   -> Memory          (supported)
- Tool Governance     -> Guardrails      (supported)
- Resource Governance -> CostBudget      (supported)
- Reliability & Recovery -> Recovery     (supported)
- Runtime Verification   -> Verification  (supported)

EvalCase is NOT presented as runtime verification: PRD §5.3 is
explicit that offline evaluation and runtime verification are separate
subsystems. Eval cases belong to the harness itself and are edited on
the hub node in the studio.
"""
from __future__ import annotations

from .primitives import (
    ContextBudget,
    CostBudget,
    EvalCase,
    Guardrails,
    HarnessSpec,
    Memory,
    Recovery,
    Verification,
)

# Model names the runtime has prices for (runtime.PRICING). The studio
# offers these as suggestions; any other model string is still accepted
# and validated — it just gets an "unknown-model-price" lint warning.
KNOWN_MODELS = [
    "gpt-4o-mini",
    "gpt-4o",
    "claude-haiku-4.5",
    "claude-sonnet-4.5",
    "gemini-2.5-flash",
]

HARNESS_HELP = {
    "name": "A short, lowercase identifier for this harness. It becomes the harness name in the exported Python package.",
    "model": "Default model for the agent loop. Must be a LiteLLM model id. Models with a known price get exact cost estimates; others are estimated from a fallback price and lint-warned.",
}

EVAL_HELP = {
    "name": "Unique name for this eval case.",
    "prompt": "The prompt the harness is run with.",
    "must_contain": "Strings the answer must contain for the case to pass.",
    "must_not_contain": "Strings the answer must NOT contain.",
    "max_cost_usd": "Optional per-case cost cap. Leave empty for no cap.",
}


class ComponentEntry:
    """One palette entry. ``model`` is None for planned components."""

    def __init__(self, *, id: str, category: str, name: str, short: str,
                 description: str, icon: str, field: str | None,
                 model=None, status: str = "supported",
                 planned_reason: str | None = None,
                 field_help: dict | None = None, scope: str = "",
                 field_options: dict | None = None):
        self.id = id
        self.category = category
        self.name = name
        self.short = short
        self.description = description
        self.icon = icon
        self.field = field  # HarnessSpec field name, e.g. "memory"
        self.model = model
        self.status = status
        self.planned_reason = planned_reason
        self.field_help = field_help or {}
        self.field_options = field_options or {}
        self.scope = scope

    def to_dict(self) -> dict:
        entry: dict = {
            "id": self.id,
            "category": self.category,
            "name": self.name,
            "short": self.short,
            "description": self.description,
            "icon": self.icon,
            "field": self.field,
            "status": self.status,
            "scope": self.scope,
        }
        if self.model is not None:
            entry["schema"] = self.model.model_json_schema()
            entry["field_help"] = self.field_help
            entry["field_options"] = self.field_options
            entry["defaults"] = self.model().model_dump()
        if self.planned_reason:
            entry["planned_reason"] = self.planned_reason
        return entry


REGISTRY: list[ComponentEntry] = [
    ComponentEntry(
        id="context",
        category="Context Engineering",
        name="Context Budget",
        short="What reaches the model — and what never gets dropped.",
        description=(
            "Token-window policy for the run: the maximum context size, "
            "when to compact or summarise, and which messages compaction "
            "may never drop. Applies to every model call in the run."
        ),
        icon="Brain",
        field="context",
        model=ContextBudget,
        scope="per-run · every model call",
        field_help={
            "max_tokens": "Maximum context window in tokens. The run dies at this cap if compaction never triggers.",
            "compact_at": "Compact/summarise once the context reaches this many tokens. Must be below max_tokens, or compaction never runs.",
            "never_drop": "Message roles compaction may never remove. Keep 'system' here or the system prompt itself can be dropped.",
        },
    ),
    ComponentEntry(
        id="memory",
        category="Memory Management",
        name="Memory",
        short="What the agent remembers, retrieves and forgets.",
        description=(
            "What persists across sessions, what gets forgotten, and "
            "where it is stored. 'persist' names the keys worth keeping "
            "— for example user preferences and open tickets."
        ),
        icon="Database",
        field="memory",
        model=Memory,
        scope="persistent · across sessions",
        field_help={
            "store": "Where memory lives: 'sqlite' (local file), 'json' (local file) or 'none' (no persistence).",
            "persist": "Keys to keep across sessions. With store 'none', nothing is actually kept.",
            "forget_after_days": "Days before a persisted memory is forgotten. 0 with persist on means everything is forgotten immediately.",
        },
        field_options={"store": ["sqlite", "json", "none"]},
    ),
    ComponentEntry(
        id="guardrails",
        category="Tool Governance",
        name="Guardrails",
        short="Which tools may run — and which need a human.",
        description=(
            "Tool policy enforced before any tool call reaches the agent: "
            "an allowlist, a list that needs human approval, and a "
            "blocklist. A tool in both the allowlist and the blocklist "
            "can never pass, so the studio flags it."
        ),
        icon="ShieldCheck",
        field="guardrails",
        model=Guardrails,
        scope="per-tool-call · enforced pre-call",
        field_help={
            "allowed_tools": "Tools the agent may call. When non-empty, any tool not listed here is blocked.",
            "needs_approval": "Tools that pause the run for human approval instead of executing.",
            "blocked": "Tools that are always refused, even if they also appear in allowed_tools.",
        },
    ),
    ComponentEntry(
        id="cost",
        category="Resource Governance",
        name="Cost Budget",
        short="Tokens, cost and time — enforced, not hoped for.",
        description=(
            "Money ceilings for the run: a per-run cap and a per-user "
            "daily cap, plus what happens at the cap. The runtime "
            "estimates the cost before the first model call and refuses "
            "to start a run it already knows is over budget."
        ),
        icon="Gauge",
        field="cost",
        model=CostBudget,
        scope="per-run · per-user per-day",
        field_help={
            "max_usd_per_run": "Maximum spend for one run, in USD. A cap below the cost of a single short call means no run can ever succeed.",
            "max_usd_per_user_per_day": "Maximum spend per user per day, in USD. Below the per-run cap, the first run can exhaust the whole day.",
            "on_cap": "What happens at the cap: 'stop' the run, 'warn' and continue, or 'downgrade' to a cheaper model.",
        },
        field_options={"on_cap": ["stop", "warn", "downgrade"]},
    ),
    ComponentEntry(
        id="recovery",
        category="Reliability & Recovery",
        name="Recovery",
        short="Retries, fallbacks and stop rules that can't loop forever.",
        description=(
            "What happens when a model call fails or the agent loops: "
            "bounded retries, an optional fallback model, and a loop "
            "detector that stops the run after repeated identical "
            "actions."
        ),
        icon="RefreshCw",
        field="recovery",
        model=Recovery,
        scope="per-run · on model/tool failure",
        field_help={
            "max_retries": "Retries per failed model call. 0 with no fallback model means one failure kills the run.",
            "fallback_model": "Model to switch to after retries are exhausted. Leave empty for no fallback.",
            "stop_on_loop": "Stop the run after this many repeated actions. 0 switches loop detection off.",
        },
    ),
    ComponentEntry(
        id="verification",
        category="Runtime Verification",
        name="Runtime Verification",
        short="Prove the run actually finished — before success is claimed.",
        description=(
            "Deterministic completion criteria checked before a run "
            "is marked successful: required/forbidden output content, "
            "length bounds and JSON structure. Checks one execution; "
            "offline evaluation measures a dataset — separate systems."
        ),
        icon="BadgeCheck",
        field="verification",
        model=Verification,
        field_help={
            "enabled": "Master switch. Disabled or no checks configured means no gate is applied.",
            "must_contain": "Substrings the output must contain for the run to claim success.",
            "must_not_contain": "Substrings that fail the run if present in the output.",
            "min_chars": "Minimum output length in characters. 0 disables.",
            "max_chars": "Maximum output length in characters. Empty disables.",
            "require_json": "Output must parse as JSON.",
            "json_required_keys": "Top-level keys the JSON output must contain.",
            "on_failure": "'stop' fails the run; 'warn' records the failure in the trace and continues.",
        },
        field_options={"on_failure": ["stop", "warn"]},
        scope="per-run · before success is reported",
    ),
]


def components_payload() -> dict:
    """The full registry payload served to the studio (and snapshotted
    for offline fallback). Schemas/defaults come from the live Pydantic
    models on every call, so the payload can never drift from the core.
    """
    return {
        "version": 1,
        "spec_model": HarnessSpec.__name__,
        "known_models": KNOWN_MODELS,
        "harness_help": HARNESS_HELP,
        "eval_schema": EvalCase.model_json_schema(),
        "eval_defaults": EvalCase(name="", prompt="").model_dump(),
        "eval_help": EVAL_HELP,
        "components": [entry.to_dict() for entry in REGISTRY],
    }
