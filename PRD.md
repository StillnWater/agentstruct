# Agenstruct — Product Requirements Document (PRD)

> **Status:** Product direction approved; technical design and implementation pending  
> **Version:** 1.0  
> **Last updated:** 2026-12-08  
> **Working name:** Agenstruct *(provisional — complete name, domain, package-registry, GitHub and trademark checks before public branding)*  
> **Category:** Open-source, local-first Agent Harness Engineering IDE  
> **Primary implementation language:** Python  
> **Primary users:** AI engineers, independent developers and students  

---

## 0. Instructions for AI Coding Agents

This document is the **source of truth** for the Agenstruct project. Any AI coding agent working in this repository must read and follow it before proposing architecture, changing files, implementing features or making product decisions.

### 0.1 Required working procedure

At the beginning of every new task:

1. Read this PRD in full, or retrieve the relevant sections if the complete file is already present in the active context.
2. Inspect the current repository, existing implementation, tests and project documentation before editing anything.
3. Identify which PRD requirements and architectural contracts the task affects.
4. Preserve existing working behaviour unless the task explicitly changes it.
5. Implement the smallest coherent change that satisfies the task and the PRD.
6. Add or update tests and documentation for changed behaviour.
7. Report what changed, what was tested, what remains incomplete and any deviations from the PRD.

### 0.2 Decision hierarchy

When instructions conflict, use this order:

1. The user's latest explicit instruction.
2. This PRD's approved product principles and architecture decisions.
3. Existing repository conventions and working implementation.
4. The implementing agent's assumptions.

Do not silently alter the product direction, core architecture, public APIs, specification format or supported compatibility claims. Flag a conflict and explain the trade-off before making a broad change.

### 0.3 Do not make these mistakes

- Do not turn Agenstruct into a generic no-code workflow builder.
- Do not implement a pretty canvas with mock nodes that do not compile into real runtime behaviour.
- Do not make the hosted/web application mandatory for executing exported harnesses.
- Do not claim that an integration can enforce policies that it cannot technically intercept or control.
- Do not treat application-level permission checks as equivalent to OS/container isolation.
- Do not mix runtime verification with offline evaluation and benchmarking.
- Do not hard-code one model provider or one agent framework into the core runtime.
- Do not build every proposed adapter, marketplace or enterprise feature in the MVP.
- Do not use fabricated benchmark results, simulated traces or placeholder functionality as evidence of working features. Clearly label demos and fixtures.
- Do not break compatibility with an existing HarnessSpec version without an explicit migration plan.

### 0.4 Definition of a completed feature

A feature is not complete merely because its UI exists. It must have the required underlying behaviour, validation, tests, error handling and documentation. For compiler/runtime features, demonstrate that the generated or configured harness actually runs. For UI features, demonstrate that user actions update real project state and persist correctly.

---

# 1. Executive Summary

## 1.1 Product overview

**Agenstruct is an open-source, local-first visual IDE for building, integrating, running and evaluating AI agent harnesses.**

Agenstruct focuses on the engineering infrastructure surrounding an AI agent: the runtime mechanisms and policies that govern how an agent receives context, uses memory, invokes tools, consumes resources, handles failures and verifies task completion.

Developers can visually compose harness architectures from reusable components, configure the components, validate the architecture and compile it into readable, maintainable Python code. They can also bring an existing agent built with a supported framework or a custom Python implementation and integrate it with Agenstruct's harness capabilities without necessarily rebuilding the agent itself.

Generated harnesses must be executable independently of the Agenstruct visual application. Agenstruct also provides local execution, trace inspection, reusable evaluations, deterministic replay of recorded interactions and comparison of harness versions.

## 1.2 Product vision

Make serious agent-harness engineering accessible to developers while preserving code ownership, local execution and technical extensibility.

## 1.3 Product mission

Reduce the repeated work involved in engineering the infrastructure around AI agents by providing a visual, extensible and code-ownable environment for constructing and validating harnesses.

## 1.4 Product promise

A developer should be able to:

1. Build a harness visually or start from a template.
2. Integrate an existing agent or use a minimal built-in agent loop.
3. Compile/export a real Python package that they own.
4. Run the harness locally without the Agenstruct UI or cloud service.
5. Evaluate it against reusable test cases.
6. Inspect and replay recorded executions.
7. Compare harness versions using evidence rather than intuition.

---

# 2. Product Identity and Positioning

## 2.1 Working name

**Agenstruct** is a working name derived from “agent” and “construct.” It is not considered legally, commercially or technically cleared. Before public launch, check:

- GitHub organization and repository-name collisions.
- PyPI and other package registries.
- Domain availability.
- Existing software products and trademarks.
- Search discoverability and pronunciation.

Do not invest heavily in branding until these checks are completed. Keep package names, repository names and UI branding configurable until then.

## 2.2 Positioning statement

An open-source, local-first visual IDE for engineering reliable AI agent harnesses.

## 2.3 Short tagline

**Design the harness. Own the code. Prove it works.**

## 2.4 One-line description

Agenstruct lets developers visually build agent harnesses, integrate existing agents, export executable Python and evaluate behaviour through reproducible experiments.

## 2.5 What Agenstruct is

- A visual engineering environment for agent-harness architecture.
- A compiler from a typed, versioned harness specification to executable Python.
- A local Python runtime for harness execution.
- An integration layer for existing agents and frameworks.
- An engineering workbench for evaluations, traces, replay and version comparison.
- An extensible platform for custom Python components, adapters and harness templates.

## 2.6 What Agenstruct is not

- Not a generic drag-and-drop LLM workflow builder.
- Not primarily a chatbot builder.
- Not a model-hosting service.
- Not a proprietary hosted runtime that users must depend on.
- Not simply an observability dashboard or Langfuse clone.
- Not a replacement for every agent framework.
- Not an enterprise platform in its initial release.
- Not a marketplace-first product.

---

# 3. Problem Statement

Building an AI agent that produces a useful answer is relatively accessible. Engineering an agent that behaves reliably across varied tasks, tools, contexts and failure conditions is much harder.

Developers often implement and maintain the following concerns independently:

- Context construction, selection, prioritisation and compaction.
- Short-term and persistent memory.
- Tool registration, permissions and approval policies.
- Token, cost, time and iteration budgets.
- Retry, fallback, checkpointing and failure recovery.
- Runtime state and execution lifecycle management.
- Completion criteria and output verification.
- Evaluation datasets and regression testing.
- Tracing and debugging of model/tool interactions.

These concerns become scattered across prompts, application code, framework-specific callbacks, middleware and custom utilities. It becomes difficult to understand the complete execution architecture, reuse policies across agents, change implementations safely or measure whether an architectural change improved reliability.

Agenstruct addresses this engineering gap by giving developers a visual design surface, a portable specification, an independent Python runtime and a reproducible evaluation workflow.

## 3.1 Core user problems

