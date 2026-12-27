/**
 * Minimal syntax highlighter (Milestone 3) — no new dependency.
 *
 * A single-pass regex tokenizer for Python, YAML/TOML and JSON, enough
 * for a readable IDE-style code view. Plain text for Markdown/README.
 * Returns React nodes; never uses dangerouslySetInnerHTML.
 */
import type { ReactNode } from "react";

const PY_KEYWORDS =
  /^(import|from|as|def|class|return|if|elif|else|for|while|try|except|finally|with|raise|pass|break|continue|and|or|not|in|is|None|True|False|lambda|yield|assert|del|global|nonlocal|async|await)$/;

type Token = { text: string; cls: string | null };

function tokenizePython(code: string): Token[] {
  // One regex, alternation order matters: comments, strings (triple-
  // quoted first — they span lines, so the single-line alternative
  // must not fragment a docstring into prose words), decorators,
  // numbers, then identifiers/keywords, then everything else.
  const re =
    /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(@[A-Za-z_][\w.]*)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
  const tokens: Token[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code)) !== null) {
    if (m.index > last) tokens.push({ text: code.slice(last, m.index), cls: null });
    const [full, comment, str, deco, num, ident] = m;
    if (comment) tokens.push({ text: full, cls: "text-mist-faint italic" });
    else if (str) tokens.push({ text: full, cls: "text-[#FFB86B]" });
    else if (deco) tokens.push({ text: full, cls: "text-pink" });
    else if (num) tokens.push({ text: full, cls: "text-[#FFB86B]" });
    else if (ident) {
      tokens.push({
        text: full,
        cls: PY_KEYWORDS.test(ident)
          ? "text-pink"
          : /^(def|class)$/.test(ident)
            ? "text-pink"
            : /[A-Z]/.test(ident[0])
              ? "text-[#FFD479]"
              : null,
      });
    } else tokens.push({ text: full, cls: null });
    last = m.index + full.length;
  }
  if (last < code.length) tokens.push({ text: code.slice(last), cls: null });
  // Colour the identifier after `def`/`class` as a definition name.
  for (let i = 0; i < tokens.length - 2; i++) {
    if ((tokens[i].text === "def" || tokens[i].text === "class") && tokens[i + 1].text.trim() === "") {
      tokens[i + 2].cls = "text-aqua";
    }
  }
  return tokens;
}

function tokenizeYaml(code: string): Token[] {
  const tokens: Token[] = [];
  for (const line of code.split("\n")) {
    const commentAt = line.indexOf(" #");
    const main = commentAt >= 0 ? line.slice(0, commentAt) : line;
    const comment = commentAt >= 0 ? line.slice(commentAt + 1) : "";
    const keyMatch = /^(\s*)([^:\s][^:]*)(:)(.*)$/.exec(main);
    if (keyMatch) {
      tokens.push(
        { text: keyMatch[1], cls: null },
        { text: keyMatch[2], cls: "text-aqua" },
        { text: keyMatch[3], cls: "text-mist-faint" },
        { text: keyMatch[4], cls: "text-[#FFB86B]" },
      );
    } else if (main.trim().startsWith("- ")) {
      tokens.push({ text: main.slice(0, main.indexOf("-") + 2), cls: "text-pink" });
      tokens.push({ text: main.slice(main.indexOf("-") + 2), cls: "text-[#FFB86B]" });
    } else {
      tokens.push({ text: main, cls: null });
    }
    if (comment) tokens.push({ text: comment, cls: "text-mist-faint italic" });
    tokens.push({ text: "\n", cls: null });
  }
  return tokens;
}

function tokenizeToml(code: string): Token[] {
  const tokens: Token[] = [];
  for (const line of code.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("#")) {
      tokens.push({ text: line, cls: "text-mist-faint italic" });
    } else if (/^\[.*\]$/.test(trimmed)) {
      tokens.push({ text: line, cls: "text-aqua" });
    } else {
      const eq = line.indexOf("=");
      if (eq > 0) {
        tokens.push(
          { text: line.slice(0, eq), cls: "text-aqua" },
          { text: "=", cls: "text-mist-faint" },
          { text: line.slice(eq + 1), cls: "text-[#FFB86B]" },
        );
      } else {
        tokens.push({ text: line, cls: null });
      }
    }
    tokens.push({ text: "\n", cls: null });
  }
  return tokens;
}

export function languageForPath(path: string): "python" | "yaml" | "toml" | "json" | "text" {
  if (path.endsWith(".py")) return "python";
  if (path.endsWith(".yaml") || path.endsWith(".yml") || path.endsWith(".jsonl")) return "yaml";
  if (path.endsWith(".toml")) return "toml";
  if (path.endsWith(".json")) return "json";
  return "text";
}

export function highlightCode(path: string, code: string): ReactNode {
  const lang = languageForPath(path);
  const tokens: Token[] =
    lang === "python"
      ? tokenizePython(code)
      : lang === "yaml" || lang === "json"
        ? tokenizeYaml(code)
        : lang === "toml"
          ? tokenizeToml(code)
          : [{ text: code, cls: null }];
  return tokens.map((t, i) =>
    t.cls ? (
      <span key={i} className={t.cls}>
        {t.text}
      </span>
    ) : (
      <span key={i}>{t.text}</span>
    ),
  );
}
