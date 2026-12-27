/**
 * Central canvas (Milestone 2) — React Flow / XYFlow.
 *
 * Hub-and-spoke graph (see store.tsx): nodes are derived from the draft
 * spec, edges are derived from `present`. Dragging a primitive onto the
 * hub is a no-op (the membership edge already exists); connecting two
 * primitives is rejected with an explanation, because HarnessSpec has
 * no primitive-to-primitive dependencies. Deleting a membership edge
 * removes that primitive from the draft.
 */
"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  useReactFlow,
  type Connection,
  type Edge,
  type EdgeChangeset,
  type Node,
  type NodeChangeset,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { cn } from "@/lib/utils";
import { useStudio } from "@/lib/studio/store";
import {
  PRIMITIVE_HUB_HANDLE,
  PRIMITIVE_SLOTS,
  type PrimitiveId,
} from "@/lib/studio/types";
import { HubNode, PrimitiveNode } from "./nodes";

const nodeTypes = { primitive: PrimitiveNode, hub: HubNode };

function CanvasInner() {
  const { state, dispatch, addComponent, removeComponent, loadExample } = useStudio();
  const reactFlow = useReactFlow();
  const prevCount = useRef(state.present.length);

  // fitView runs once at mount, when the canvas may hold only the hub.
  // Re-fit whenever a component is added so the new node is never left
  // clipped outside the viewport (noticed on desktop + mobile).
  useEffect(() => {
    if (state.present.length > prevCount.current) {
      reactFlow.fitView({ padding: 0.25, maxZoom: 1, duration: 300 });
    }
    prevCount.current = state.present.length;
  }, [state.present.length, reactFlow]);

  const nodes: Node[] = useMemo(() => {
    const list: Node[] = [
      {
        id: "hub",
        type: "hub",
        position: state.positions.hub ?? { x: 500, y: 320 },
        data: {},
        selected: state.selected === "hub",
      },
    ];
    for (const id of state.present) {
      const component = state.registry?.components.find((c) => c.id === id);
      if (!component) continue;
      list.push({
        id,
        type: "primitive",
        // A draft loaded without positions (example load, or an older
        // autosave) must land on its fixed slot — never (0,0), where
        // all five primitives would stack on top of each other and only
        // the topmost could ever be clicked (found by M3 verification).
        position: state.positions[id] ?? PRIMITIVE_SLOTS[id],
        data: {
          component,
          side: id === "recovery" ? "left" : "right",
        },
        selected: state.selected === id,
      });
    }
    return list;
  }, [state.present, state.positions, state.registry, state.selected]);

  const edges: Edge[] = useMemo(
    () =>
      state.present.map((id) => ({
        id: `e-${id}-hub`,
        source: id,
        target: "hub",
        targetHandle: PRIMITIVE_HUB_HANDLE[id],
        type: "smoothstep",
        animated: false,
        style: { stroke: "#74ffed", strokeWidth: 1.5, opacity: 0.55 },
        data: { primitive: id },
      })),
    [state.present],
  );

  const onNodesChange = useCallback(
    (changeset: NodeChangeset) => {
      const changes = changeset.toArray();
      const selectChanges = changes.filter(
        (c): c is Extract<typeof c, { type: "select" }> => c.type === "select",
      );
      if (selectChanges.length > 0) {
        dispatch({
          type: "select-changes",
          changes: selectChanges.map((c) => ({ id: c.id, selected: c.selected })),
        });
      }
      for (const change of changes) {
        if (change.type === "position" && change.position) {
          dispatch({ type: "move-node", id: change.id, position: change.position });
        } else if (change.type === "remove") {
          if (change.id !== "hub") removeComponent(change.id as PrimitiveId);
        }
      }
    },
    [dispatch, removeComponent],
  );

  const onEdgesChange = useCallback(
    (changeset: EdgeChangeset) => {
      for (const change of changeset.toArray()) {
        if (change.type === "remove") {
          const primitive = (change as unknown as { id: string }).id.replace(/^e-/, "").replace(/-hub$/, "") as PrimitiveId;
          removeComponent(primitive);
        }
      }
    },
    [removeComponent],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target === "hub") {
        // Membership edge already exists (derived) — nothing to do.
        return;
      }
      dispatch({
        type: "set-notice",
        notice: {
          kind: "error",
          text: "Primitives don't connect to each other: HarnessSpec has no primitive-to-primitive dependencies. Every component applies to the whole harness — connect it to the hub instead.",
        },
      });
    },
    [dispatch],
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const id = event.dataTransfer.getData("application/agenstruct-component") as PrimitiveId;
      if (!id) return;
      if (state.present.includes(id)) {
        dispatch({
          type: "set-notice",
          notice: { kind: "info", text: "That component is already on the canvas — each primitive exists once per harness." },
        });
        return;
      }
      const position = reactFlow.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      addComponent(id, { x: position.x - 125, y: position.y - 60 });
    },
    [addComponent, dispatch, reactFlow, state.present],
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT") {
        return;
      }
      if ((event.key === "Delete" || event.key === "Backspace") && state.selected && state.selected !== "hub") {
        removeComponent(state.selected as PrimitiveId);
      }
    },
    [removeComponent, state.selected],
  );

  return (
    <div
      className="relative h-full w-full"
      style={{ colorScheme: "dark" }}
      onKeyDown={onKeyDown}
      tabIndex={0}
      aria-label="Harness canvas"
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onPaneClick={() => dispatch({ type: "select", id: null })}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.25, maxZoom: 1 }}
        minZoom={0.2}
        maxZoom={2}
        deleteKeyCode={null}
      >
        <Background variant={BackgroundVariant.Dots} gap={26} size={1} color="rgba(116,255,237,0.16)" />
        <Controls
          position="bottom-right"
          className="!border-line-soft !bg-panel !text-mist-dim [&_button]:!border-line-soft [&_button]:!bg-panel [&_button:hover]:!bg-abyss"
        />
      </ReactFlow>

      {state.present.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
          <div className="pointer-events-auto w-full max-w-md rounded-3xl border border-line-soft bg-panel/90 p-6 text-center shadow-panel backdrop-blur-sm">
            <p className="text-base font-semibold text-mist">Start with a component</p>
            <p className="mt-2 text-sm leading-relaxed text-mist-dim">
              Drag a component from the library on the left onto the canvas — or click its{" "}
              <span className="font-semibold text-aqua">+</span> button. Each primitive exists
              once per harness and connects to the hub in the middle: the harness itself.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-mist-dim">
              Name, model and eval cases live on the hub node. Select any node to configure it.
            </p>
            <button
              type="button"
              onClick={() => void loadExample()}
              className="mt-4 rounded-full border border-aqua/40 bg-aqua/5 px-5 py-2 text-sm font-semibold text-aqua transition-colors hover:border-aqua/70 hover:bg-aqua/10"
            >
              Or load the support-agent example
            </button>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-line-soft bg-ink/80 px-3 py-1 text-[11px] text-mist-dim backdrop-blur-sm">
        {state.present.length === 0
          ? "Empty canvas — hub only"
          : `${state.present.length} component${state.present.length === 1 ? "" : "s"} · edges are membership, not data flow`}
      </div>
    </div>
  );
}

export function StudioCanvas() {
  return (
    <div className={cn("relative h-full w-full bg-ink")}>
      <CanvasInner />
    </div>
  );
}
