/**
 * Client for the replay endpoints (Milestone 5B-1, PRD §5.19).
 *
 * Read-only: these endpoints return a stored trace validated for
 * playback (see harnesslab/replay.py). Fetching a replay never
 * executes anything — no provider call, no tool invocation, no
 * subprocess — by construction: the server only reads files.
 */
import { CORE_URL } from "@/lib/studio/api";
import type { ReplayPayload } from "./types";

const TIMEOUT_MS = 15000;

async function fetchJson(path: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${CORE_URL}${path}`, { signal: controller.signal });
    if (!res.ok) {
      let detail = `core ${res.status} on ${path}`;
      try {
        const body = (await res.json()) as {
          detail?: { error?: string } | string;
        };
        if (typeof body.detail === "string") detail = body.detail;
        else if (body.detail?.error) detail = body.detail.error;
      } catch {
        /* keep the status-line fallback */
      }
      throw new Error(detail);
    }
    return (await res.json()) as unknown;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchReplayRun(runId: string): Promise<ReplayPayload> {
  return (await fetchJson(
    `/api/replay/run/${encodeURIComponent(runId)}`,
  )) as ReplayPayload;
}

export async function fetchReplayEvaluation(
  evalId: string,
  traceId: string,
): Promise<ReplayPayload> {
  return (await fetchJson(
    `/api/replay/evaluation/${encodeURIComponent(evalId)}/trace/${encodeURIComponent(traceId)}`,
  )) as ReplayPayload;
}

/** Download the raw JSONL trace — the exact bytes the runtime wrote.
 *  For a run this is the stored file from the core; for an evaluation
 *  case it is the raw text the replay endpoint already returned, so
 *  no second fetch is needed. */
export function downloadRawTrace(filename: string, raw: string): void {
  const blob = new Blob([raw], { type: "application/jsonl" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