1. **Fragmented implementation:** Harness logic is distributed across code, prompts and framework-specific extensions.
2. **Poor visibility:** Developers struggle to understand how context, memory, tools, policies and recovery interact.
3. **Repeated work:** Similar runtime controls are reimplemented across projects.
4. **Framework coupling:** Adopting a new framework or tool can require substantial rewrites.
5. **Limited ownership:** Some visual platforms create dependence on their hosted runtime or proprietary representation.
6. **Weak evidence:** Developers often cannot determine whether a harness change actually improves success, reliability, cost or latency.
7. **Adoption friction:** Developers with existing agents do not want to rebuild them just to adopt additional engineering controls.

---

# 4. Target Users and Adoption Sequence

## 4.1 Primary audience — first release

### A. AI/ML engineers

Developers building LLM applications or autonomous agents who need explicit control over context, memory, tool execution, resource budgets, recovery and verification.

### B. Independent developers

Solo developers building AI applications who want reusable harness infrastructure without writing every mechanism from scratch or adopting a large platform.

### C. Students and learners

Students learning agent engineering who benefit from visual explanations, guided templates and the ability to inspect generated Python.

## 4.2 Secondary audience — after core product validation

### D. Research engineers

Researchers comparing memory strategies, context policies, recovery mechanisms and other harness configurations through controlled evaluations.

### E. Engineering teams

Teams that need reusable components, shared harness definitions, version-controlled policies and reproducible evaluation results.

## 4.3 User personas and primary jobs

| Persona | Main job | Expected entry point |
|---|---|---|
| Student/beginner | Understand and build a first reliable agent harness | Template + guided visual builder |
| Independent developer | Add reliability controls without building everything manually | Visual builder or Python SDK |
| AI engineer | Configure and measure runtime behaviour | Advanced builder + evaluation studio |
| Existing-agent developer | Add harness capabilities to an existing agent | Bring Your Own Agent (BYOA) SDK |
| Research engineer | Compare harness designs under controlled conditions | Evaluation and experiment workflow |

## 4.4 Two experience modes

**Beginner Mode**
- Guided project setup.
- Prebuilt harness packs.
- Simplified component settings.
- Explanations of components and their effects.
- Build/export workflow.
- Basic evaluation workflow.

**Engineering Mode**
- Empty architecture canvas.
- Advanced component configuration.
- Raw HarnessSpec editing.
- Python source inspection.
- Custom components and evaluators.
- Adapter and provider configuration.
- Detailed runtime traces and evaluation controls.

Both modes must use the same underlying specification, compiler and runtime. Beginner Mode must not create a separate, incompatible product architecture.

---

# 5. Product Pillars

Agenstruct has three user-facing pillars. These names are deliberate and should remain consistent across product documentation and UI.

## PILLAR 1 — BUILD

### 5.1 Build Studio: visual harness construction

Build Studio is the primary authoring interface. It lets developers visually compose and configure the infrastructure around an agent.

The visual canvas represents actual runtime components, policies, dependencies and scopes. It must not imply that every component is simply a sequential workflow node.

### 5.2 Core runtime foundation

These are foundational runtime services, not necessarily draggable nodes:

- Agent execution loop / execution adapter.
- Model provider abstraction.
- Tool execution engine.
- State and checkpoint manager.
- Event/lifecycle manager.
- Context and policy orchestration.

The runtime must define explicit contracts for how these services interact.

### 5.3 Initial harness component categories

The initial component library contains six configurable categories. The categories are product-level groupings; implementation may contain multiple concrete components or strategies within each category.

#### 1. Context Engineering

Controls what information is presented to the model and how it is managed.

Capabilities:
- Context assembly and selection.
- Prioritisation and token allocation.
- Context-window limits.
- Compaction and summarisation strategies.
- Dynamic context updates.
- Protected instructions or required context.
- Context inspection and provenance where possible.

#### 2. Memory Management

Controls what an agent retains, retrieves, updates and forgets.

Capabilities:
- In-run / short-term memory.
- Persistent memory interfaces.
- Memory retrieval policies.
- Memory write/update policies.
- Retention and forgetting policies.
- Pluggable storage providers.
- Clear separation between conversation history, working state and long-term memory.

#### 3. Tool Governance

Controls which tool operations are permitted and under what conditions.

Capabilities:
- Tool registration and metadata.
- Allowlist/blocklist policies.
- Tool-level permissions.
- Human approval gates.
- Input validation and operation restrictions.
- MCP integration.
- Audit events for decisions.

**Important:** Application-level governance is not a substitute for OS-level or container isolation. A policy can only enforce actions that pass through the relevant interception point. This limitation must be explicit in docs and UI.

#### 4. Resource Governance

Controls execution resource consumption.

Capabilities:
- Token limits.
- Per-run cost budgets.
- Maximum model/tool calls.
- Wall-clock execution limits.
- Maximum agent iterations.
- Budget exhaustion behaviour.
- Usage accounting and cost estimates.

Cost reporting must distinguish measured values from estimates. Provider pricing can be missing, outdated or incomplete. Unknown cost must not silently be reported as zero.

#### 5. Reliability and Recovery

Controls how an agent responds to errors, repeated actions and interrupted execution.

Capabilities:
- Retry policies and backoff.
- Provider/model fallback.
- Checkpointing and resume.
- Loop and repetition detection.
- Failure classification.
- Stop conditions.
- Recovery strategies.

The runtime must avoid unbounded retry loops and must make the retry budget visible and enforceable.

#### 6. Runtime Verification

Determines whether a particular execution satisfies its completion requirements.

Capabilities:
- Output/schema validation.
- Deterministic assertions.
- Completion criteria.
- Tool-result validation.
- Test or command execution as configured.
- Verification gates before success is reported.

**Important distinction:** Runtime verification checks a particular execution. Offline evaluation measures performance across a dataset of tasks. They are separate subsystems.

### 5.4 Visual architecture editor requirements

The editor should support:
- Drag/drop or add-component interactions.
- Component selection and configuration.
- Dependency and relationship visualization.
- Scope representation (per-run, per-turn, per-tool-call, persistent, etc.).
- Component validation and actionable errors.
- Connection rules and compatibility checks.
- Architecture templates.
- Undo/redo for authoring operations.
- Save/reload of projects.
- Clear visual distinction between foundational runtime services and configurable harness policies.
- A view of the underlying HarnessSpec.
- A view of generated Python source.

**Architecture editor, not unrestricted workflow editor:** Context, budget and governance policies may apply across the runtime lifecycle. The visual model must represent their scope and dependencies rather than forcing all of them into a simplistic left-to-right execution chain.

### 5.5 HarnessSpec — canonical source of truth

Agenstruct must have a typed, versioned, human-readable harness specification (referred to as `HarnessSpec`).

