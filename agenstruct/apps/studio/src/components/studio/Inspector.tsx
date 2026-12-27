/**
 * Right sidebar — component inspector (Milestone 2).
 *
 * Forms are generated from the component's JSON Schema, which comes
 * from the live Pydantic model (or the generated snapshot when the
 * core is offline). Only fields the real model supports are shown —
 * nothing is invented. Every edit writes straight into the draft
 * HarnessSpec, so the Spec panel updates immediately.
 */
"use client";

import { useState } from "react";
import { AlertTriangle, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { nodeIssues, useStudio } from "@/lib/studio/store";
import type { JsonSchemaProperty, PrimitiveId } from "@/lib/studio/types";
import { iconFor } from "./nodes";

function ChipList({
  values,
  onChange,
  label,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  label: string;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const value = draft.trim();
    if (!value || values.includes(value)) return;
    onChange([...values, value]);
    setDraft("");
  };
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {values.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-1 rounded-full border border-aqua/30 bg-aqua/10 px-2.5 py-1 font-mono text-[11px] text-aqua"
          >
            {value}
            <button
              type="button"
              aria-label={`Remove ${value}`}
              onClick={() => onChange(values.filter((v) => v !== value))}
              className="text-aqua/70 hover:text-pink"
            >
              <X size={11} />
            </button>
          </span>
        ))}
        {values.length === 0 && (
          <span className="text-xs text-mist-faint">Empty list</span>
        )}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={`Add to ${label}…`}
          aria-label={`Add to ${label}`}
          className="w-full rounded-lg border border-line-soft bg-ink px-2.5 py-1.5 font-mono text-xs text-mist outline-none placeholder:text-mist-faint focus:border-aqua/60"
        />
        <button
          type="button"
          onClick={add}
          aria-label={`Add to ${label}`}
          className="shrink-0 rounded-lg border border-aqua/40 bg-aqua/5 px-2.5 text-aqua hover:bg-aqua/15"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

function resolveType(prop: JsonSchemaProperty): {
  type: string;
  nullable: boolean;
} {
  if (typeof prop.type === "string") return { type: prop.type, nullable: false };
  if (Array.isArray(prop.type)) {
    const nonNull = prop.type.find((t) => t !== "null");
    return { type: nonNull ?? "string", nullable: prop.type.includes("null") };
  }
  if (prop.anyOf) {
    const nonNull = prop.anyOf.find((s) => s.type && s.type !== "null");
    return { type: nonNull?.type ?? "string", nullable: prop.anyOf.some((s) => s.type === "null") };
  }
  return { type: "string", nullable: false };
}

