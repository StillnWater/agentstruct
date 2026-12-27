/**
 * Client for the harnesslab-core comparison endpoints (Milestone
 * 5B-2, PRD §5.20, F19).
 *
 * Same service as the other studios (127.0.0.1:8000). Comparison
 * creation is a deterministic local computation over persisted
 * evaluation records — it never executes a harness or calls a
 * provider. Every number shown comes from the core; the frontend
 * only formats it.
 */
import { fetchJson } from "@/lib/evaluate/api";
import type {
  ComparisonPreview,
  ComparisonRecord,
  ComparisonSummary,
} from "./types";

export async function fetchComparisons(): Promise<ComparisonSummary[]> {
  const data = (await fetchJson("/api/comparisons")) as {
    comparisons: ComparisonSummary[];
  };
  return data.comparisons;
}

export async function fetchComparison(
  comparisonId: string,
): Promise<ComparisonRecord> {
  const data = (await fetchJson(`/api/comparisons/${comparisonId}`)) as {
    comparison: ComparisonRecord;
  };
  return data.comparison;
}

export async function previewComparison(args: {
  baseline_eval_id: string;
  candidate_eval_id: string;
}): Promise<ComparisonPreview> {
  return (await fetchJson("/api/comparisons/preview", {
    method: "POST",
    body: JSON.stringify(args),
  })) as ComparisonPreview;
}

export async function createComparison(args: {
  baseline_eval_id: string;
  candidate_eval_id: string;
}): Promise<ComparisonRecord> {
  const data = (await fetchJson(
    "/api/comparisons",
    {
      method: "POST",
      body: JSON.stringify(args),
    },
    15000,
  )) as { comparison: ComparisonRecord };
  return data.comparison;
}
