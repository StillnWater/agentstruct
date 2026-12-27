# harnesslab — Agenstruct Python core

`harnesslab` is the Python engine for Agenstruct, the local-first visual IDE for agent harness engineering. The package name remains `harnesslab`; the product name is Agenstruct.

It provides:

- HarnessSpec Pydantic models and validation
- Five implemented harness primitives: context, memory, guardrails, cost, recovery
- Harness Lint
- Modular Python package compiler with vendored runtime
- FastAPI local service for the Studio
- Subprocess run supervision and JSONL traces
- Datasets, evaluations, deterministic replay, and A/B comparisons
- Failure Autopsy and CLI A/B experiment
- LiteLLM-based provider integration through environment variables

Runtime Verification, BYOA adapters, MCP, public SDK, and Custom Component SDK are planned, not implemented. Live provider execution code exists but has not been verified with a real provider key.

## Setup

```bash
cd harnesslab
python3 -m venv .venv
.venv/bin/pip install -e ".[dev]" fastapi uvicorn httpx
.venv/bin/harnesslab serve
```

The service binds to `http://127.0.0.1:8000` by default.

Windows PowerShell:

```powershell
cd harnesslab
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e ".[dev]" fastapi uvicorn httpx
.\.venv\Scripts\harnesslab.exe serve
```

Do not use `python -m harnesslab serve`; the package has no `__main__.py`.

## Build the example package

```bash
.venv/bin/harnesslab build examples/support-agent --out /tmp/out
cd /tmp/out/support-agent-harness
pip install -e .
python -m support_agent run "Where is order #4821?" --mock
python -m support_agent eval --dry-run
python -m support_agent lint
```

Mock mode runs real gates with a canned `[mock]` answer, $0, and no provider key. Dry-run is estimates only and makes no model call.

## Tests

```bash
.venv/bin/python -m pytest tests/ -q
```

## Structure

```text
harnesslab/
├── pyproject.toml
├── examples/support-agent/
├── src/harnesslab/
│   ├── primitives.py     # HarnessSpec and primitive models
│   ├── runtime.py        # execution loop, mock mode, trace events
│   ├── registry.py       # schemas from live Pydantic models
│   ├── server.py         # FastAPI local service
│   ├── package.py        # modular generated-package builder
│   ├── export.py         # legacy single-file exporter, CLI-only
│   ├── runs.py           # subprocess supervision, traces, redaction
│   ├── datasets.py       # dataset store and JSONL import/export
│   ├── evaluations.py    # evaluation manager and records
│   ├── evals.py          # evaluator logic
│   ├── replay.py         # deterministic trace validation/replay model
│   ├── comparisons.py    # A/B compatibility, classification, metrics
│   ├── lint.py           # Harness Lint rules
│   ├── autopsy.py        # Failure Autopsy
│   ├── ab.py             # CLI A/B experiment
│   └── cli.py            # harnesslab command-line interface
└── tests/                # 12 test files
```

## Security notes

- Provider keys come from environment variables only.
- Provider status returns booleans and env var names, never key values.
- Harness execution runs in a separate subprocess, but that is not a hardened sandbox. Only run code you trust.
- Never commit private traces, local runtime data, or credentials.

## License

MIT. See the [LICENSE](../LICENSE) file at the repository root.
