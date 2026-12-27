/**
 * Generated Source Inspector (Milestone 3) — full-screen IDE-style overlay.
 *
 * LEFT: file tree of the built package. CENTER: the selected file's
 * actual generated source, lightly syntax-highlighted. RIGHT: file
 * metadata + build info. Every byte shown comes from the export
 * preview the Python core produced — never placeholder code.
 */
"use client";

import { useMemo, useState } from "react";
import { Check, ChevronRight, Copy, Download, FileCode2, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { highlightCode, languageForPath } from "@/lib/studio/highlight";
import { useStudio } from "@/lib/studio/store";
import type { ExportFile } from "@/lib/studio/types";

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(1)} KB`;
}

type TreeNode = {
  name: string;
  path: string;
  children: TreeNode[];
  file: ExportFile | null;
};

function buildTree(files: ExportFile[]): TreeNode {
  const root: TreeNode = { name: "", path: "", children: [], file: null };
  for (const f of files) {
    const parts = f.path.split("/");
    let node = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      let child = node.children.find((c) => c.name === part);
      if (!child) {
        child = { name: part, path: parts.slice(0, i + 1).join("/"), children: [], file: null };
        node.children.push(child);
      }
      if (isFile) child.file = f;
      node = child;
    }
  }
  return root;
}

function TreeView({
  node,
  depth,
  selected,
  onSelect,
}: {
  node: TreeNode;
  depth: number;
  selected: string | null;
  onSelect: (path: string) => void;
}) {
  const [open, setOpen] = useState(true);
  if (node.file) {
    const isPy = node.path.endsWith(".py");
    return (
      <button
        type="button"
        onClick={() => onSelect(node.path)}
        className={cn(
          "flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs transition-colors",
          selected === node.path ? "bg-aqua/10 text-aqua" : "text-mist-dim hover:bg-white/5 hover:text-mist",
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        {isPy ? <FileCode2 size={13} className="shrink-0" /> : <FileText size={13} className="shrink-0" />}
        <span className="truncate font-mono">{node.name}</span>
      </button>
    );
  }
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-1 rounded-md px-2 py-1 text-left text-xs font-semibold text-mist transition-colors hover:bg-white/5"
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        <ChevronRight size={13} className={cn("shrink-0 transition-transform", open && "rotate-90")} />
        <span className="truncate font-mono">{node.name || "(root)"}</span>
      </button>
      {open &&
        node.children.map((c) => (
          <TreeView key={c.path} node={c} depth={depth + 1} selected={selected} onSelect={onSelect} />
        ))}
    </div>
  );
}

export function SourceInspector() {
  const { state, dispatch, downloadBuild } = useStudio();
  const [copied, setCopied] = useState(false);
  const result = state.build.result;
  const manifest = result?.manifest;
  const files = useMemo(() => result?.files ?? [], [result]);

  const tree = useMemo(() => buildTree(files), [files]);
  const selectedPath = state.build.viewerFile ?? files[0]?.path ?? null;
  const selected = files.find((f) => f.path === selectedPath) ?? files[0] ?? null;

  if (!state.build.viewerOpen || !result || !manifest || !selected) return null;

  const copySource = async () => {
    try {
      await navigator.clipboard.writeText(selected.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the source is still visible */
    }
  };

  const lines = selected.content.split("\n").length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Generated source inspector"
      className="fixed inset-0 z-50 flex flex-col bg-ink"
    >
      <header className="flex flex-wrap items-center gap-3 border-b border-line-soft bg-ink-soft px-4 py-3">
        <FileCode2 size={18} className="text-aqua" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-mist">
            {manifest.package} <span className="font-normal text-mist-dim">— generated Python package</span>
          </p>
          <p className="truncate font-mono text-[11px] text-mist-dim">
            {manifest.root_dir}/ · exporter v{manifest.exporter_version} · spec{" "}
            {manifest.spec_hash.slice(0, 12)} · built{" "}
            {new Date(manifest.built_at).toLocaleString()}
            {state.build.outdated ? " · outdated — the draft changed since this build" : ""}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => void copySource()}
            className="flex items-center gap-1.5 rounded-full border border-line-soft px-3 py-1.5 text-xs font-medium text-mist-dim hover:border-aqua/40 hover:text-mist"
          >
            {copied ? <Check size={13} className="text-aqua" /> : <Copy size={13} />}
            {copied ? "Copied" : "Copy file"}
          </button>
          <button
            type="button"
            onClick={() => void downloadBuild()}
            className="flex items-center gap-1.5 rounded-full bg-pink px-4 py-1.5 text-xs font-bold text-ink hover:opacity-90"
          >
            <Download size={13} /> Download Python Package
          </button>
          <button
            type="button"
            aria-label="Close source inspector"
            onClick={() => dispatch({ type: "set-viewer", open: false })}
            className="rounded-md p-2 text-mist-dim hover:bg-white/5 hover:text-mist"
          >
            <X size={16} />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="w-[240px] shrink-0 overflow-y-auto border-r border-line-soft bg-ink-soft/60 p-2">
          <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-dim">
            {manifest.root_dir}/
          </p>
          {tree.children.map((c) => (
            <TreeView
              key={c.path}
              node={c}
              depth={0}
              selected={selected.path}
              onSelect={(path) => dispatch({ type: "set-viewer", open: true, file: path })}
            />
          ))}
          <p className="mt-3 px-2 text-[11px] leading-relaxed text-mist-faint">
            {manifest.file_count} files · {formatBytes(manifest.total_bytes)}. Source is the actual
            exporter output — vendored runtime modules are the real harnesslab implementation,
            copied verbatim.
          </p>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 border-b border-line-soft px-4 py-2">
            <span className="truncate font-mono text-xs font-semibold text-mist">{selected.path}</span>
            <span className="rounded-full border border-line-soft px-2 py-0.5 text-[10px] text-mist-dim">
              {languageForPath(selected.path)}
            </span>
            <span className="ml-auto shrink-0 text-[11px] text-mist-dim">
              {lines} lines · {formatBytes(selected.size_bytes)} · sha256{" "}
              <span className="font-mono">{selected.sha256.slice(0, 12)}</span>
            </span>
          </div>
          <pre className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[13px] leading-relaxed text-mist">
            {highlightCode(selected.path, selected.content)}
          </pre>
        </main>

        <aside className="hidden w-[260px] shrink-0 overflow-y-auto border-l border-line-soft bg-ink-soft/60 p-4 md:block">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-dim">Build</p>
          <dl className="mt-2 space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-mist-dim">Package</dt>
              <dd className="font-mono text-mist">{manifest.package}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-mist-dim">Exporter</dt>
              <dd className="font-mono text-mist">v{manifest.exporter_version}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-mist-dim">Spec hash</dt>
              <dd className="font-mono text-mist">{manifest.spec_hash.slice(0, 12)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-mist-dim">Artifact</dt>
              <dd className="font-mono text-mist">{manifest.zip_sha256.slice(0, 12)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-mist-dim">Files</dt>
              <dd className="font-mono text-mist">{manifest.file_count}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-mist-dim">Size</dt>
              <dd className="font-mono text-mist">{formatBytes(manifest.total_bytes)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-mist-dim">Downloaded</dt>
              <dd className="font-mono text-mist">
                {result.downloadedAt ? new Date(result.downloadedAt).toLocaleTimeString() : "not yet"}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-dim">
            Run it (outside Agenstruct)
          </p>
          <pre className="mt-2 overflow-x-auto rounded-lg border border-line-soft bg-ink p-3 font-mono text-[11px] leading-relaxed text-mist-dim">
{`cd ${manifest.root_dir}
pip install -e .
python -m ${manifest.package} run "Hello" --mock`}
          </pre>
          <p className="mt-3 text-[11px] leading-relaxed text-mist-faint">
            Live runs need a provider key in the environment (e.g. OPENAI_API_KEY) — never in the
            generated source. Mock mode (--mock) runs offline for $0 and is labelled mock.
          </p>
        </aside>
      </div>
    </div>
  );
}
