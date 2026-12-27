/**
 * Evaluation Studio state (Milestone 5A, PRD §5.18, F17).
 *
 * The backend is authoritative: datasets, evaluations, metrics and
 * per-case results all come from the Python core (see
 * src/lib/evaluate/api.ts). This store only holds *which* dataset is
 * being edited, *which* evaluation is being watched, and the live
 * record the SSE stream fills in. Nothing here invents evaluation
 * state.
 *
 * Built-harness selection follows the Run Studio exactly: the latest
 * successful build is read from localStorage (BUILD_STORAGE_KEY) and
 * is executed only when the current draft still matches the draft the
 * build was made from — otherwise the build is outdated and the
 * studio refuses to evaluate it until the user rebuilds. The server
 * re-checks both fingerprints at evaluation creation, so a stale
 * build or an edited dataset cannot slip through even if this check
 * is bypassed.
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
import { checkCoreHealth } from "@/lib/studio/api";
import type { BuildResult } from "@/lib/studio/types";
import { fetchProviders } from "@/lib/run/api";
import { loadBuildFromStorage } from "@/lib/run/store";
import type { ProvidersStatus } from "@/lib/run/types";
import {
  cancelEvaluation as apiCancelEvaluation,
  createEvaluation,
  downloadEvaluation,
  fetchDataset,
  fetchDatasets,
  fetchEvaluation,
  fetchEvaluationTrace,
  fetchEvaluations,
  subscribeEvaluationEvents,
} from "./api";
import {
  createComparison as apiCreateComparison,
  fetchComparison as apiFetchComparison,
  fetchComparisons as apiFetchComparisons,
  previewComparison as apiPreviewComparison,
} from "@/lib/compare/api";
import type {
  ComparisonPreview,
  ComparisonRecord,
  ComparisonSummary,
} from "@/lib/compare/types";
import {
  TERMINAL_EVAL_STATUSES,
  type Dataset,
  type EvalMode,
  type EvaluationRecord,
  type EvaluationSummary,
} from "./types";

export type CoreStatus = "checking" | "online" | "offline";
export type EvalTab = "overview" | "datasets" | "evaluations" | "results" | "compare";
export type Notice = { kind: "info" | "error"; text: string };

export interface EvaluateState {
  core: CoreStatus;
  providers: ProvidersStatus | null;
  build: BuildResult | null;
  buildOutdated: boolean;
  buildLoaded: boolean;
  tab: EvalTab;
  datasets: Dataset[];
  datasetsLoaded: boolean;
  /** Dataset open in the editor (full detail, cases included). */
  editingDataset: Dataset | null;
  /** Dataset chosen in the evaluation setup. */
  setupDatasetId: string | null;
  evaluations: EvaluationSummary[];
  evaluationsLoaded: boolean;
  /** The evaluation currently executing (or most recently started). */
  activeEvaluation: EvaluationRecord | null;
  /** The evaluation whose results are shown. */
  selectedEvaluationId: string | null;
  selectedEvaluation: EvaluationRecord | null;
  selectedCaseName: string | null;
  /** Trace events for the selected case (from the evaluation record). */
  selectedCaseTrace: Array<Record<string, unknown>> | null;
  selectedCaseTraceRaw: string | null;
  traceLoading: boolean;
  traceError: string | null;
  mode: EvalMode;
  liveAck: boolean;
  timeoutS: number;
  notice: Notice | null;
  starting: boolean;
  /** Harness A/B comparison (Milestone 5B-2, PRD §5.20, F19). The
   *  core is authoritative: the preview and the created record both
   *  come from the server; this store only holds the selection. */
  comparisons: ComparisonSummary[];
  comparisonsLoaded: boolean;
  selectedComparison: ComparisonRecord | null;
  selectedComparisonId: string | null;
  compareBaselineId: string | null;
  compareCandidateId: string | null;
  comparePreview: ComparisonPreview | null;
  previewLoading: boolean;
  creatingComparison: boolean;
}

