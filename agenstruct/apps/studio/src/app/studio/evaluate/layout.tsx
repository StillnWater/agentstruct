import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Evaluation Studio — Agenstruct",
  description:
    "Evaluate a built harness against a reusable dataset — datasets, per-case results and metrics measured by the Python core.",
};

export default function EvaluateStudioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
