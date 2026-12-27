import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Run Studio — Agenstruct",
  description:
    "Execute a built harness in a separate Python process, watch real runtime events, and inspect the JSONL trace.",
};

export default function RunStudioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