type Action =
  | { type: "core"; status: CoreStatus }
  | { type: "providers"; providers: ProvidersStatus }
  | { type: "build"; build: BuildResult | null; outdated: boolean }
  | { type: "tab"; tab: EvalTab }
  | { type: "datasets"; datasets: Dataset[] }
  | { type: "editing-dataset"; dataset: Dataset | null }
  | { type: "setup-dataset"; datasetId: string | null }
  | { type: "evaluations"; evaluations: EvaluationSummary[] }
  | { type: "active-evaluation"; evaluation: EvaluationRecord | null }
  | { type: "selected-evaluation"; evaluation: EvaluationRecord | null }
  /** Refresh the selected record in place (live SSE/poll updates) —
   *  unlike "selected-evaluation" this keeps the inspector's case
   *  selection and loaded trace. */
  | { type: "selected-evaluation-refresh"; evaluation: EvaluationRecord }
  | { type: "select-case"; name: string | null }
  | {
      type: "case-trace";
      events: Array<Record<string, unknown>> | null;
      raw: string | null;
      error: string | null;
    }
  | { type: "trace-loading"; value: boolean }
  | { type: "mode"; mode: EvalMode }
  | { type: "live-ack"; value: boolean }
  | { type: "timeout"; value: number }
  | { type: "notice"; notice: Notice | null }
  | { type: "starting"; value: boolean }
  | { type: "comparisons"; comparisons: ComparisonSummary[] }
  | { type: "selected-comparison"; comparison: ComparisonRecord | null }
  | {
      type: "compare-selection";
      side: "baseline" | "candidate";
      evalId: string | null;
    }
  | { type: "compare-preview"; preview: ComparisonPreview | null }
  | { type: "preview-loading"; value: boolean }
  | { type: "creating-comparison"; value: boolean };

const initialState: EvaluateState = {
  core: "checking",
  providers: null,
  build: null,
  buildOutdated: false,
  buildLoaded: false,
  tab: "overview",
  datasets: [],
  datasetsLoaded: false,
  editingDataset: null,
  setupDatasetId: null,
  evaluations: [],
  evaluationsLoaded: false,
  activeEvaluation: null,
  selectedEvaluationId: null,
  selectedEvaluation: null,
  selectedCaseName: null,
  selectedCaseTrace: null,
  selectedCaseTraceRaw: null,
  traceLoading: false,
  traceError: null,
  mode: "dry-run",
  liveAck: false,
  timeoutS: 300,
  notice: null,
  starting: false,
  comparisons: [],
  comparisonsLoaded: false,
  selectedComparison: null,
  selectedComparisonId: null,
  compareBaselineId: null,
  compareCandidateId: null,
  comparePreview: null,
  previewLoading: false,
  creatingComparison: false,
};

function reducer(state: EvaluateState, action: Action): EvaluateState {
  switch (action.type) {
    case "core":
      return { ...state, core: action.status };
    case "providers":
      return { ...state, providers: action.providers };
    case "build":
      return { ...state, build: action.build, buildOutdated: action.outdated, buildLoaded: true };
    case "tab":
      return { ...state, tab: action.tab };
    case "datasets":
      return { ...state, datasets: action.datasets, datasetsLoaded: true };
    case "editing-dataset":
      return { ...state, editingDataset: action.dataset };
    case "setup-dataset":
      return { ...state, setupDatasetId: action.datasetId };
    case "evaluations":
      return { ...state, evaluations: action.evaluations, evaluationsLoaded: true };
    case "active-evaluation":
      return { ...state, activeEvaluation: action.evaluation };
    case "selected-evaluation":
      return {
        ...state,
        selectedEvaluation: action.evaluation,
        selectedEvaluationId: action.evaluation ? action.evaluation.eval_id : state.selectedEvaluationId,
        selectedCaseName: null,
        selectedCaseTrace: null,
        selectedCaseTraceRaw: null,
        traceError: null,
      };
    case "selected-evaluation-refresh":
      // Only refresh the record actually being inspected.
      if (state.selectedEvaluationId !== action.evaluation.eval_id) return state;
      return {
        ...state,
        selectedEvaluation: action.evaluation,
      };
    case "select-case":
      return {
        ...state,
        selectedCaseName: action.name,
        selectedCaseTrace: null,
        selectedCaseTraceRaw: null,
        traceError: null,
      };
    case "case-trace":
      return {
        ...state,
        selectedCaseTrace: action.events,
        selectedCaseTraceRaw: action.raw,
        traceError: action.error,
        traceLoading: false,
      };
    case "trace-loading":
      return { ...state, traceLoading: action.value };
    case "mode":
      return { ...state, mode: action.mode };
    case "live-ack":
      return { ...state, liveAck: action.value };
    case "timeout":
      return { ...state, timeoutS: action.value };
    case "notice":
      return { ...state, notice: action.notice };
    case "starting":
      return { ...state, starting: action.value };
    case "comparisons":
      return { ...state, comparisons: action.comparisons, comparisonsLoaded: true };
    case "selected-comparison":
      return {
        ...state,
        selectedComparison: action.comparison,
        selectedComparisonId: action.comparison
          ? action.comparison.comparison_id
          : state.selectedComparisonId,
      };
    case "compare-selection":
      // A changed selection invalidates the preview — the Compare
      // tab re-runs it for the new pair.
      return {
        ...state,
        compareBaselineId:
          action.side === "baseline" ? action.evalId : state.compareBaselineId,
        compareCandidateId:
          action.side === "candidate" ? action.evalId : state.compareCandidateId,
        comparePreview: null,
      };
    case "compare-preview":
      return { ...state, comparePreview: action.preview, previewLoading: false };
    case "preview-loading":
      return { ...state, previewLoading: action.value };
    case "creating-comparison":
      return { ...state, creatingComparison: action.value };
    default:
      return state;
  }
}

