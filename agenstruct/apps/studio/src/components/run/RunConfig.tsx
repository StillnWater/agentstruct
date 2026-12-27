/**
 * Run Studio — execution configuration (Milestone 4).
 *
 * BuiltHarnessCard: the exact build that will execute (never a draft).
 * ProviderStatusCard: which providers the core can reach (booleans
 * only — key values never reach this UI). RunConfig: mode selection,
 * task prompt, live-run cost acknowledgement, and the run buttons.
 * A run is refused — with the reason — when there is no build, the
 * build is outdated, the core is offline, or a live run lacks its
 * provider key (the server re-checks all of this too).
 */
"use client";

import Link from "next/link";
import { AlertTriangle, FlaskConical, Package, Play, Square, Zap } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useRun } from "@/lib/run/store";
import { providerForModel, type RunMode } from "@/lib/run/types";

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function BuiltHarnessCard() {
  const { state } = useRun();
  const build = state.build;
  if (!state.buildLoaded) {
    return (
      <Panel title="Built harness">
        <p className="text-sm text-mist-dim">Checking for a build…</p>
      </Panel>
    );
  }
  if (!build) {
    return (
      <Panel title="Built harness">
        <p className="text-sm leading-relaxed text-mist-dim">
          No successful build yet. The Run Studio executes a <em>built</em>{" "}
          package, never a draft — build the harness first.
        </p>
        <Button href="/studio/build" variant="secondary" className="mt-4 w-full">
          Open Build Studio
        </Button>
      </Panel>
    );
  }
  const spec = build.builtSpec;
  const model = typeof spec.model === "string" ? spec.model : "—";
  const evals = Array.isArray(spec.evals) ? spec.evals.length : 0;
  return (
    <Panel title="Built harness">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-aqua/30 bg-aqua/10">
          <Package className="h-5 w-5 text-aqua" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold text-mist">
            {build.manifest.package}
          </p>
          <p className="mt-0.5 text-xs text-mist-dim">
            {typeof spec.name === "string" ? spec.name : "harness"} · model{" "}
            <code className="font-mono text-mist">{model}</code>
          </p>
        </div>
      </div>
      <dl className="mt-4 space-y-2 text-xs">
        <div className="flex justify-between gap-2">
          <dt className="text-mist-faint">Spec fingerprint</dt>
          <dd className="font-mono text-mist">{build.manifest.spec_hash.slice(0, 12)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-mist-faint">Exporter</dt>
          <dd className="font-mono text-mist">v{build.manifest.exporter_version}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-mist-faint">Built</dt>
          <dd className="text-mist">
            {new Date(build.manifest.built_at).toLocaleString()}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-mist-faint">Files</dt>
          <dd className="text-mist">
            {build.manifest.file_count} · {(build.manifest.total_bytes / 1024).toFixed(1)} KB
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-mist-faint">Eval cases</dt>
          <dd className="text-mist">{evals}</dd>
        </div>
      </dl>
      {state.buildOutdated ? (
        <div className="mt-4 rounded-2xl border border-pink/30 bg-pink/10 px-3 py-2.5 text-xs leading-relaxed text-pink">
          <strong>Build outdated.</strong> The draft changed since this
          build — this package no longer matches the canvas. Rebuild
          before running.
          <Link href="/studio/build" className="mt-1 block font-semibold underline underline-offset-2">
            Rebuild in the Build Studio →
          </Link>
        </div>
      ) : (
        <p className="mt-4 rounded-2xl border border-aqua/20 bg-aqua/5 px-3 py-2.5 text-xs leading-relaxed text-aqua">
          Current — this exact build will execute. The server recomputes
          the fingerprint before starting.
        </p>
      )}
    </Panel>
  );
}

export function ProviderStatusCard() {
  const { state } = useRun();
  const providers = state.providers;
  const model =
    state.build && typeof state.build.builtSpec.model === "string"
      ? (state.build.builtSpec.model as string)
      : null;
  const needed = model ? providerForModel(model) : null;
  return (
    <Panel title="Providers">
      {!providers ? (
        <p className="text-sm text-mist-dim">
          {state.core === "online"
            ? "Loading provider status…"
            : "Start the Python core to check provider configuration."}
        </p>
      ) : (
        <ul className="space-y-2.5">
          {Object.entries(providers)
            .filter(([key]) => key !== "unknown")
            .map(([key, info]) => (
              <li key={key} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-mist">
                  {info.label}
                  {needed === key && (
                    <span className="ml-2 rounded-full bg-aqua/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-aqua">
                      needed
                    </span>
                  )}
                </span>
                <span
                  className={
                    info.configured ? "text-xs font-semibold text-aqua" : "text-xs text-mist-faint"
                  }
                >
                  {info.configured ? "● configured" : "○ not configured"}
                </span>
              </li>
            ))}
        </ul>
      )}
      {model && needed && providers && !providers[needed]?.configured && (
        <p className="mt-3 text-xs leading-relaxed text-mist-dim">
          Live runs of <code className="font-mono text-mist">{model}</code>{" "}
          need{" "}
          <code className="font-mono text-mist">
            {providers[needed]?.env_vars[0] ?? "a provider key"}
          </code>{" "}
          in the core service&apos;s environment. Set it, restart{" "}
          <code className="font-mono">harnesslab serve</code>, and this
          panel updates. The key itself is never shown here.
        </p>
      )}
    </Panel>
  );
}

const MODES: Array<{
  id: RunMode;
  label: string;
  hint: string;
  icon: typeof FlaskConical;
}> = [
  {
    id: "mock",
    label: "Mock run",
    hint: "Real gates, canned answer — $0, no key",
    icon: FlaskConical,
  },
  {
    id: "live",
    label: "Live run",
    hint: "Real provider call — costs credits",
    icon: Zap,
  },
  {
    id: "dry-run-eval",
    label: "Dry-run evaluation",
    hint: "Eval gates only — no model call",
    icon: Play,
  },
];

export function RunConfig() {
  const { state, dispatch, startRun, cancelActiveRun } = useRun();
  const active = state.activeRun;
  const running =
    active && (active.status === "queued" || active.status === "running");
  const canRun =
    state.core === "online" && !!state.build && !state.buildOutdated && !running && !state.starting;
  const evalCount =
    state.build && Array.isArray(state.build.builtSpec.evals)
      ? (state.build.builtSpec.evals as unknown[]).length
      : 0;
  const model =
    state.build && typeof state.build.builtSpec.model === "string"
      ? (state.build.builtSpec.model as string)
      : null;
  const liveProviderConfigured =
    !model ||
    !state.providers ||
    state.providers[providerForModel(model)]?.configured === true;

  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
          Configure execution
        </h2>
        {state.build?.builtSpec && (
          <Badge tone="neutral">
            {typeof state.build.builtSpec.name === "string"
              ? (state.build.builtSpec.name as string)
              : "harness"}
            {model ? ` · ${model}` : ""}
          </Badge>
        )}
      </div>

      {/* Mode selection */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label="Execution mode">
        {MODES.map(({ id, label, hint, icon: Icon }) => {
          const disabled =
            id === "dry-run-eval" && evalCount === 0;
          const selected = state.mode === id;
          return (
            <button
              key={id}
              type="button"
              disabled={disabled}
              onClick={() => dispatch({ type: "mode", mode: id })}
              aria-pressed={selected}
              className={[
                "rounded-2xl border p-3.5 text-left transition-all",
                selected
                  ? "border-aqua/60 bg-aqua/10 shadow-[0_0_30px_rgba(116,255,237,0.12)]"
                  : "border-line bg-white/[0.02] hover:border-aqua/30",
                disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
              ].join(" ")}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-mist">
                <Icon className="h-4 w-4 text-aqua" aria-hidden />
                {label}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-mist-dim">
                {hint}
                {disabled ? " — no eval cases in this build" : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* Task prompt */}
      {state.mode !== "dry-run-eval" && (
        <div className="mt-4">
          <label htmlFor="run-prompt" className="text-xs font-semibold text-mist-dim">
            Task / prompt
          </label>
          <textarea
            id="run-prompt"
            value={state.prompt}
            onChange={(e) => dispatch({ type: "prompt", value: e.target.value })}
            rows={3}
            placeholder="Where is order #4821?"
            className="mt-1.5 w-full resize-y rounded-2xl border border-line bg-ink/60 px-3.5 py-3 text-sm text-mist placeholder:text-mist-faint focus:border-aqua/60 focus:outline-none"
          />
        </div>
      )}
      {state.mode === "dry-run-eval" && (
        <p className="mt-4 rounded-2xl border border-line bg-ink/40 px-3.5 py-3 text-xs leading-relaxed text-mist-dim">
          Runs the build&apos;s {evalCount} eval case{evalCount === 1 ? "" : "s"} in
          dry-run mode: cost estimates and budget gates only, no model
          calls, no provider key needed. Results are the real eval
          command&apos;s output.
        </p>
      )}

      {/* Live-run cost acknowledgement */}
      {state.mode === "live" && (
        <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-2xl border border-amber-300/30 bg-amber-300/5 px-3.5 py-3 text-xs leading-relaxed text-amber-200">
          <input
            type="checkbox"
            checked={state.liveAck}
            onChange={(e) => dispatch({ type: "live-ack", value: e.target.checked })}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#fbbf24]"
          />
          <span>
            <AlertTriangle className="mr-1 inline h-3.5 w-3.5" aria-hidden />
            I understand this live run calls a real provider and may
            consume API credits. It needs network access and the
            provider key configured on the core service.
          </span>
        </label>
      )}
      {state.mode === "live" && model && state.providers && !liveProviderConfigured && (
        <p className="mt-3 text-xs leading-relaxed text-pink">
          Provider not configured for <code className="font-mono">{model}</code> — set{" "}
          <code className="font-mono">
            {state.providers[providerForModel(model)]?.env_vars[0]}
          </code>{" "}
          on the core service and restart it. The run will be refused
          until then.
        </p>
      )}

      {/* Run controls */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {running ? (
          <Button variant="secondary" onClick={() => void cancelActiveRun()}>
            <Square className="h-4 w-4" aria-hidden />
            Cancel run
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            onClick={() => void startRun()}
            disabled={
              !canRun ||
              (state.mode === "live" && !state.liveAck) ||
              (state.mode !== "dry-run-eval" && state.prompt.trim() === "")
            }
          >
            <Play className="h-4 w-4" aria-hidden />
            {state.mode === "mock"
              ? "Mock run"
              : state.mode === "live"
                ? "Live run"
                : "Run dry-run evaluation"}
          </Button>
        )}
        <label className="ml-auto flex items-center gap-2 text-xs text-mist-dim">
          Timeout
          <select
            value={state.timeoutS}
            onChange={(e) => dispatch({ type: "timeout", value: Number(e.target.value) })}
            className="rounded-full border border-line bg-ink/60 px-2.5 py-1.5 text-xs text-mist focus:border-aqua/60 focus:outline-none"
            aria-label="Execution timeout"
          >
            {[30, 60, 120, 300].map((s) => (
              <option key={s} value={s}>
                {s}s
              </option>
            ))}
          </select>
        </label>
      </div>
      {!canRun && !running && (
        <p className="mt-3 text-xs text-mist-faint">
          {state.core !== "online"
            ? "Run is disabled — the Python core is offline."
            : !state.build
              ? "Run is disabled — no successful build yet."
              : state.buildOutdated
                ? "Run is disabled — the build is outdated. Rebuild first."
                : ""}
        </p>
      )}
    </section>
  );
}
