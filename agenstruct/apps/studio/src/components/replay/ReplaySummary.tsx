/**
 * Replay execution summary (Milestone 5B-1, PRD §5.19).
 *
 * Counts and measurements from the recorded events only. A metric
 * the runtime never produced is labelled "Unavailable" — never zero,
 * never estimated silently. Cost is the runtime's estimate from
 * reported usage and list prices, not a billed amount.
 */
"use client";

import type { ReplaySummary } from "@/lib/replay/types";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2 text-xs">
      <span className="text-mist-faint">{label}</span>
      <span className="text-right font-mono text-mist">{value}</span>
    </div>
  );
}

export function ReplaySummaryPanel({
  summary,
  finalStatus,
}: {
  summary: ReplaySummary;
  finalStatus: string;
}) {
  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
        Execution summary — recorded evidence
      </h2>
      <div className="mt-4 space-y-1.5">
        <Row label="Total events" value={String(summary.totalEvents)} />
        <Row
          label="Recorded duration"
          value={summary.durationMs === null ? "Unavailable" : `${summary.durationMs} ms`}
        />
        <Row label="Model calls" value={String(summary.modelCalls)} />
        <Row label="Tool checks" value={String(summary.toolCalls)} />
        <Row label="Retries (error events)" value={String(summary.retries)} />
        <Row label="Blocked operations" value={String(summary.blocked)} />
        <Row
          label="Input tokens"
          value={summary.promptTokens === null ? "Unavailable" : summary.promptTokens.toLocaleString()}
        />
        <Row
          label="Output tokens"
          value={summary.completionTokens === null ? "Unavailable" : summary.completionTokens.toLocaleString()}
        />
        <Row
          label="Total tokens"
          value={summary.totalTokens === null ? "Unavailable" : summary.totalTokens.toLocaleString()}
        />
        <Row
          label="Estimated cost"
          value={summary.costUsd === null ? "Unavailable" : `$${summary.costUsd.toFixed(4)}`}
        />
        <Row label="Final status" value={finalStatus} />
        {summary.mock && <Row label="Mode" value="Mock (canned answers)" />}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-mist-faint">
        Token counts come only from recorded `model_response` events —
        mock and blocked runs made no model call, so tokens are
        unavailable for them. Cost is an estimate, never a bill.
      </p>
    </section>
  );
}
