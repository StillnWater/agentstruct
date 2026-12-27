/**
 * Deterministic trace replay types (Milestone 5B-1, PRD §5.19, F18).
 *
 * The Python core is authoritative: a replay payload is one stored
 * trace, validated server-side (see harnesslab/replay.py) — events in
 * playback order with their original line numbers (`_line`) and
 * relative offsets (`_offset_ms`), the raw file text, its sha256, and
 * integrity warnings. The frontend never re-sorts, re-times or
 * invents events; it only plays back what the server validated.
 * An event the runtime never recorded is unavailable, never zero.
 */

export type ReplayEvent = {
  id: string;
  run_id: string;
  t?: number;
  ts?: string;
  event: string;
  /** 1-based line number in the stored JSONL file. */
  _line: number;
  /** Milliseconds from the earliest recorded timestamp, or null when
   *  this event has no usable timestamp. */
  _offset_ms: number | null;
  [key: string]: unknown;
};

export type InvalidLine = {
  line: number;
  raw: string;
  error: string;
};

export type ReplayTrace = {
  sha256: string;
  raw: string;
  events: ReplayEvent[];
  invalid_lines: InvalidLine[];
  total_lines: number;
  valid_events: number;
  missing_timestamps: number;
  out_of_order: number;
  reordered: boolean;
  timing_available: boolean;
  duration_ms: number | null;
  warnings: string[];
};

export type ReplayRunIdentity = {
  kind: "run";
  run_id: string;
  harness_name: string;
  package: string;
  spec_hash: string;
  exporter_version: string;
  mode: string;
  status: string;
  created_at: string;
  finished_at: string | null;
};

export type ReplayEvalIdentity = {
  kind: "evaluation";
  evaluation_id: string;
  case_name: string;
  case_status: string | null;
  harness_name: string;
  package: string;
  spec_hash: string;
  exporter_version: string;
  dataset_id: string;
  dataset_name: string;
  dataset_fingerprint: string;
  dataset_version: number;
  mode: string;
  model: string;
  status: string;
  created_at: string;
  finished_at: string | null;
};

export type ReplayPayload = (ReplayRunIdentity | ReplayEvalIdentity) & {
  trace: ReplayTrace;
};

export type ReplaySource =
  | { kind: "run"; runId: string }
  | { kind: "evaluation"; evalId: string; traceId: string };

/** Total playback duration: the largest recorded offset, or 0 when
 *  timing is unavailable (manual stepping only). */
export function totalDurationMs(events: ReplayEvent[]): number {
  let max = 0;
  for (const e of events) {
    if (e._offset_ms !== null && e._offset_ms > max) max = e._offset_ms;
  }
  return max;
}

/** Index of the last event revealed at `elapsedMs` — every event up
 *  to this index is visible. Timestamp-less events become visible
 *  when playback passes their position in the list (they sit between
 *  timed events). Returns -1 when nothing is revealed yet. */
export function lastIndexAtOrBefore(
  events: ReplayEvent[],
  elapsedMs: number,
): number {
  let position = -1;
  for (let i = 0; i < events.length; i++) {
    const offset = events[i]._offset_ms;
    if (offset !== null && offset <= elapsedMs) position = i;
  }
  return position;
}

export type ReplaySummary = {
  totalEvents: number;
  /** Recorded execution duration, from the events themselves. */
  durationMs: number | null;
  modelCalls: number;
  toolCalls: number;
  retries: number;
  blocked: number;
  promptTokens: number | null;
  completionTokens: number | null;
  totalTokens: number | null;
  /** Cost estimate from the runtime's own numbers — never a bill. */
  costUsd: number | null;
  mock: boolean;
};

/** Execution summary from recorded evidence only. A metric the
 *  runtime never produced stays null ("Unavailable"), never zero. */
export function summarizeReplay(events: ReplayEvent[]): ReplaySummary {
  let modelCalls = 0;
  let toolCalls = 0;
  let retries = 0;
  let blocked = 0;
  let promptTokens: number | null = null;
  let completionTokens: number | null = null;
  let totalTokens: number | null = null;
  let costUsd: number | null = null;
  let durationMs: number | null = null;
  let mock = false;
  for (const e of events) {
    switch (e.event) {
      case "model_request":
        modelCalls += 1;
        break;
      case "tool_check":
        toolCalls += 1;
        break;
      case "error":
        retries += 1;
        break;
      case "blocked":
        blocked += 1;
        break;
      case "model_response":
        if (typeof e.prompt_tokens === "number") promptTokens = e.prompt_tokens;
        if (typeof e.completion_tokens === "number")
          completionTokens = e.completion_tokens;
        if (typeof e.total_tokens === "number") totalTokens = e.total_tokens;
        if (typeof e.cost_usd === "number") costUsd = e.cost_usd;
        break;
      case "done":
      case "run_completed":
        if (typeof e.cost_usd === "number" && costUsd === null)
          costUsd = e.cost_usd;
        if (typeof e.duration_ms === "number") durationMs = e.duration_ms;
        if (e.mock === true) mock = true;
        break;
      case "run_failed":
        if (typeof e.duration_ms === "number") durationMs = e.duration_ms;
        break;
      default:
        break;
    }
    if (e.mock === true) mock = true;
  }
  // Fall back to the playback span when no event carried a duration.
  if (durationMs === null) {
    const span = totalDurationMs(events);
    durationMs = events.length > 0 ? span : null;
  }
  return {
    totalEvents: events.length,
    durationMs,
    modelCalls,
    toolCalls,
    retries,
    blocked,
    promptTokens,
    completionTokens,
    totalTokens,
    costUsd,
    mock,
  };
}

/** Short human label for an event type (shared with the Run Studio
 *  explorer's labels). Unknown types are shown as-is, underscored. */
export function replayEventLabel(event: string): string {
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

export function shortHash(hash: string): string {
  return hash ? hash.slice(0, 12) : "—";
}
