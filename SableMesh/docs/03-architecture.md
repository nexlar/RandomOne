## Architecture

### Executive summary

SableMesh is designed as a **peer-to-peer job fabric**:

- Nodes form a mesh (encrypted, identity-based).
- A job is a replicated bundle of:
  - a manifest,
  - a shared plan/task graph,
  - an event stream (task claims/results),
  - content-addressed artifacts.
- Scheduling is decentralized: nodes **claim** eligible tasks using leases; state converges via replication.

### Technology choices (v1 recommendation)

- **Language**: Rust (cross-platform, single static-ish binaries, great networking).
- **P2P**: libp2p (QUIC/TCP, NAT traversal options, pubsub via gossipsub).
- **State replication**:
  - Event log for task lifecycle (append-only, signed events).
  - CRDT (e.g., Automerge) for collaborative plan/status text and annotations.
- **Local storage**: SQLite (events index + metadata) + filesystem for artifacts.
- **Model runtimes** (adapters):
  - Ollama (local inference via HTTP).
  - llama.cpp (optional direct runner).
  - Remote APIs (optional, policy-controlled).

### High-level components

#### `sablemesh-node` (daemon)

Responsibilities:

- Networking: discovery, transport, pubsub, request/response (artifact fetch, capability queries)
- Identity and trust: node keypair, optional allowlists
- Job engine:
  - job state replication
  - task graph management
  - task claiming/leasing
  - retries and reassignments
- Runner subsystem:
  - model runtime adapters
  - tool execution adapters (shell, git, docker, browser automation)
  - sandbox policies
- Artifact subsystem:
  - content-addressed storage (hash → bytes)
  - replication / fetch-on-demand
- Observability: logs, structured events, metrics (optional)

#### `sablemesh-cli`

Responsibilities:

- Create/validate job manifests
- Start/join/leave mesh
- View job status, task progress, artifacts
- Export final document artifacts

#### Optional future: `sablemesh-ui`

- Local web UI or TUI for plan/status/artifacts

### Data model (conceptual)

#### Job

- `job_id`: content-derived or UUID
- `manifest`: immutable-ish job definition (versioned)
- `plan`: CRDT document (editable by agents, convergent)
- `task_graph`: tasks + dependencies (mostly event-sourced)
- `events`: signed append-only stream
- `artifacts`: content-addressed blobs + metadata

#### Task lifecycle (event-sourced)

- `TaskCreated`
- `TaskClaimed(lease_id, node_id, expires_at)`
- `TaskHeartbeat(lease_id)`
- `TaskOutput(artifact_refs, summary, quality_metrics)`
- `TaskFailed(error, retry_hint)`
- `TaskReleased` / `LeaseExpired`
- `TaskAccepted` (quality gates passed)

Events are replicated; current state is computed by replaying events.

### Replication and convergence

SableMesh uses two complementary mechanisms:

1) **Event log replication** (for “facts”):
- Append-only signed events
- Deterministic fold/replay to derive task state
- Supports partitions (events merge; invalid events are ignored)

2) **CRDT replication** (for “collaboration”):
- Plan text, critiques, rationale, and status notes are stored in a CRDT so edits converge without a central lock.

Artifacts are replicated by content hash, fetched on-demand.

### Task scheduling (decentralized)

- Each node maintains a local view of:
  - task graph state,
  - its own capabilities,
  - peer capability summaries (cached).
- For each eligible task:
  - node computes eligibility (capability match + policy),
  - optionally computes a deterministic “score” (to reduce contention),
  - attempts to **claim** the task by emitting `TaskClaimed` with a lease.
- If two nodes claim concurrently, deterministic tie-break (e.g., earliest event timestamp + node_id ordering) decides the winner; the loser releases.

### Capability exchange

- Nodes periodically publish:
  - hardware summary (CPU/GPU/RAM),
  - available runtimes (Ollama, llama.cpp, docker),
  - installed models (optional),
  - allowed tool permissions and secrets scopes.
- Jobs can request a fresh “capability round” at start to build the initial plan and assignments.

### Agent roles and iterative loops

Per job, SableMesh instantiates role configurations:

- **Planner**: generates task graph and acceptance criteria mapping
- **Writer/Implementer**: produces artifacts (docs/code)
- **Critic**: finds gaps, risks, and improvements
- **Reviewer/Gatekeeper**: checks against acceptance criteria and quality gates
- **Tester/Fixer** (Phase 2): runs tests, diagnoses failures, applies fixes

Loops are controlled by:

- max iterations
- time/compute budgets
- explicit gate definitions (pass/fail)

### Deployment model (Phase 2 preview)

Pluggable targets:

- local container deploy (docker/podman)
- remote SSH deploy
- kubernetes
- serverless

Test agents run in sandboxed environments; results become artifacts and gate inputs.

