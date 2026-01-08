# Requirements

## Functional requirements

### Job lifecycle
- **FR-1**: A job is created from an explicit problem statement and acceptance criteria.
- **FR-2**: Job definition includes (a) target output type, (b) constraints/policies, (c) desired agent roles, (d) termination conditions.
- **FR-3**: Job state is replicated so **all nodes can view the same plan and status**.
- **FR-4**: Job execution is autonomous: analyze → draft → critique → revise → validate → finalize.
- **FR-5**: Jobs produce versioned artifacts (documents initially) with provenance (which task/agent produced it).

### Distributed operation
- **FR-6**: Nodes discover peers and exchange capabilities without a central server.
- **FR-7**: Nodes can join/leave mid-job; the job converges and continues.
- **FR-8**: Work is distributed: tasks are claimed/leased by nodes; results are published back.
- **FR-9**: Conflicts are handled deterministically (e.g., duplicated task claims, competing proposals).

### Agent network and models
- **FR-10**: The job declares an intended **agent network** (roles) and acceptable models per role.
- **FR-11**: Nodes respond with capabilities (available models, tools, CPU/GPU class, memory, disk, connectivity).
- **FR-12**: Roles are mapped to nodes based on capabilities and policy (e.g., “private data stays local”).
- **FR-13**: Nodes can run **local models** (e.g., via Ollama / llama.cpp / LM Studio) and/or call remote APIs if permitted.

### Document MVP
- **FR-14**: Support document templates (Markdown first) and structured section requirements.
- **FR-15**: Support review agents that evaluate documents against checklists and raise issues.
- **FR-16**: Support revision agents that apply fixes and respond to review issues.
- **FR-17**: Produce a final document plus a “decision/provenance appendix” derived from job events.

### Future: code + deploy + test agents
- **FR-18**: Repo operations: checkout, edit, build, test, create PRs (policy-gated).
- **FR-19**: Deployment: produce artifacts, deploy to configured targets, rollback on failure (policy-gated).
- **FR-20**: Test agents: run suites, collect logs, localize defects, propose/apply fixes, rerun tests.

## Non-functional requirements

### Cross-platform and packaging
- **NFR-1**: Runs on Windows/macOS/Linux.
- **NFR-2**: Installable as a local application; minimal external dependencies.
- **NFR-3**: Supports both CLI and UI (UI can be local web UI or desktop wrapper).

### Security and privacy
- **NFR-4**: Secrets are stored in OS keychain where possible; never replicated in plaintext across nodes.
- **NFR-5**: Policy engine controls network egress, tool execution, deployment, and data sharing.
- **NFR-6**: Node-to-node transport is encrypted and mutually authenticated.

### Reliability
- **NFR-7**: Job state is crash-safe via local persistence and replay (event log).
- **NFR-8**: Handles partitioned networks; converges when partitions heal.

### Performance
- **NFR-9**: Supports heterogeneous nodes; scheduler accounts for model latency and capacity.
- **NFR-10**: Streaming tokens/results supported where providers allow it.

### Observability
- **NFR-11**: Every node can view: tasks, claims, progress, artifacts, agent outputs, validation results.
- **NFR-12**: Structured logs and traces suitable for debugging distributed behavior.

## Constraints / assumptions

- Initial scope assumes **trusted local network** by default, but transport security is still mandatory.
- MVP focuses on **documents**; code/deploy/test features come later.
- Preference for **existing model runners** rather than bundling large models by default.

## Out of scope (MVP)

- Global internet-scale P2P discovery and NAT traversal beyond basic relays.
- Enterprise identity providers and multi-tenant RBAC.
- Automated cloud provisioning of new compute nodes.

