"""HarnessLab — the visual builder for harness primitives, not agent workflows.

The 6 primitives are the whole product. Everything else (runtime, evals,
export) exists to make them testable and portable.
"""
from __future__ import annotations

import json
import re
from typing import Any, Callable

from pydantic import BaseModel, ConfigDict, Field, field_validator

# HarnessSpec schema versioning (PRD §5.5). The spec is the canonical
# representation of a harness, so its format is versioned explicitly:
# - Specs written before versioning existed have no schema_version;
#   they are legacy "0.x" and migrate to the current version on load.
# - A spec from a newer major version is rejected with a clear error,
#   never silently misinterpreted.
# - Unknown fields are forbidden (extra="forbid") for the same reason.
CURRENT_SCHEMA_VERSION = "1.1"
LEGACY_SCHEMA_VERSION = "0.0"  # pre-versioning specs (field absent)
_VERSION_RE = re.compile(r"^(\d+)\.(\d+)$")


class UnsupportedSchemaVersionError(ValueError):
    """A HarnessSpec declares a schema version this build cannot read."""


def _parse_version(version: str) -> tuple[int, int]:
    match = _VERSION_RE.match(str(version).strip())
    if not match:
        raise UnsupportedSchemaVersionError(
            f"malformed schema_version {version!r}; expected 'MAJOR.MINOR'")
    return int(match.group(1)), int(match.group(2))


def _migrate_legacy_to_1_0(data: dict) -> dict:
    """Pre-versioning spec -> 1.0. Only change: stamp the version.

    Field defaults are filled by pydantic validation afterwards, so a
    legacy spec loads exactly as it did before versioning existed.
    """
    out = dict(data)
    out["schema_version"] = "1.0"
    return out


# Migration chain: (from_version, to_version) -> transform. Future
# schema changes add one step here; load_harness_spec walks the chain.
def _migrate_1_0_to_1_1(data: dict) -> dict:
    """1.0 -> 1.1: adds the Runtime Verification primitive.

    Additive only: the new ``verification`` field defaults to
    disabled, which passes every run exactly as 1.0
    behaved (no gate configured, no gate applied).
    """
    out = dict(data)
    out["schema_version"] = "1.1"
    return out


MIGRATIONS: dict[tuple[str, str], Callable[[dict], dict]] = {
    (LEGACY_SCHEMA_VERSION, "1.0"): _migrate_legacy_to_1_0,
    ("1.0", "1.1"): _migrate_1_0_to_1_1,
}


def migrate_spec_dict(data: dict) -> dict:
    """Return ``data`` migrated to CURRENT_SCHEMA_VERSION.

    Raises UnsupportedSchemaVersionError for malformed versions and
    for versions newer than this build understands.
    """
    if not isinstance(data, dict):
        raise UnsupportedSchemaVersionError(
            f"HarnessSpec must be a mapping, got {type(data).__name__}")
    version = str(data.get("schema_version") or LEGACY_SCHEMA_VERSION)
    major, minor = _parse_version(version)
    cur_major, cur_minor = _parse_version(CURRENT_SCHEMA_VERSION)
    if (major, minor) > (cur_major, cur_minor):
        raise UnsupportedSchemaVersionError(
            f"HarnessSpec schema_version {version} is newer than this "
            f"build supports ({CURRENT_SCHEMA_VERSION}); upgrade Agenstruct")
    out = dict(data)
    seen = set()
    while version != CURRENT_SCHEMA_VERSION:
        if version in seen:
            raise UnsupportedSchemaVersionError(
                f"migration cycle at schema_version {version}")
        seen.add(version)
        step = next(
            ((src, dst) for (src, dst) in MIGRATIONS if src == version), None)
        if step is None:
            raise UnsupportedSchemaVersionError(
                f"no migration path from schema_version {version} "
                f"to {CURRENT_SCHEMA_VERSION}")
        out = MIGRATIONS[step](out)
        version = step[1]
    return out


