/**
 * Run Studio state (Milestone 4).
 *
 * The backend is authoritative: run status, events, metrics and history
 * all come from the Python core (see src/lib/run/api.ts). This store
 * only holds *which* build is selected, *which* run is being watched,
 * and the live event buffer the SSE stream fills in. Nothing here
 * invents execution state.
 *
 * Built-harness selection: the latest successful build is read from
 * localStorage (BUILD_STORAGE_KEY, written by the Build Studio on a
 * successful build). It is executed only when the current draft still
 * matches the draft the build was made from — otherwise the build is
 * outdated and the studio refuses to run it until the user rebuilds.
 * The server re-checks the fingerprint at run creation, so a stale
 * build cannot slip through even if this check is bypassed.
 */
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { checkCoreHealth, draftToPayload } from "@/lib/studio/api";
import {
  BUILD_STORAGE_KEY,
  DRAFT_STORAGE_KEY,
  type BuildResult,
} from "@/lib/studio/types";
import {
  cancelRun as apiCancelRun,
  createRun,
  downloadTrace,
  fetchProviders,
  fetchRun,
  fetchRuns,
  fetchTrace,
  subscribeRunEvents,
} from "./api";
import {
  TERMINAL_RUN_STATUSES,
  type ProvidersStatus,
  type RunMode,
  type RunRecord,
  type TraceEvent,
} from "./types";

export type CoreStatus = "checking" | "online" | "offline";
export type Notice = { kind: "info" | "error"; text: string };

export interface RunState {
  core: CoreStatus;
  providers: ProvidersStatus | null;
  /** Latest successful build, or null when nothing was ever built. */
  build: BuildResult | null;
  buildOutdated: boolean;
  buildLoaded: boolean;
  history: RunRecord[];
  /** The run currently executing (or most recently started). */
  activeRun: RunRecord | null;
  /** Live trace events for the active run (SSE buffer). */
  activeEvents: TraceEvent[];
  /** The run whose trace is shown in the explorer. */
  selectedRunId: string | null;
  selectedTrace: TraceEvent[] | null;
  selectedTraceRaw: string | null;
  traceError: string | null;
  traceLoading: boolean;
  selectedEventId: string | null;
  mode: RunMode;
  prompt: string;
  liveAck: boolean;
  timeoutS: number;
  notice: Notice | null;
  starting: boolean;
}

type Action =
  | { type: "core"; status: CoreStatus }
  | { type: "providers"; providers: ProvidersStatus }
  | { type: "build"; build: BuildResult | null; outdated: boolean }
  | { type: "history"; runs: RunRecord[] }
  | { type: "active-run"; run: RunRecord | null }
  | { type: "append-events"; events: TraceEvent[] }
  | { type: "select-run"; runId: string | null }
  | { type: "trace"; runId: string; events: TraceEvent[]; raw: string | null; error: string | null }
  | { type: "trace-loading"; value: boolean }
  | { type: "select-event"; id: string | null }
  | { type: "mode"; mode: RunMode }
  | { type: "prompt"; value: string }
  | { type: "live-ack"; value: boolean }
  | { type: "timeout"; value: number }
  | { type: "notice"; notice: Notice | null }
  | { type: "starting"; value: boolean };

const initialState: RunState = {
  core: "checking",
  providers: null,
  build: null,
  buildOutdated: false,
  buildLoaded: false,
  history: [],
  activeRun: null,
  activeEvents: [],
  selectedRunId: null,
  selectedTrace: null,
  selectedTraceRaw: null,
  traceError: null,
  traceLoading: false,
  selectedEventId: null,
  mode: "mock",
  prompt: "",
  liveAck: false,
  timeoutS: 120,
  notice: null,
  starting: false,
};

