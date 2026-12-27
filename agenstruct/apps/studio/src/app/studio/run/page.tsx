"use client";

import { RunShell } from "@/components/run/RunShell";

/**
 * /studio/run — Run Studio (Milestone 4, PRD §5.15–§5.17).
 * Execute the exact built harness, observe real runtime events, and
 * inspect the JSONL trace. See AGENTS.md and
 * docs/IMPLEMENTATION_STATUS.md for the architecture decisions.
 */
export default function RunStudioPage() {
  return <RunShell />;
}
