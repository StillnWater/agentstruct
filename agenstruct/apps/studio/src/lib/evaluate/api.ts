/**
 * Client for the harnesslab-core dataset + evaluation endpoints
 * (Milestone 5A, PRD §5.18, F17).
 *
 * Same service as the Build/Run Studios (127.0.0.1:8000, see
 * src/lib/studio/api.ts) — datasets live in datasets.py, evaluation
 * execution in evaluations.py. Live evaluation updates use
 * Server-Sent Events; the store falls back to polling when
 * EventSource fails. Nothing here fabricates evaluation state: every
 * dataset, result and metric comes from the server.
 */
import { CORE_URL } from "@/lib/studio/api";
import type {
  Dataset,
  EvalMode,
  EvaluationRecord,
  EvaluationSummary,
  ImportSummary,
} from "./types";

const TIMEOUT_MS = 10000;

/** Shared core fetch with timeout + the server's error-detail
 *  convention. Exported so sibling clients (compare) reuse the same
 *  behaviour instead of duplicating it. */
export async function fetchJson(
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

// ---------------------------------------------------------------------------
// Datasets
// ---------------------------------------------------------------------------

export async function fetchDatasets(): Promise<Dataset[]> {
  const data = (await fetchJson("/api/datasets")) as { datasets: Dataset[] };
  return data.datasets;
}

export async function fetchDataset(datasetId: string): Promise<Dataset> {
  const data = (await fetchJson(`/api/datasets/${datasetId}`)) as {
    dataset: Dataset;
  };
  return data.dataset;
}

export async function createDataset(args: {
  name: string;
  description?: string;
  cases?: Array<Record<string, unknown>>;
}): Promise<Dataset> {
  const data = (await fetchJson("/api/datasets", {
    method: "POST",
    body: JSON.stringify({
      name: args.name,
      description: args.description ?? "",
      cases: args.cases ?? [],
    }),
  })) as { dataset: Dataset };
  return data.dataset;
}

export async function updateDataset(
  datasetId: string,
  patch: {
    name?: string;
    description?: string;
    cases?: Array<Record<string, unknown>>;
  },
): Promise<Dataset> {
  const data = (await fetchJson(`/api/datasets/${datasetId}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  })) as { dataset: Dataset };
  return data.dataset;
}

export async function deleteDataset(datasetId: string): Promise<void> {
  await fetchJson(`/api/datasets/${datasetId}`, { method: "DELETE" });
}

export async function cloneDataset(datasetId: string): Promise<Dataset> {
  const data = (await fetchJson(`/api/datasets/${datasetId}/clone`, {
    method: "POST",
  })) as { dataset: Dataset };
  return data.dataset;
}

export async function importDatasetCases(
  datasetId: string,
  jsonl: string,
): Promise<ImportSummary> {
  return (await fetchJson(`/api/datasets/${datasetId}/import`, {
    method: "POST",
    body: JSON.stringify({ jsonl }),
  })) as ImportSummary;
}

async function downloadBlob(path: string, filename: string): Promise<void> {
  const res = await fetch(`${CORE_URL}${path}`);
  if (!res.ok) throw new Error(`core ${res.status} on ${path}`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Download a dataset's cases as JSONL — the exact file the core stores. */
export async function exportDataset(dataset: Dataset): Promise<void> {
  await downloadBlob(
    `/api/datasets/${dataset.id}/export`,
    `${dataset.id}.jsonl`,
  );
}

// ---------------------------------------------------------------------------
// Evaluations
// ---------------------------------------------------------------------------

export async function fetchEvaluations(): Promise<EvaluationSummary[]> {
  const data = (await fetchJson("/api/evaluations")) as {
    evaluations: EvaluationSummary[];
  };
  return data.evaluations;
}

export async function fetchEvaluation(evalId: string): Promise<EvaluationRecord> {
  const data = (await fetchJson(`/api/evaluations/${evalId}`)) as {
    evaluation: EvaluationRecord;
  };
  return data.evaluation;
}

export async function createEvaluation(args: {
  spec: Record<string, unknown>;
  spec_hash: string;
  exporter_version: string;
  dataset_id: string;
  dataset_fingerprint: string;
  mode: EvalMode;
  timeout_s?: number;
}): Promise<{ evaluation_id: string; status: string; evaluation: EvaluationRecord }> {
  return (await fetchJson(
    "/api/evaluations",
    {
      method: "POST",
      body: JSON.stringify({
        spec: args.spec,
        spec_hash: args.spec_hash,
        exporter_version: args.exporter_version,
        dataset_id: args.dataset_id,
        dataset_fingerprint: args.dataset_fingerprint,
        mode: args.mode,
        timeout_s: args.timeout_s ?? 300,
      }),
    },
    15000,
  )) as {
    evaluation_id: string;
    status: string;
    evaluation: EvaluationRecord;
  };
}

export async function cancelEvaluation(evalId: string): Promise<void> {
  await fetchJson(`/api/evaluations/${evalId}/cancel`, { method: "POST" });
}

export async function downloadEvaluation(evalId: string): Promise<void> {
  await downloadBlob(
    `/api/evaluations/${evalId}/download`,
    `evaluation-${evalId}.json`,
  );
}

export async function fetchEvaluationTrace(
  evalId: string,
  traceId: string,
): Promise<{ events: Array<Record<string, unknown>>; raw: string | null }> {
  return (await fetchJson(
    `/api/evaluations/${evalId}/trace/${traceId}`,
  )) as { events: Array<Record<string, unknown>>; raw: string | null };
}

/**
 * Live update stream for one evaluation. Calls `onUpdate` with each
 * SSE message ({evaluation}) and `onDone` when the server closes the
 * stream after a terminal status. Returns a function that closes the
 * stream. Callers fall back to polling when this errors.
 */
export function subscribeEvaluationEvents(
  evalId: string,
  onUpdate: (msg: { evaluation: EvaluationRecord }) => void,
  onDone: () => void,
  onError: () => void,
): () => void {
  const source = new EventSource(`${CORE_URL}/api/evaluations/${evalId}/events`);
  source.onmessage = (ev) => {
    try {
      const msg = JSON.parse(ev.data) as
        | { type: "update"; evaluation: EvaluationRecord }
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
