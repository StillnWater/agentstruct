"use client";

import { useParams } from "next/navigation";
import { ReplayShell } from "@/components/replay/ReplayShell";

/**
 * /studio/replay/run/[runId] — deterministic replay of one stored
 * run trace (Milestone 5B-1, PRD §5.19). Read-only: the payload comes
 * from the core's replay endpoint, which only reads the stored file.
 */
export default function ReplayRunPage() {
  const params = useParams<{ runId: string }>();
  return <ReplayShell source={{ kind: "run", runId: params.runId }} />;
}
