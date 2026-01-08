## Implementation plan (agentic, iterative delivery)

This project will be delivered using the same iterative pattern it is meant to run:

- define acceptance criteria,
- build smallest working slice,
- add critics/review loops (tests + conformance),
- expand capabilities safely.

### Repo layout (proposed)

- `crates/` (Rust workspace)
  - `sablemesh-node/` (daemon)
  - `sablemesh-cli/` (CLI)
  - `sablemesh-protocol/` (message types + canonicalization)
  - `sablemesh-state/` (event log + reducers + CRDT wrapper)
  - `sablemesh-artifacts/` (CAS store + transfer)
  - `sablemesh-runtimes/` (ollama/llamacpp adapters)
  - `sablemesh-policy/` (permissions + enforcement)
  - `sablemesh-test-harness/` (multi-node integration harness)

### Iteration 0 (scaffolding)

- Rust workspace created
- Schemas embedded and validated
- CLI skeleton: `validate job`, `print caps`, `run node`

### Iteration 1 (two-node mesh + capability exchange)

Acceptance:

- Node A can bootstrap Node B
- Nodes exchange capabilities and print a unified view

### Iteration 2 (job announce + replicated event log)

Acceptance:

- Node A announces a job; Node B joins
- Events replicate; both nodes derive identical task state

### Iteration 3 (document job MVP)

Acceptance:

- Planner/Writer/Critic/Reviewer roles run (initially on a single node, then distributed)
- Final Markdown artifact produced and indexed

### Iteration 4 (artifact replication)

Acceptance:

- Node B can fetch artifacts produced by Node A by content hash

### Iteration 5 (hardening + tests)

Acceptance:

- protocol conformance suite in CI
- multi-node integration harness runs deterministically

### Iteration 6+ (Phase 2 ramp)

- Tool runner + sandboxing
- Git + tests + fix loops
- Deploy targets

