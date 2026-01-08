# NebulaWeaver — Requirements (v0)

## 1) Functional requirements

### 1.1 Jobs

- **FR-1**: Users can define a job with: goal, constraints, acceptance criteria, deliverables, and stopping rules.
- **FR-2**: A job definition is immutable; changes are appended as signed events (new job revision).
- **FR-3**: Jobs can run fully autonomous once started (no human intervention required).

### 1.2 Distributed network formation

- **FR-4**: Nodes can discover peers on local network and/or via configured bootstrap peers.
- **FR-5**: Nodes can join a job by invitation and publish their capabilities.
- **FR-6**: The network proposes a topology (roles and model assignments) based on available capabilities.

### 1.3 Capability exchange

- **FR-7**: Each node publishes: OS, CPU/GPU, memory, storage, model providers, tool providers, policies, availability.
- **FR-8**: Capabilities are versioned and can be updated dynamically (e.g., model downloaded, GPU becomes unavailable).

### 1.4 Plan and status replication

- **FR-9**: All nodes participating in a job can view the same plan and status.
- **FR-10**: Plan/status updates replicate without a central server, tolerate intermittent connectivity, and converge eventually.
- **FR-11**: Plan contains tasks with: owner/lease, inputs, expected outputs, acceptance checks, and dependencies.

### 1.5 Task scheduling & execution

- **FR-12**: Tasks are assigned to nodes via leases with expiry (to recover from node failure).
- **FR-13**: Workers can post progress and artifacts; artifacts are content-addressed and shareable.
- **FR-14**: Reviewer roles can request revisions and trigger new tasks/iterations.

### 1.6 Document output (v0)

- **FR-15**: Produce documents as Markdown (minimum), with structured sections and references.
- **FR-16**: Generate a “review report” describing improvements and remaining gaps.
- **FR-17**: Generate a final “acceptance mapping” linking each requirement to where it is satisfied.

### 1.7 Model execution

- **FR-18**: Nodes can run local models via existing runtimes (e.g., Ollama/llama.cpp/vLLM) and expose them to the network.
- **FR-19**: Role → model mapping is configurable per job and per node.

### 1.8 Extensibility for code/deploy/test (v1+)

- **FR-20**: Add providers for git/build/test/deploy as modular plugins without redesigning the core.

## 2) Non-functional requirements

- **NFR-1 (Cross-platform)**: Runs on Windows, macOS, Linux.
- **NFR-2 (Local install)**: Users can install a node locally; no mandatory cloud services.
- **NFR-3 (Distributed)**: No required always-on coordinator; system continues with any subset of nodes.
- **NFR-4 (Observability)**: Per-task logs, artifact lineage, and job-level timeline.
- **NFR-5 (Security)**: authenticated membership, encrypted transport, signed events.
- **NFR-6 (Resilience)**: node failures do not lose the job state; tasks can be reassigned.
- **NFR-7 (Modularity)**: stable core protocol; providers can evolve independently.
- **NFR-8 (Reproducibility)**: jobs can be replayed from event log; artifacts are content-addressed.

## 3) Acceptance criteria for v0 (documents)

- **AC-1**: Bring up 3 nodes and have them converge on a shared job plan/status.
- **AC-2**: Capability exchange selects roles/models based on what nodes advertise.
- **AC-3**: The network produces a document, a reviewer report, and an acceptance mapping, autonomously.
- **AC-4**: If one node drops mid-job, tasks re-lease and complete on remaining nodes.

