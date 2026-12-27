import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Replay — Agenstruct",
  description:
    "Deterministic replay of a recorded evaluation case execution — read-only, no provider calls.",
};

export default function ReplayLayout({ children }: { children: React.ReactNode }) {
  return children;
}