Requirements:
- It is the canonical representation of a harness architecture.
- It is independent of the frontend implementation.
- It is validated by a schema and semantic validation layer.
- It includes a schema version.
- It describes runtime configuration, component configuration, policies, dependencies, provider references and integration mode.
- It must not contain plaintext secrets.
- It must support deterministic serialization where practical, to enable stable diffs and version control.
- It must support migrations between schema versions.
- Unknown or unsupported fields must produce clear validation behaviour; they must not be silently misinterpreted.

The exact YAML/JSON schema is a technical-design deliverable. Do not invent an ad hoc schema independently in the frontend and backend. The Python schema and validation contract must be authoritative, with frontend types generated or kept in sync through a documented method.

### 5.6 Harness compiler and code generation

The visual design and HarnessSpec must compile into an actual executable Python package.

Compiler responsibilities:
1. Parse and validate the HarnessSpec.
2. Perform semantic checks and resolve component dependencies.
3. Identify missing requirements and incompatible settings.
4. Build an intermediate representation if useful.
5. Generate readable Python modules and configuration.
6. Include declared runtime dependencies and a reproducible project manifest.
7. Include documentation and a clear entry point.
8. Produce a package that can be inspected, modified and executed without the visual IDE.

The compiler must not generate a giant, opaque `harness.py` file by default. A small project may have a simple layout, but generated code should be modular and maintainable.

Illustrative export layout:

```text
my-agent-harness/
├── harness.yaml
├── pyproject.toml
├── README.md
├── src/
│   └── my_harness/
│       ├── __init__.py
│       ├── runtime.py
│       ├── context.py
│       ├── memory.py
│       ├── governance.py
│       ├── recovery.py
│       └── verification.py
├── policies/
│   └── permissions.yaml
└── evaluations/
    └── test_cases.jsonl
```

This is an illustrative structure, not a rigid requirement. The actual layout should follow Python packaging best practices and avoid creating unnecessary files.

### 5.7 Custom Component SDK

Developers must be able to implement custom Python components and register them with Agenstruct.

The SDK should define:
- Component base protocols/interfaces.
- Typed configuration schemas.
- Input/output contracts.
- Lifecycle hooks where appropriate.
- Validation hooks.
- Capability declarations.
- Version and dependency metadata.
- Documentation metadata for the UI.

A custom component should be reusable in the visual editor and included in exported code with its declared dependency. Do not execute arbitrary third-party component code inside the trusted UI/backend process without an explicit trust boundary.

---

## PILLAR 2 — INTEGRATE

### 5.8 Bring Your Own Agent (BYOA)

BYOA is a first-class product capability and a key adoption strategy.

Agenstruct must not force developers to rebuild an agent they already have. It should provide a Python SDK and adapter architecture that allows existing agents to adopt compatible harness features.

Potential supported integration targets, progressively:
- Generic Python callable / custom agent interface.
- LangGraph.
- Pydantic AI.
- OpenAI Agents SDK.
- CrewAI.

These are roadmap candidates, not MVP compatibility promises.

### 5.9 Integration levels and honest enforcement contracts

Not every framework exposes the same hooks. Agenstruct must classify adapters by integration depth.

Suggested levels:

**Level 1 — Outer-wrapper integration**
- Agenstruct invokes an agent callable and manages outer execution boundaries.
- Can support applicable outer timeout, run-level budget and trace behaviour.
- Cannot claim to intercept internal model calls, memory access or tool calls unless the agent exposes them.

**Level 2 — Instrumented integration**
- Adapter receives model/tool/lifecycle events or hooks.
- Can provide deeper tracing, usage accounting and some policy enforcement.
- Capabilities depend on the framework's supported extension points.

**Level 3 — Native runtime integration**
- Agent execution is implemented through Agenstruct's own runtime contracts.
- Provides the deepest control over context, tools, state, recovery and verification.

Each adapter must publish a capability matrix showing what is supported, partially supported or unavailable. Never advertise enforcement beyond the adapter's actual interception boundary.

### 5.10 Python SDK

The SDK should support:
- Loading a HarnessSpec/configuration.
- Creating or invoking a harness.
- Wrapping a compatible agent.
- Registering tools and custom components.
- Emitting/collecting structured events.
- Running evaluation cases.
- Loading and replaying traces where supported.

Illustrative API only; final API must be designed and tested before documentation claims stability:

```python
from agenstruct import Harness
from my_agent import run_agent

harness = Harness.from_config("harness.yaml")

result = harness.execute(
    agent=run_agent,
    task="Analyze this dataset",
)
```

Do not expose an API that implies deep enforcement if the given agent adapter is only an outer wrapper.

### 5.11 Model provider integration

The runtime must support an abstraction for model providers and avoid coupling its core execution semantics to one provider.

Initial provider strategy:
- One hosted provider integration for the first working end-to-end release.
- Ollama/local model support as an early priority.
- OpenAI-compatible endpoints where feasible.
- Additional Anthropic and other provider adapters progressively.
- LiteLLM may be used as an initial provider integration layer, but it must remain replaceable and must not own the Agenstruct runtime lifecycle.

Provider capabilities, usage data, pricing availability and structured-output support must be explicit. Do not assume all providers expose identical metadata or behaviour.

### 5.12 Tool integrations

Progressively support:
- Native Python tools.
- Developer-defined tools.
- MCP servers.
- Filesystem operations.
- Terminal/Python execution through controlled environments.
- Approved external APIs.

MCP integration should define how tools are discovered, described, authorised, invoked, timed out and traced.

### 5.13 CLI

The CLI must provide a usable path without the visual studio. Proposed commands:

```bash
agenstruct init
agenstruct validate
agenstruct build
agenstruct run
agenstruct eval
agenstruct replay
```

Exact commands, arguments and exit codes are technical-design decisions. Commands should support automation and meaningful machine-readable output where appropriate.

### 5.14 Import/export and portability

Users should be able to:
- Import supported HarnessSpec files.
- Export generated Python packages.
- Version-control specifications and code.
- Share harness packs.
- Reopen a project from its files.
- Use the exported runtime without the frontend or a cloud account.

Do not promise arbitrary import of every framework's internal agent graph. Import support must be format-specific and documented.

---

## PILLAR 3 — RUN & EVALUATE

### 5.15 Independent local runtime

Agenstruct must provide a lightweight Python runtime capable of executing supported harnesses independently of the visual application.

Runtime responsibilities include:
- Agent execution lifecycle.
- Model interaction through provider adapters.
- Context construction and management.
- Memory operations.
- Tool invocation and applicable governance.
- State transitions and checkpointing.
- Resource budget enforcement where observable.
- Retry and recovery.
- Runtime verification.
- Structured event generation.

The runtime should be usable as a Python library and through the CLI. The visual application is an authoring and engineering interface, not a mandatory runtime dependency.

### 5.16 Execution Studio

The UI should allow developers to launch and inspect supported harness runs.

