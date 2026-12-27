/**
 * Replay Studio shell (Milestone 5B-1, PRD §5.19, F18).
 *
 * A read-only playback room for one stored trace: the header makes
 * the replay identity and the READ ONLY / NO PROVIDER CALLS contract
 * visible at all times; the controls walk the recorded timeline; the
 * timeline, inspector and summary show only what the runtime
 * recorded. Nothing here executes anything — the payload comes from
 * the core's replay endpoints, which only read stored files.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, History } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { BrandIcon } from "@/components/landing/BrandIcon";
import {
  downloadRawTrace,
  fetchReplayEvaluation,
  fetchReplayRun,
} from "@/lib/replay/api";
import { usePlayback } from "@/lib/replay/playback";
import {
  shortHash,
  summarizeReplay,
  type ReplayPayload,
  type ReplaySource,
} from "@/lib/replay/types";
import { ReplayControls } from "./ReplayControls";
import { ReplayInspector, ReplayTimeline } from "./ReplayTimeline";
import { ReplaySummaryPanel } from "./ReplaySummary";

function IdentityRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mist-faint">
        {label}
      </p>
      <p className="mt-0.5 truncate font-mono text-xs text-mist" title={value}>
        {value}
      </p>
    </div>
  );
}

export function ReplayShell({ source }: { source: ReplaySource }) {
  const [payload, setPayload] = useState<ReplayPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPayload(null);
    const load =
      source.kind === "run"
        ? fetchReplayRun(source.runId)
        : fetchReplayEvaluation(source.evalId, source.traceId);
    load
      .then((data) => {
        if (!cancelled) setPayload(data);
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Could not load this trace.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [source]);

  const events = useMemo(() => payload?.trace.events ?? [], [payload]);
  const timingAvailable = payload?.trace.timing_available ?? false;
  const playback = usePlayback(events, timingAvailable);
  const summary = useMemo(() => summarizeReplay(events), [events]);

  const backHref = source.kind === "run" ? "/studio/run" : "/studio/evaluate";
  const backLabel = source.kind === "run" ? "Run Studio" : "Evaluation Studio";
  const downloadName =
    source.kind === "run"
      ? `${source.runId}.jsonl`
      : `${source.traceId}.jsonl`;

  return (
    <div className="page-backdrop min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-4 lg:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Agenstruct home">
            <BrandIcon size={30} />
            <span className="hidden text-[15px] font-bold tracking-tight text-mist sm:inline">
              Agenstruct
            </span>
          </Link>
          <span className="hidden text-mist-faint md:inline">/</span>
          <span className="flex items-center gap-2 text-sm font-semibold text-mist">
            <History className="h-4 w-4 text-aqua" aria-hidden />
            Replay
          </span>
          <Badge tone="pink" className="ml-1 hidden sm:inline-flex">
            Replay mode · Read only · No provider calls
          </Badge>
          <div className="ml-auto">
            <Link
              href={backHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white/5 px-3.5 text-xs font-semibold text-mist-dim transition-colors hover:border-aqua/40 hover:text-mist"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              {backLabel}
            </Link>
          </div>
        </div>
        <div className="border-t border-pink/20 bg-pink/5 px-4 py-1.5 text-center text-[11px] font-semibold tracking-wide text-pink lg:px-6">
          REPLAY MODE · READ ONLY · NO PROVIDER CALLS — this is a recorded
          execution. Nothing here re-runs the agent or calls a model.
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-5 lg:px-6">
        {loading ? (
          <p className="py-16 text-center text-sm text-mist-dim">
            Loading the recorded trace…
          </p>
        ) : error || !payload ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-pink/30 bg-pink/10 p-6 text-center">
            <h1 className="text-lg font-bold text-mist">This trace cannot be replayed</h1>
            <p className="mt-2 text-sm leading-relaxed text-pink">
              {error ?? "No trace was found."}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-mist-dim">
              If the Python core is offline, start it with{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono">harnesslab serve</code>{" "}
              and reload. If the run or evaluation never captured a trace,
              there is nothing to replay — run it again from the studio.
            </p>
            <Link
              href={backHref}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white/5 px-4 text-xs font-semibold text-mist hover:border-aqua/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Back to {backLabel}
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-bold tracking-tight text-mist">
                  {payload.kind === "run"
                    ? `Replay — run ${payload.run_id}`
                    : `Replay — case ${payload.case_name}`}
                </h1>
                <p className="mt-1 text-sm text-mist-dim">
                  {payload.harness_name} · {payload.mode} ·{" "}
                  {payload.status} · recorded{" "}
                  {payload.created_at
                    ? new Date(payload.created_at).toLocaleString()
                    : "—"}
                </p>
              </div>
              <Badge tone={payload.status === "completed" ? "aqua" : "pink"}>
                {payload.status}
              </Badge>
            </div>

            <section className="mt-5 grid grid-cols-2 gap-4 rounded-3xl border border-line bg-panel/70 p-5 shadow-panel sm:grid-cols-3 lg:grid-cols-6">
              <IdentityRow label="Harness" value={payload.harness_name} />
              <IdentityRow label="Spec fingerprint" value={shortHash(payload.spec_hash)} />
              <IdentityRow label="Exporter" value={`v${payload.exporter_version}`} />
              <IdentityRow label="Mode" value={payload.mode} />
              {payload.kind === "evaluation" ? (
                <>
                  <IdentityRow
                    label="Dataset"
                    value={`${payload.dataset_name} · v${payload.dataset_version}`}
                  />
                  <IdentityRow
                    label="Dataset fingerprint"
                    value={shortHash(payload.dataset_fingerprint)}
                  />
                </>
              ) : (
                <>
                  <IdentityRow label="Package" value={payload.package} />
                  <IdentityRow
                    label="Trace sha256"
                    value={payload.trace.sha256.slice(0, 12)}
                  />
                </>
              )}
            </section>

            {payload.trace.warnings.length > 0 && (
              <div
                role="status"
                className="mt-5 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3"
              >
                <p className="text-sm font-semibold text-amber-200">
                  This replay is incomplete — read the warnings before
                  trusting it as the full execution.
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-amber-200/90">
                  {payload.trace.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
                {payload.trace.invalid_lines.length > 0 && (
                  <ul className="mt-2 space-y-1 pl-5 text-xs text-amber-200/90">
                    {payload.trace.invalid_lines.map((item) => (
                      <li key={item.line} className="font-mono">
                        line {item.line}: {item.error} —{" "}
                        {item.raw.slice(0, 120)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="mt-5">
              <ReplayControls
                status={playback.status}
                elapsedMs={playback.elapsedMs}
                total={playback.total}
                position={playback.position}
                eventCount={events.length}
                speed={playback.speed}
                canPlay={playback.canPlay}
                timingAvailable={timingAvailable}
                onPlay={playback.play}
                onPause={playback.pause}
                onStep={playback.stepTo}
                onSeek={playback.seek}
                onRestart={playback.restart}
                onJumpToEnd={playback.jumpToEnd}
                onSpeed={playback.setSpeed}
              />
            </div>

            {events.length === 0 ? (
              <div className="mt-5 rounded-3xl border border-line bg-panel/70 p-6 text-center">
                <p className="text-sm font-semibold text-mist">
                  This trace recorded no events.
                </p>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-mist-dim">
                  The stored file is empty, so there is nothing to play
                  back. The execution may have failed before the runtime
                  wrote its first event — check the run or evaluation
                  record for the error.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <section className="min-w-0 rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
                  <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
                    Execution timeline — {events.length} recorded event
                    {events.length === 1 ? "" : "s"}
                  </h2>
                  <div className="mt-4">
                    <ReplayTimeline
                      events={events}
                      position={playback.position}
                      onSelect={playback.stepTo}
                    />
                  </div>
                </section>
                <div className="flex min-w-0 flex-col gap-5">
                  <ReplayInspector event={playback.currentEvent} />
                  <ReplaySummaryPanel summary={summary} finalStatus={payload.status} />
                </div>
              </div>
            )}

            <section className="mt-5 rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
                  Stored trace — raw JSONL, exactly as recorded
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-mist-faint">
                    sha256 {payload.trace.sha256.slice(0, 16)}…
                  </span>
                  <Button
                    variant="secondary"
                    onClick={() => downloadRawTrace(downloadName, payload.trace.raw)}
                    disabled={!payload.trace.raw}
                  >
                    <Download className="h-4 w-4" aria-hidden />
                    Download JSONL
                  </Button>
                </div>
              </div>
              <pre className="mt-4 max-h-[420px] overflow-auto whitespace-pre rounded-2xl border border-line bg-ink/70 p-3.5 font-mono text-xs leading-relaxed text-mist">
                {payload.trace.raw || "No raw trace captured for this execution."}
              </pre>
              <p className="mt-3 text-[11px] leading-relaxed text-mist-faint">
                The raw view keeps the stored order and the exact bytes —
                including any lines the validator could not parse. The
                timeline above plays the validated events in timestamp
                order; the two views are the same evidence, presented
                both ways.
              </p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
