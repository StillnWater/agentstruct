/**
 * Evaluation Studio — Results + Case Inspector (Milestone 5A,
 * PRD §5.18, F17).
 *
 * Metrics are computed from the actual persisted case results —
 * never from the evaluator's claims. Unavailable metrics (duration,
 * tokens) render as "—", never as 0. A case inspector shows the
 * input, the expected criteria, the actual output, the failure
 * explanation and, when the run produced one, the associated trace.
 */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Download, FileSearch, History } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useEvaluate } from "@/lib/evaluate/store";
import { downloadEvaluation } from "@/lib/evaluate/api";
import {
  caseStatusTone,
  evalStatusTone,
  formatMs,
  formatTokens,
  formatUsd,
  shortHash,
  type CaseResult,
} from "@/lib/evaluate/types";
import { cn } from "@/lib/utils";

/** Metrics the evaluator genuinely did not produce render as "—",
 *  never as zero. */
const durationOrDash = (value: number | null): string =>
  value === null ? "—" : formatMs(value);
const tokensOrDash = (value: number | null): string =>
  value === null ? "—" : formatTokens(value);

function MetricCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white/[0.02] px-4 py-3.5">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mist-faint">{label}</p>
      <p className="mt-1 text-xl font-bold tracking-tight text-mist">{value}</p>
      <p className="mt-0.5 text-xs text-mist-dim">{sub}</p>
    </div>
  );
}

function StatusBar({ passed, failed, error }: { passed: number; failed: number; error: number }) {
  const total = passed + failed + error;
  if (total === 0) return null;
  const pct = (n: number) => `${(n / total) * 100}%`;
  return (
    <div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/5" aria-hidden>
        <div className="bg-aqua" style={{ width: pct(passed) }} />
        <div className="bg-pink" style={{ width: pct(failed) }} />
        <div className="bg-amber-300" style={{ width: pct(error) }} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mist-dim">
        <span><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-aqua" />{passed} passed</span>
        <span><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-pink" />{failed} failed</span>
        <span><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-amber-300" />{error} error</span>
      </div>
    </div>
  );
}