Show, where available:
- Execution status and current phase.
- Model calls and provider metadata.
- Tool invocations and results.
- Context and memory operations.
- Retry/recovery events.
- Verification outcomes.
- Token usage.
- Estimated cost and pricing uncertainty.
- Latency and timing.
- Errors and structured diagnostics.

Execution events should be streamed to the UI using an appropriate local transport (e.g. WebSocket or Server-Sent Events). The transport is an implementation decision; events should be structured and transport-independent.

### 5.17 Structured tracing and Trace Explorer

Each run should produce structured trace/event records.

Trace information may include:
- Run and parent/child event identifiers.
- Timestamps and durations.
- Model request/response metadata.
- Tool call arguments/results (subject to redaction policy).
- Context changes or references.
- State transitions.
- Budget accounting.
- Retry and recovery decisions.
- Verification inputs/results.
- Errors.

Requirements:
- Support local persistence.
- Provide filtering and step-level inspection.
- Redact secrets and configurable sensitive fields.
- Do not store raw sensitive content by default without clear user control.
- Document trace format/versioning.
- Provide export where practical.

JSONL is an initial candidate for append-oriented local event storage. The exact trace schema and storage lifecycle must be defined in technical design.

### 5.18 Evaluation Studio

Evaluation is an offline engineering activity that measures harness behaviour across a reusable dataset of tasks.

Developers should be able to:
- Create/import evaluation datasets.
- Define task inputs and expected outcomes.
- Attach deterministic assertions or custom Python evaluators.
- Run a selected harness version against the same cases.
- View per-case results and aggregate metrics.
- Compare multiple harness versions.
- Store evaluation provenance.

Initial metrics may include:
- Task success rate.
- Runtime verification pass rate.
- Tool-call success/failure rate.
- Recovery success rate.
- Token consumption.
- Cost estimate (with known uncertainty).
- Latency.
- Number of model/tool calls.

Metrics must be interpreted carefully. Aggregate scores should not hide individual failures. Evaluation reports should include sample size, evaluator type and configuration. If LLM-as-a-judge is later added, it must be identified as model-based and potentially non-deterministic.

### 5.19 Deterministic replay

Replay should reproduce a previously recorded execution path using stored model and tool responses, where those responses were captured and are available.

Replay use cases:
- Inspect a failure without another paid model call.
- Reproduce state transitions.
- Debug tool routing and recovery logic.
- Compare runtime changes against a recorded interaction sequence.

**Replay is not live re-execution.** A live model call may produce a different response. UI and docs must distinguish:

1. **Recorded replay:** Use captured responses/events to reproduce a path.
2. **Live re-run:** Execute the task again against the actual providers and tools.

Replay must report when required artifacts are missing and must never silently substitute live provider calls.

### 5.20 Harness version comparison and experiments

Developers should be able to compare harness configurations against the same evaluation dataset.

Example metrics (illustrative only, not expected results):

| Metric | Harness A | Harness B |
|---|---:|---:|
| Task success rate | 65% | 85% |
| Verification pass rate | 60% | 80% |
| Average tokens | 8,200 | 5,900 |
| Recovery success | 35% | 75% |

The comparison system should:
- Identify the exact harness/spec versions used.
- Record dataset and evaluator versions.
- Show per-case changes as well as aggregate changes.
- Expose trade-offs between reliability, cost and latency.
- Avoid claiming statistical significance without an appropriate method and sufficient samples.
- Support repeated runs when non-deterministic providers are involved.

---

# 6. User Experience and Application Structure

## 6.1 Main navigation

| Section | Purpose |
|---|---|
| Dashboard | Projects, harnesses and recent runs overview |
| Workspaces | Organise independent projects |
| Build Studio | Visual harness architecture editor |
| Integrations | Agents, frameworks, models, tools and MCP connections |
| Run Studio | Launch and inspect executions |
| Evaluation Studio | Datasets, evaluations, replay and comparison |
| Component Library | Built-in and custom components |
| Harness Packs | Import/export reusable configurations |
| Settings | Local runtime, secrets, providers and project preferences |

The MVP may consolidate sections into fewer screens. Do not build navigation pages that have no working underlying feature.

## 6.2 Suggested Build Studio layout

- **Left panel:** Component library, categories, templates and project resources.
- **Center:** Architecture canvas.
- **Right panel:** Selected component configuration, schema/help and validation.
- **Bottom panel:** Validation output, compiler diagnostics, build logs and generated code preview.
- **Top bar:** Project/harness name, save state, spec version, validate and build/export actions.

## 6.3 Suggested Run Studio layout

- Run controls and task input.
- Live execution timeline.
- Event/log panel.
- Selected event detail panel.
- Usage and budget panel.
- Status and error details.

## 6.4 Suggested Evaluation Studio layout

- Dataset list and case editor.
- Harness/version selector.
- Run evaluation action and progress.
- Aggregate metrics.
- Per-case pass/fail table.
- Side-by-side comparison.
- Trace/replay link for failed cases.

## 6.5 Visual design principles

- Professional developer IDE aesthetic, not generic SaaS marketing dashboard.
- Clear information hierarchy and dense-but-readable technical panels.
- Canvas should remain useful for architecture inspection, not just visual appeal.
- Explain component semantics and scope.
- Make invalid configurations obvious and actionable.
- Use real runtime state and events; do not show fabricated activity as real execution.
- Accessibility, keyboard navigation and responsive layout should be considered from the beginning.

---

# 7. Technical Architecture and Design Constraints

## 7.1 Architectural principle

**The core Python specification, compiler and runtime must be independent of the frontend.** The frontend communicates with a local backend/API. The SDK and CLI use the same core contracts without requiring the web UI.

The application should be modular, but do not prematurely split a solo-developer MVP into many networked microservices. A modular monolith with clear package boundaries is preferred initially.

## 7.2 High-level architecture

```text
                 WEB / DESKTOP STUDIO
                          |
                    Local API Layer
                          |
          +---------------+----------------+
          |               |                |
          v               v                v
      PROJECTS        BUILD API        RUN/EVAL API
          |               |                |
          +---------------+----------------+
                          |
                    CORE PYTHON
                          |
        +-----------------+-------------------+
        |                 |                   |
        v                 v                   v
   HARNESS SPEC       COMPILER             RUNTIME
        |                 |                   |
        v                 v                   +------------------+
   VALIDATION       PYTHON PACKAGE           |         |        |
                          |                   v         v        v
                          |                 MODEL     TOOLS   STATE
                          |                ADAPTERS  EXECUTOR MANAGER
                          |                   |
                          +-------------------+
                                              |
                                         EVENT/TRACE
                                              |
                                              v
                                      EVAL / REPLAY
```

This diagram is conceptual. Actual package boundaries should be defined in the technical design document.

## 7.3 Recommended technology stack

### Frontend
- React.
- TypeScript.
- Vite or Next.js (choose one based on local-app requirements; do not use both without a reason).
- Tailwind CSS.
- shadcn/ui or equivalent component system.
- React Flow / XYFlow for the architecture canvas.
- Recharts or equivalent for evaluation visualisations.

