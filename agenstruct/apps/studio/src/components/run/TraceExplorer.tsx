/**
 * Run Studio — Trace Explorer (Milestone 4, PRD §5.17).
 *
 * EventInspector (right panel): the selected event's type, timestamp,
 * duration, input/output, status, errors and metadata as expandable
 * structured JSON, plus the run's measured resources (tokens/cost/
 * duration/retries — only values the runtime actually reported; the
 * rest are labelled unavailable, never zero).
 *
 * TraceViewer (bottom panel): the full trace — structured list with
 * type filter + search, or the raw JSONL exactly as the Python runtime
 * wrote it — with download and per-event copy. The raw file is the
 * same trace the runtime generated; the viewer never re-renders a
 * different file.
 */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Copy, Download, History, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { highlightCode } from "@/lib/studio/highlight";
import { useRun } from "@/lib/run/store";
import { eventLabel, eventTone, type TraceEvent } from "@/lib/run/types";

function JsonView({ value }: { value: unknown }) {
  return (
    <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-line bg-ink/70 p-3.5 font-mono text-xs leading-relaxed text-mist">
      {highlightCode("event.json", JSON.stringify(value, null, 2))}
    </pre>
  );
}

function ResourceRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2 text-xs">
      <span className="text-mist-faint">{label}</span>
      <span className="text-right font-mono text-mist" title={value}>
        {value}
      </span>
    </div>
  );
}

