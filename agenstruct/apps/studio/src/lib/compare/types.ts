/**
 * Harness A/B comparison types (Milestone 5B-2, PRD §5.20, F19).
 *
 * The Python core is the source of truth: compatibility, per-case
 * classifications and aggregate metrics are all computed by
 * src/harnesslab/comparisons.py from persisted evaluation records.
 * The frontend only formats and visualises what the core returns —
 * it never calculates its own canonical comparison metrics. A
 * metric the core did not produce is null here and must be labelled
 * unavailable, never zero.
 */

export type CaseClassification =
  | "improved"
  | "regressed"
  | "unchanged"
  | "incomparable";

export type ComparisonCheck = {
  id: string;
  label: string;
  passed: boolean;
  severity: "error" | "warning";
  message: string;
};

export type ComparisonCase = {
  name: string;
  classification: CaseClassification;
  reason: string | null;
  baseline_status: "passed" | "failed" | "error" | null;
  candidate_status: "passed" | "failed" | "error" | null;
  baseline_output: string | null;
  candidate_output: string | null;
  baseline_duration_ms: number | null;
  candidate_duration_ms: number | null;
  baseline_cost_usd: number | null;
  candidate_cost_usd: number | null;
  baseline_total_tokens: number | null;
  candidate_total_tokens: number | null;
  baseline_trace_id: string | null;
  candidate_trace_id: string | null;
  baseline_failures: string[];
  candidate_failures: string[];
};

export type ComparisonMetrics = {
  total_cases: number;
  improved: number;
  regressed: number;
  unchanged: number;
  incomparable: number;
  /** Cases with a comparable pass/fail outcome on both sides. */
  comparable: number;
  baseline_pass_rate: number | null;
  candidate_pass_rate: number | null;
  /** Candidate minus baseline, in percentage points. */
  pass_rate_delta_pp: number | null;
  baseline_cost_usd: number | null;
  candidate_cost_usd: number | null;
  cost_delta_usd: number | null;
  cost_delta_pct: number | null;
  cost_pairs: number;
  cost_estimated: boolean;
  baseline_median_duration_ms: number | null;
  candidate_median_duration_ms: number | null;
  latency_delta_ms: number | null;
  latency_pairs: number;
  baseline_total_tokens: number | null;
  candidate_total_tokens: number | null;
  token_pairs: number;
};

export type ComparisonSide = {
  eval_id: string;
  harness_name: string;
  package: string;
  spec_hash: string;
  exporter_version: string;
  status: string;
  model: string;
  created_at: string;
};

export type ComparisonRecord = {
  comparison_id: string;
  schema_version: number;
  created_at: string;
  baseline_eval_id: string;
  candidate_eval_id: string;
  baseline: ComparisonSide;
  candidate: ComparisonSide;
  dataset_id: string;
  dataset_name: string;
  dataset_version: number;
  dataset_fingerprint: string;
  mode: "dry-run" | "mock" | "live";
  baseline_model: string;
  candidate_model: string;
  complete: boolean;
  warnings: string[];
  notes: string[];
  cases: ComparisonCase[];
  metrics: ComparisonMetrics;
};

/** List-view shape: everything except the per-case table (the detail
 *  endpoint returns the full record). */
export type ComparisonSummary = Omit<ComparisonRecord, "cases">;

export type ComparisonPreview = {
  compatible: boolean;
  checks: ComparisonCheck[];
  warnings: string[];
  metrics: ComparisonMetrics | null;
};

export function classificationTone(
  classification: CaseClassification,
): "aqua" | "pink" | "amber" | "neutral" {
  if (classification === "improved") return "aqua";
  if (classification === "regressed") return "pink";
  if (classification === "incomparable") return "amber";
  return "neutral";
}

export const CLASSIFICATION_LABELS: Record<CaseClassification, string> = {
  improved: "Improved",
  regressed: "Regressed",
  unchanged: "Unchanged",
  incomparable: "Incomparable",
};

/** A delta (candidate − baseline) formatted with an explicit sign,
 *  or the honest "Unavailable" when the core produced no value. */
export function deltaText(
  value: number | null,
  format: (n: number) => string,
): string {
  if (value === null || value === undefined) return "Unavailable";
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${format(Math.abs(value))}`;
}