### Backend and core engine
- Python.
- Pydantic for typed models/configuration validation.
- FastAPI for the local application API.
- Async execution where it provides clear value.

### AI/model integration
- Provider adapter interface.
- LiteLLM may provide initial model-provider connectivity.
- Ollama/local inference support.
- Additional hosted providers incrementally.

LiteLLM must not own Agenstruct's agent lifecycle, state manager, policy engine or core runtime semantics.

### Persistence
- SQLite for local project metadata and structured relational records in the initial release.
- Versioned YAML/JSON files for HarnessSpec and project configuration.
- JSONL as a candidate for append-oriented execution events/traces.
- Local artifact directory for datasets, run artifacts and generated packages.

Avoid adding PostgreSQL, Redis or a cloud storage dependency to the local MVP unless a demonstrated requirement justifies it.

### Execution and isolation
- Docker for isolated execution of code that should not run inside the trusted application process.
- Explicit filesystem and network policies.
- Configurable CPU/memory/time limits where the platform supports them.
- Clear handling of environments where Docker is unavailable.

Docker is an isolation building block, not a complete security guarantee. Security claims must reflect the actual container configuration, host permissions, network policy and threat model.

### Distribution
- Python package/SDK.
- CLI.
- Exportable Python packages.
- GitHub Actions integration later.
- VS Code extension later.

## 7.4 Provider abstraction

Define an internal provider interface covering the capabilities needed by the runtime, such as model invocation, streaming if available, usage metadata, structured output and error normalisation.

Providers differ. The interface must expose optional capabilities instead of pretending every provider supports everything. Unknown usage/pricing data must remain unknown, not be fabricated.

## 7.5 Component registry

The component registry should describe:
- Stable component identifier.
- Component category.
- Component version.
- Configuration schema.
- Required capabilities/dependencies.
- Scope/lifecycle.
- Compatibility metadata.
- UI display metadata.
- Runtime implementation reference.

The registry must not make the frontend the authority for which components are valid. Backend validation is authoritative.

## 7.6 Compiler architecture

The compiler should have clear stages, for example:

1. Load/parse HarnessSpec.
2. Schema validation.
3. Semantic validation.
4. Resolve component definitions and dependencies.
5. Build normalized/intermediate representation (if useful).
6. Generate Python modules/configuration.
7. Resolve declared dependencies.
8. Produce build manifest and diagnostics.

Compiler errors should identify the component/field and explain how to fix the issue. Code generation should be deterministic where practical to support clean diffs.

## 7.7 Runtime architecture

Runtime should own:
- Run lifecycle and run identifiers.
- State transitions.
- Model/tool operation coordination.
- Context policy invocation.
- Memory interfaces.
- Governance hooks.
- Resource budgets.
- Retry/recovery.
- Verification gates.
- Event emission.

Avoid hiding these responsibilities inside opaque framework callbacks. Adapters should translate framework-specific events and capabilities into the Agenstruct contract.

## 7.8 Local-first architecture

- Local operation is the default.
- No account or cloud backend is required for core build, export, run and evaluation workflows.
- Credentials are managed locally and must never be written into generated source or committed HarnessSpec files.
- Optional remote model providers may require external network access and credentials; this does not make Agenstruct itself cloud-dependent.
- Exported harnesses must not phone home to Agenstruct.

---

# 8. Functional Requirements and Priorities

Priority definitions:
- **P0:** Required for a credible first end-to-end MVP.
- **P1:** Important expansion after P0 is stable.
- **P2:** Longer-term ecosystem or collaboration capability.

## 8.1 P0 — MVP requirements

| ID | Requirement | Acceptance criteria |
|---|---|---|
| F01 | Local project/workspace creation | A user can create, open and manage a local project. |
| F02 | HarnessSpec | A harness is stored in a typed, versioned, portable specification. |
| F03 | Visual builder | A user can add, configure and connect supported components. |
| F04 | Component validation | Invalid fields, missing dependencies and incompatible combinations produce useful errors. |
| F05 | Build/compile | A valid design compiles into a real Python package. |
| F06 | Code ownership | Generated source can be inspected and edited. |
| F07 | Independent execution | An exported harness runs without the Agenstruct UI or a hosted Agenstruct service. |
| F08 | Core runtime | A minimal working agent execution lifecycle exists. |
| F09 | Model integration | At least one hosted provider and a local/Ollama path are supported before claiming broad provider compatibility. |
| F10 | Tool execution | Built-in and custom Python tools can execute through the runtime contract. |
| F11 | Generic BYOA | A supported generic Python callable/interface can be wrapped. |
| F12 | Tool governance | Supported permissions are enforced at the documented interception points. |
| F13 | Resource governance | Supported token/call/time/iteration limits are enforced; unknown usage is handled honestly. |
| F14 | Recovery | Configured retry/stop rules work and cannot loop indefinitely. |
| F15 | Runtime verification | Configured completion checks execute before a run is marked successful. |
| F16 | Structured trace | Runs produce structured, locally stored event records. |
| F17 | Basic evaluations | A reusable dataset can be run against a harness and produce per-case results. |
| F18 | Recorded replay | Captured model/tool responses can be replayed without external provider calls. |
| F19 | Harness comparison | Two versions can be compared using the same dataset and evaluator configuration. |
| F20 | CLI | Core validate/build/run/eval operations are available without the web UI. |

An MVP may deliver these requirements in staged releases, but it must not be described as complete until the acceptance criteria for the claimed functionality are met.

## 8.2 P1 — Expansion requirements

- Framework-specific adapters (LangGraph, Pydantic AI, OpenAI Agents SDK, CrewAI), based on feasibility and demand.
- Instrumented BYOA integration beyond generic callable wrapping.
- Custom component SDK and registration workflow.
- Component versioning and compatibility checks.
- Harness Packs for coding, data analysis and research.
- MCP server integration.
- GitHub Actions evaluation workflow.
- Improved statistical and repeated-run evaluation.
- More model providers.
- VS Code extension.
- Better secret management and sandbox configuration UX.

## 8.3 P2 — Long-term requirements

- Community component registry/marketplace.
- Shared harness-pack registry.
- Team collaboration and shared workspaces.
- Optional hosted execution service.
- More advanced optimisation experiments.
- Cross-framework compatibility/conformance tests.
- Enterprise access controls and deployment options.

---

# 9. Harness Packs and Example Use Cases

Harness Packs are reusable HarnessSpec configurations and associated resources. They are not separate runtime engines.

## 9.1 Coding Agent Harness

Possible components:
- Repository context provider.
- File access policies.
- Terminal tool.
- GitHub/MCP tools.
- Test execution.
- Patch/output verification.
- Recovery and iteration limits.

Example task: “Find and fix the failing unit tests in this repository.”

## 9.2 Data Analyst Harness

