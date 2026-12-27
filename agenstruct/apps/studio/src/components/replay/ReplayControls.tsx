/**
 * Replay playback controls (Milestone 5B-1, PRD §5.19).
 *
 * An engineering timeline bar, not a video player: play/pause, step
 * to the previous/next recorded event, restart, jump to end, a
 * scrubber over the recorded duration, and speed. The clock is the
 * `usePlayback` hook's time-based clock — the bar only renders it.
 */
"use client";

import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { PLAYBACK_SPEEDS, type PlaybackStatus } from "@/lib/replay/playback";
import { cn } from "@/lib/utils";

function formatClock(ms: number): string {
  const totalSeconds = ms / 1000;
  if (totalSeconds < 60) return `${totalSeconds.toFixed(2)}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;
  return `${minutes}:${seconds.toFixed(2).padStart(5, "0")}`;
}

function ControlButton({
  label,
  onClick,
  disabled,
  children,
  primary,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
        primary
          ? "border-aqua/60 bg-aqua/15 text-aqua hover:bg-aqua/25"
          : "border-line bg-white/5 text-mist-dim hover:border-aqua/40 hover:text-mist",
        disabled && "cursor-not-allowed opacity-40 hover:border-line hover:text-mist-dim",
      )}
    >
      {children}
    </button>
  );
}

export function ReplayControls({
  status,
  elapsedMs,
  total,
  position,
  eventCount,
  speed,
  canPlay,
  timingAvailable,
  onPlay,
  onPause,
  onStep,
  onSeek,
  onRestart,
  onJumpToEnd,
  onSpeed,
}: {
  status: PlaybackStatus;
  elapsedMs: number;
  total: number;
  position: number;
  eventCount: number;
  speed: number;
  canPlay: boolean;
  timingAvailable: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStep: (index: number) => void;
  onSeek: (ms: number) => void;
  onRestart: () => void;
  onJumpToEnd: () => void;
  onSpeed: (speed: number) => void;
}) {
  const playing = status === "playing";
  return (
    <div className="rounded-3xl border border-line bg-panel/70 p-4 shadow-panel">
      <div className="flex flex-wrap items-center gap-2">
        <ControlButton label="Restart — back to the first event" onClick={onRestart} disabled={eventCount === 0}>
          <SkipBack className="h-4 w-4" aria-hidden />
        </ControlButton>
        <ControlButton
          label="Previous event"
          onClick={() => onStep(position - 1)}
          disabled={eventCount === 0 || position <= -1}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </ControlButton>
        {playing ? (
          <ControlButton label="Pause" onClick={onPause} primary>
            <Pause className="h-4 w-4" aria-hidden />
          </ControlButton>
        ) : (
          <ControlButton
            label={
              canPlay
                ? status === "completed"
                  ? "Play again from the start"
                  : "Play recorded events"
                : "Playback timing is unavailable — use step controls"
            }
            onClick={onPlay}
            disabled={!canPlay}
            primary
          >
            <Play className="h-4 w-4" aria-hidden />
          </ControlButton>
        )}
        <ControlButton
          label="Next event"
          onClick={() => onStep(position + 1)}
          disabled={eventCount === 0 || position >= eventCount - 1}
        >
          <ChevronRight className="h-4 w-4" aria-hidden />
        </ControlButton>
        <ControlButton label="Jump to the last event" onClick={onJumpToEnd} disabled={eventCount === 0}>
          <SkipForward className="h-4 w-4" aria-hidden />
        </ControlButton>

        <div className="ml-2 flex min-w-48 flex-1 items-center gap-3">
          <input
            type="range"
            min={0}
            max={total}
            step={Math.max(1, Math.round(total / 1000))}
            value={Math.min(elapsedMs, total)}
            onChange={(e) => onSeek(Number(e.target.value))}
            disabled={!timingAvailable || eventCount === 0}
            aria-label="Seek through the recorded timeline"
            className="h-1.5 w-full accent-[#74FFED]"
          />
          <span className="shrink-0 font-mono text-xs text-mist-dim">
            {formatClock(elapsedMs)} / {formatClock(total)}
          </span>
        </div>

        <div
          className="flex rounded-full border border-line p-0.5"
          role="group"
          aria-label="Playback speed"
        >
          {PLAYBACK_SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeed(s)}
              aria-pressed={speed === s}
              disabled={!timingAvailable}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
                speed === s ? "bg-aqua/15 text-aqua" : "text-mist-dim hover:text-mist",
                !timingAvailable && "opacity-40",
              )}
            >
              {s}×
            </button>
          ))}
        </div>

        <span className="font-mono text-xs text-mist-faint">
          {position < 0 ? "—" : `${position + 1} / ${eventCount}`}
        </span>
      </div>
      {!timingAvailable && eventCount > 0 && (
        <p className="mt-3 text-xs leading-relaxed text-amber-200">
          Original timing is unavailable for this trace — the recorded
          events carry no usable timestamps, so auto-play is disabled.
          Step through the events manually; their stored order is
          preserved.
        </p>
      )}
      <p className="mt-2 text-[11px] leading-relaxed text-mist-faint">
        {status === "playing"
          ? "Playing recorded events — no provider calls, no tools, nothing re-executes."
          : status === "completed"
            ? "Playback finished — every recorded event has been shown."
            : status === "paused"
              ? "Paused — inspect the current event, then resume or step."
              : "Press play to walk the recorded timeline, or step event by event."}
      </p>
    </div>
  );
}