export function EventInspector() {
  const { state, dispatch } = useRun();
  const run =
    state.history.find((r) => r.run_id === state.selectedRunId) ??
    (state.activeRun?.run_id === state.selectedRunId ? state.activeRun : null);
  const events =
    state.selectedRunId === state.activeRun?.run_id && state.selectedTrace
      ? state.selectedTrace
      : (state.selectedTrace ?? state.activeEvents);
  const selected = events.find((e) => e.id === state.selectedEventId) ?? null;
  const retries = useMemo(
    () => events.filter((e) => e.event === "error").length,
    [events],
  );
  const [copied, setCopied] = useState(false);

  const copyEvent = async () => {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(selected, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the JSON is still visible below */
    }
  };

  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
        Event inspector
      </h2>
      {!selected ? (
        <p className="mt-4 text-sm leading-relaxed text-mist-dim">
          Select an event in the timeline to inspect it — type, timing,
          inputs, outputs, status and raw JSON. Click a timeline event
          to open it here.
        </p>
      ) : (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[15px] font-bold text-mist">
              {eventLabel(selected.event)}
            </span>
            <Badge tone={eventTone(selected.event) === "ok" ? "aqua" : eventTone(selected.event) === "bad" ? "pink" : "neutral"}>
              {selected.event}
            </Badge>
          </div>
          <dl className="mt-3 space-y-1.5">
            <ResourceRow label="Event ID" value={selected.id} />
            <ResourceRow label="Run ID" value={selected.run_id} />
            <ResourceRow
              label="Timestamp"
              value={selected.ts ? new Date(selected.ts as string).toLocaleString() : "—"}
            />
            {typeof selected.duration_ms === "number" && (
              <ResourceRow label="Duration" value={`${selected.duration_ms} ms`} />
            )}
            {typeof selected.cost_usd === "number" && (
              <ResourceRow label="Cost (this step)" value={`$${(selected.cost_usd as number).toFixed(6)}`} />
            )}
            {typeof selected.attempt === "number" && (
              <ResourceRow label="Attempt" value={String(selected.attempt)} />
            )}
          </dl>
          {typeof selected.prompt === "string" && selected.prompt !== "" && (
            <div className="mt-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mist-faint">Input</p>
              <p className="mt-1 whitespace-pre-wrap break-words rounded-2xl border border-line bg-ink/60 p-3 text-xs leading-relaxed text-mist">
                {selected.prompt as string}
              </p>
            </div>
          )}
          {typeof selected.reason === "string" && (
            <p className="mt-3 rounded-2xl border border-pink/30 bg-pink/10 px-3 py-2.5 text-xs leading-relaxed text-pink">
              {selected.reason as string}
            </p>
          )}
          {typeof selected.error === "string" && (
            <p className="mt-3 rounded-2xl border border-pink/30 bg-pink/10 px-3 py-2.5 text-xs leading-relaxed text-pink">
              {selected.error as string}
            </p>
          )}
          <div className="mt-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mist-faint">
                Raw event JSON
              </p>
              <button
                type="button"
                onClick={() => void copyEvent()}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-mist-dim hover:border-aqua/40 hover:text-mist"
              >
                <Copy className="h-3 w-3" aria-hidden />
                {copied ? "Copied" : "Copy JSON"}
              </button>
            </div>
            <div className="mt-2">
              <JsonView value={selected} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: "select-event", id: null })}
            className="mt-3 text-xs font-semibold text-mist-dim underline underline-offset-2 hover:text-mist"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Measured resources for the inspected run */}
      <div className="mt-6 border-t border-line pt-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
          Resources — measured only
        </h3>
        {!run ? (
          <p className="mt-3 text-xs leading-relaxed text-mist-dim">
            Select a run to see its measured resource use.
          </p>
        ) : (
          <div className="mt-3 space-y-1.5">
            <ResourceRow label="Input tokens" value={run.prompt_tokens == null ? "unavailable" : String(run.prompt_tokens)} />
            <ResourceRow label="Output tokens" value={run.completion_tokens == null ? "unavailable" : String(run.completion_tokens)} />
            <ResourceRow label="Total tokens" value={run.total_tokens == null ? "unavailable" : String(run.total_tokens)} />
            <ResourceRow label="Estimated cost" value={run.cost_usd == null ? "unavailable" : `$${run.cost_usd.toFixed(4)}`} />
            <ResourceRow label="Duration" value={run.duration_ms == null ? "—" : `${run.duration_ms} ms`} />
            <ResourceRow label="Retries (error events)" value={String(retries)} />
            <ResourceRow label="Status" value={run.status} />
            <p className="pt-1 text-[11px] leading-relaxed text-mist-faint">
              Cost is the runtime&apos;s estimate from the provider&apos;s
              reported usage and the list-price table — not a billed
              amount. Token counts are unavailable for mock and blocked
              runs because no model call happened.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export function TraceViewer() {
  const { state, dispatch, downloadSelectedTrace } = useRun();
  const [tab, setTab] = useState<"structured" | "raw">("structured");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const events = useMemo(
    () =>
      state.selectedTrace ??
      (state.selectedRunId === state.activeRun?.run_id ? state.activeEvents : []),
    [state.selectedTrace, state.selectedRunId, state.activeRun?.run_id, state.activeEvents],
  );
  const types = useMemo(
    () => ["all", ...Array.from(new Set(events.map((e) => e.event)))],
    [events],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((e) => {
      if (typeFilter !== "all" && e.event !== typeFilter) return false;
      if (!q) return true;
      return JSON.stringify(e).toLowerCase().includes(q);
    });
  }, [events, typeFilter, query]);
  const selectedRun =
    state.history.find((r) => r.run_id === state.selectedRunId) ?? state.activeRun;

  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
          Trace explorer
          {selectedRun ? ` — ${selectedRun.run_id}` : ""}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-line p-0.5" role="tablist" aria-label="Trace view">
            {(["structured", "raw"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t ? "bg-aqua/15 text-aqua" : "text-mist-dim hover:text-mist"
                }`}
              >
                {t === "structured" ? "Structured" : "Raw JSONL"}
              </button>
            ))}
          </div>
          <Button
            variant="secondary"
            onClick={() => void downloadSelectedTrace()}
            disabled={!state.selectedRunId || !state.selectedTraceRaw}
          >
            <Download className="h-4 w-4" aria-hidden />
            Download JSONL
          </Button>
          {state.selectedRunId && state.selectedTraceRaw ? (
            <Link
              href={`/studio/replay/run/${state.selectedRunId}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-aqua/50 bg-aqua/10 px-3.5 text-xs font-semibold text-aqua transition-colors hover:bg-aqua/20"
            >
              <History className="h-4 w-4" aria-hidden />
              Replay Execution
            </Link>
          ) : (
            <span
              title={
                !state.selectedRunId
                  ? "Select a run to replay its trace"
                  : "This run captured no trace, so there is nothing to replay"
              }
              className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-semibold text-mist-faint opacity-60"
            >
              <History className="h-4 w-4" aria-hidden />
              Replay Execution
            </span>
          )}
        </div>
      </div>

      {!state.selectedRunId ? (
        <p className="mt-4 text-sm text-mist-dim">
          Select a run — from the history or by starting one — to inspect
          its trace here.
        </p>
      ) : state.traceLoading ? (
        <p className="mt-4 text-sm text-mist-dim">Loading trace…</p>
      ) : state.traceError && events.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-pink/30 bg-pink/10 px-3.5 py-3 text-sm text-pink">
          {state.traceError}
        </p>
      ) : tab === "raw" ? (
        <pre className="mt-4 max-h-[420px] overflow-auto whitespace-pre rounded-2xl border border-line bg-ink/70 p-3.5 font-mono text-xs leading-relaxed text-mist">
          {state.selectedTraceRaw ?? "No raw trace captured for this run."}
        </pre>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-full border border-line bg-ink/60 px-3 py-2 text-xs text-mist focus:border-aqua/60 focus:outline-none"
              aria-label="Filter by event type"
            >
              {types.map((t) => (
                <option key={t} value={t}>
                  {t === "all" ? "All event types" : t}
                </option>
              ))}
            </select>
            <label className="flex min-w-52 flex-1 items-center gap-2 rounded-full border border-line bg-ink/60 px-3 py-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-mist-faint" aria-hidden />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events…"
                className="w-full bg-transparent text-xs text-mist placeholder:text-mist-faint focus:outline-none"
                aria-label="Search trace events"
              />
            </label>
            <span className="text-xs text-mist-faint">
              {filtered.length} of {events.length} events
            </span>
          </div>
          {filtered.length === 0 ? (
            <p className="mt-4 text-sm text-mist-dim">
              No events match this filter.
            </p>
          ) : (
            <ol className="mt-4 max-h-[420px] space-y-2 overflow-auto pr-1">
              {filtered.map((ev: TraceEvent) => {
                const tone = eventTone(ev.event);
                const selected = state.selectedEventId === ev.id;
                return (
                  <li key={ev.id}>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({ type: "select-event", id: selected ? null : ev.id })
                      }
                      className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? "border-aqua/50 bg-aqua/10"
                          : "border-line bg-white/[0.02] hover:border-aqua/30"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          tone === "ok" ? "bg-aqua" : tone === "bad" ? "bg-pink" : tone === "warn" ? "bg-amber-300" : "bg-mist-faint"
                        }`}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate text-sm text-mist">
                        <span className="font-semibold">{eventLabel(ev.event)}</span>
                        <span className="ml-2 font-mono text-[11px] text-mist-faint">{ev.id}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-mist-faint">
                        {ev.ts ? new Date(ev.ts).toLocaleTimeString() : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
          {state.traceError && (
            <p className="mt-3 text-xs text-amber-200">{state.traceError}</p>
          )}
        </>
      )}
    </section>
  );
}
