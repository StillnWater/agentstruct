"use client";

import { EvaluateShell } from "@/components/evaluate/EvaluateShell";

/**
 * /studio/evaluate — Evaluation Studio (Milestone 5A, PRD §5.18, F17).
 * Evaluate a built harness against a reusable dataset and inspect
 * per-case results. See AGENTS.md and
 * docs/IMPLEMENTATION_STATUS.md for the architecture decisions.
 */
export default function EvaluateStudioPage() {
  return <EvaluateShell />;
}