export function EvaluationResults() {
  const { state, selectCase } = useEvaluate();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "passed" | "failed" | "error">("all");
  // The full record (cases + per-case results) — the list summaries do
  // not carry them. The store keeps this fresh from SSE/polling while
  // an evaluation runs, and fetches it on selection.
  const evaluation = state.selectedEvaluation;

  const filtered = useMemo(() => {
    if (!evaluation) return [] as CaseResult[];
    const q = query.trim().toLowerCase();
    const promptByName = new Map(evaluation.cases.map((c) => [c.name, c.prompt]));
    return evaluation.results.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        (promptByName.get(r.name) ?? "").toLowerCase().includes(q) ||
        (r.output ?? "").toLowerCase().includes(q) ||
        r.failures.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [evaluation, query, statusFilter]);

  if (!evaluation) {
    return (
      <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
          <FileSearch className="h-4 w-4 text-aqua" aria-hidden />
          Results
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-mist-dim">
          No evaluation selected. Run one from the Evaluations tab, or
          pick a past run from the history — results stay here after a
          reload.
        </p>
      </section>
    );
  }

  const m = evaluation.metrics;
  const failedCases = evaluation.results.filter((r) => r.status !== "passed");
  const isLive = evaluation.status === "completed" && evaluation.mode === "live";

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={evalStatusTone(evaluation.status)}>{evaluation.status}</Badge>
          <h2 className="text-sm font-bold text-mist">
            {evaluation.harness_name} · {evaluation.dataset_name}
          </h2>
          <span className="ml-auto text-xs text-mist-faint">
            {new Date(evaluation.created_at).toLocaleString()}
          </span>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
          <dt className="text-mist-faint">Mode</dt>
          <dd className="text-mist-dim">{evaluation.mode}</dd>
          <dt className="text-mist-faint">Model</dt>
          <dd className="truncate font-mono text-mist-dim">{evaluation.model}</dd>
          <dt className="text-mist-faint">Dataset</dt>
          <dd className="font-mono text-mist-dim">
            v{evaluation.dataset_version} · {shortHash(evaluation.dataset_fingerprint)}
          </dd>
          <dt className="text-mist-faint">Harness</dt>
          <dd className="font-mono text-mist-dim">{evaluation.package}</dd>
          <dt className="text-mist-faint">Exporter</dt>
          <dd className="font-mono text-mist-dim">v{evaluation.exporter_version}</dd>
          <dt className="text-mist-faint">Spec hash</dt>
          <dd className="font-mono text-mist-dim">{shortHash(evaluation.spec_hash)}</dd>
          <dt className="text-mist-faint">Started</dt>
          <dd className="text-mist-dim">
            {evaluation.started_at ? new Date(evaluation.started_at).toLocaleString() : "—"}
          </dd>
          <dt className="text-mist-faint">Finished</dt>
          <dd className="text-mist-dim">
            {evaluation.finished_at ? new Date(evaluation.finished_at).toLocaleString() : "—"}
          </dd>
        </dl>
        {evaluation.mode === "dry-run" && (
          <p className="mt-3 rounded-xl border border-line-soft bg-ink/40 px-3.5 py-2.5 text-xs leading-relaxed text-mist-dim">
            Dry-run: no model call was made. These numbers are structural
            estimates only — they are not a model-quality score.
          </p>
        )}
        {evaluation.mode === "mock" && (
          <p className="mt-3 rounded-xl border border-line-soft bg-ink/40 px-3.5 py-2.5 text-xs leading-relaxed text-mist-dim">
            Mock: canned answers from the real harness and evaluator.
            Useful for checking the evaluation plumbing — not a benchmark.
          </p>
        )}
        {evaluation.error && (
          <p className="mt-3 rounded-xl border border-pink/30 bg-pink/10 px-3.5 py-2.5 text-xs leading-relaxed text-pink">
            {evaluation.error}
          </p>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard
            label="Success rate"
            value={typeof m.success_rate === "number" ? `${(m.success_rate * 100).toFixed(0)}%` : "—"}
            sub={`${m.passed} of ${m.total} cases passed`}
          />
          <MetricCard
            label="Total cost"
            value={formatUsd(m.total_cost_usd)}
            sub={
              m.cost_estimated
                ? "Estimated from reported usage + list prices — not a bill"
                : isLive
                  ? "Reported usage × list prices — not a bill"
                  : "No provider spend in this mode"
            }
          />
          <MetricCard
            label="Avg duration"
            value={durationOrDash(m.avg_duration_ms)}
            sub={`Total ${durationOrDash(m.total_case_duration_ms)}`}
          />
          <MetricCard
            label="Tokens"
            value={tokensOrDash(m.total_tokens)}
            sub={`Avg ${tokensOrDash(m.avg_total_tokens)} per case`}
          />
        </div>

        <div className="mt-4">
          <StatusBar passed={m.passed} failed={m.failed} error={m.error} />
        </div>

        {failedCases.length > 0 && (
          <div className="mt-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-pink">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
              Failed &amp; errored cases ({failedCases.length})
            </h3>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {failedCases.map((c) => (
                <li key={c.name}>
                  <button
                    type="button"
                    onClick={() => selectCase(c.name)}
                    className="rounded-full border border-pink/30 bg-pink/10 px-2.5 py-1 font-mono text-[11px] text-pink hover:bg-pink/20"
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="min-w-0 rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
            Per-case results ({filtered.length} of {evaluation.results.length})
          </h3>
          <Button
            variant="ghost"
            size="md"
            className="!h-8 !px-3 !text-xs"
            onClick={() => void downloadEvaluation(evaluation.eval_id)}
          >
            <Download size={13} /> Download JSON
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cases, prompts, outputs…"
            aria-label="Search case results"
            className="min-w-[200px] flex-1 rounded-xl border border-line-soft bg-ink/60 px-3 py-2 text-sm text-mist placeholder:text-mist-faint focus:border-aqua/50 focus:outline-none"
          />
          <div className="flex gap-1.5" role="group" aria-label="Filter by status">
            {(["all", "passed", "failed", "error"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={statusFilter === s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold capitalize",
                  statusFilter === s
                    ? "border-aqua/50 bg-aqua/10 text-aqua"
                    : "border-line-soft text-mist-dim hover:text-mist",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {evaluation.results.length === 0 ? (
          <p className="mt-4 text-sm text-mist-dim">
            No case results recorded yet — the evaluation may still be
            running, or it failed before any case completed.
          </p>
        ) : filtered.length === 0 ? (
          <p className="mt-4 text-sm text-mist-dim">
            No cases match that search or filter.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line-soft text-xs uppercase tracking-[0.12em] text-mist-faint">
                  <th scope="col" className="py-2 pr-3 font-semibold">Case</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Status</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">Duration</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">Tokens</th>
                  <th scope="col" className="py-2 text-right font-semibold">Cost</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((result) => {
                  const selected = state.selectedCaseName === result.name;
                  return (
                    <tr
                      key={result.name}
                      className={cn(
                        "cursor-pointer border-b border-line-soft/50 transition-colors hover:bg-white/[0.03]",
                        selected && "bg-aqua/[0.06]",
                      )}
                      onClick={() => selectCase(result.name)}
                    >
                      <td className="py-2.5 pr-3">
                        <span className="font-mono text-[13px] text-mist">{result.name}</span>
                        {result.failures.length > 0 && (
                          <span className="mt-0.5 block max-w-[320px] truncate text-xs text-pink">
                            {result.failures[0]}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <Badge tone={caseStatusTone(result.status)}>{result.status}</Badge>
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono text-xs text-mist-dim">
                        {durationOrDash(result.duration_ms)}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono text-xs text-mist-dim">
                        {tokensOrDash(result.total_tokens)}
                      </td>
                      <td className="py-2.5 text-right font-mono text-xs text-mist-dim">
                        {formatUsd(result.cost_usd)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <CaseInspector />
    </div>
  );
}

export function CaseInspector() {
  const { state } = useEvaluate();
  const evaluation = state.selectedEvaluation;
  const caseName = state.selectedCaseName;
  const result = evaluation?.results.find((r) => r.name === caseName) ?? null;
  const specCase = evaluation?.cases.find((c) => c.name === caseName) ?? null;
  const traceEvents = state.selectedCaseTrace;
  const traceRaw = state.selectedCaseTraceRaw;

  if (!evaluation || !caseName) {
    return (
      <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
          Case inspector
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-mist-dim">
          Select a case in the table above to see its input, expected
          criteria, actual output and, when available, its trace.
        </p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <h3 className="font-mono text-sm font-bold text-mist">{caseName}</h3>
        <p className="mt-3 text-sm text-mist-dim">
          This case has no recorded result in this evaluation — it may
          not have run.
        </p>
      </section>
    );
  }

  return (
    <section className="min-w-0 rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-mono text-sm font-bold text-mist">{result.name}</h3>
        <Badge tone={caseStatusTone(result.status)}>{result.status}</Badge>
        <span className="ml-auto flex gap-3 font-mono text-xs text-mist-dim">
          <span>{durationOrDash(result.duration_ms)}</span>
          <span>{tokensOrDash(result.total_tokens)}</span>
          <span>{formatUsd(result.cost_usd)}</span>
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-mist-faint">Input</h4>
          <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-line bg-ink/50 px-3.5 py-3 font-mono text-xs leading-relaxed text-mist">
            {specCase?.prompt ?? "Prompt not recorded for this case."}
          </pre>
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-mist-faint">
            Expected criteria
          </h4>
          <div className="mt-2 space-y-2 rounded-2xl border border-line bg-ink/50 px-3.5 py-3 text-xs leading-relaxed">
            <p className="text-mist-dim">
              <span className="font-semibold text-mist">Must contain: </span>
              {specCase && specCase.must_contain.length > 0 ? (
                <span className="font-mono">{specCase.must_contain.join(", ")}</span>
              ) : (
                "—"
              )}
            </p>
            <p className="text-mist-dim">
              <span className="font-semibold text-mist">Must not contain: </span>
              {specCase && specCase.must_not_contain.length > 0 ? (
                <span className="font-mono">{specCase.must_not_contain.join(", ")}</span>
              ) : (
                "—"
              )}
            </p>
            <p className="text-mist-dim">
              <span className="font-semibold text-mist">Max cost / case: </span>
              {specCase?.max_cost_usd != null ? `$${specCase.max_cost_usd}` : "no cap"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-mist-faint">
          Actual output
        </h4>
        {result.output == null ? (
          <p className="mt-2 text-sm text-mist-dim">
            No output was recorded for this case.
          </p>
        ) : (
          <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-line bg-ink/50 px-3.5 py-3 font-mono text-xs leading-relaxed text-mist">
            {result.output}
          </pre>
        )}
      </div>

      {result.failures.length > 0 && (
        <div className="mt-4">
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-pink">
            Why it {result.status === "error" ? "errored" : "failed"}
          </h4>
          <ul className="mt-2 space-y-1.5">
            {result.failures.map((failure, i) => (
              <li
                key={i}
                className="rounded-xl border border-pink/20 bg-pink/5 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-pink"
              >
                {failure}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4">
        <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-mist-faint">
          Associated trace
        </h4>
        {!result.trace_id ? (
          <p className="mt-2 text-sm text-mist-dim">
            No trace was recorded for this case — the evaluator ran the
            case in-process, so there is no separate run trace to show.
          </p>
        ) : state.traceLoading ? (
          <p className="mt-2 text-sm text-mist-dim">Loading trace…</p>
        ) : state.traceError ? (
          <p className="mt-2 text-sm text-pink">{state.traceError}</p>
        ) : traceEvents ? (
          <div className="mt-2">
            <p className="text-xs text-mist-dim">
              <span className="font-mono">{result.trace_id}</span> ·{" "}
              {traceEvents.length} event{traceEvents.length === 1 ? "" : "s"}
            </p>
            <Link
              href={`/studio/replay/evaluation/${evaluation.eval_id}/${result.trace_id}`}
              className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-full border border-aqua/50 bg-aqua/10 px-3.5 text-xs font-semibold text-aqua transition-colors hover:bg-aqua/20"
            >
              <History className="h-4 w-4" aria-hidden />
              Replay Case Execution
            </Link>
            <p className="mt-2 text-[11px] leading-relaxed text-mist-faint">
              Replays this case&apos;s trace only — not the whole
              evaluation. Read-only, no provider calls.
            </p>
            <pre className="mt-2 max-h-72 overflow-auto rounded-2xl border border-line bg-ink/50 px-3.5 py-3 font-mono text-[11px] leading-relaxed text-mist-dim">
              {traceRaw ?? JSON.stringify(traceEvents, null, 2)}
            </pre>
          </div>
        ) : (
          <p className="mt-2 text-sm text-mist-dim">
            Trace <span className="font-mono">{result.trace_id}</span> could
            not be loaded.
          </p>
        )}
      </div>
    </section>
  );
}
