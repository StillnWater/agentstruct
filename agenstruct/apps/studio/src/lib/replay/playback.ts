/**
 * Deterministic playback engine (Milestone 5B-1, PRD §5.19).
 *
 * The clock is time-based, never an interval that accumulates drift:
 * each animation frame recomputes the elapsed time from a wall-clock
 * anchor (`performance.now()`), and the revealed event index is
 * derived from the recorded offsets — so the same trace always plays
 * back the same way regardless of browser rendering speed.
 *
 * One source of truth: `position` is the index of the current event.
 * Clicking an event seeks to it; stepping, seeking and the clock all
 * move the same position. The inspector always shows
 * `events[position]` (or nothing when position is -1, before start).
 *
 * When a trace has no usable timestamps, auto-play is disabled and
 * only manual stepping works — the engine never invents timing.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  lastIndexAtOrBefore,
  totalDurationMs,
  type ReplayEvent,
} from "./types";

export type PlaybackStatus = "idle" | "playing" | "paused" | "completed";

export const PLAYBACK_SPEEDS = [0.5, 1, 2, 4] as const;

export function usePlayback(
  events: ReplayEvent[],
  timingAvailable: boolean,
) {
  const total = totalDurationMs(events);
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [position, setPosition] = useState(-1);
  const [speed, setSpeedState] = useState<number>(1);
  const anchorRef = useRef<{ wall: number; elapsed: number; speed: number } | null>(null);
  const stateRef = useRef({ status, elapsedMs, position, speed });
  stateRef.current = { status, elapsedMs, position, speed };

  // A new trace resets the player (events identity is stable per load).
  useEffect(() => {
    anchorRef.current = null;
    setStatus("idle");
    setElapsedMs(0);
    setPosition(-1);
  }, [events]);

  // The clock: one rAF loop while playing. Each frame recomputes the
  // elapsed time from the anchor — no accumulated increments, so no
  // drift — and reveals every event whose recorded offset has passed.
  // Position never moves backwards during playback.
  useEffect(() => {
    if (status !== "playing") return;
    let raf = 0;
    const tick = (now: number) => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const elapsed = Math.min(
        anchor.elapsed + (now - anchor.wall) * anchor.speed,
        total,
      );
      setElapsedMs(elapsed);
      setPosition((prev) =>
        Math.max(prev, lastIndexAtOrBefore(events, elapsed)),
      );
      if (elapsed >= total) {
        setStatus("completed");
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status, events, total]);

  const play = useCallback(() => {
    if (!timingAvailable || events.length === 0) return;
    const current = stateRef.current;
    // Playing from the end restarts from the beginning.
    const startElapsed = current.status === "completed" ? 0 : current.elapsedMs;
    if (current.status === "completed") setPosition(-1);
    anchorRef.current = {
      wall: performance.now(),
      elapsed: startElapsed,
      speed: current.speed,
    };
    setElapsedMs(startElapsed);
    setStatus("playing");
  }, [timingAvailable, events.length]);

  const pause = useCallback(() => {
    const anchor = anchorRef.current;
    if (anchor) {
      const elapsed = Math.min(
        anchor.elapsed + (performance.now() - anchor.wall) * anchor.speed,
        total,
      );
      setElapsedMs(elapsed);
      setPosition((prev) =>
        Math.max(prev, lastIndexAtOrBefore(events, elapsed)),
      );
      anchorRef.current = null;
    }
    setStatus((s) => (s === "playing" ? "paused" : s));
  }, [events, total]);

  const stepTo = useCallback(
    (index: number) => {
      const clamped = Math.max(-1, Math.min(index, events.length - 1));
      // The clock follows the target event: its own offset, or the
      // nearest preceding timed event's offset when it has none.
      let elapsed = 0;
      for (let i = clamped; i >= 0; i--) {
        const offset = events[i]._offset_ms;
        if (offset !== null) {
          elapsed = offset;
          break;
        }
      }
      setPosition(clamped);
      setElapsedMs(elapsed);
      const current = stateRef.current;
      if (current.status === "playing") {
        anchorRef.current = { wall: performance.now(), elapsed, speed: current.speed };
      } else if (current.status !== "completed") {
        setStatus("paused");
      }
    },
    [events],
  );

  const seek = useCallback(
    (ms: number) => {
      const clamped = Math.max(0, Math.min(ms, total));
      setElapsedMs(clamped);
      setPosition(lastIndexAtOrBefore(events, clamped));
      const current = stateRef.current;
      if (current.status === "playing") {
        anchorRef.current = { wall: performance.now(), elapsed: clamped, speed: current.speed };
      }
      // Scrubbing pauses playback; Play resumes from the seek point.
      setStatus((s) => (s === "playing" || s === "idle" ? "paused" : s));
    },
    [events, total],
  );

  const restart = useCallback(() => {
    anchorRef.current = null;
    setElapsedMs(0);
    setPosition(-1);
    setStatus("idle");
  }, []);

  const jumpToEnd = useCallback(() => {
    anchorRef.current = null;
    setElapsedMs(total);
    setPosition(events.length - 1);
    setStatus("completed");
  }, [events.length, total]);

  const setSpeed = useCallback((next: number) => {
    const current = stateRef.current;
    if (current.status === "playing" && anchorRef.current) {
      // Re-anchor so the speed change does not jump the clock.
      const elapsed = Math.min(
        anchorRef.current.elapsed +
          (performance.now() - anchorRef.current.wall) * anchorRef.current.speed,
        total,
      );
      anchorRef.current = { wall: performance.now(), elapsed, speed: next };
      setElapsedMs(elapsed);
    }
    setSpeedState(next);
  }, [total]);

  return {
    status,
    elapsedMs,
    position,
    speed,
    total,
    /** The event under the playhead, or null before playback starts. */
    currentEvent: position >= 0 ? events[position] : null,
    canPlay: timingAvailable && events.length > 0,
    play,
    pause,
    stepTo,
    seek,
    restart,
    jumpToEnd,
    setSpeed,
  };
}