Possible components:
- Dataset access policies.
- Python execution environment.
- SQL/tool integration.
- Context for data dictionaries and schemas.
- Computational/resource budget.
- Output and chart/report verification.

Example task: “Analyse this CSV, identify anomalies and generate a statistical report.”

## 9.3 Research Agent Harness

Possible components:
- Document retrieval.
- Source provenance.
- Context prioritisation.
- Research memory.
- Citation validation.
- Output verification.

Example task: “Research a technical topic and produce a report with verifiable references.”

## 9.4 Browser Automation Harness

Possible components:
- Browser tool adapter.
- Domain allowlists.
- Session management.
- Action approval policies.
- Navigation/action verification.
- Recovery and rate limits.

## 9.5 Customer Support Harness

Possible components:
- Knowledge-base retrieval.
- Conversation context/memory.
- Policy compliance.
- PII handling/redaction.
- Response verification.
- Human escalation.

**Initial demonstration priority:** Coding Agent and Data Analyst. Add other packs only after the core primitives and runtime are stable.

---

# 10. Non-Functional Requirements

## 10.1 Reliability

- Runtime errors must produce structured diagnostics.
- Interrupted evaluations should preserve completed case results where practical.
- Every run must have a unique identifier.
- Harness, dataset and evaluator versions must be identifiable.
- Retries must be bounded by explicit limits.

## 10.2 Performance

- Normal canvas interactions should feel responsive.
- Execution events should stream without unnecessary polling overhead.
- Evaluation should support incremental progress and partial results.
- The UI must not block on long-running model/tool calls.
- Performance targets should be measured and set after an initial baseline rather than invented without evidence.

## 10.3 Security

- Never place API keys or secrets in generated source code, HarnessSpec or trace output.
- Support local environment variables or a documented secret provider.
- Redact sensitive data in traces.
- Require explicit permissions for tool operations.
- Use sandboxing for untrusted code execution.
- Document filesystem and network access.
- Keep the trusted application process separate from untrusted custom code where feasible.
- Do not claim that Docker or application-level guardrails alone provide complete isolation.

## 10.4 Portability

- Exported harnesses execute independently.
- HarnessSpec is versioned and documented.
- Runtime dependencies are declared.
- Provider/framework-specific capabilities are documented.
- Projects can be version-controlled using ordinary Git workflows.

## 10.5 Extensibility

- Custom Python components.
- Custom evaluators.
- Provider adapters.
- Framework adapters.
- Harness Packs.

## 10.6 Maintainability

- Typed interfaces and clear module boundaries.
- Automated unit and integration tests.
- Explicit compatibility and migration strategy.
- No circular dependency between frontend-specific state and core Python runtime.
- Public API changes documented.

---

# 11. Security and Trust Model

Agenstruct deals with agents that may execute code, call tools, read files and interact with external systems. Security is a core requirement, not a future UI feature.

## 11.1 Distinguish four control layers

1. **Policy/governance:** What operations does Agenstruct permit through its own tool/runtime interfaces?
2. **Approval:** Which operations require explicit human consent?
3. **Execution isolation:** What can the process/container actually access at the operating-system level?
4. **Provider/account permissions:** What can external credentials or connected services access?

These controls are complementary and must not be conflated.

## 11.2 Secrets

- Secrets must be referenced by name or secure local configuration, not embedded in HarnessSpec.
- UI should mask secret values.
- Generated package should document required environment variables.
- Trace redaction must cover headers, tool arguments and model inputs where configured.

## 11.3 Trace privacy

- Provide a choice over recording sensitive request/response content.
- Support redaction rules.
- Document local trace location and retention.
- Avoid sending traces to remote systems by default.

## 11.4 Unsafe or unsupported operations

- Explain when a policy cannot intercept a framework's internal tool call.
- Explain when cost/usage information is unavailable.
- Do not report unknown as zero.
- Do not label a run “verified” when the configured verification did not execute.

---

# 12. Success Metrics and MVP Definition of Done

Targets below are proposed product goals, not current measured performance.

## 12.1 Product success metrics

| Metric | Initial target/definition |
|---|---|
| Time to first executable harness | Aim for under 10 minutes for a guided template path; validate with users |
| Visual-to-code | A valid canvas architecture produces executable Python |
| Code ownership | Generated source can be inspected, edited and run independently |
| Local-first | Core build, export, run and evaluation paths do not require an Agenstruct cloud account |
| BYOA | Generic Python callable integration works end-to-end |
| Reproducible evaluation | The same dataset/evaluator can run against two harness versions |
| Replay | Recorded replay runs without provider calls when all required captured responses are present |
| Honest capability reporting | Adapter/provider capability limitations are visible and documented |

## 12.2 End-to-end MVP acceptance scenario

A credible MVP must demonstrate this complete scenario:

1. User creates a local project.
2. User selects a coding-agent or data-analyst template, or starts from an empty canvas.
3. User configures a model/provider and a small set of supported harness components.
4. User validates the architecture and receives clear errors for invalid settings.
5. User builds/compiles the design.
6. The compiler creates a readable Python package and a versioned HarnessSpec.
7. User runs the exported package locally without the Agenstruct frontend.
8. The runtime applies the configured policies it actually supports.
9. The runtime emits structured events and a trace.
10. User runs a small evaluation dataset.
11. User opens a failed case and inspects the trace.
12. User replays the recorded interaction without external model calls, when captured data is sufficient.
13. User modifies a harness setting, creates a new version and compares results against the same dataset.

All results shown in this flow must be generated by working functionality, not hard-coded mock data.

---

# 13. Development Roadmap

## Phase 0 — Technical design and product validation

Deliverables:
- Name/brand clearance.
- Repository structure and development conventions.
- HarnessSpec v1 proposal.
- Component interface proposal.
- Runtime lifecycle/state model.
- Compiler design.
- Generic BYOA capability contract.
- Trace/event schema proposal.
- Security/threat model for local execution.
- Small proof of concept validating visual design → spec → compiled package → local run.

Do not begin by building a polished dashboard. Prove the core technical path first.

## Phase 1 — Core Python foundation

Build:
- HarnessSpec models and validation.
- Core component interfaces.
- Minimal model provider abstraction.
- Minimal tool executor.
- Agent execution loop or adapter contract.
- State/lifecycle manager.
- First context/governance/resource policies.
- Structured event emission.
- Basic CLI.

**Exit condition:** A Python harness can run locally and enforce a small, clearly documented set of real policies.

## Phase 2 — Compiler and visual Build Studio

Build:
- Compiler and generated package layout.
- Semantic validation/diagnostics.
- Visual canvas.
- Component library.
- Configuration panels.
- Spec save/load.
- Generated source preview and export.

**Exit condition:** A visual architecture produces a real, independently executable Python package.

## Phase 3 — BYOA and Integrations

Build:
- Generic Python callable adapter.
- Python SDK.
- Tool/MCP integration as scoped.
- One framework adapter selected based on technical feasibility and user demand.
- Provider expansion.
- Integration capability matrix.

