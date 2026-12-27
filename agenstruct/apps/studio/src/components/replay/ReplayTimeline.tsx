/**
 * Replay timeline + event inspector (Milestone 5B-1, PRD §5.19).
 *
 * The timeline lists the validated events in playback order — only
 * events the runtime actually recorded, with their relative times.
 * Clicking an event seeks the playhead to it. The inspector shows the
 * current event's complete recorded data and nothing it does not
 * contain; missing data is labelled, never invented.
 */
"use client";

import { memo, useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { highlightCode } from "@/lib/studio/highlight";
import { eventTone } from "@/lib/run/types";
import {
  replayEventLabel,
  type ReplayEvent,
} from "@/lib/replay/types";
import { cn } from "@/lib/utils";

/** Large traces render a window around the playhead only — the list
 *  never re-renders thousands of rows per animation frame. */
const WINDOW = 150;

function formatOffset(ms: number | null): string {
  if (ms === null) return "—";
  if (ms < 1000) return `+${ms} ms`;
  return `+${(ms / 1000).toFixed(2)}s`;
}

function ToneDot({ event }: { event: string }) {
  const tone = eventTone(event);
  return (
    <span
      className={cn(
        "h-2 w-2 shrink-0 rounded-full",
        tone === "ok"
          ? "bg-aqua"
          : tone === "bad"
            ? "bg-pink"
            : tone === "warn"
              ? "bg-amber-300"
              : "bg-mist-faint",
      )}
      aria-hidden
    />
  );
}

type TimelineProps = {
  events: ReplayEvent[];
  position: number;
  onSelect: (index: number) => void;
};

export const ReplayTimeline = memo(function ReplayTimeline({
  events,
  position,
  onSelect,
}: TimelineProps) {
  const { visible, windowStart, windowEnd } = useMemo(() => {
    if (events.length <= WINDOW) {
      return { visible: events, windowStart: 0, windowEnd: events.length };
    }
    const start = Math.max(
      0,
      Math.min(Math.max(0, position - 40), events.length - WINDOW),
    );
    return {
      visible: events.slice(start, start + WINDOW),
      windowStart: start,
      windowEnd: start + WINDOW,
    };
  }, [events, position]);

  if (events.length === 0) {
    return (
      <p className="text-sm text-mist-dim">
        No events were recorded for this execution.
      </p>
    );
  }

  return (
    <div>
      {events.length > WINDOW && (
        <p className="mb-3 text-xs text-mist-faint">
          Showing events {windowStart + 1}–{windowEnd} of {events.length} —
          use the controls or scrubber to move through the trace.
        </p>
      )}
      <ol className="max-h-[560px] space-y-2 overflow-auto pr-1">
        {visible.map((ev, i) => {
          const index = windowStart + i;
          const isCurrent = index === position;
          const revealed = index <= position;
          return (
            <li key={ev.id + String(ev._line)}>
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={isCurrent}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors",
                  isCurrent
                    ? "border-aqua/60 bg-aqua/10"
                    : revealed
                      ? "border-line bg-white/[0.02] hover:border-aqua/30"
                      : "border-line bg-white/[0.01] opacity-60 hover:border-aqua/30 hover:opacity-100",
                )}
              >
                <ToneDot event={ev.event} />
                <span className="min-w-0 flex-1 truncate text-sm text-mist">
                  <span className="font-semibold">{replayEventLabel(ev.event)}</span>
                  <span className="ml-2 font-mono text-[11px] text-mist-faint">
                    line {ev._line}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-mist-faint">
                  {formatOffset(ev._offset_ms)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
});

function JsonView({ value }: { value: unknown }) {
  return (
    <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-line bg-ink/70 p-3.5 font-mono text-xs leading-relaxed text-mist">
      {highlightCode("event.json", JSON.stringify(value, null, 2))}
    </pre>
  );
}

function FieldRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2 text-xs">
      <span className="text-mist-faint">{label}</span>
      <span className="text-right font-mono break-all text-mist" title={value}>
        {value}
      </span>
    </div>
  );
}

export function ReplayInspector({ event }: { event: ReplayEvent | null }) {
  const [copied, setCopied] = useState(false);
  const copyEvent = async () => {
    if (!event) return;
    try {
      const { _line: _l, _offset_ms: _o, ...original } = event;
      void _l;
      void _o;
      await navigator.clipboard.writeText(JSON.stringify(original, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the JSON is still visible below */
    }
  };

  return (
    <section className="rounded-3xl border border-line bg-panel/70 p-5 shadow-panel">
      <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-mist-faint">
        Event inspector
      </h2>
      {!event ? (
        <p className="mt-4 text-sm leading-relaxed text-mist-dim">
          Playback has not reached an event yet — press play or step to
          the first event to inspect its recorded data.
        </p>
      ) : (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[15px] font-bold text-mist">
              {replayEventLabel(event.event)}
            </span>
            <Badge tone={eventTone(event.event) === "ok" ? "aqua" : eventTone(event.event) === "bad" ? "pink" : "neutral"}>
              {event.event}
            </Badge>
          </div>
          <dl className="mt-3 space-y-1.5">
            <FieldRow label="Event ID" value={event.id} />
            <FieldRow label="Run ID" value={event.run_id} />
            <FieldRow
              label="Recorded at"
              value={event.ts ? new Date(event.ts).toLocaleString() : "Unavailable"}
            />
            <FieldRow
              label="Relative time"
              value={event._offset_ms === null ? "Unavailable" : `+${event._offset_ms} ms`}
            />
            <FieldRow label="Stored line" value={String(event._line)} />
            {typeof event.duration_ms === "number" && (
              <FieldRow label="Duration" value={`${event.duration_ms} ms`} />
            )}
            {typeof event.cost_usd === "number" && (
              <FieldRow label="Cost (this step)" value={`$${event.cost_usd.toFixed(6)}`} />
            )}
            {typeof event.attempt === "number" && (
              <FieldRow label="Attempt" value={String(event.attempt)} />
            )}
            {typeof event.model === "string" && (
              <FieldRow label="Model" value={event.model} />
            )}
            {typeof event.tool === "string" && (
              <FieldRow label="Tool" value={event.tool} />
            )}
            {typeof event.verdict === "string" && (
              <FieldRow label="Guardrail verdict" value={event.verdict} />
            )}
            {typeof event.prompt_tokens === "number" && (
              <FieldRow label="Input tokens" value={String(event.prompt_tokens)} />
            )}
            {typeof event.completion_tokens === "number" && (
              <FieldRow label="Output tokens" value={String(event.completion_tokens)} />
            )}
            {typeof event.total_tokens === "number" && (
              <FieldRow label="Total tokens" value={String(event.total_tokens)} />
            )}
          </dl>
          {typeof event.prompt === "string" && event.prompt !== "" && (
            <div className="mt-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mist-faint">Input</p>
              <p className="mt-1 whitespace-pre-wrap break-words rounded-2xl border border-line bg-ink/60 p-3 text-xs leading-relaxed text-mist">
                {event.prompt}
              </p>
            </div>
          )}
          {typeof event.reason === "string" && (
            <p className="mt-3 rounded-2xl border border-pink/30 bg-pink/10 px-3 py-2.5 text-xs leading-relaxed text-pink">
              {event.reason}
            </p>
          )}
          {typeof event.error === "string" && (
            <p className="mt-3 rounded-2xl border border-pink/30 bg-pink/10 px-3 py-2.5 text-xs leading-relaxed text-pink">
              {event.error}
            </p>
          )}
          <div className="mt-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mist-faint">
                Raw event JSON
              </p>
              <button
                type="button"
                onClick={() => void copyEvent()}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-mist-dim hover:border-aqua/40 hover:text-mist"
              >
                <Copy className="h-3 w-3" aria-hidden />
                {copied ? "Copied" : "Copy JSON"}
              </button>
            </div>
            <div className="mt-2">
              <JsonView value={event} />
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-mist-faint">
            Copied JSON omits the replay annotations (`_line`,
            `_offset_ms`) — it is the event exactly as the runtime
            recorded it.
          </p>
        </div>
      )}
    </section>
  );
}
