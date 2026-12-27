"use client";

import { useParams } from "next/navigation";
import { ReplayShell } from "@/components/replay/ReplayShell";

/**
 * /studio/replay/evaluation/[evalId]/[traceId] — deterministic replay
 * of one evaluation case's stored trace (Milestone 5B-1, PRD §5.19).
 * A case trace is one case's execution, never the whole evaluation
 * merged into an artificial run. Read-only: no provider calls.
 */
export default function ReplayEvaluationPage() {
  const params = useParams<{ evalId: string; traceId: string }>();
  return (
    <ReplayShell
      source={{ kind: "evaluation", evalId: params.evalId, traceId: params.traceId }}
    />
  );
}
