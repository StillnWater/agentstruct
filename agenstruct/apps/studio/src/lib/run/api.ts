/**
 * Client for the harnesslab-core run endpoints (Milestone 4).
 *
 * Same service as the Build Studio (127.0.0.1:8000, see
 * src/lib/studio/api.ts) — the run endpoints live in server.py and the
 * execution itself in runs.py. Live event streaming uses Server-Sent
 * Events; the store falls back to polling when EventSource fails.
 * Nothing here fabricates run state: every status, event and metric
 * comes from the server.
 */
import { CORE_URL } from "@/lib/studio/api";
import type {
  ProvidersStatus,
  RunMode,
  RunRecord,
  TraceResponse,
} from "./types";

const TIMEOUT_MS = 10000;

async function fetchJson(
  path: string,
  init?: RequestInit,
  timeoutMs = TIMEOUT_MS,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${CORE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    if (!res.ok) {
      let detail = `core ${res.status} on ${path}`;
      try {
        const body = (await res.json()) as {
          detail?: { error?: string; errors?: Array<{ msg?: string }> };
        };
        if (body.detail?.error) detail = body.detail.error;
        else if (body.detail?.errors?.length)
          detail = body.detail.errors.map((e) => e.msg).join("; ");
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

export async function fetchProviders(): Promise<ProvidersStatus> {
  const data = (await fetchJson("/api/providers/status")) as {
    providers: ProvidersStatus;
  };
  return data.providers;
}

export async function createRun(args: {
  spec: Record<string, unknown>;
  spec_hash: string;
  exporter_version: string;
  mode: RunMode;
  prompt: string;
  timeout_s?: number;
}): Promise<{ run_id: string; status: string; run: RunRecord }> {
  return (await fetchJson(
    "/api/runs",
    {
      method: "POST",
      body: JSON.stringify({
        spec: args.spec,
        spec_hash: args.spec_hash,
        exporter_version: args.exporter_version,
        mode: args.mode,
        prompt: args.prompt,
        timeout_s: args.timeout_s ?? 120,
      }),
    },
    15000,
  )) as { run_id: string; status: string; run: RunRecord };
}

export async function fetchRuns(): Promise<RunRecord[]> {
  const data = (await fetchJson("/api/runs")) as { runs: RunRecord[] };
  return data.runs;
}

export async function fetchRun(runId: string): Promise<RunRecord> {
  const data = (await fetchJson(`/api/runs/${runId}`)) as { run: RunRecord };
  return data.run;
}

export async function cancelRun(runId: string): Promise<void> {
  await fetchJson(`/api/runs/${runId}/cancel`, { method: "POST" });
}

export async function fetchTrace(runId: string): Promise<TraceResponse> {
  return (await fetchJson(`/api/runs/${runId}/trace`)) as TraceResponse;
}

/** Download the raw JSONL trace file — the exact bytes the Python
 *  runtime wrote (or, for a dry-run eval, what the server recorded
 *  from the eval command's real output). */
export async function downloadTrace(runId: string): Promise<void> {
  const res = await fetch(`${CORE_URL}/api/runs/${runId}/trace/download`);
  if (!res.ok) throw new Error(`core ${res.status} on trace download`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${runId}.jsonl`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Live event stream for one run. Calls `onUpdate` with each SSE
 * message ({run, output_lines, events}) and `onDone` when the server
 * closes the stream after a terminal status. Returns a function that
 * closes the stream. Callers fall back to polling when this errors.
 */
export function subscribeRunEvents(
  runId: string,
  onUpdate: (msg: {
    run: RunRecord;
    output_lines: string[];
    events: Array<Record<string, unknown>>;
  }) => void,
  onDone: () => void,
  onError: () => void,
): () => void {
  const source = new EventSource(`${CORE_URL}/api/runs/${runId}/events`);
  source.onmessage = (ev) => {
    try {
      const msg = JSON.parse(ev.data) as
        | { type: "update"; run: RunRecord; output_lines: string[]; events: Array<Record<string, unknown>> }
        | { type: "done" };
      if (msg.type === "done") {
        source.close();
        onDone();
      } else {
        onUpdate(msg);
      }
    } catch {
      /* a malformed SSE frame is ignored; the next one still parses */
    }
  };
  source.onerror = () => {
    source.close();
    onError();
  };
  return () => source.close();
}
