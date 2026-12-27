/**
 * Left sidebar — component library (Milestone 2).
 *
 * The palette is rendered from the component registry served by the
 * Python core (or the generated snapshot when the core is offline).
 * Nothing here is invented: a category the core has not implemented
 * yet appears as PLANNED, never as a working component.
 */
"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStudio } from "@/lib/studio/store";
import type { PrimitiveId } from "@/lib/studio/types";
import { iconFor } from "./nodes";

const CATEGORY_ORDER = [
  "Context Engineering",
  "Memory Management",
  "Tool Governance",
  "Resource Governance",
  "Reliability & Recovery",
  "Runtime Verification",
];

export function ComponentPalette() {
  const { state, addComponent, dispatch } = useStudio();
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const grouped = useMemo(() => {
    const components = state.registry?.components ?? [];
    const map = new Map<string, typeof components>();
    for (const category of CATEGORY_ORDER) map.set(category, []);
    for (const component of components) {
      const list = map.get(component.category) ?? [];
      list.push(component);
      map.set(component.category, list);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      for (const [category, list] of map) {
        map.set(
          category,
          list.filter(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              c.short.toLowerCase().includes(q) ||
              c.description.toLowerCase().includes(q),
          ),
        );
      }
    }
    return [...map.entries()].filter(([, list]) => list.length > 0);
  }, [state.registry?.components, query]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line-soft px-4 pb-3 pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mist-dim">
          Component library
        </p>
        <p className="mt-1 text-[11px] leading-snug text-mist-faint">
          {state.registrySource === "live"
            ? "Schemas from the Python core — live."
            : state.registrySource === "snapshot"
              ? "Schemas from a generated snapshot — core offline."
              : "Loading schemas…"}
        </p>
        <label className="mt-3 flex items-center gap-2 rounded-full border border-line-soft bg-ink px-3 py-2 focus-within:border-aqua/60">
          <Search size={14} className="shrink-0 text-mist-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search components…"
            aria-label="Search components"
            className="w-full bg-transparent text-sm text-mist outline-none placeholder:text-mist-faint"
          />
        </label>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        {state.registry === null && (
          <p className="px-2 py-4 text-sm text-mist-dim">Loading component schemas…</p>
        )}
        {grouped.map(([category, list]) => (
          <div key={category} className="mb-4">
            <button
              type="button"
              onClick={() =>
                setCollapsed((c) => ({ ...c, [category]: !c[category] }))
              }
              className="flex w-full items-center justify-between px-2 py-1 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-mist-dim hover:text-mist"
              aria-expanded={!collapsed[category]}
            >
              {category}
              <ChevronDown
                size={14}
                className={cn("transition-transform", collapsed[category] && "-rotate-90")}
              />
            </button>
            {!collapsed[category] &&
              list.map((component) => {
                const Icon = iconFor(component.icon);
                const supported = component.status === "supported";
                const onCanvas = supported && state.present.includes(component.id as PrimitiveId);
                return (
                  <div
                    key={component.id}
                    draggable={supported && !onCanvas}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("application/agenstruct-component", component.id);
                      e.dataTransfer.effectAllowed = "copy";
                    }}
                    className={cn(
                      "mb-2 rounded-2xl border p-3 transition-colors",
                      supported
                        ? onCanvas
                          ? "border-aqua/40 bg-aqua/5"
                          : "cursor-grab border-line-soft bg-panel/70 hover:border-aqua/50 active:cursor-grabbing"
                        : "border-line-soft bg-panel/40 opacity-80",
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                          supported
                            ? "border-aqua/30 bg-aqua/10 text-aqua"
                            : "border-line-soft bg-ink text-mist-faint",
                        )}
                      >
                        <Icon size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <p className="text-sm font-semibold text-mist">
                            {component.name}
                          </p>
                          {!supported && (
                            <span className="shrink-0 rounded-full border border-pink/50 bg-pink/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pink">
                              Planned
                            </span>
                          )}
                          {onCanvas && (
                            <span className="shrink-0 rounded-full border border-aqua/50 bg-aqua/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-aqua">
                              On canvas
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-mist-dim">
                          {component.short}
                        </p>
                      </div>
                      {supported && (
                        <button
                          type="button"
                          disabled={onCanvas}
                          onClick={() => addComponent(component.id as PrimitiveId)}
                          aria-label={`Add ${component.name} to the canvas`}
                          title={
                            onCanvas
                              ? "Already on the canvas — each primitive exists once"
                              : `Add ${component.name} to the canvas`
                          }
                          className="shrink-0 rounded-full border border-aqua/40 bg-aqua/5 p-1.5 text-aqua transition-colors hover:bg-aqua/15 disabled:opacity-30"
                        >
                          <Plus size={14} />
                        </button>
                      )}
                    </div>
                    {!supported && component.planned_reason && (
                      <p className="mt-2 text-[11px] leading-snug text-mist-faint">
                        {component.planned_reason}
                      </p>
                    )}
                    {supported && (
                      <p className="mt-2 text-[11px] text-mist-faint">{component.scope}</p>
                    )}
                  </div>
                );
              })}
          </div>
        ))}
        {grouped.length === 0 && state.registry !== null && (
          <p className="px-2 py-4 text-sm text-mist-dim">
            No components match “{query}”.
          </p>
        )}
      </div>

      <div className="border-t border-line-soft px-4 py-3">
        <p className="text-[11px] leading-snug text-mist-faint">
          Drag a component onto the canvas, or click{" "}
          <span className="text-aqua">+</span>. Primitives are singleton fields of one
          HarnessSpec — each exists once per harness.{" "}
          <button
            type="button"
            className="text-aqua hover:underline"
            onClick={() => dispatch({ type: "set-bottom", tab: "build", open: true })}
          >
            How the canvas maps to the spec →
          </button>
        </p>
      </div>
    </div>
  );
}