**Exit condition:** A developer can bring an existing compatible agent and use supported Agenstruct features without rewriting the agent from scratch.

## Phase 4 — Run & Evaluate

Build:
- Execution Studio.
- Local trace persistence and explorer.
- Evaluation datasets and evaluators.
- Recorded deterministic replay.
- Harness version comparisons.
- Cost/token/latency reporting with uncertainty handling.

**Exit condition:** Developers can compare two harness versions against the same dataset and inspect why individual cases passed or failed.

## Phase 5 — Ecosystem and distribution

Build progressively:
- Harness Packs.
- Custom Component SDK stabilisation and docs.
- Community component registry.
- GitHub Actions.
- VS Code extension.
- Team collaboration only after demonstrated need.

**Exit condition:** External developers can build and share reusable components/packs without core maintainers changing the runtime for each addition.

---

# 14. Competitive Landscape and Differentiation

Agenstruct operates in an overlapping ecosystem of agent frameworks, visual builders, harness builders, runtime/security tools and observability/evaluation platforms.

Relevant products/projects to monitor include:
- Build A Harness.
- Agent Harness Builder (`thaaaru/agent-harness-builder`).
- LangGraph and LangChain Deep Agents.
- OpenAI Agents SDK.
- Pydantic AI.
- CrewAI.
- OpenHands.
- Langfuse and other evaluation/observability products.
- Emerging agent sandbox and runtime products.

This list is not exhaustive and must be refreshed before public launch or major positioning decisions.

## 14.1 Do not claim these as unique in isolation

- Visual canvas.
- Memory/context controls.
- Retry/recovery.
- Python code export.
- Local execution.
- Tracing.
- Evaluation/replay.
- Framework adapters.

Other products already provide some combination of these capabilities.

## 14.2 Product differentiation thesis

Agenstruct should differentiate through the cohesive developer workflow:

**Build a harness from scratch OR bring an existing agent → configure compatible harness controls → compile/own the Python implementation → run locally → evaluate and replay → compare versions.**

The intended differentiation is the combination of:
1. Visual architecture design grounded in a typed, portable specification.
2. Readable Python code generation and code ownership.
3. BYOA integrations with explicitly documented enforcement levels.
4. An independent local runtime.
5. Reproducible evaluation, trace inspection and recorded replay.
6. Extensible custom components and reusable Harness Packs.

Do not compete by simply adding more canvas nodes. Compete through the quality, correctness and usability of the end-to-end engineering workflow.

---

# 15. Explicit Non-Goals and Scope Guardrails

The initial product will not attempt to:

- Support every agent framework.
- Support arbitrary visual workflow automation.
- Provide a hosted model inference service.
- Require a cloud account for core use.
- Build a marketplace before a stable component SDK exists.
- Build multi-user collaboration before core local workflows are sound.
- Replace LangGraph, Pydantic AI or other agent frameworks.
- Guarantee policy enforcement for opaque agents without suitable integration hooks.
- Guarantee exact cost values when provider usage/pricing data is incomplete.
- Claim deterministic live LLM outputs.
- Treat a recorded replay as a live re-run.
- Build enterprise RBAC, cloud deployment and fleet management in the MVP.

Any proposed scope expansion must answer:
1. Which user problem does it solve?
2. Which pillar does it strengthen: Build, Integrate, or Run & Evaluate?
3. Does it improve the core differentiated workflow?
4. What is the implementation and maintenance cost?
5. What existing feature should be delayed if this is prioritised?

---

# 16. Product Principles — Decision Rules

These principles should guide everyday product and engineering choices.

## 16.1 Local-first

Core development and execution workflows must work locally without mandatory cloud infrastructure.

## 16.2 Code ownership

Developers own, inspect, modify and version-control their generated Python implementation.

## 16.3 Framework flexibility

The core specification and runtime must not be tightly coupled to one agent framework or model provider.

## 16.4 Extensibility

Custom Python components, adapters and evaluators should be possible through documented interfaces.

## 16.5 Measurable reliability

Harness improvements should be supported by reproducible evaluations, not subjective claims.

## 16.6 Honest compatibility

Agenstruct must clearly communicate what an integration can and cannot observe or enforce.

## 16.7 Engineering substance over UI theatre

Every significant visual component must map to real configuration, compiler output or runtime behaviour. Avoid mock-only features presented as complete functionality.

---

# 17. Open Technical Decisions

These decisions must be resolved during Phase 0/technical design. Do not silently assume an answer or let frontend/backend implementations diverge.

1. **HarnessSpec format:** YAML, JSON or YAML source with canonical JSON serialisation; define exact schema and migration rules.
2. **Visual graph semantics:** Define how components, policies, dependencies, lifecycle scopes and execution relationships are represented.
3. **Runtime model:** Define the minimal built-in agent loop versus adapter-only first release.
4. **BYOA contracts:** Define exact callable protocol, sync/async behaviour, streaming, cancellation, event hooks and exception semantics.
5. **Enforcement boundary:** Define which policies can be enforced at the outer wrapper, instrumented adapter and native runtime levels.
6. **Compiler approach:** Define generated code versus runtime configuration; avoid duplicating complex logic in generated files if a declared runtime dependency is cleaner.
7. **Component versioning:** Define stable IDs, semantic versions, compatibility and upgrade behaviour.
8. **Trace/event schema:** Define event types, parent/child relationships, redaction and schema versioning.
9. **Replay contract:** Define captured data requirements, replay guarantees and handling of missing events.
10. **Evaluation contract:** Define case schema, evaluator interfaces, aggregation and repeated-run semantics.
11. **Local storage:** Define which information lives in SQLite, project files, JSONL and artifact directories.
12. **Sandbox:** Define whether Docker is optional or required for each execution type and how unsupported environments behave.
13. **Secret management:** Define local secret references and environment-variable resolution.
14. **Frontend packaging:** Decide between browser-based local UI, desktop wrapper or both; do not prematurely support all.
15. **Brand clearance:** Confirm the final name and package/repository names before public release.

Maintain a separate Architecture Decision Record (ADR) for consequential decisions. Each ADR should state context, options, decision, rationale, consequences and status.

---

# 18. Suggested Repository Structure

This is a starting proposal. Adjust based on actual implementation needs, but preserve separation between core Python functionality and the frontend.

```text
agenstruct/
├── README.md
├── PRD.md
├── CONTRIBUTING.md
├── LICENSE
├── pyproject.toml                 # Workspace/root configuration if using a monorepo
├── docs/
│   ├── architecture/
│   ├── concepts/
│   ├── guides/
│   └── adr/
├── packages/
│   ├── agenstruct-core/           # HarnessSpec, schemas, validation, contracts
│   ├── agenstruct-runtime/        # Execution lifecycle and runtime policies
│   ├── agenstruct-compiler/       # Spec validation/compilation/code generation
│   ├── agenstruct-sdk/            # Public Python SDK and BYOA interfaces
│   ├── agenstruct-cli/            # Command-line interface
│   └── agenstruct-adapters/       # Provider/framework/tool adapters
├── apps/
│   └── studio/                    # React + TypeScript visual IDE
├── examples/
│   ├── coding-agent/
│   ├── data-analyst/
│   └── bring-your-own-agent/
├── harness-packs/
│   ├── coding-agent/
│   └── data-analyst/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── compiler/
│   ├── runtime/
│   └── end-to-end/
└── scripts/
```