export interface EvaluateApi {
  state: EvaluateState;
  dispatch: React.Dispatch<Action>;
  refreshDatasets: () => Promise<void>;
  openDatasetEditor: (datasetId: string | null) => Promise<void>;
  refreshEvaluations: () => Promise<void>;
  selectEvaluation: (evalId: string | null) => Promise<void>;
  startEvaluation: () => Promise<void>;
  cancelActiveEvaluation: () => Promise<void>;
  selectCase: (name: string | null) => Promise<void>;
  downloadSelectedEvaluation: () => Promise<void>;
  refreshComparisons: () => Promise<void>;
  selectComparison: (comparisonId: string | null) => Promise<void>;
  runComparePreview: () => Promise<void>;
  createComparison: () => Promise<void>;
}

const EvaluateContext = createContext<EvaluateApi | null>(null);

export function useEvaluate(): EvaluateApi {
  const api = useContext(EvaluateContext);
  if (!api) throw new Error("useEvaluate must be used inside EvaluateProvider");
  return api;
}

export function EvaluateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const sseCloseRef = useRef<(() => void) | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshDatasets = useCallback(async () => {
    if (stateRef.current.core !== "online") return;
    try {
      dispatch({ type: "datasets", datasets: await fetchDatasets() });
    } catch {
      /* a failed refresh leaves the last list in place; the core pill shows it */
    }
  }, []);

  const refreshEvaluations = useCallback(async () => {
    if (stateRef.current.core !== "online") return;
    try {
      dispatch({ type: "evaluations", evaluations: await fetchEvaluations() });
    } catch {
      /* same as datasets: non-fatal */
    }
  }, []);

  const refreshComparisons = useCallback(async () => {
    if (stateRef.current.core !== "online") return;
    try {
      dispatch({ type: "comparisons", comparisons: await apiFetchComparisons() });
    } catch {
      /* same as datasets: non-fatal */
    }
  }, []);

  const selectComparison = useCallback(async (comparisonId: string | null) => {
    if (!comparisonId) {
      dispatch({ type: "selected-comparison", comparison: null });
      return;
    }
    try {
      dispatch({
        type: "selected-comparison",
        comparison: await apiFetchComparison(comparisonId),
      });
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Could not load the comparison.",
        },
      });
    }
  }, []);

  const runComparePreview = useCallback(async () => {
    const current = stateRef.current;
    if (!current.compareBaselineId || !current.compareCandidateId) {
      dispatch({ type: "compare-preview", preview: null });
      return;
    }
    if (current.core !== "online") return;
    dispatch({ type: "preview-loading", value: true });
    try {
      dispatch({
        type: "compare-preview",
        preview: await apiPreviewComparison({
          baseline_eval_id: current.compareBaselineId,
          candidate_eval_id: current.compareCandidateId,
        }),
      });
    } catch (err) {
      dispatch({ type: "preview-loading", value: false });
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Could not check compatibility.",
        },
      });
    }
  }, []);

  const createComparison = useCallback(async () => {
    const current = stateRef.current;
    if (current.creatingComparison) return;
    if (!current.compareBaselineId || !current.compareCandidateId) return;
    if (current.comparePreview && !current.comparePreview.compatible) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: "These two evaluations cannot be compared — see the compatibility checks above.",
        },
      });
      return;
    }
    dispatch({ type: "creating-comparison", value: true });
    try {
      const comparison = await apiCreateComparison({
        baseline_eval_id: current.compareBaselineId,
        candidate_eval_id: current.compareCandidateId,
      });
      dispatch({ type: "selected-comparison", comparison });
      dispatch({
        type: "notice",
        notice: { kind: "info", text: `Comparison ${comparison.comparison_id} created.` },
      });
      await refreshComparisons();
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Could not create the comparison.",
        },
      });
    } finally {
      dispatch({ type: "creating-comparison", value: false });
    }
  }, [refreshComparisons]);

  const openDatasetEditor = useCallback(async (datasetId: string | null) => {
    if (!datasetId) {
      dispatch({ type: "editing-dataset", dataset: null });
      return;
    }
    try {
      dispatch({ type: "editing-dataset", dataset: await fetchDataset(datasetId) });
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Could not load the dataset.",
        },
      });
    }
  }, []);

  const selectEvaluation = useCallback(async (evalId: string | null) => {
    if (!evalId) {
      dispatch({ type: "selected-evaluation", evaluation: null });
      return;
    }
    const current = stateRef.current;
    // The active evaluation's live record is the freshest view.
    if (current.activeEvaluation?.eval_id === evalId) {
      dispatch({ type: "selected-evaluation", evaluation: current.activeEvaluation });
      return;
    }
    try {
      dispatch({
        type: "selected-evaluation",
        evaluation: await fetchEvaluation(evalId),
      });
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Could not load the evaluation.",
        },
      });
    }
  }, []);

  // Mount: build record, core health, providers, datasets, evaluations.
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
          /* providers stay null; the setup panel explains */
        }
        try {
          dispatch({ type: "datasets", datasets: await fetchDatasets() });
        } catch {
          /* datasets stay empty until the core responds */
        }
        try {
          dispatch({ type: "evaluations", evaluations: await fetchEvaluations() });
        } catch {
          /* evaluations stay empty until the core responds */
        }
        try {
          dispatch({ type: "comparisons", comparisons: await apiFetchComparisons() });
        } catch {
          /* comparisons stay empty until the core responds */
        }
      }
    };
    void load();
    const timer = setInterval(() => {
      void (async () => {
        const online = await checkCoreHealth();
        if (cancelled) return;
        dispatch({ type: "core", status: online ? "online" : "offline" });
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

  const finishEvaluation = useCallback(
    async (evaluation: EvaluationRecord) => {
      await refreshEvaluations();
      const current = stateRef.current;
      if (current.selectedEvaluationId === evaluation.eval_id) {
        try {
          dispatch({
            type: "selected-evaluation-refresh",
            evaluation: await fetchEvaluation(evaluation.eval_id),
          });
        } catch {
          /* the selected record keeps the live copy */
        }
      }
    },
    [refreshEvaluations],
  );

  // Live updates for the active evaluation: SSE first, polling fallback.
  useEffect(() => {
    const evaluation = state.activeEvaluation;
    if (!evaluation || TERMINAL_EVAL_STATUSES.includes(evaluation.status)) {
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
        const fresh = await fetchEvaluation(evaluation.eval_id);
        dispatch({ type: "active-evaluation", evaluation: fresh });
        dispatch({ type: "selected-evaluation-refresh", evaluation: fresh });
        if (TERMINAL_EVAL_STATUSES.includes(fresh.status)) {
          void finishEvaluation(fresh);
        }
      } catch {
        /* a failed poll is retried on the next tick */
      }
    };
    const startPolling = () => {
      if (pollTimerRef.current || stopped) return;
      pollTimerRef.current = setInterval(() => void poll(), 2000);
    };
    sseCloseRef.current = subscribeEvaluationEvents(
      evaluation.eval_id,
      (msg) => {
        if (stopped) return;
        dispatch({ type: "active-evaluation", evaluation: msg.evaluation });
        dispatch({ type: "selected-evaluation-refresh", evaluation: msg.evaluation });
        if (TERMINAL_EVAL_STATUSES.includes(msg.evaluation.status)) {
          void finishEvaluation(msg.evaluation);
        }
      },
      () => {
        if (pollTimerRef.current) {
          clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
        }
      },
      () => {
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
    // Depends on eval id + status only: re-subscribing on every SSE
    // update would tear down the stream it is listening to.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.activeEvaluation?.eval_id, state.activeEvaluation?.status, finishEvaluation]);

  const startEvaluation = useCallback(async () => {
    const current = stateRef.current;
    if (current.starting) return;
    const { build, outdated } = loadBuildFromStorage();
    dispatch({ type: "build", build, outdated });
    if (current.core !== "online") {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: "Python core is offline — start it first: harnesslab serve (see the top bar).",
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
          text: "The build is outdated — the draft changed since the last build. Rebuild in the Build Studio before evaluating.",
        },
      });
      return;
    }
    const dataset = current.datasets.find((d) => d.id === current.setupDatasetId);
    if (!dataset) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: "Select a dataset first — create one in the Datasets tab if none exists yet.",
        },
      });
      return;
    }
    if (dataset.case_count === 0) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: "That dataset has no cases — add cases before evaluating.",
        },
      });
      return;
    }
    if (current.mode === "live" && !current.liveAck) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: "Acknowledge the live-evaluation cost warning before running against a real provider.",
        },
      });
      return;
    }
    dispatch({ type: "starting", value: true });
    try {
      const { evaluation } = await createEvaluation({
        spec: build.builtSpec,
        spec_hash: build.manifest.spec_hash,
        exporter_version: build.manifest.exporter_version,
        dataset_id: dataset.id,
        dataset_fingerprint: dataset.fingerprint,
        mode: current.mode,
        timeout_s: current.timeoutS,
      });
      dispatch({ type: "active-evaluation", evaluation });
      dispatch({ type: "selected-evaluation", evaluation });
      dispatch({ type: "tab", tab: "results" });
      dispatch({
        type: "notice",
        notice: { kind: "info", text: `Evaluation ${evaluation.eval_id} started (${evaluation.mode}).` },
      });
      await refreshEvaluations();
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Could not start the evaluation.",
        },
      });
    } finally {
      dispatch({ type: "starting", value: false });
    }
  }, [refreshEvaluations]);

  const cancelActiveEvaluation = useCallback(async () => {
    const evaluation = stateRef.current.activeEvaluation;
    if (!evaluation || TERMINAL_EVAL_STATUSES.includes(evaluation.status)) return;
    try {
      await apiCancelEvaluation(evaluation.eval_id);
      dispatch({
        type: "notice",
        notice: { kind: "info", text: `Cancelling evaluation ${evaluation.eval_id}…` },
      });
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Could not cancel the evaluation.",
        },
      });
    }
  }, []);

  const selectCase = useCallback(async (name: string | null) => {
    dispatch({ type: "select-case", name });
    if (!name) return;
    const current = stateRef.current;
    const evaluation = current.selectedEvaluation;
    if (!evaluation) return;
    const result = evaluation.results.find((r) => r.name === name);
    const traceId = result?.trace_id;
    if (!traceId) {
      // No trace was captured for this case (dry-run, blocked, or an
      // error before the run started) — say so instead of inventing one.
      dispatch({
        type: "case-trace",
        events: null,
        raw: null,
        error: "No trace was captured for this case.",
      });
      return;
    }
    dispatch({ type: "trace-loading", value: true });
    try {
      const trace = await fetchEvaluationTrace(evaluation.eval_id, traceId);
      dispatch({
        type: "case-trace",
        events: trace.events as Array<Record<string, unknown>>,
        raw: trace.raw,
        error: null,
      });
    } catch {
      dispatch({
        type: "case-trace",
        events: null,
        raw: null,
        error: "Could not load the trace for this case.",
      });
    }
  }, []);

  const downloadSelectedEvaluation = useCallback(async () => {
    const evalId = stateRef.current.selectedEvaluationId;
    if (!evalId) return;
    try {
      await downloadEvaluation(evalId);
    } catch (err) {
      dispatch({
        type: "notice",
        notice: {
          kind: "error",
          text: err instanceof Error ? err.message : "Evaluation download failed.",
        },
      });
    }
  }, []);

  const api = useMemo<EvaluateApi>(
    () => ({
      state,
      dispatch,
      refreshDatasets,
      openDatasetEditor,
      refreshEvaluations,
      selectEvaluation,
      startEvaluation,
      cancelActiveEvaluation,
      selectCase,
      downloadSelectedEvaluation,
      refreshComparisons,
      selectComparison,
      runComparePreview,
      createComparison,
    }),
    [
      state,
      refreshDatasets,
      openDatasetEditor,
      refreshEvaluations,
      selectEvaluation,
      startEvaluation,
      cancelActiveEvaluation,
      selectCase,
      downloadSelectedEvaluation,
      refreshComparisons,
      selectComparison,
      runComparePreview,
      createComparison,
    ],
  );

  return <EvaluateContext.Provider value={api}>{children}</EvaluateContext.Provider>;
}
