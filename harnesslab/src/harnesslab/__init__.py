"""Public API: Harness + the 6 primitives, plus lint / autopsy / A-B."""
from .ab import ABResult, ABRow, run_ab
from .byoa import (
    CAPABILITY_MATRIX,
    AgentContext,
    AgentOutput,
    AgentTimeoutError,
    ApprovalRequiredError,
    ToolBlockedError,
    WrappedAgent,
    wrap_agent,
)
from .autopsy import Autopsy, autopsy_for_result
from .comparisons import (
    ComparisonManager,
    build_comparison,
    check_compatibility,
    get_comparison_manager,
    reset_comparison_manager,
)
from .datasets import Dataset, dataset_fingerprint
from .evaluations import EvaluationManager, EvalRecord, compute_metrics
from .evals import EvalResult, load_cases_jsonl, run_all_evals, run_eval
from .export import export_harness
from .replay import ReplayTrace, build_replay_trace, validate_trace_text
from .package import (
    EXPORTER_VERSION,
    PackageBuild,
    build_package,
    package_zip_bytes,
    write_package,
)
from .lint import LintFinding, lint_spec
from .registry import REGISTRY, components_payload
from .primitives import (
    CURRENT_SCHEMA_VERSION,
    ContextBudget,
    CostBudget,
    EvalCase,
    Guardrails,
    HarnessSpec,
    Memory,
    Recovery,
    UnsupportedSchemaVersionError,
    Verification,
    load_harness_spec,
    migrate_spec_dict,
    spec_to_json,
)
from .runtime import Harness
from .verification import CheckResult, VerificationResult, verify_output

__all__ = [
    "Harness",
    "verify_output",
    "VerificationResult",
    "CheckResult",
    "wrap_agent",
    "WrappedAgent",
    "AgentContext",
    "AgentOutput",
    "AgentTimeoutError",
    "ApprovalRequiredError",
    "ToolBlockedError",
    "CAPABILITY_MATRIX",
    "HarnessSpec",
    "CURRENT_SCHEMA_VERSION",
    "load_harness_spec",
    "migrate_spec_dict",
    "spec_to_json",
    "UnsupportedSchemaVersionError",
    "Memory",
    "ContextBudget",
    "Guardrails",
    "CostBudget",
    "Recovery",
    "Verification",
    "EvalCase",
    "export_harness",
    "build_package",
    "package_zip_bytes",
    "write_package",
    "PackageBuild",
    "EXPORTER_VERSION",
    "run_eval",
    "run_all_evals",
    "EvalResult",
    "load_cases_jsonl",
    "Dataset",
    "dataset_fingerprint",
    "EvaluationManager",
    "EvalRecord",
    "compute_metrics",
    "lint_spec",
    "LintFinding",
    "components_payload",
    "REGISTRY",
    "autopsy_for_result",
    "Autopsy",
    "run_ab",
    "ABResult",
    "ABRow",
    "ReplayTrace",
    "validate_trace_text",
    "build_replay_trace",
    "ComparisonManager",
    "get_comparison_manager",
    "reset_comparison_manager",
    "check_compatibility",
    "build_comparison",
]