Do not create empty packages or unnecessary abstraction layers simply to match this diagram. Establish boundaries with working code and tests.

---

# 19. Documentation Requirements

The project should maintain:

- `README.md`: concise product introduction, differentiators, quickstart, screenshots/demo and links.
- `PRD.md`: this product source of truth.
- `docs/architecture/`: architecture overview and data/control flow.
- `docs/concepts/`: harness, component, HarnessSpec, runtime, adapter, replay and evaluation concepts.
- `docs/guides/`: installation, first harness, BYOA, custom component, CLI and evaluation guides.
- `docs/reference/`: SDK, CLI, component and schema reference.
- `docs/security/`: threat model, sandbox boundaries, secrets and trace privacy.
- `docs/adr/`: architectural decisions.
- `CHANGELOG.md`: user-visible changes and compatibility notes.

Documentation must reflect implemented behaviour. Mark roadmap items as planned; do not describe them as available.

---

# 20. Testing Strategy

Testing must cover the core engineering chain, not just isolated UI components.

## 20.1 Unit tests

- HarnessSpec parsing and validation.
- Component configuration.
- Semantic validation.
- Budget accounting.
- Retry and stop policies.
- Context policy behaviour.
- Memory provider contracts.
- Event schema and redaction.
- Evaluator behaviour.

## 20.2 Compiler tests

- Valid spec produces expected package structure.
- Invalid spec produces actionable diagnostics.
- Generated package imports successfully.
- Generated package runs outside the Agenstruct application.
- Code generation is stable where expected.
- Schema migrations are tested.

## 20.3 Runtime integration tests

- Model adapter success and failure paths.
- Tool invocation and policy rejection.
- Budget exhaustion.
- Retry/fallback and bounded termination.
- Checkpoint/resume where supported.
- Runtime verification outcomes.
- Event/trace correctness.

Use deterministic fake model and tool providers for most tests. Keep a smaller opt-in live-provider test suite.

## 20.4 Replay tests

- Replay uses captured outputs rather than live provider calls.
- Missing captured data produces an explicit error or incomplete status.
- Replayed event ordering and state transitions match the recorded contract.

## 20.5 Evaluation tests

- Same dataset/evaluator can run against multiple harness versions.
- Per-case and aggregate metrics are correct.
- Evaluator identity/version is recorded.
- Non-deterministic evaluations are represented honestly.

## 20.6 Frontend tests

- Canvas changes update HarnessSpec state.
- Reloading restores the architecture.
- Validation errors map to relevant components/fields.
- Build/export actions call real backend functionality.
- Run and evaluation status display real events/results.

---

# 21. Release and Contribution Strategy

## 21.1 Initial public release

The first public release should prioritise a narrow but complete path rather than a large feature checklist.

Recommended launch demonstration:
- A visual Coding Agent Harness.
- A visual Data Analyst Harness.
- Python package export.
- Independent local execution.
- Basic evaluation dataset.
- Structured trace and recorded replay.
- A before/after harness comparison.

Any unsupported feature should be visibly labelled as planned or experimental.

## 21.2 Open-source contribution model

- Document component and adapter contribution interfaces.
- Provide example custom components.
- Provide deterministic local test fixtures.
- Require tests for runtime/compiler changes.
- Use versioned public contracts.
- Publish compatibility notes for adapters.
- Keep the core project usable without community packages.

License choice is an explicit project decision and must be made before public release. Do not assume a license based on other repositories.

---

# 22. Final Product Definition

**Agenstruct is an open-source, local-first visual IDE for building, integrating, running and evaluating AI agent harnesses.**

It provides three connected capabilities:

### BUILD
Visually compose harness architectures, configure runtime policies and compile designs into readable, maintainable Python.

### INTEGRATE
Bring existing agents, connect supported frameworks and model providers, and extend the system through a Python SDK and custom components.

### RUN & EVALUATE
Execute harnesses locally, inspect structured traces, replay captured executions and compare configurations through reproducible evaluations.

## Product philosophy

**Design the harness. Own the code. Prove it works.**

The core objective is not to provide the largest component library or the most elaborate visual canvas. It is to make the complete workflow — visual design, executable code, existing-agent integration, local runtime and measurable evaluation — coherent, trustworthy and genuinely useful to developers.

---

# Appendix A — Short Product Summary for Context Loading

Use this summary when an AI agent needs a compact memory of the project, but always consult the full PRD for implementation work.

Agenstruct (provisional name) is an open-source, local-first visual IDE for engineering AI agent harnesses. Its three pillars are **Build, Integrate, Run & Evaluate**. Build lets users visually compose harness primitives under six categories: Context Engineering, Memory Management, Tool Governance, Resource Governance, Reliability & Recovery, and Runtime Verification. A typed/versioned HarnessSpec is the canonical architecture representation and compiles into readable, editable Python packages. Integrate provides Bring Your Own Agent via a Python SDK and adapters, starting with a generic Python callable; adapters must clearly declare their observability/enforcement capabilities. Run & Evaluate provides an independent local Python runtime, CLI, structured traces, evaluation datasets, recorded deterministic replay and harness-version comparison. The frontend is not required to execute exported harnesses. The product is not a generic workflow builder, chatbot platform, hosted runtime or observability-only dashboard. Core principles: local-first, code ownership, framework flexibility, extensibility, measurable reliability, honest compatibility and engineering substance over UI theatre. Initial audience: AI/ML engineers, independent developers and students; researchers/teams later. Prove the full design → spec → compile → export → local run → evaluate → inspect/replay → compare workflow before expanding to marketplaces, collaboration, cloud execution or broad framework support.

# Appendix B — Instructions for Future Implementation Prompts

When the user asks to implement a feature:

1. Treat this PRD as persistent product context.
2. Inspect current files and implementation before making changes.
3. State which PRD section the task belongs to.
4. Identify required dependencies and contracts.
5. Do not redesign unrelated parts of the project.
6. Implement real behaviour, not placeholders, unless the user explicitly asks for a mock/prototype.
7. Write or update tests.
8. Update docs and examples where public behaviour changes.
9. Preserve local-first execution and code ownership.
10. Report exact files changed, commands/tests run and known limitations.

If the user asks for a feature that conflicts with this PRD, explain the conflict and follow the user's latest explicit instruction only after making the consequence clear. Keep the PRD current when the user explicitly approves a product-level change.
