/**
 * Run Studio types (Milestone 4, PRD §5.15–§5.17, F07/F08/F16/F17).
 *
 * The backend is authoritative for execution status and traces: these
 * types mirror the run records and trace events the Python core serves
 * (see ~/workspace/proactivity/harnesslab/src/harnesslab/runs.py).
 * The frontend never invents run state — a run that the server has not
 * reported is a run that does not exist yet.
 */

export type RunMode = "mock" | "live" | "dry-run-eval";

export type RunStatus =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "cancelled"
  | "timed_out";

export const TERMINAL_RUN_STATUSES: RunStatus[] = [
  "completed",
  "failed",
  "cancelled",
  "timed_out",
];

export type EvalCaseResult = {
  name: string;
  passed: boolean;
  cost_usd: number;
  failures: string[];
};

export type RunRecord = {
  run_id: string;
  harness_name: string;
  package: string;
  spec_hash: string;
  exporter_version: string;
  mode: RunMode;
  status: RunStatus;
  prompt: string;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
  duration_ms: number | null;
  cost_usd: number | null;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  total_tokens: number | null;
  exit_code: number | null;
  error: string | null;
  output_lines: string[];
  eval_results: EvalCaseResult[];
  mock: boolean;
  trace_file: string | null;
};

/** One JSONL trace event, as the Python runtime wrote it (see
 *  runtime.py `_log`). `event` is the type; only fields the runtime
 *  actually observed are present — a mock/blocked run has no token
 *  fields, and the UI must label them unavailable, not zero. */
export type TraceEvent = {
  id: string;
  run_id: string;
  t: number;
  ts: string;
  event: string;
  [key: string]: unknown;
};

export type TraceResponse = {
  run_id: string;
  events: TraceEvent[];
  raw: string | null;
  error?: string;
};

export type ProviderInfo = {
  label: string;
  configured: boolean;
  supported: boolean;
  env_vars: string[];
};

export type ProvidersStatus = Record<string, ProviderInfo>;

/** Model prefix -> provider key, mirroring runs.py MODEL_PROVIDERS.
 *  Used only to name the env var a live run needs; the server is the
 *  authority on whether it is actually configured. */
export function providerForModel(model: string): string {
  if (/^(gpt|o1|o3)-/.test(model)) return "openai";
  if (model.startsWith("claude-")) return "anthropic";
  if (model.startsWith("gemini-")) return "google";
  return "unknown";
}

export const RUN_MODE_LABELS: Record<RunMode, string> = {
  mock: "Mock run",
  live: "Live run",
  "dry-run-eval": "Dry-run evaluation",
};

/** Human label + tone for a trace event type. */
export function eventTone(event: string): "ok" | "bad" | "warn" | "info" {
  switch (event) {
    case "run_completed":
    case "model_response":
    case "done":
    case "eval_case":
      return "ok";
    case "run_failed":
    case "blocked":
    case "error":
      return "bad";
    case "recovery":
    case "tool_check":
      return "warn";
    default:
      return "info";
  }
}

export function eventLabel(event: string): string {
  switch (event) {
    case "run_started":
      return "Run started";
    case "estimate":
      return "Cost estimate";
    case "tool_check":
      return "Tool check";
    case "model_request":
      return "Model request";
    case "model_response":
      return "Model response";
    case "done":
      return "Run output";
    case "error":
      return "Model error — retrying";
    case "recovery":
      return "Fallback model";
    case "blocked":
      return "Blocked by policy";
    case "run_completed":
      return "Run completed";
    case "run_failed":
      return "Run failed";
    case "eval_case":
      return "Eval case";
    default:
      return event.replace(/_/g, " ");
  }
}