function reducer(state: RunState, action: Action): RunState {
  switch (action.type) {
    case "core":
      return { ...state, core: action.status };
    case "providers":
      return { ...state, providers: action.providers };
    case "build":
      return { ...state, build: action.build, buildOutdated: action.outdated, buildLoaded: true };
    case "history":
      return { ...state, history: action.runs };
    case "active-run": {
      // A new run id clears the live buffer; updates for the same run
      // keep appending to it.
      const changed =
        !state.activeRun || state.activeRun.run_id !== action.run?.run_id;
      return {
        ...state,
        activeRun: action.run,
        activeEvents: changed ? [] : state.activeEvents,
        selectedRunId: action.run ? action.run.run_id : state.selectedRunId,
      };
    }
    case "append-events": {
      if (action.events.length === 0) return state;
      const seen = new Set(state.activeEvents.map((e) => e.id));
      const fresh = action.events.filter((e) => e.id && !seen.has(e.id));
      if (fresh.length === 0) return state;
      return { ...state, activeEvents: [...state.activeEvents, ...fresh] };
    }
    case "select-run":
      return {
        ...state,
        selectedRunId: action.runId,
        selectedTrace: null,
        selectedTraceRaw: null,
        traceError: null,
        selectedEventId: null,
      };
    case "trace":
      if (action.runId !== state.selectedRunId) return state;
      return {
        ...state,
        selectedTrace: action.events,
        selectedTraceRaw: action.raw,
        traceError: action.error,
        traceLoading: false,
      };
    case "trace-loading":
      return { ...state, traceLoading: action.value };
    case "select-event":
      return { ...state, selectedEventId: action.id };
    case "mode":
      return { ...state, mode: action.mode };
    case "prompt":
      return { ...state, prompt: action.value };
    case "live-ack":
      return { ...state, liveAck: action.value };
    case "timeout":
      return { ...state, timeoutS: action.value };
    case "notice":
      return { ...state, notice: action.notice };
    case "starting":
      return { ...state, starting: action.value };
    default:
      return state;
  }
}

/** Read the persisted build + draft and decide whether the build is
 *  still current. Pure function over localStorage so both the mount
 *  load and the pre-run check use the same rule. Exported for the
 *  Evaluation Studio, which applies the identical rule before it
 *  lets an evaluation run against a build. */
export function loadBuildFromStorage(): { build: BuildResult | null; outdated: boolean } {
  try {
    const raw = localStorage.getItem(BUILD_STORAGE_KEY);
    if (!raw) return { build: null, outdated: false };
    const saved = JSON.parse(raw) as BuildResult & { builtAt?: string };
    if (!saved?.manifest || !saved?.builtSpec || !saved?.builtDraft) {
      return { build: null, outdated: false };
    }
    const build: BuildResult = {
      manifest: saved.manifest,
      files: saved.files ?? [],
      builtSpec: saved.builtSpec,
      builtDraft: saved.builtDraft,
      warnings: saved.warnings ?? [],
      downloadedAt: saved.downloadedAt ?? null,
    };
    let outdated = false;
    try {
      const draftRaw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (draftRaw) {
        const draftSaved = JSON.parse(draftRaw) as { spec: unknown };
        if (
          draftSaved?.spec &&
          JSON.stringify(draftToPayload(draftSaved.spec as never)) !==
            JSON.stringify(build.builtDraft)
        ) {
          outdated = true;
        }
      }
    } catch {
      /* an unreadable draft cannot prove the build outdated */
    }
    return { build, outdated };
  } catch {
    return { build: null, outdated: false };
  }
}

export interface RunApi {
  state: RunState;
  dispatch: React.Dispatch<Action>;
  startRun: () => Promise<void>;
  cancelActiveRun: () => Promise<void>;
  selectRun: (runId: string | null) => Promise<void>;
  refreshHistory: () => Promise<void>;
  downloadSelectedTrace: () => Promise<void>;
}

const RunContext = createContext<RunApi | null>(null);

export function useRun(): RunApi {
  const api = useContext(RunContext);
  if (!api) throw new Error("useRun must be used inside RunProvider");
  return api;
}

