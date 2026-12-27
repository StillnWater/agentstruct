/**
 * Evaluation Studio — Compare tab (Milestone 5B-2, PRD §5.20, F19).
 *
 * A harness A/B comparison is a deterministic computation over two
 * persisted evaluation records — the Python core does the work
 * (src/harnesslab/comparisons.py) and this tab only formats what it
 * returns. Nothing here re-executes a harness, and no canonical
 * metric is calculated in the browser. A metric the core did not
 * produce renders "Unavailable", never zero. There is no winner
 * badge anywhere in this file: the evidence is shown, the
 * engineering decision is the user's.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  GitCompareArrows,
  History,
  Scale,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useEvaluate } from "@/lib/evaluate/store";
import {
  formatMs,
  formatTokens,
  formatUsd,
  shortHash,
  type EvaluationSummary,
} from "@/lib/evaluate/types";
import {
  CLASSIFICATION_LABELS,
  deltaText,
  type CaseClassification,
  type ComparisonCase,
  type ComparisonRecord,
} from "@/lib/compare/types";
import { cn } from "@/lib/utils";

const durationOrDash = (value: number | null): string =>
  value === null ? "—" : formatMs(value);
const tokensOrDash = (value: number | null): string =>
  value === null ? "—" : formatTokens(value);

function MetricCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white/[0.02] px-4 py-3.5">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mist-faint">{label}</p>
      <p className="mt-1 text-xl font-bold tracking-tight text-mist">{value}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-mist-dim">{sub}</p>
    </div>
  );
}

function ClassificationBadge({ classification }: { classification: CaseClassification }) {
  if (classification === "improved") return <Badge tone="aqua">Improved</Badge>;
  if (classification === "regressed") return <Badge tone="pink">Regressed</Badge>;
  if (classification === "incomparable") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-300">
        Incomparable
      </span>
    );
  }
  return <Badge tone="neutral">Unchanged</Badge>;
}

function StatusBadge({ status }: { status: "passed" | "failed" | "error" | null }) {
  if (status === "passed") return <Badge tone="aqua">passed</Badge>;
  if (status === "failed") return <Badge tone="pink">failed</Badge>;
  if (status === "error") return <Badge tone="neutral">error</Badge>;
  return <Badge tone="neutral">no result</Badge>;
}

function EvalOptionLabel(evaluation: EvaluationSummary): string {
  const date = evaluation.created_at
    ? new Date(evaluation.created_at).toLocaleString()
    : "unknown time";
  return `${evaluation.harness_name} · ${evaluation.mode} · ${date} · ${evaluation.eval_id.slice(0, 8)}`;
}

function IdentityCard({ evaluation }: { evaluation: EvaluationSummary | null }) {
  if (!evaluation) {
    return (
      <p className="mt-2 text-xs text-mist-faint">
        No evaluation selected.
      </p>
    );
  }
  return (
    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
      <dt className="text-mist-faint">Harness</dt>
      <dd className="truncate font-mono text-mist-dim">{evaluation.package}</dd>
      <dt className="text-mist-faint">Spec hash</dt>
      <dd className="font-mono text-mist-dim" title={evaluation.spec_hash}>
        {shortHash(evaluation.spec_hash)}
      </dd>
      <dt className="text-mist-faint">Exporter</dt>
      <dd className="font-mono text-mist-dim">v{evaluation.exporter_version}</dd>
      <dt className="text-mist-faint">Dataset</dt>
      <dd className="font-mono text-mist-dim">
        {evaluation.dataset_name} v{evaluation.dataset_version} ·{" "}
        {shortHash(evaluation.dataset_fingerprint)}
      </dd>
      <dt className="text-mist-faint">Mode</dt>
      <dd className="text-mist-dim">{evaluation.mode}</dd>
      <dt className="text-mist-faint">Model</dt>
      <dd className="truncate font-mono text-mist-dim">{evaluation.model}</dd>
      <dt className="text-mist-faint">Status</dt>
      <dd className="text-mist-dim">{evaluation.status}</dd>
      <dt className="text-mist-faint">Evaluated</dt>
      <dd className="text-mist-dim">
        {evaluation.created_at ? new Date(evaluation.created_at).toLocaleString() : "—"}
      </dd>
    </dl>
  );
}

function CompareSetup() {
  const { state, dispatch, runComparePreview, createComparison } = useEvaluate();
  const { evaluations, compareBaselineId, compareCandidateId, comparePreview } = state;

  // Re-check compatibility whenever the pair changes.
  useEffect(() => {
    void runComparePreview();
  }, [compareBaselineId, compareCandidateId, runComparePreview]);

  const baseline = evaluations.find((e) => e.eval_id === compareBaselineId) ?? null;
  const candidate = evaluations.find((e) => e.eval_id === compareCandidateId) ?? null;
  const bothSelected = Boolean(compareBaselineId && compareCandidateId);
  const compatible = comparePreview?.compatible ?? false;
  const blocking = comparePreview?.checks.filter(
    (c) => !c.passed && c.severity === "error",
  ) ?? [];

  if (state.core === "offline") {
    return (
      <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <h2 className="text-sm font-bold text-mist">Compare evaluations</h2>
        <p className="mt-3 text-sm text-mist-dim">
          The Python core is offline, so comparisons are unavailable.
          Start it with <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono">harnesslab serve</code>{" "}
          and this tab lights up.
        </p>
      </section>
    );
  }

  if (evaluations.length === 0) {
    return (
      <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <h2 className="text-sm font-bold text-mist">Compare evaluations</h2>
        <p className="mt-3 text-sm leading-relaxed text-mist-dim">
          No evaluations exist yet. Run a baseline evaluation from the
          Evaluations tab, change the harness, run the same dataset
          again — then compare the two records here. A comparison never
          re-runs either harness; it only analyses what was already
          recorded.
        </p>
      </section>
    );
  }

  const selectClass =
    "mt-2 w-full rounded-xl border border-line-soft bg-ink/60 px-3 py-2.5 text-sm text-mist focus:border-aqua/50 focus:outline-none";

  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <h2 className="flex items-center gap-2 text-sm font-bold text-mist">
        <GitCompareArrows className="h-4 w-4 text-aqua" aria-hidden />
        Compare two evaluations
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-mist-dim">
        Pick a baseline (the previous harness) and a candidate (the
        modified harness). Both must have run the exact same dataset
        version in the same mode. The comparison is computed from the
        recorded evidence only — no harness is executed again.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-line-soft bg-ink/40 p-4">
          <label htmlFor="compare-baseline" className="text-xs font-bold uppercase tracking-[0.14em] text-aqua">
            Baseline — previous harness
          </label>
          <select
            id="compare-baseline"
            value={compareBaselineId ?? ""}
            onChange={(e) =>
              dispatch({
                type: "compare-selection",
                side: "baseline",
                evalId: e.target.value || null,
              })
            }
            className={selectClass}
          >
            <option value="">Select a baseline evaluation…</option>
            {evaluations.map((e) => (
              <option key={e.eval_id} value={e.eval_id}>
                {EvalOptionLabel(e)}
              </option>
            ))}
          </select>
          <IdentityCard evaluation={baseline} />
        </div>

        <div className="min-w-0 rounded-2xl border border-line-soft bg-ink/40 p-4">
          <label htmlFor="compare-candidate" className="text-xs font-bold uppercase tracking-[0.14em] text-pink">
            Candidate — modified harness
          </label>
          <select
            id="compare-candidate"
            value={compareCandidateId ?? ""}
            onChange={(e) =>
              dispatch({
                type: "compare-selection",
                side: "candidate",
                evalId: e.target.value || null,
              })
            }
            className={selectClass}
          >
            <option value="">Select a candidate evaluation…</option>
            {evaluations.map((e) => (
              <option key={e.eval_id} value={e.eval_id}>
                {EvalOptionLabel(e)}
              </option>
            ))}
          </select>
          <IdentityCard evaluation={candidate} />
        </div>
      </div>

      {bothSelected && state.previewLoading && (
        <p className="mt-4 text-sm text-mist-dim">Checking compatibility…</p>
      )}

      {bothSelected && comparePreview && (
        <div className="mt-4">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-mist-faint">
            Compatibility
          </h3>
          <ul className="mt-2 space-y-1.5">
            {comparePreview.checks.map((check) => (
              <li key={check.id} className="flex items-start gap-2 text-sm">
                {check.passed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-aqua" aria-hidden />
                ) : check.severity === "error" ? (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-pink" aria-hidden />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
                )}
                <span className={check.passed ? "text-mist-dim" : check.severity === "error" ? "text-pink" : "text-amber-300"}>
                  <span className="font-semibold">{check.label}: </span>
                  {check.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          disabled={!bothSelected || !compatible || state.creatingComparison}
          onClick={() => void createComparison()}
        >
          <GitCompareArrows className="h-4 w-4" aria-hidden />
          {state.creatingComparison ? "Creating…" : "Create comparison"}
        </Button>
        {bothSelected && !compatible && blocking.length > 0 && (
          <p className="text-sm text-pink">
            Cannot compare: {blocking[0].message}
          </p>
        )}
        {bothSelected && compatible && (
          <p className="text-sm text-aqua">
            Compatible — the comparison will be computed from the two
            recorded evaluations, nothing will be re-executed.
          </p>
        )}
      </div>
    </section>
  );
}

function SideEvidence({
  side,
  evaluationId,
  result,
}: {
  side: "Baseline" | "Candidate";
  evaluationId: string;
  result: {
    status: "passed" | "failed" | "error" | null;
    output: string | null;
    duration_ms: number | null;
    cost_usd: number | null;
    total_tokens: number | null;
    trace_id: string | null;
    failures: string[];
  };
}) {
  const tone = side === "Baseline" ? "text-aqua" : "text-pink";
  return (
    <div className="min-w-0 rounded-2xl border border-line-soft bg-ink/40 p-4">
      <h4 className={cn("text-xs font-bold uppercase tracking-[0.14em]", tone)}>{side}</h4>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge status={result.status} />
        <span className="font-mono text-xs text-mist-dim">
          {durationOrDash(result.duration_ms)} · {tokensOrDash(result.total_tokens)} ·{" "}
          {result.cost_usd === null ? "—" : formatUsd(result.cost_usd)}
        </span>
      </div>
      {result.output == null ? (
        <p className="mt-3 text-sm text-mist-dim">No output was recorded for this side.</p>
      ) : (
        <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-ink/50 px-3 py-2.5 font-mono text-xs leading-relaxed text-mist">
          {result.output}
        </pre>
      )}
      {result.failures.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {result.failures.map((failure, i) => (
            <li
              key={i}
              className="rounded-xl border border-pink/20 bg-pink/5 px-3 py-2 font-mono text-xs leading-relaxed text-pink"
            >
              {failure}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3">
        {result.trace_id ? (
          <Link
            href={`/studio/replay/evaluation/${evaluationId}/${result.trace_id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-aqua/50 bg-aqua/10 px-3.5 text-xs font-semibold text-aqua transition-colors hover:bg-aqua/20"
          >
            <History className="h-4 w-4" aria-hidden />
            Replay this side&apos;s trace
          </Link>
        ) : (
          <p className="text-xs text-mist-faint">
            No trace was recorded for this side.
          </p>
        )}
      </div>
    </div>
  );
}

function CaseComparisonInspector({ comparisonCase }: { comparisonCase: ComparisonCase }) {
  const { state } = useEvaluate();
  const comparison = state.selectedComparison;
  if (!comparison) return null;
  const baseline = {
    status: comparisonCase.baseline_status,
    output: comparisonCase.baseline_output,
    duration_ms: comparisonCase.baseline_duration_ms,
    cost_usd: comparisonCase.baseline_cost_usd,
    total_tokens: comparisonCase.baseline_total_tokens,
    trace_id: comparisonCase.baseline_trace_id,
    failures: comparisonCase.baseline_failures,
  };
  const candidate = {
    status: comparisonCase.candidate_status,
    output: comparisonCase.candidate_output,
    duration_ms: comparisonCase.candidate_duration_ms,
    cost_usd: comparisonCase.candidate_cost_usd,
    total_tokens: comparisonCase.candidate_total_tokens,
    trace_id: comparisonCase.candidate_trace_id,
    failures: comparisonCase.candidate_failures,
  };
  return (
    <section className="mt-4 rounded-2xl border border-line-soft bg-ink/40 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="font-mono text-sm font-bold text-mist">{comparisonCase.name}</h4>
        <ClassificationBadge classification={comparisonCase.classification} />
      </div>
      {comparisonCase.reason && (
        <p className="mt-2 text-sm text-amber-300">{comparisonCase.reason}</p>
      )}
      <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SideEvidence
          side="Baseline"
          evaluationId={comparison.baseline_eval_id}
          result={baseline}
        />
        <SideEvidence
          side="Candidate"
          evaluationId={comparison.candidate_eval_id}
          result={candidate}
        />
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-mist-faint">
        Each replay link opens only that side&apos;s own recorded case
        trace — the two traces are never merged.
      </p>
    </section>
  );
}

function ComparisonResults({ comparison }: { comparison: ComparisonRecord }) {
  const { dispatch } = useEvaluate();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | CaseClassification>("all");
  const [selectedCase, setSelectedCase] = useState<string | null>(null);
  const m = comparison.metrics;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return comparison.cases.filter((c) => {
      if (filter !== "all" && c.classification !== filter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.baseline_output ?? "").toLowerCase().includes(q) ||
        (c.candidate_output ?? "").toLowerCase().includes(q) ||
        (c.reason ?? "").toLowerCase().includes(q)
      );
    });
  }, [comparison.cases, query, filter]);

  const selected = comparison.cases.find((c) => c.name === selectedCase) ?? null;
  const passRate = (rate: number | null): string =>
    rate === null ? "—" : `${(rate * 100).toFixed(0)}%`;

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={comparison.complete ? "aqua" : "neutral"}>
            {comparison.complete ? "complete evidence" : "partial evidence"}
          </Badge>
          <Badge tone={comparison.mode === "live" ? "aqua" : "neutral"}>
            {comparison.mode}
          </Badge>
          <h2 className="text-sm font-bold text-mist">
            {comparison.baseline.harness_name} → {comparison.candidate.harness_name}
          </h2>
          <span className="ml-auto text-xs text-mist-faint">
            {new Date(comparison.created_at).toLocaleString()}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-line-soft bg-ink/40 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-aqua">Baseline</p>
            <p className="mt-1 font-mono text-sm text-mist">{comparison.baseline.harness_name}</p>
            <p className="mt-1 text-xs text-mist-dim">
              {comparison.baseline_eval_id.slice(0, 8)} · spec{" "}
              <span className="font-mono" title={comparison.baseline.spec_hash}>
                {shortHash(comparison.baseline.spec_hash)}
              </span>{" "}
              · exporter v{comparison.baseline.exporter_version} ·{" "}
              {comparison.baseline.status} · {comparison.baseline_model}
            </p>
          </div>
          <div className="rounded-2xl border border-line-soft bg-ink/40 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-pink">Candidate</p>
            <p className="mt-1 font-mono text-sm text-mist">{comparison.candidate.harness_name}</p>
            <p className="mt-1 text-xs text-mist-dim">
              {comparison.candidate_eval_id.slice(0, 8)} · spec{" "}
              <span className="font-mono" title={comparison.candidate.spec_hash}>
                {shortHash(comparison.candidate.spec_hash)}
              </span>{" "}
              · exporter v{comparison.candidate.exporter_version} ·{" "}
              {comparison.candidate.status} · {comparison.candidate_model}
            </p>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
          <dt className="text-mist-faint">Dataset</dt>
          <dd className="font-mono text-mist-dim">
            {comparison.dataset_name} v{comparison.dataset_version} ·{" "}
            {shortHash(comparison.dataset_fingerprint)}
          </dd>
          <dt className="text-mist-faint">Mode</dt>
          <dd className="text-mist-dim">{comparison.mode}</dd>
          <dt className="text-mist-faint">Comparison</dt>
          <dd className="font-mono text-mist-dim">{comparison.comparison_id.slice(0, 12)}</dd>
          <dt className="text-mist-faint">Schema</dt>
          <dd className="font-mono text-mist-dim">v{comparison.schema_version}</dd>
        </dl>

        {comparison.warnings.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-300/30 bg-amber-300/5 px-3.5 py-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
              Evidence warnings
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-amber-300/90">
              {comparison.warnings.map((warning, i) => (
                <li key={i}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
          <MetricCard
            label="Outcome"
            value={`${m.improved} ↑ · ${m.regressed} ↓`}
            sub={`${m.unchanged} unchanged · ${m.incomparable} incomparable · ${m.comparable} comparable of ${m.total_cases} cases`}
          />
          <MetricCard
            label="Pass rate"
            value={passRate(m.candidate_pass_rate)}
            sub={
              m.baseline_pass_rate === null || m.candidate_pass_rate === null
                ? "No comparable pass/fail outcomes"
                : `Baseline ${passRate(m.baseline_pass_rate)} · Δ ${
                    m.pass_rate_delta_pp === null
                      ? "—"
                      : `${m.pass_rate_delta_pp > 0 ? "+" : ""}${m.pass_rate_delta_pp} pp`
                  } · n=${m.comparable}`
            }
          />
          <MetricCard
            label="Cost delta"
            value={deltaText(m.cost_delta_usd, formatUsd)}
            sub={
              m.baseline_cost_usd === null || m.candidate_cost_usd === null
                ? "No paired cost evidence"
                : `${formatUsd(m.baseline_cost_usd)} → ${formatUsd(m.candidate_cost_usd)} · ${
                    m.cost_delta_pct === null
                      ? "no % (baseline $0)"
                      : `${m.cost_delta_pct > 0 ? "+" : ""}${m.cost_delta_pct}%`
                  } · ${m.cost_pairs} pairs${
                    m.cost_estimated ? " · estimated" : ""
                  }`
            }
          />
          <MetricCard
            label="Latency delta"
            value={deltaText(m.latency_delta_ms, (n) => formatMs(Math.round(n)))}
            sub={
              m.baseline_median_duration_ms === null ||
              m.candidate_median_duration_ms === null
                ? "No paired duration evidence"
                : `Median ${formatMs(Math.round(m.baseline_median_duration_ms))} → ${formatMs(
                    Math.round(m.candidate_median_duration_ms),
                  )} · ${m.latency_pairs} pairs`
            }
          />
          <MetricCard
            label="Tokens"
            value={
              m.candidate_total_tokens === null
                ? "Unavailable"
                : formatTokens(m.candidate_total_tokens)
            }
            sub={
              m.baseline_total_tokens === null || m.candidate_total_tokens === null
                ? "No paired token evidence — never derived from text length"
                : `Baseline ${formatTokens(m.baseline_total_tokens)} · ${m.token_pairs} pairs`
            }
          />
        </div>

        <div className="mt-4 rounded-xl border border-line-soft bg-ink/40 px-3.5 py-2.5">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-mist-faint">
            <Scale className="h-3.5 w-3.5" aria-hidden />
            How to read this
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-mist-dim">
            {comparison.notes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="min-w-0 rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
            Per-case comparison ({filtered.length} of {comparison.cases.length})
          </h3>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cases, outputs, reasons…"
            aria-label="Search case comparisons"
            className="min-w-[200px] flex-1 rounded-xl border border-line-soft bg-ink/60 px-3 py-2 text-sm text-mist placeholder:text-mist-faint focus:border-aqua/50 focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by classification">
            {(["all", "improved", "regressed", "unchanged", "incomparable"] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold capitalize",
                  filter === f
                    ? "border-aqua/50 bg-aqua/10 text-aqua"
                    : "border-line-soft text-mist-dim hover:text-mist",
                )}
              >
                {f === "all" ? "All" : CLASSIFICATION_LABELS[f]}
              </button>
            ))}
          </div>
        </div>

        {comparison.cases.length === 0 ? (
          <p className="mt-4 text-sm text-mist-dim">This comparison has no cases.</p>
        ) : filtered.length === 0 ? (
          <p className="mt-4 text-sm text-mist-dim">No cases match that search or filter.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-line-soft text-xs uppercase tracking-[0.12em] text-mist-faint">
                  <th scope="col" className="py-2 pr-3 font-semibold">Case</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Classification</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Baseline</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Candidate</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">Cost Δ</th>
                  <th scope="col" className="py-2 text-right font-semibold">Duration Δ</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const selected = selectedCase === c.name;
                  const costDelta =
                    c.baseline_cost_usd !== null && c.candidate_cost_usd !== null
                      ? c.candidate_cost_usd - c.baseline_cost_usd
                      : null;
                  const durationDelta =
                    c.baseline_duration_ms !== null && c.candidate_duration_ms !== null
                      ? c.candidate_duration_ms - c.baseline_duration_ms
                      : null;
                  return (
                    <tr
                      key={c.name}
                      className={cn(
                        "cursor-pointer border-b border-line-soft/50 transition-colors hover:bg-white/[0.03]",
                        selected && "bg-aqua/[0.06]",
                      )}
                      onClick={() => setSelectedCase(selected ? null : c.name)}
                    >
                      <td className="py-2.5 pr-3">
                        <span className="font-mono text-[13px] text-mist">{c.name}</span>
                        {c.reason && (
                          <span className="mt-0.5 block max-w-[320px] truncate text-xs text-amber-300">
                            {c.reason}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <ClassificationBadge classification={c.classification} />
                      </td>
                      <td className="py-2.5 pr-3">
                        <StatusBadge status={c.baseline_status} />
                      </td>
                      <td className="py-2.5 pr-3">
                        <StatusBadge status={c.candidate_status} />
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono text-xs text-mist-dim">
                        {costDelta === null ? "—" : deltaText(costDelta, formatUsd)}
                      </td>
                      <td className="py-2.5 text-right font-mono text-xs text-mist-dim">
                        {durationDelta === null ? "—" : deltaText(durationDelta, formatMs)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {selected && <CaseComparisonInspector comparisonCase={selected} />}
      </section>

      <div>
        <Button
          variant="ghost"
          onClick={() => dispatch({ type: "selected-comparison", comparison: null })}
        >
          ← Compare different evaluations
        </Button>
      </div>
    </div>
  );
}

function ComparisonHistory() {
  const { state, selectComparison } = useEvaluate();
  const comparisons = state.comparisons;
  if (comparisons.length === 0) {
    return (
      <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
          Comparison history
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-mist-dim">
          No comparisons yet. Create one above — it is stored
          immutably and will still be here after a reload or a server
          restart.
        </p>
      </section>
    );
  }
  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
        Comparison history ({comparisons.length})
      </h3>
      <ul className="mt-3 divide-y divide-line-soft/50">
        {comparisons.map((c) => {
          const selected = state.selectedComparisonId === c.comparison_id;
          return (
            <li key={c.comparison_id}>
              <button
                type="button"
                onClick={() => void selectComparison(c.comparison_id)}
                className={cn(
                  "flex w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-white/[0.03]",
                  selected && "bg-aqua/[0.06]",
                )}
              >
                <span className="font-mono text-sm text-mist">
                  {c.baseline.harness_name} → {c.candidate.harness_name}
                </span>
                <Badge tone={c.complete ? "aqua" : "neutral"}>
                  {c.complete ? "complete" : "partial"}
                </Badge>
                <Badge tone="neutral">{c.mode}</Badge>
                <span className="text-xs text-mist-dim">
                  {c.dataset_name} v{c.dataset_version} · {c.metrics.improved} improved ·{" "}
                  {c.metrics.regressed} regressed · {c.metrics.unchanged} unchanged ·{" "}
                  {c.metrics.incomparable} incomparable
                </span>
                <span className="ml-auto text-xs text-mist-faint">
                  {new Date(c.created_at).toLocaleString()}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Comparison() {
  const { state } = useEvaluate();
  return (
    <div className="flex flex-col gap-5">
      {state.selectedComparison ? (
        <ComparisonResults comparison={state.selectedComparison} />
      ) : (
        <CompareSetup />
      )}
      <ComparisonHistory />
    </div>
  );
}