function FieldInput({
  name,
  prop,
  value,
  options,
  help,
  error,
  onChange,
  datalist,
}: {
  name: string;
  prop: JsonSchemaProperty;
  value: unknown;
  options?: string[];
  help?: string;
  error?: string;
  onChange: (value: unknown) => void;
  datalist?: string[];
}) {
  const { type, nullable } = resolveType(prop);
  const inputClass = cn(
    "w-full rounded-lg border bg-ink px-2.5 py-2 text-sm text-mist outline-none placeholder:text-mist-faint",
    error ? "border-pink/70 focus:border-pink" : "border-line-soft focus:border-aqua/60",
  );
  const label = (
    <label htmlFor={`field-${name}`} className="mb-1 block text-xs font-semibold text-mist">
      {name}
      <span className="ml-2 font-normal text-mist-faint">{type}</span>
      {nullable && <span className="ml-1 font-normal text-mist-faint">· nullable</span>}
    </label>
  );

  return (
    <div>
      {label}
      {options ? (
        <select
          id={`field-${name}`}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : type === "integer" || type === "number" ? (
        <input
          id={`field-${name}`}
          type="number"
          step={type === "integer" ? 1 : 0.01}
          value={value === "" || value === null || value === undefined ? "" : String(value)}
          onChange={(e) => {
            const raw = e.target.value;
            onChange(raw === "" ? "" : Number(raw));
          }}
          className={cn(inputClass, "font-mono")}
        />
      ) : type === "boolean" ? (
        <label className="flex items-center gap-2 text-sm text-mist">
          <input
            id={`field-${name}`}
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 accent-[#74ffed]"
          />
          {value === true ? "On" : "Off"}
        </label>
      ) : type === "array" ? (
        <ChipList
          values={Array.isArray(value) ? (value as string[]) : []}
          onChange={onChange}
          label={name}
        />
      ) : (
        <>
          <input
            id={`field-${name}`}
            type="text"
            value={value === null || value === undefined ? "" : String(value)}
            placeholder={nullable ? "empty = none" : undefined}
            list={datalist ? `dl-${name}` : undefined}
            onChange={(e) => onChange(nullable && e.target.value === "" ? null : e.target.value)}
            className={cn(inputClass, "font-mono")}
          />
          {datalist && (
            <datalist id={`dl-${name}`}>
              {datalist.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          )}
        </>
      )}
      {help && <p className="mt-1 text-[11px] leading-snug text-mist-faint">{help}</p>}
      {error && <p className="mt-1 text-[11px] font-medium text-pink">{error}</p>}
    </div>
  );
}

function PrimitiveInspector({ id }: { id: PrimitiveId }) {
  const { state, dispatch, removeComponent } = useStudio();
  const component = state.registry?.components.find((c) => c.id === id);
  const { errors, warnings } = nodeIssues(state, id);
  if (!component || !component.field || !component.schema) {
    return (
      <p className="px-4 py-6 text-sm text-mist-dim">
        No schema for this component — the Python core has not published one.
      </p>
    );
  }
  const Icon = iconFor(component.icon);
  const config = (state.spec[component.field as keyof typeof state.spec] ?? {}) as Record<
    string,
    unknown
  >;
  const fieldErrors = (state.validation?.errors ?? []).filter(
    (e) => e.loc[0] === component.field,
  );

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line-soft px-4 pb-3 pt-4">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-aqua/30 bg-aqua/10 text-aqua">
            <Icon size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-mist">{component.name}</p>
            <p className="text-[11px] text-mist-faint">{component.category}</p>
          </div>
          <button
            type="button"
            onClick={() => removeComponent(id)}
            title={`Remove ${component.name} from the harness`}
            className="rounded-md p-1.5 text-mist-dim hover:bg-pink/10 hover:text-pink"
            aria-label={`Remove ${component.name}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
        <p className="mt-2 text-xs leading-snug text-mist-dim">{component.description}</p>
        <p className="mt-1 text-[11px] text-mist-faint">{component.scope}</p>
        {(errors.length > 0 || warnings.length > 0) && (
          <div className="mt-3 space-y-1.5">
            {errors.map((m) => (
              <p key={m} className="flex gap-1.5 text-[11px] font-medium text-pink">
                <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {m}
              </p>
            ))}
            {warnings.map((m) => (
              <p key={m} className="flex gap-1.5 text-[11px] text-amber-300">
                <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {m}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {Object.entries(component.schema.properties).map(([name, prop]) => (
          <FieldInput
            key={name}
            name={name}
            prop={prop}
            value={config[name]}
            options={component.field_options?.[name]}
            help={component.field_help?.[name]}
            error={
              fieldErrors.find((e) => e.loc[1] === name)
                ? `${fieldErrors.find((e) => e.loc[1] === name)?.msg}`
                : undefined
            }
            onChange={(value) =>
              dispatch({ type: "update-field", id, field: name, value })
            }
          />
        ))}
        <p className="border-t border-line-soft pt-3 text-[11px] leading-snug text-mist-faint">
          Fields come from the component&apos;s Pydantic model in the Python core. Editing
          here updates the draft HarnessSpec immediately — press Validate to check it
          against the real core.
        </p>
      </div>
    </div>
  );
}

function EvalEditor() {
  const { state, dispatch } = useStudio();
  const evalHelp = state.registry?.eval_help ?? {};
  return (
    <div className="space-y-3">
      {state.spec.evals.length === 0 && (
        <p className="text-xs leading-snug text-mist-faint">
          No eval cases yet. Add one to measure whether a harness change helped — the
          core lints cases without success criteria.
        </p>
      )}
      {state.spec.evals.map((c, i) => (
        <div key={i} className="space-y-3 rounded-2xl border border-line-soft bg-ink/60 p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-mist">Case {i + 1}</p>
            <button
              type="button"
              aria-label={`Remove eval case ${i + 1}`}
              onClick={() => dispatch({ type: "remove-eval", index: i })}
              className="rounded-md p-1 text-mist-dim hover:bg-pink/10 hover:text-pink"
            >
              <Trash2 size={13} />
            </button>
          </div>
          <div>
            <label htmlFor={`eval-name-${i}`} className="mb-1 block text-xs font-semibold text-mist">
              name
            </label>
            <input
              id={`eval-name-${i}`}
              value={c.name}
              placeholder="order-status-happy-path"
              onChange={(e) => dispatch({ type: "update-eval", index: i, patch: { name: e.target.value } })}
              className="w-full rounded-lg border border-line-soft bg-ink px-2.5 py-2 font-mono text-sm text-mist outline-none placeholder:text-mist-faint focus:border-aqua/60"
            />
            <p className="mt-1 text-[11px] text-mist-faint">{evalHelp.name}</p>
          </div>
          <div>
            <label htmlFor={`eval-prompt-${i}`} className="mb-1 block text-xs font-semibold text-mist">
              prompt
            </label>
            <textarea
              id={`eval-prompt-${i}`}
              value={c.prompt}
              rows={2}
              placeholder="Where is order #4821?"
              onChange={(e) => dispatch({ type: "update-eval", index: i, patch: { prompt: e.target.value } })}
              className="w-full resize-y rounded-lg border border-line-soft bg-ink px-2.5 py-2 text-sm text-mist outline-none placeholder:text-mist-faint focus:border-aqua/60"
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold text-mist">must_contain</p>
            <ChipList
              values={c.must_contain}
              onChange={(next) => dispatch({ type: "update-eval", index: i, patch: { must_contain: next } })}
              label="must_contain"
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold text-mist">must_not_contain</p>
            <ChipList
              values={c.must_not_contain}
              onChange={(next) => dispatch({ type: "update-eval", index: i, patch: { must_not_contain: next } })}
              label="must_not_contain"
            />
          </div>
          <div>
            <label htmlFor={`eval-cost-${i}`} className="mb-1 block text-xs font-semibold text-mist">
              max_cost_usd
            </label>
            <input
              id={`eval-cost-${i}`}
              type="number"
              step={0.01}
              min={0}
              value={c.max_cost_usd === null ? "" : String(c.max_cost_usd)}
              placeholder="empty = no cap"
              onChange={(e) =>
                dispatch({
                  type: "update-eval",
                  index: i,
                  patch: { max_cost_usd: e.target.value === "" ? null : Number(e.target.value) },
                })
              }
              className="w-full rounded-lg border border-line-soft bg-ink px-2.5 py-2 font-mono text-sm text-mist outline-none placeholder:text-mist-faint focus:border-aqua/60"
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => dispatch({ type: "add-eval" })}
        className="flex w-full items-center justify-center gap-1.5 rounded-full border border-aqua/40 bg-aqua/5 px-4 py-2 text-sm font-semibold text-aqua hover:bg-aqua/10"
      >
        <Plus size={15} /> Add eval case
      </button>
    </div>
  );
}

function HubInspector() {
  const { state, dispatch } = useStudio();
  const { errors, warnings } = nodeIssues(state, "hub");
  const help = state.registry?.harness_help ?? {};
  const knownModels = state.registry?.known_models ?? [];
  const nameError = state.validation?.errors.find((e) => e.loc[0] === "name");
  const modelError = state.validation?.errors.find((e) => e.loc[0] === "model");
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line-soft px-4 pb-3 pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-aqua">Harness</p>
        <p className="mt-1 truncate font-mono text-base font-bold text-mist">
          {state.spec.name || "untitled-harness"}
        </p>
        <p className="mt-1 text-xs leading-snug text-mist-dim">
          The hub is the harness itself: its name, its model, and its eval cases. Every
          component on the canvas is a field of this one spec.
        </p>
        {(errors.length > 0 || warnings.length > 0) && (
          <div className="mt-3 space-y-1.5">
            {errors.map((m) => (
              <p key={m} className="flex gap-1.5 text-[11px] font-medium text-pink">
                <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {m}
              </p>
            ))}
            {warnings.map((m) => (
              <p key={m} className="flex gap-1.5 text-[11px] text-amber-300">
                <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {m}
              </p>
            ))}
          </div>
        )}
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <div>
          <label htmlFor="harness-name" className="mb-1 block text-xs font-semibold text-mist">
            name
          </label>
          <input
            id="harness-name"
            value={state.spec.name}
            onChange={(e) => dispatch({ type: "update-harness", field: "name", value: e.target.value })}
            className="w-full rounded-lg border border-line-soft bg-ink px-2.5 py-2 font-mono text-sm text-mist outline-none focus:border-aqua/60"
          />
          {help.name && <p className="mt-1 text-[11px] leading-snug text-mist-faint">{help.name}</p>}
          {nameError && <p className="mt-1 text-[11px] font-medium text-pink">{nameError.msg}</p>}
        </div>
        <div>
          <label htmlFor="harness-model" className="mb-1 block text-xs font-semibold text-mist">
            model
          </label>
          <input
            id="harness-model"
            value={state.spec.model}
            list="dl-model"
            onChange={(e) => dispatch({ type: "update-harness", field: "model", value: e.target.value })}
            className="w-full rounded-lg border border-line-soft bg-ink px-2.5 py-2 font-mono text-sm text-mist outline-none focus:border-aqua/60"
          />
          <datalist id="dl-model">
            {knownModels.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
          {help.model && <p className="mt-1 text-[11px] leading-snug text-mist-faint">{help.model}</p>}
          {modelError && <p className="mt-1 text-[11px] font-medium text-pink">{modelError.msg}</p>}
        </div>
        <div className="border-t border-line-soft pt-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-mist-dim">
            Eval cases — offline evaluation
          </p>
          <p className="mb-3 text-[11px] leading-snug text-mist-faint">
            Eval cases measure the harness across a dataset. They are not runtime
            verification (PRD §5.3) — verification gates a single run; evals score many.
          </p>
          <EvalEditor />
        </div>
      </div>
    </div>
  );
}

export function Inspector() {
  const { state } = useStudio();
  if (state.selected === "hub") return <HubInspector />;
  if (state.selected && state.present.includes(state.selected as PrimitiveId)) {
    return <PrimitiveInspector id={state.selected as PrimitiveId} />;
  }
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold text-mist">Nothing selected</p>
      <p className="mt-2 text-xs leading-relaxed text-mist-dim">
        Select a component on the canvas to configure it, or select the hub to edit the
        harness name, model and eval cases.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-mist-faint">
        Configuration fields are generated from the component&apos;s Pydantic model in the
        Python core — only real, supported fields appear here.
      </p>
    </div>
  );
}