export function RunProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const sseCloseRef = useRef<(() => void) | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshHistory = useCallback(async () => {
    if (stateRef.current.core !== "online") return;
    try {
      const runs = await fetchRuns();
      dispatch({ type: "history", runs });
    } catch {
      /* history refresh failing is non-fatal; the core pill shows it */
    }
  }, []);

  // Mount: build record, core health, providers, history.
  useEffect(() => {
    const { build, outdated } = loadBuildFromStorage();
    dispatch({ type: "build", build, outdated });
    let cancelled = false;
    const load = async () => {
      const online = await checkCoreHealth();
      if (cancelled) return;
      dispatch({ type: "core", status: online ? "online" : "offline" });
      if (online) {
        try {
          dispatch({ type: "providers", providers: await fetchProviders() });
        } catch {
          /* providers stay null; the config panel explains */
        }
        try {
          dispatch({ type: "history", runs: await fetchRuns() });
        } catch {
          /* history stays empty until the core responds */
        }
      }
    };
    void load();
    const timer = setInterval(() => {
      void (async () => {
        const online = await checkCoreHealth();
        if (cancelled) return;
        dispatch({ type: "core", status: online ? "online" : "offline" });
        if (online) {
          try {
            dispatch({ type: "providers", providers: await fetchProviders() });
          } catch {
            /* keep the last known provider state */
          }
        }
      })();
    }, 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  // Notices clear themselves after a few seconds.
  useEffect(() => {
    if (!state.notice) return;
    const timer = setTimeout(
      () => dispatch({ type: "notice", notice: null }),
      6000,
    );
    return () => clearTimeout(timer);
  }, [state.notice]);

  // After a run reaches a terminal status, refresh history and fetch
  // the stored trace for the explorer (the canonical persisted copy).
  const finishRun = useCallback(
    async (run: RunRecord) => {
      await refreshHistory();
      const current = stateRef.current;
      if (current.selectedRunId === run.run_id) {
        dispatch({ type: "trace-loading", value: true });
        try {
          const trace = await fetchTrace(run.run_id);
          dispatch({
            type: "trace",
            runId: run.run_id,
            events: trace.events,
            raw: trace.raw,
            error: trace.error ?? null,
          });
        } catch {
          dispatch({
            type: "trace",
            runId: run.run_id,
            events: current.activeEvents,
            raw: null,
            error: "Could not load the stored trace — the live event buffer is shown instead.",
          });
        }
      }
    },
    [refreshHistory],
  );

  // Live updates for the active run: SSE first, polling fallback.
  useEffect(() => {
    const run = state.activeRun;
    if (!run || TERMINAL_RUN_STATUSES.includes(run.status)) {
      if (sseCloseRef.current) {
        sseCloseRef.current();
        sseCloseRef.current = null;
      }
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
      return;
    }
    let stopped = false;
    const poll = async () => {
      if (stopped) return;
      try {
        const fresh = await fetchRun(run.run_id);
        dispatch({ type: "active-run", run: fresh });
        if (TERMINAL_RUN_STATUSES.includes(fresh.status)) {
          void finishRun(fresh);
        }
      } catch {
        /* a failed poll is retried on the next tick */
      }
    };
    const startPolling = () => {
      if (pollTimerRef.current || stopped) return;
      pollTimerRef.current = setInterval(() => void poll(), 1500);
    };
    sseCloseRef.current = subscribeRunEvents(
      run.run_id,
      (msg) => {
        if (stopped) return;
        dispatch({ type: "active-run", run: msg.run });
        dispatch({ type: "append-events", events: msg.events as TraceEvent[] });
        if (TERMINAL_RUN_STATUSES.includes(msg.run.status)) {
          void finishRun(msg.run);
        }
      },
      () => {
        // Server closed the stream after a terminal status.
        if (pollTimerRef.current) {
          clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
        }
      },
      () => {
        // EventSource failed (core restarted, proxy, etc.) — poll.
        startPolling();
      },
    );
    return () => {
      stopped = true;
      if (sseCloseRef.current) {
        sseCloseRef.current();
        sseCloseRef.current = null;
      }
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
    // The effect intentionally depends on run_id + status only: it
    // reads state.activeRun, but re-subscribing on every SSE update
    // (which replaces the run object) would tear down the stream it
    // is listening to. run_id + status capture every value it uses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.activeRun?.run_id, state.activeRun?.status, finishRun]);

  const startRun = useCallback(async () => {
    const current = stateRef.current;
    if (current.starting) return;
    // Re-read the build fresh: the draft may have changed in another
    // tab since this page loaded.
    const { build, outdated } = loadBuildFromStorage();
    dispatch({ type: "build", build, outdated });
    if (current.core !== "online") {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: "Python core is offline — start it first: harnesslab serve (see the Run Studio top bar).",
        },
      });
      return;
    }
    if (!build) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: "No successful build yet — build the harness in the Build Studio first.",
        },
      });
      return;
    }
    if (outdated) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: "The build is outdated — the draft changed since the last build. Rebuild in the Build Studio before running.",
        },
      });
      return;
    }
    if (current.mode === "live" && !current.liveAck) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: "Acknowledge the live-run cost warning before running against a real provider.",
        },
      });
      return;
    }
    dispatch({ type: "starting", value: true });
    try {
      const { run } = await createRun({
        spec: build.builtSpec,
        spec_hash: build.manifest.spec_hash,
        exporter_version: build.manifest.exporter_version,
        mode: current.mode,
        prompt: current.prompt,
        timeout_s: current.timeoutS,
      });
      dispatch({ type: "active-run", run });
      dispatch({ type: "select-run", runId: run.run_id });
      dispatch({ type: "notice", notice: { kind: "info", text: `Run ${run.run_id} started (${run.mode}).` } });
      await refreshHistory();
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Could not start the run.",
        },
      });
    } finally {
      dispatch({ type: "starting", value: false });
    }
  }, [refreshHistory]);

  const cancelActiveRun = useCallback(async () => {
    const run = stateRef.current.activeRun;
    if (!run || TERMINAL_RUN_STATUSES.includes(run.status)) return;
    try {
      await apiCancelRun(run.run_id);
      dispatch({
        type: "notice",
        notice: { kind: "info", text: `Cancelling run ${run.run_id}…` },
      });
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Could not cancel the run.",
        },
      });
    }
  }, []);

  const selectRun = useCallback(async (runId: string | null) => {
    dispatch({ type: "select-run", runId });
    if (!runId) return;
    const current = stateRef.current;
    // The active run's live buffer is the freshest view while it runs.
    if (current.activeRun?.run_id === runId && !TERMINAL_RUN_STATUSES.includes(current.activeRun.status)) {
      dispatch({
        type: "trace",
        runId,
        events: current.activeEvents,
        raw: null,
        error: null,
      });
      return;
    }
    dispatch({ type: "trace-loading", value: true });
    try {
      const trace = await fetchTrace(runId);
      dispatch({
        type: "trace",
        runId,
        events: trace.events,
        raw: trace.raw,
        error: trace.error ?? null,
      });
    } catch {
      dispatch({
        type: "trace",
        runId,
        events: [],
        raw: null,
        error: "Could not load the trace for this run.",
      });
    }
  }, []);

  const downloadSelectedTrace = useCallback(async () => {
    const runId = stateRef.current.selectedRunId;
    if (!runId) return;
    try {
      await downloadTrace(runId);
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Trace download failed.",
        },
      });
    }
  }, []);

  const api = useMemo<RunApi>(
    () => ({
      state,
      dispatch,
      startRun,
      cancelActiveRun,
      selectRun,
      refreshHistory,
      downloadSelectedTrace,
    }),
    [state, startRun, cancelActiveRun, selectRun, refreshHistory, downloadSelectedTrace],
  );

  return <RunContext.Provider value={api}>{children}</RunContext.Provider>;
}
