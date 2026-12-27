/**
 * Evaluation Studio types (Milestone 5A, PRD §5.18, F17).
 *
 * The backend is authoritative: datasets, evaluations, metrics and
 * per-case results all come from the Python core (see
 * src/harnesslab/datasets.py and evaluations.py). The frontend never
 * invents evaluation state — a result the server has not reported is
 * a result that does not exist yet. Metrics the evaluator genuinely
 * does not produce (tokens on a dry-run, duration on a blocked case)
 * are null here and must be labelled unavailable, never zero.
 */

export type EvalMode = "dry-run" | "mock" | "live";

export type EvalStatus =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "cancelled"
  | "timed_out";

export const TERMINAL_EVAL_STATUSES: EvalStatus[] = [
  "completed",
  "failed",
  "cancelled",
  "timed_out",
];

/** One evaluation case — the exact EvalCase contract from the Python
 *  core (primitives.py). `name` is the case id; there is no separate
 *  id field and no expected-output field. */
export type EvalCase = {
  name: string;
  prompt: string;
  must_contain: string[];
  must_not_contain: string[];
  max_cost_usd: number | null;
};

export type Dataset = {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
  version: number;
  case_count: number;
  fingerprint: string;
  /** Only present on the detail payload (GET /api/datasets/{id}). */
  cases?: EvalCase[];
};

export type ImportError = { line: number | null; error: string };

export type ImportSummary = {
  imported: number;
  rejected: number;
  errors: ImportError[];
  dataset: Dataset;
};

export type CaseStatus = "passed" | "failed" | "error";

export type CaseResult = {
  name: string;
  passed: boolean;
  status: CaseStatus;
  cost_usd: number;
  cost_estimated: boolean;
  failures: string[];
  output: string | null;
  duration_ms: number | null;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  total_tokens: number | null;
  trace_id: string | null;
};

export type EvalMetrics = {
  total: number;
  passed: number;
  failed: number;
  error: number;
  success_rate: number | null;
  failure_rate: number | null;
  total_cost_usd: number;
  cost_estimated: boolean;
  avg_duration_ms: number | null;
  total_case_duration_ms: number | null;
  duration_ms: number | null;
  avg_total_tokens: number | null;
  total_tokens: number | null;
  tokens_available: boolean;
};

export type EvaluationRecord = {
  eval_id: string;
  harness_name: string;
  package: string;
  spec_hash: string;
  exporter_version: string;
  dataset_id: string;
  dataset_name: string;
  dataset_fingerprint: string;
  dataset_version: number;
  mode: EvalMode;
  model: string;
  status: EvalStatus;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
  duration_ms: number | null;
  timeout_s: number;
  /** The exact cases evaluated (prompts redacted by the core, like
   *  RunRecord prompts — the unredacted cases live in the dataset,
   *  pinned by dataset_id + fingerprint + version). */
  cases: EvalCase[];
  results: CaseResult[];
  metrics: EvalMetrics;
  error: string | null;
  output_lines: string[];
  trace_files: string[];
};

/** List-view shape: everything except the embedded cases, per-case
 *  results and output lines (the detail endpoint has the full record). */
export type EvaluationSummary = Omit<
  EvaluationRecord,
  "cases" | "results" | "output_lines"
>;

export const EVAL_MODE_LABELS: Record<EvalMode, string> = {
  "dry-run": "Dry-run evaluation",
  mock: "Mock evaluation",
  live: "Live evaluation",
};

export const EVAL_MODE_DESCRIPTIONS: Record<EvalMode, string> = {
  "dry-run":
    "Cost-gate estimates only — no model call. A structural check, not a model-quality score.",
  mock:
    "The real eval loop with canned answers — $0, no key. Labelled mock everywhere; never a real benchmark.",
  live:
    "The real provider through LiteLLM, with keys from the core service's environment. Costs real credits.",
};

export function evalStatusTone(status: EvalStatus): "aqua" | "pink" | "neutral" {
  if (status === "completed") return "aqua";
  if (status === "failed" || status === "timed_out") return "pink";
  return "neutral";
}

export function caseStatusTone(status: CaseStatus): "aqua" | "pink" | "neutral" {
  if (status === "passed") return "aqua";
  if (status === "error") return "neutral";
  return "pink";
}

/** A measured number, or the honest "unavailable" the UI must show
 *  when the evaluator never produced it. */
export function metricValue(value: number | null, format: (n: number) => string): string {
  return value === null || value === undefined ? "Unavailable" : format(value);
}

export function formatUsd(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return `$${value.toFixed(4)}`;
}

export function formatMs(value: number): string {
  if (value < 1000) return `${value} ms`;
  return `${(value / 1000).toFixed(2)} s`;
}

export function formatTokens(value: number): string {
  return value.toLocaleString();
}

export function shortHash(hash: string): string {
  return hash ? hash.slice(0, 12) : "—";
}
