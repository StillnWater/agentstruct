/**
 * Run Studio — run history (Milestone 4).
 *
 * History comes from the server (GET /api/runs), which persists it in
 * ~/.agenstruct/traces/runs.json — it survives page reloads and server
 * restarts. Selecting a run loads its stored trace in the explorer.
 */
"use client";

import { useRun } from "@/lib/run/store";
import type { RunRecord } from "@/lib/run/types";

const STATUS_DOT: Record<string, string> = {
  completed: "bg-aqua",
  failed: "bg-pink",
  timed_out: "bg-pink",
  cancelled: "bg-amber-300",
  running: "bg-aqua animate-pulse",
  queued: "bg-mist-faint",
};

const MODE_BADGE: Record<string, string> = {
  mock: "border-aqua/30 bg-aqua/10 text-aqua",
  live: "border-pink/30 bg-pink/10 text-pink",
  "dry-run-eval": "border-white/15 bg-white/5 text-mist-dim",
};

export function RunHistory() {
  const { state, selectRun } = useRun();
  const runs = state.history;
  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
          Run history
        </h2>
        <span className="text-xs text-mist-faint">{runs.length} run{runs.length === 1 ? "" : "s"}</span>
      </div>
      {state.core !== "online" ? (
        <p className="mt-4 text-sm text-mist-dim">
          History lives on the Python core — start it to see past runs.
        </p>
      ) : runs.length === 0 ? (
        <p className="mt-4 text-sm leading-relaxed text-mist-dim">
          No runs yet. Your executions will appear here with their status,
          cost and trace — and stay here after a reload.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {runs.slice(0, 12).map((run: RunRecord) => {
            const selected = state.selectedRunId === run.run_id;
            return (
              <li key={run.run_id}>
                <button
                  type="button"
                  onClick={() => void selectRun(run.run_id)}
                  className={`block w-full rounded-2xl border px-3.5 py-3 text-left transition-colors ${
                    selected
                      ? "border-aqua/50 bg-aqua/10"
                      : "border-line bg-white/[0.02] hover:border-aqua/30"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[run.status] ?? "bg-mist-faint"}`}
                        aria-hidden
                      />
                      <span className="truncate text-sm font-semibold text-mist">
                        {run.harness_name}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${MODE_BADGE[run.mode] ?? MODE_BADGE.mock}`}
                    >
                      {run.mode}
                    </span>
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-mist-dim">
                    <span className="font-mono">{run.run_id}</span>
                    <span>{run.status}</span>
                    <span>
                      {new Date(run.created_at).toLocaleString()}
                    </span>
                    {run.duration_ms != null && <span>{run.duration_ms} ms</span>}
                    {run.cost_usd != null && <span>${run.cost_usd.toFixed(4)}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