def load_harness_spec(data: "dict | str") -> "HarnessSpec":
    """Load a HarnessSpec from a dict or JSON string, migrating first.

    This is the supported entry point for spec data from disk, the
    frontend, or generated packages. Direct ``HarnessSpec(...)``
    construction stays strict: it accepts only the current version.
    """
    if isinstance(data, str):
        data = json.loads(data)
    return HarnessSpec.model_validate(migrate_spec_dict(data))


def spec_to_json(spec: "HarnessSpec") -> str:
    """Deterministic serialization: sorted keys, stable formatting.

    Same spec -> same bytes, so fingerprints and Git diffs are stable.
    """
    return json.dumps(spec.model_dump(), sort_keys=True, indent=2) + "\n"


class _SpecModel(BaseModel):
    """Base for spec models: unknown fields are an error (PRD §5.5)."""

    model_config = ConfigDict(extra="forbid")



class Memory(_SpecModel):
    """What persists across sessions, what gets forgotten."""

    store: str = "sqlite"  # sqlite | json | none
    persist: list[str] = Field(default_factory=list)
    forget_after_days: int = 30


class ContextBudget(_SpecModel):
    """Max tokens, when to compact/summarize, what never gets dropped."""

    max_tokens: int = 8000
    compact_at: int = 6000
    never_drop: list[str] = Field(default_factory=lambda: ["system"])


class Guardrails(_SpecModel):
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


class CostBudget(_SpecModel):
    """Max $ / tokens per run and per user, what happens at the cap."""

    max_usd_per_run: float = 0.50
    max_usd_per_user_per_day: float = 5.0
    on_cap: str = "stop"  # stop | warn | downgrade

    def exceeds(self, cost_usd: float) -> bool:
        return cost_usd > self.max_usd_per_run


class Recovery(_SpecModel):
    """Retry, fallback model, stop rules when it loops or fails."""

    max_retries: int = 2
    fallback_model: str | None = None
    stop_on_loop: int = 3


class Verification(_SpecModel):
    """Runtime Verification: completion criteria for one execution.

    Deterministic assertions checked before success is reported
    (PRD §5.3 category 6). Distinct from offline evaluation, which
    measures a dataset. No checks configured = no gate applied.
    """

    enabled: bool = False
    must_contain: list[str] = Field(default_factory=list)
    must_not_contain: list[str] = Field(default_factory=list)
    min_chars: int = 0
    max_chars: int | None = None
    require_json: bool = False
    json_required_keys: list[str] = Field(default_factory=list)
    on_failure: str = "stop"  # stop | warn

    @property
    def has_checks(self) -> bool:
        return bool(
            self.must_contain or self.must_not_contain or self.min_chars > 0
            or self.max_chars is not None or self.require_json
            or self.json_required_keys)


class EvalCase(_SpecModel):
    """One test case: a prompt, what the answer must (not) contain."""

    name: str
    prompt: str
    must_contain: list[str] = Field(default_factory=list)
    must_not_contain: list[str] = Field(default_factory=list)
    max_cost_usd: float | None = None


class HarnessSpec(_SpecModel):
    """The whole harness, as the canvas saves it. Export renders this to harness.py."""

    name: str
    schema_version: str = CURRENT_SCHEMA_VERSION
    model: str = "gpt-4o-mini"
    memory: Memory = Field(default_factory=Memory)
    context: ContextBudget = Field(default_factory=ContextBudget)
    guardrails: Guardrails = Field(default_factory=Guardrails)
    cost: CostBudget = Field(default_factory=CostBudget)
    recovery: Recovery = Field(default_factory=Recovery)
    verification: Verification = Field(default_factory=Verification)
    evals: list[EvalCase] = Field(default_factory=list)

    @field_validator("schema_version")
    @classmethod
    def _check_schema_version(cls, value: str) -> str:
        # Direct construction is strict: only the current version.
        # Older specs must go through load_harness_spec() so the
        # migration is explicit, never silent.
        _parse_version(value)
        if value != CURRENT_SCHEMA_VERSION:
            raise UnsupportedSchemaVersionError(
                f"HarnessSpec schema_version {value!r} != current "
                f"{CURRENT_SCHEMA_VERSION}; load via load_harness_spec() "
                "to migrate")
        return value
