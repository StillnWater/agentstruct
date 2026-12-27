/**
 * Evaluation Studio — Overview tab (Milestone 5A).
 *
 * Every number here comes from actual persisted records (the dataset
 * library and the evaluation history the core serves). Nothing is a
 * placeholder: when there is no data yet, the overview says so and
 * points at the action that creates it.
 */
"use client";

import { ArrowRight, Database, FlaskConical, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useEvaluate } from "@/lib/evaluate/store";
import {
  evalStatusTone,
  formatUsd,
  shortHash,
  type EvaluationSummary,
} from "@/lib/evaluate/types";
import { cn } from "@/lib/utils";

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-mist">{value}</p>
      <p className="mt-1 text-xs text-mist-dim">{sub}</p>
    </div>
  );
}

function LatestEvaluation({ evaluation }: { evaluation: EvaluationSummary }) {
  const { dispatch, selectEvaluation } = useEvaluate();
  const m = evaluation.metrics;
  return (
    <button
      type="button"
      onClick={() => {
        void selectEvaluation(evaluation.eval_id);
        dispatch({ type: "tab", tab: "results" });
      }}
      className="block w-full rounded-2xl border border-line bg-white/[0.02] px-4 py-3.5 text-left transition-colors hover:border-aqua/30"
    >
      <span className="flex flex-wrap items-center gap-2">
        <Badge tone={evalStatusTone(evaluation.status)}>{evaluation.status}</Badge>
        <span className="text-sm font-semibold text-mist">{evaluation.harness_name}</span>
        <span className="text-xs text-mist-faint">· {evaluation.dataset_name}</span>
        <span className="ml-auto text-xs text-mist-faint">
          {new Date(evaluation.created_at).toLocaleString()}
        </span>
      </span>
      <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mist-dim">
        <span>
          {m.passed}/{m.total} passed
          {typeof m.success_rate === "number" ? ` · ${(m.success_rate * 100).toFixed(0)}%` : ""}
        </span>
        <span>
          Cost {formatUsd(m.total_cost_usd)}
          {m.cost_estimated ? " (estimated)" : ""}
        </span>
        <span>{evaluation.mode}</span>
        <span className="font-mono">dataset {shortHash(evaluation.dataset_fingerprint)}</span>
      </span>
    </button>
  );
}

export function Overview() {
  const { state, dispatch, selectEvaluation } = useEvaluate();
  const datasets = state.datasets;
  const evaluations = state.evaluations;
  const latest = evaluations[0] ?? null;
  const completed = evaluations.filter((e) => e.status === "completed");
  const totalCases = completed.reduce((n, e) => n + e.metrics.total, 0);
  const totalPassed = completed.reduce((n, e) => n + e.metrics.passed, 0);
  const recentFailures = evaluations
    .filter((e) => e.status === "completed" && (e.metrics.failed > 0 || e.metrics.error > 0))
    .slice(0, 5);
  const totalCasesAll = datasets.reduce((n, d) => n + d.case_count, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Datasets"
          value={String(datasets.length)}
          sub={`${totalCasesAll} case${totalCasesAll === 1 ? "" : "s"} across all datasets`}
        />
        <StatCard
          label="Evaluation runs"
          value={String(evaluations.length)}
          sub={`${completed.length} completed · ${evaluations.length - completed.length} other`}
        />
        <StatCard
          label="Cases measured"
          value={String(totalCases)}
          sub={`${totalPassed} passed in completed evaluations`}
        />
        <StatCard
          label="Latest build"
          value={state.build ? state.build.manifest.package : "None"}
          sub={
            state.build
              ? `${state.build.manifest.spec_hash.slice(0, 12)}${state.buildOutdated ? " · outdated" : ""}`
              : "Build a harness in the Build Studio first"
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
              Latest evaluation
            </h2>
            <button
              type="button"
              onClick={() => dispatch({ type: "tab", tab: "results" })}
              className="flex items-center gap-1 text-xs font-semibold text-aqua hover:text-mist"
            >
              All results <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
          {state.core !== "online" ? (
            <p className="mt-4 text-sm text-mist-dim">
              Evaluation history lives on the Python core — start it to see past evaluations.
            </p>
          ) : !latest ? (
            <div className="mt-4">
              <p className="text-sm leading-relaxed text-mist-dim">
                No evaluations yet. Pick a built harness and a dataset in
                the Evaluations tab — a dry-run takes seconds and needs no
                model key.
              </p>
              <Button
                variant="secondary"
                size="md"
                className="mt-4 !h-9 !px-4 !text-xs"
                onClick={() => dispatch({ type: "tab", tab: "evaluations" })}
              >
                <FlaskConical size={14} /> Run your first evaluation
              </Button>
            </div>
          ) : (
            <div className="mt-4">
              <LatestEvaluation evaluation={latest} />
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
            Recent failures
          </h2>
          {recentFailures.length === 0 ? (
            <p className="mt-4 text-sm leading-relaxed text-mist-dim">
              {completed.length === 0
                ? "No completed evaluations yet — failures will be listed here when a case fails or errors."
                : "No failures in recent completed evaluations."}
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {recentFailures.map((e) => (
                <li key={e.eval_id}>
                  <button
                    type="button"
                    onClick={() => {
                      void selectEvaluation(e.eval_id);
                      dispatch({ type: "tab", tab: "results" });
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-2xl border border-line bg-white/[0.02] px-3.5 py-3 text-left transition-colors hover:border-pink/40",
                    )}
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0 text-pink" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-mist">
                        {e.harness_name} · {e.dataset_name}
                      </span>
                      <span className="block text-xs text-mist-dim">
                        {e.metrics.failed} failed · {e.metrics.error} error
                        {e.metrics.error === 1 ? "" : "s"} · {e.mode}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="md"
              className="!h-9 !px-4 !text-xs"
              onClick={() => dispatch({ type: "tab", tab: "datasets" })}
            >
              <Database size={14} /> Manage datasets
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
