"use client";

import { Component, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { harnessComponents } from "@/lib/content";
import { tokens } from "@/lib/tokens";

const HarnessOrbit = dynamic(
  () => import("@/components/three/HarnessOrbit"),
  {
    ssr: false,
    loading: () => <SceneLoading />,
  },
);

function SceneLoading() {
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      role="status"
      aria-label="Loading 3D harness visualisation"
    >
      <div className="flex flex-col items-center gap-4">
        <span
          className="block h-28 w-28 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 35% 35%, #74ffed, #171f44 70%)",
            boxShadow: "0 0 80px rgba(116,255,237,0.35)",
            animation: "float 3s ease-in-out infinite",
          }}
        />
        <span className="text-sm text-mist-dim">Composing harness…</span>
      </div>
    </div>
  );
}

/** Error boundary: if WebGL / the 3D scene fails, show the 2D
 *  fallback composition instead of a blank panel. */
class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.setState({ failed: true });
  }

  render() {
    if (this.state.failed) return <HeroFallback />;
    return this.props.children;
  }
}

/**
 * 2D fallback with the same composition: luminous core, six labelled
 * nodes on glowing paths. Used when WebGL is unavailable.
 */
export function HeroFallback() {
  return (
    <div
      className="relative h-full w-full overflow-hidden"
      role="img"
      aria-label="Diagram of the six harness components around an agent core: Context Engineering, Memory, Tool Governance, Resource Governance, Recovery and Verification"
    >
      <svg
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        {harnessComponents.map((c) => {
          const x = 50 + c.position[0] * 20;
          const y = 50 - c.position[1] * 16;
          return (
            <line
              key={c.id}
              x1="50%"
              y1="50%"
              x2={`${x}%`}
              y2={`${y}%`}
              stroke={tokens.aqua}
              strokeOpacity="0.4"
              strokeWidth="1"
            />
          );
        })}
      </svg>
      <div
        className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-40 sm:w-40"
        style={{
          background:
            "radial-gradient(circle at 35% 35%, #74ffed 0%, #2dd4c4 35%, #171f44 75%)",
          boxShadow:
            "0 0 90px rgba(116,255,237,0.45), 0 0 180px rgba(116,255,237,0.18)",
        }}
      />
      {harnessComponents.map((c) => {
        const x = 50 + c.position[0] * 20;
        const y = 50 - c.position[1] * 16;
        return (
          <div
            key={c.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <span
              className="mb-1.5 block h-3 w-3 rounded-full"
              style={{
                background: c.highlight ? tokens.pink : tokens.aqua,
                boxShadow: `0 0 16px ${c.highlight ? tokens.pink : tokens.aqua}`,
                margin: "0 auto",
              }}
            />
            <span className="rounded-full border border-aqua/40 bg-ink/80 px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap text-mist backdrop-blur-md">
              {c.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Lazy-loaded 3D hero scene with reduced-motion support. */
export function HeroScene({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className={className} aria-hidden="false">
      <SceneErrorBoundary>
        <HarnessOrbit reducedMotion={Boolean(reduceMotion)} />
      </SceneErrorBoundary>
    </div>
  );
}
