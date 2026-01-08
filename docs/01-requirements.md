# Requirements (MVP → v1)

## Glossary
- **Node**: a user-installed instance of Mycelium Swarm running on Windows/macOS/Linux.
- **Agent**: a role + policy that performs work (planner, writer, critic, tester, etc.).
- **Worker**: an execution backend (local model runtime, remote model API, tool runner).
- **Job**: a top-level unit of work with a defined problem statement and outputs.
- **Task**: a unit of work within a job (usually small, reviewable, and retryable).
- **Ledger**: replicated state holding plan/status/artifact references.

## Functional requirements

### Job definition & lifecycle
- **FR-1**: Users can create a job with:
  - problem statement, constraints, acceptance criteria
  - required deliverables (initially documents)
  - budget constraints (time, cost, token limits)
  - allowed tools and safety policies
- **FR-2**: Jobs have states: `draft → proposed → executing → completed | failed | cancelled`.
- **FR-3**: The network generates a plan (task graph) before executing.
- **FR-4**: Tasks support: claim, execute, produce artifact(s), self-review, peer-review, revise, close.

### Distributed collaboration
- **FR-5**: Nodes can discover and connect to peers (LAN + optional internet bootstrap).
- **FR-6**: All nodes can view the **same plan and status** (replicated ledger).
- **FR-7**: The system is **coordinatorless**: task claiming and state convergence do not require a central server.
- **FR-8**: Nodes can join/leave; the system remains usable (eventual consistency).

### Capability advertisement & scheduling
- **FR-9**: Each node advertises capabilities:
  - model providers available (local and/or remote)
  - hardware hints (CPU/GPU, RAM)
  - tool capabilities (rendering PDF, running tests, deploying)
- **FR-10**: Tasks declare capability requirements; matching selects appropriate nodes.
- **FR-11**: Users can pin tasks to specific nodes or restrict to local-only execution.

### Model execution
- **FR-12**: Support multiple model providers behind a common interface:
  - local: Ollama, llama.cpp (initial targets)
  - remote APIs (optional): OpenAI-compatible, Anthropic-compatible, etc.
- **FR-13**: Providers report deterministic identifiers (model name, version, quantization, runner).

### Document creation (initial use case)
- **FR-14**: “Document Job” produces Markdown output plus optional PDF.
- **FR-15**: Agentic iteration:
  - analyzer produces outline + claims
  - writer drafts sections
  - critic reviews against acceptance criteria
  - editor revises until quality gate satisfied
- **FR-16**: The final output includes a provenance report (what models/nodes contributed).

### Observability
- **FR-17**: Every task has an audit trail (who/when/model/tools, inputs/outputs, hashes).
- **FR-18**: Nodes expose a local UI (CLI initially; optional web UI later) to watch job progress.

## Non-functional requirements

### Cross-platform
- **NFR-1**: Runs on Windows, macOS, and Linux.
- **NFR-2**: Local installable: single binary or standard installer package per platform.

### Security & privacy
- **NFR-3**: End-to-end encrypted peer connections.
- **NFR-4**: Job data stays local by default; sharing is explicit.
- **NFR-5**: Pluggable secrets handling for remote model keys.

### Reliability
- **NFR-6**: Eventual consistency of the ledger; conflict-free merges.
- **NFR-7**: Task execution is idempotent where possible; retries are safe.

### Extensibility
- **NFR-8**: Modular agents and providers (plugin-like architecture).
- **NFR-9**: Clear protocol versioning; forward-compatible schema evolution.

## Constraints & assumptions (documented up front)
- **CA-1**: “Truly distributed” is implemented via P2P networking and replicated state, not a central queue.
- **CA-2**: Local model install/run is delegated to best-in-class runners (Ollama/llama.cpp) initially.
- **CA-3**: The v1 threat model assumes a mostly trusted peer set (teams/devices you control).

