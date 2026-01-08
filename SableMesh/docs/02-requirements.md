## Requirements

### 1) Functional requirements

#### 1.1 Mesh formation (distributed by default)

- Nodes MUST be able to form a mesh without a central server.
- Nodes MUST support at least one **bootstrap** mechanism:
  - static peer multiaddrs (manual), and/or
  - LAN discovery (mDNS), and/or
  - rendezvous/relay nodes (optional, still P2P).
- Nodes MUST maintain a stable **node identity** (public key) across restarts.

#### 1.2 Shared plan + status (replicated state)

- All nodes in a job MUST be able to view:
  - job manifest, plan, task graph,
  - task state (queued/running/blocked/failed/done),
  - quality gate results,
  - artifact indexes and provenance.
- Job state replication MUST tolerate intermittent connectivity and partitions, then converge.
- Conflicts MUST be resolved deterministically (CRDT and/or event-log reconciliation).

#### 1.3 Capability exchange and scheduling

- When a job starts, the job spec MUST describe:
  - required agent roles,
  - required model/tool capabilities,
  - quality gates and acceptance criteria.
- The mesh MUST solicit and collect a **capabilities response** from nodes:
  - compute (CPU/GPU/RAM/disk),
  - model runtimes available (Ollama/llama.cpp/etc.),
  - models installed (optional detail),
  - tool permissions (git, docker, browsers, shell),
  - trust level / policy labels (e.g., “can access secrets scope X”).
- Task assignment MUST be capability-driven (match requirements → eligible nodes).
- Task execution MUST use a **lease/claim** mechanism to avoid duplicate work; duplicates MAY occur and MUST be deduplicated safely.

#### 1.4 Agent loop (autonomous iteration)

- The system MUST support iterative loops per task and per job:
  - plan → execute → critique → revise → re-review → accept.
- Roles MUST be configurable per job (e.g., Planner, Writer, Critic, Editor, Reviewer).
- The loop MUST stop based on explicit gates:
  - acceptance criteria met, or
  - max iterations/time budget reached, or
  - explicit “needs human approval” policy trigger (optional, default OFF per your request).

#### 1.5 Phase 1: document production

- The system MUST generate documents as final artifacts in common formats:
  - Markdown (required), and optionally PDF/Docx via converters later.
- The system MUST support document review cycles with tracked deltas and rationale.
- The system SHOULD support citations to internal artifacts (task outputs, sources, logs).

#### 1.6 Phase 2: code → deploy → test → fix loops

- The system MUST support:
  - code change generation (patches),
  - build/test execution on capable nodes,
  - defect triage and automated fixes,
  - rerun loops until tests are green or budgets are exhausted.
- Deployment MUST be implemented via pluggable “targets” (e.g., container, VM, serverless).
- Test agents MUST be able to run in isolated environments (sandbox/containers).

#### 1.7 Local model runtime management

- Nodes MUST support running models locally via adapters:
  - **Ollama** adapter (recommended first) and/or
  - **llama.cpp** adapter (direct local binaries).
- Nodes SHOULD support remote API adapters (optional, policy-controlled).
- Nodes SHOULD support automatic model installation per job policy (with explicit disk/network limits).

#### 1.8 UX / control plane

- Users MUST be able to:
  - define a job locally (manifest file or CLI),
  - start/join a job,
  - observe plan/status, logs, and artifacts.
- A CLI is required in v1; a UI (web/TUI) is optional but planned.

### 2) Non-functional requirements

#### 2.1 Portability

- Single-node install MUST work on Windows/macOS/Linux.
- Packaging MUST support “download + run” (signed releases) and optionally installers.

#### 2.2 Performance and scalability

- Mesh MUST handle at least:
  - 2–20 nodes for v1,
  - hundreds of tasks per job,
  - intermittent connectivity.
- Task scheduling MUST prefer locality (reuse cached artifacts/models).

#### 2.3 Reliability

- Nodes MUST be able to restart and rejoin without losing job state.
- The mesh MUST tolerate node failure mid-task (lease expiry → reassignment).

#### 2.4 Security

- All mesh communications MUST be encrypted in transit.
- Node identities MUST be cryptographic.
- Secrets access MUST be capability/policy-gated and auditable.

#### 2.5 Extensibility

- New model runtimes, tools, and agent roles MUST be addable without rewriting the core.

### 3) Constraints and assumptions (v1)

- Initial meshes are assumed to be among trusted machines/users; hard multi-tenant isolation is a later milestone.
- v1 will optimize for clarity/auditability over maximum throughput.

