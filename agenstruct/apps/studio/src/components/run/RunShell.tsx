/**
 * Run Studio shell (Milestone 4) — top bar + workspace layout.
 *
 * Layout (PRD §6.3): top bar (brand, title, selected harness + build
 * hash, runtime connection), left column (built harness + providers +
 * history), center (config + timeline + logs), right column (event
 * inspector + resources), bottom (trace viewer). On narrow screens the
 * columns stack in that order — no overlapping drawers.
 */
"use client";

import Link from "next/link";
import { Play, FlaskConical, Zap, ArrowLeft } from "lucide-react";
import { BrandIcon } from "@/components/landing/BrandIcon";
import { Badge } from "@/components/ui/Badge";
import { RunProvider, useRun } from "@/lib/run/store";
import { BuiltHarnessCard, ProviderStatusCard, RunConfig } from "./RunConfig";
import { RunHistory } from "./RunHistory";
import { RunTimeline } from "./RunTimeline";
import { EventInspector, TraceViewer } from "./TraceExplorer";

function statusTone(status: string): "aqua" | "pink" | "neutral" {
  if (status === "completed") return "aqua";
  if (status === "failed" || status === "timed_out") return "pink";
  return "neutral";
}

function RunTopBar() {
  const { state } = useRun();
  const build = state.build;
  return (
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
          <Play className="h-4 w-4 text-aqua" aria-hidden />
          Run Studio
        </span>
        <div className="ml-auto flex items-center gap-2">
          {build ? (
            <Badge tone={state.buildOutdated ? "pink" : "aqua"} className="hidden sm:inline-flex">
              {build.manifest.package} · {build.manifest.spec_hash.slice(0, 8)}
              {state.buildOutdated ? " · outdated" : ""}
            </Badge>
          ) : (
            <Badge tone="neutral" className="hidden sm:inline-flex">No build yet</Badge>
          )}
          <Badge tone={state.core === "online" ? "aqua" : state.core === "offline" ? "pink" : "neutral"}>
            <span
              className={
                state.core === "online"
                  ? "h-1.5 w-1.5 rounded-full bg-aqua"
                  : state.core === "offline"
                    ? "h-1.5 w-1.5 rounded-full bg-pink"
                    : "h-1.5 w-1.5 rounded-full bg-mist-faint"
              }
            />
            {state.core === "online"
              ? "Core online"
              : state.core === "offline"
                ? "Core offline"
                : "Checking core…"}
          </Badge>
          <Link
            href="/studio/build"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white/5 px-3.5 text-xs font-semibold text-mist-dim transition-colors hover:border-aqua/40 hover:text-mist"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Build Studio
          </Link>
          <Link
            href="/studio/evaluate"
            className="hidden h-9 items-center gap-1.5 rounded-full border border-line bg-white/5 px-3.5 text-xs font-semibold text-mist-dim transition-colors hover:border-aqua/40 hover:text-mist md:inline-flex"
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden />
            Evaluate
          </Link>
        </div>
      </div>
      {state.core === "offline" && (
        <div className="border-t border-line bg-pink/5 px-4 py-2 text-center text-xs text-pink lg:px-6">
          Python core is offline — runs, validation and provider checks are
          unavailable. Start it with{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono">harnesslab serve</code>{" "}
          in <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono">~/workspace/proactivity/harnesslab</code>,
          then this page lights up without a reload.
        </div>
      )}
    </header>
  );
}

function NoticeBar() {
  const { state } = useRun();
  if (!state.notice) return null;
  return (
    <div
      role="status"
      className={
        state.notice.kind === "error"
          ? "rounded-2xl border border-pink/30 bg-pink/10 px-4 py-3 text-sm text-pink"
          : "rounded-2xl border border-aqua/30 bg-aqua/10 px-4 py-3 text-sm text-aqua"
      }
    >
      {state.notice.text}
    </div>
  );
}

function RunWorkspace() {
  const { state } = useRun();
  const active = state.activeRun;
  return (
    <div className="page-backdrop min-h-screen">
      <RunTopBar />
      <main className="mx-auto max-w-[1600px] px-4 py-5 lg:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-mist">
              Run the harness you built.
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-mist-dim">
              Executes the exact built package — never a draft — in a
              separate Python process, and keeps the JSONL trace as
              evidence. Subprocess execution is not a hardened sandbox;
              the package runs with your user&apos;s filesystem and
              network access.
            </p>
          </div>
          {active && (
            <Badge tone={statusTone(active.status)}>
              {active.mode} · {active.status}
            </Badge>
          )}
        </div>

        <NoticeBar />

        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[300px_minmax(0,1fr)_340px]">
          {/* Left: built harness + providers + history */}
          <div className="flex min-w-0 flex-col gap-5">
            <BuiltHarnessCard />
            <ProviderStatusCard />
            <RunHistory />
          </div>

          {/* Center: execution config + live timeline + logs */}
          <div className="flex min-w-0 flex-col gap-5">
            <RunConfig />
            <RunTimeline />
          </div>

          {/* Right: event inspector + resources */}
          <div className="flex min-w-0 flex-col gap-5">
            <EventInspector />
          </div>
        </div>

        {/* Bottom: trace viewer */}
        <div className="mt-5">
          <TraceViewer />
        </div>

        <p className="mt-6 flex items-center gap-2 text-xs text-mist-faint">
          <FlaskConical className="h-3.5 w-3.5" aria-hidden />
          Mock runs execute the real gates with a canned answer ($0, no
          key) and are always labelled mock. Live runs call the provider
          through LiteLLM with keys from the core service&apos;s
          environment — never from the browser.
          <Zap className="ml-2 h-3.5 w-3.5 text-aqua" aria-hidden />
          Traces live in <code className="font-mono">~/.agenstruct/traces/</code>.
        </p>
      </main>
    </div>
  );
}

export function RunShell() {
  return (
    <RunProvider>
      <RunWorkspace />
    </RunProvider>
  );
}
