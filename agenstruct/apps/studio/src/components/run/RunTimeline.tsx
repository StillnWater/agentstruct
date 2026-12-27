/**
 * Run Studio — live execution timeline + logs (Milestone 4).
 *
 * The timeline shows only events the Python runtime actually wrote
 * (or, while a run is live, the events the SSE stream has delivered so
 * far). Statuses: aqua = success, pink = failure/blocked, amber =
 * warnings/retries, neutral = informational. A failed run is never
 * shown as successful — the timeline ends with its failure event.
 */
"use client";

import { useMemo } from "react";
import { useRun } from "@/lib/run/store";
import { eventLabel, eventTone, type TraceEvent } from "@/lib/run/types";

const TONE_DOT: Record<string, string> = {
  ok: "bg-aqua shadow-[0_0_12px_rgba(116,255,237,0.7)]",
  bad: "bg-pink shadow-[0_0_12px_rgba(255,129,209,0.7)]",
  warn: "bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.5)]",
  info: "bg-mist-faint",
};

function formatTime(ts: string | undefined, t: number): string {
  if (ts) {
    const d = new Date(ts);
    if (!Number.isNaN(d.getTime())) return d.toLocaleTimeString();
  }
  return new Date(t * 1000).toLocaleTimeString();
}

function eventSummary(ev: TraceEvent): string {
  const e = ev.event;
  if (e === "estimate" && typeof ev.cost_usd === "number")
    return `estimated $${(ev.cost_usd as number).toFixed(4)}`;
  if (e === "tool_check")
    return `${String(ev.tool ?? "")} → ${String(ev.verdict ?? "")}`;
  if (e === "blocked" || e === "run_failed")
    return String(ev.reason ?? "");
  if (e === "model_response")
    return `${String(ev.prompt_tokens ?? "?")} in / ${String(ev.completion_tokens ?? "?")} out tokens · $${typeof ev.cost_usd === "number" ? (ev.cost_usd as number).toFixed(4) : "?"}`;
  if (e === "model_request")
    return `${String(ev.model ?? "")} · attempt ${String(ev.attempt ?? 0)}`;
  if (e === "error") return String(ev.error ?? "");
  if (e === "recovery") return `falling back to ${String(ev.fallback_model ?? "")}`;
  if (e === "done" && typeof ev.cost_usd === "number")
    return `cost $${(ev.cost_usd as number).toFixed(4)}${ev.mock ? " · mock" : ""}`;
  if (e === "run_completed")
    return `${typeof ev.duration_ms === "number" ? `${ev.duration_ms} ms` : ""}${ev.mock ? " · mock" : ""}`.trim();
  if (e === "run_started")
    return `model ${String(ev.model ?? "")}`;
  if (e === "eval_case")
    return `${String(ev.case ?? "")} — ${(ev.passed as boolean) ? "PASS" : "FAIL"}${(ev.failures as string[] | undefined)?.length ? ` — ${(ev.failures as string[]).join("; ")}` : ""}`;
  return "";
}

export function RunTimeline() {
  const { state, dispatch } = useRun();
  const run = state.activeRun;
  const events = useMemo(() => {
    // While running, the live buffer is the timeline; once the stored
    // trace is fetched it replaces the buffer for the selected run.
    if (state.selectedRunId === run?.run_id && state.selectedTrace) {
      return state.selectedTrace;
    }
    return state.activeEvents;
  }, [state.selectedRunId, run?.run_id, state.selectedTrace, state.activeEvents]);
  const isRunning = run && (run.status === "queued" || run.status === "running");
  const answerLines = run?.output_lines ?? [];

  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
          Execution timeline
        </h2>
        {run && (
          <span className="text-xs text-mist-dim">
            {run.run_id} · {run.status}
            {run.duration_ms != null ? ` · ${run.duration_ms} ms` : ""}
          </span>
        )}
      </div>

      {!run ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line bg-ink/30 px-4 py-8 text-center">
          <p className="text-sm font-semibold text-mist">No run yet</p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-mist-dim">
            Pick a mode above and start a run. Every step the runtime
            takes — estimates, guardrail checks, model calls, retries,
            completion — appears here as it happens, straight from the
            JSONL trace.
          </p>
        </div>
      ) : (
        <>
          <ol className="relative mt-5 space-y-0 border-l border-line pl-0">
            {events.length === 0 && (
              <li className="pb-4 pl-6 text-sm text-mist-dim">
                {isRunning ? "Waiting for the first trace event…" : "No trace events were captured for this run."}
              </li>
            )}
            {events.map((ev) => {
              const tone = eventTone(ev.event);
              const selected = state.selectedEventId === ev.id;
              return (
                <li key={ev.id} className="relative pb-4 pl-6 last:pb-0">
                  <span
                    className={`absolute left-[-5px] top-1.5 h-2.5 w-2.5 rounded-full ${TONE_DOT[tone]}`}
                    aria-hidden
                  />
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: "select-event", id: selected ? null : ev.id })
                    }
                    className={`block w-full rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                      selected
                        ? "border-aqua/50 bg-aqua/10"
                        : "border-transparent hover:border-line hover:bg-white/[0.03]"
                    }`}
                  >
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-mist">
                        {eventLabel(ev.event)}
                        {ev.event === "eval_case" && (
                          <span
                            className={`ml-2 text-xs font-bold ${(ev.passed as boolean) ? "text-aqua" : "text-pink"}`}
                          >
                            {(ev.passed as boolean) ? "PASS" : "FAIL"}
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-[11px] text-mist-faint">
                        {formatTime(ev.ts, ev.t)}
                        {typeof ev.duration_ms === "number" ? ` · ${ev.duration_ms} ms` : ""}
                      </span>
                    </span>
                    {eventSummary(ev) && (
                      <span className="mt-0.5 block truncate text-xs text-mist-dim">
                        {eventSummary(ev)}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
            {isRunning && (
              <li className="relative pb-1 pl-6">
                <span className="absolute left-[-5px] top-1.5 h-2.5 w-2.5 animate-pulse rounded-full bg-aqua" aria-hidden />
                <span className="text-sm text-mist-dim">Running…</span>
              </li>
            )}
          </ol>

          {/* Execution summary + answer */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <SummaryCell label="Cost" value={run.cost_usd == null ? "unavailable" : `$${run.cost_usd.toFixed(4)}`} />
            <SummaryCell
              label="Tokens"
              value={
                run.total_tokens == null
                  ? "unavailable"
                  : `${run.total_tokens} (${run.prompt_tokens ?? "?"} in / ${run.completion_tokens ?? "?"} out)`
              }
            />
            <SummaryCell label="Duration" value={run.duration_ms == null ? "—" : `${run.duration_ms} ms`} />
            <SummaryCell label="Exit code" value={run.exit_code == null ? "—" : String(run.exit_code)} />
          </div>
          {run.error && (
            <p className="mt-4 rounded-2xl border border-pink/30 bg-pink/10 px-3.5 py-3 text-xs leading-relaxed text-pink">
              {run.error}
            </p>
          )}
          {answerLines.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
                Output
              </h3>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-line bg-ink/70 p-3.5 font-mono text-xs leading-relaxed text-mist">
                {answerLines.join("\n")}
              </pre>
              {run.mock && (
                <p className="mt-2 text-xs text-mist-faint">
                  Mock answer — a canned response after the real gates.
                  Not a live model response.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function SummaryCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-ink/40 px-3 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-mist-faint">{label}</p>
      <p className="mt-0.5 truncate text-sm font-semibold text-mist" title={value}>
        {value}
      </p>
    </div>
  );
}
