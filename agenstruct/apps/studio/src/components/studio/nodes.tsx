/**
 * Custom React Flow nodes for the Build Studio (Milestone 2).
 *
 * Two node types, both custom — no React Flow default nodes:
 * - HubNode: the harness itself (name + model + eval cases). Every
 *   primitive connects to it, because primitives are fields of one
 *   HarnessSpec, not steps in a workflow.
 * - PrimitiveNode: one harness primitive (Context Budget, Memory,
 *   Guardrails, Cost Budget, Recovery) with its live config summary
 *   and validation status.
 */
"use client";

import {
  BadgeCheck,
  Brain,
  Database,
  Gauge,
  RefreshCw,
  ShieldCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { cn } from "@/lib/utils";
import { nodeIssues, useStudio } from "@/lib/studio/store";
import type { ComponentEntry, PrimitiveId } from "@/lib/studio/types";

export const ICONS: Record<string, LucideIcon> = {
  Brain,
  Database,
  ShieldCheck,
  Gauge,
  RefreshCw,
  BadgeCheck,
};

export function iconFor(name: string): LucideIcon {
  return ICONS[name] ?? Brain;
}

/** Two-line human summary of a primitive's current config. */
export function summarize(id: PrimitiveId, config: Record<string, unknown>): string[] {
  const n = (v: unknown) => (typeof v === "number" ? String(v) : "?");
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  switch (id) {
    case "context":
      return [
        `max ${n(config.max_tokens)} tokens · compact at ${n(config.compact_at)}`,
        `never drop: ${list(config.never_drop).join(", ") || "—"}`,
      ];
    case "memory":
      return [
        `store: ${String(config.store ?? "?")} · persist ${list(config.persist).length} key(s)`,
        `forget after ${n(config.forget_after_days)} days`,
      ];
    case "guardrails":
      return [
        `allow ${list(config.allowed_tools).length} · approve ${list(config.needs_approval).length} · block ${list(config.blocked).length}`,
        list(config.blocked).length > 0
          ? `blocked: ${list(config.blocked).join(", ")}`
          : "no tools blocked",
      ];
    case "cost":
      return [
        `cap $${n(config.max_usd_per_run)} / run · $${n(config.max_usd_per_user_per_day)} / day`,
        `on cap: ${String(config.on_cap ?? "?")}`,
      ];
    case "recovery":
      return [
        `retries: ${n(config.max_retries)} · stop on loop ${n(config.stop_on_loop)}`,
        config.fallback_model
          ? `fallback: ${String(config.fallback_model)}`
          : "no fallback model",
      ];
    case "verification": {
      const checks =
        list(config.must_contain).length +
        list(config.must_not_contain).length +
        list(config.json_required_keys).length +
        (config.require_json ? 1 : 0);
      return [
        config.enabled ? `${checks} check(s) · on failure: ${String(config.on_failure ?? "stop")}` : "disabled — no gate applied",
        list(config.must_contain).length > 0
          ? `must contain: ${list(config.must_contain).join(", ")}`
          : "no required content",
      ];
    }
  }
}

function StatusLine({ nodeId }: { nodeId: string }) {
  const { state } = useStudio();
  if (!state.validation) {
    return <span className="text-mist-faint">Not validated yet</span>;
  }
  const { errors, warnings } = nodeIssues(state, nodeId);
  if (errors.length > 0) {
    return (
      <span className="font-semibold text-pink">
        {errors.length} error{errors.length > 1 ? "s" : ""}
        {warnings.length > 0 ? ` · ${warnings.length} warning${warnings.length > 1 ? "s" : ""}` : ""}
      </span>
    );
  }
  if (warnings.length > 0) {
    return (
      <span className="font-semibold text-amber-300">
        Valid · {warnings.length} warning{warnings.length > 1 ? "s" : ""}
      </span>
    );
  }
  return <span className="font-semibold text-aqua">Valid</span>;
}

export type PrimitiveNodeData = {
  component: ComponentEntry;
  side: "left" | "right";
  [key: string]: unknown;
};

export function PrimitiveNode({ data, selected }: NodeProps) {
  const { component, side } = data as unknown as PrimitiveNodeData;
  const { state, removeComponent, dispatch } = useStudio();
  const Icon = iconFor(component.icon);
  const config = (state.spec[component.field as keyof typeof state.spec] ?? {}) as Record<
    string,
    unknown
  >;
  const { errors } = nodeIssues(state, component.id);
  const summary = summarize(component.id as PrimitiveId, config);

  return (
    <div
      className={cn(
        "w-[250px] rounded-2xl border bg-panel/95 p-3 shadow-[0_18px_50px_rgba(2,6,23,0.55)] backdrop-blur-sm transition-colors",
        selected
          ? "border-aqua/80 shadow-[0_0_40px_rgba(116,255,237,0.18)]"
          : errors.length > 0
            ? "border-pink/60"
            : "border-line-soft hover:border-aqua/40",
      )}
    >
      <Handle
        type="source"
        position={side === "left" ? Position.Left : Position.Right}
        className="!h-3 !w-3 !border-2 !border-ink !bg-aqua"
        aria-label="Connect to harness"
      />
      <div className="flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-aqua/30 bg-aqua/10 text-aqua">
          <Icon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-mist">{component.name}</p>
          <p className="text-[11px] leading-tight text-mist-faint">{component.category}</p>
        </div>
        {selected && (
          <button
            type="button"
            aria-label={`Remove ${component.name}`}
            title={`Remove ${component.name} from the harness`}
            onClick={(e) => {
              e.stopPropagation();
              removeComponent(component.id as PrimitiveId);
            }}
            className="rounded-md p-1 text-mist-dim hover:bg-pink/10 hover:text-pink"
          >
            <X size={14} />
          </button>
        )}
      </div>
      <p className="mt-2 text-xs leading-snug text-mist-dim">{component.short}</p>
      <div className="mt-2 space-y-0.5 border-t border-line-soft pt-2 font-mono text-[11px] leading-relaxed text-mist-dim">
        {summary.map((line) => (
          <p key={line} className="truncate" title={line}>
            {line}
          </p>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-line-soft pt-2 text-[11px]">
        <StatusLine nodeId={component.id} />
        <button
          type="button"
          onClick={() => dispatch({ type: "select", id: component.id })}
          className="font-medium text-aqua hover:underline"
        >
          Configure
        </button>
      </div>
    </div>
  );
}

export function HubNode({ selected }: NodeProps) {
  const { state, dispatch } = useStudio();
  const { errors, warnings } = nodeIssues(state, "hub");
  return (
    <div
      className={cn(
        "w-[300px] rounded-3xl border bg-abyss/95 p-4 text-center shadow-[0_0_60px_rgba(116,255,237,0.22),0_0_140px_rgba(116,255,237,0.1)] backdrop-blur-sm transition-colors",
        selected ? "border-aqua/80" : "border-aqua/40",
      )}
    >
      <Handle type="target" id="hub-top" position={Position.Top} className="!h-3 !w-3 !border-2 !border-ink !bg-aqua" />
      <Handle type="target" id="hub-bottom" position={Position.Bottom} className="!h-3 !w-3 !border-2 !border-ink !bg-aqua" />
      <Handle type="target" id="hub-left" position={Position.Left} className="!h-3 !w-3 !border-2 !border-ink !bg-aqua" />
      <Handle type="target" id="hub-right" position={Position.Right} className="!h-3 !w-3 !border-2 !border-ink !bg-aqua" />
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-aqua">
        Harness
      </p>
      <p className="mt-1 truncate font-mono text-lg font-bold text-mist" title={state.spec.name}>
        {state.spec.name || "untitled-harness"}
      </p>
      <p className="mt-0.5 text-xs text-mist-dim">
        model <span className="font-mono text-mist">{state.spec.model}</span>
        {" · "}
        {state.spec.evals.length} eval case{state.spec.evals.length === 1 ? "" : "s"}
        {" · "}
        {state.present.length} component{state.present.length === 1 ? "" : "s"}
      </p>
      <div className="mt-2 border-t border-line-soft pt-2 text-[11px]">
        {state.validation ? (
          errors.length > 0 ? (
            <span className="font-semibold text-pink">
              {errors.length} error{errors.length > 1 ? "s" : ""}
              {warnings.length > 0 ? ` · ${warnings.length} warning${warnings.length > 1 ? "s" : ""}` : ""}
            </span>
          ) : warnings.length > 0 ? (
            <span className="font-semibold text-amber-300">
              Valid · {warnings.length} warning{warnings.length > 1 ? "s" : ""}
            </span>
          ) : (
            <span className="font-semibold text-aqua">Valid</span>
          )
        ) : (
          <span className="text-mist-faint">Not validated yet</span>
        )}
      </div>
      <button
        type="button"
        onClick={() => dispatch({ type: "select", id: "hub" })}
        className="mt-2 text-[11px] font-medium text-aqua hover:underline"
      >
        Harness settings &amp; eval cases
      </button>
    </div>
  );
}
