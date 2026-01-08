# Testing plan

## Goals
- Verify **correctness** of replicated plan/status across nodes.
- Verify **safety** (no unbounded loops, limits enforced).
- Verify **reliability** (nodes can join/leave; leases recover).
- Verify document pipeline quality gates (basic).

## Test layers

### 1) Unit tests
- **Ledger CRDT wrapper**
  - merges are conflict-free
  - deterministic serialization
- **Task lease logic**
  - claim validity checks
  - tie-break rules
  - lease expiry + re-claim
- **Capability matching**
  - task requirements match offers
  - allowlist/denylist behavior
- **Provider adapters**
  - request/response mapping for Ollama and llama.cpp
  - error handling + backoff

### 2) Integration tests (multi-node, local)
Spin up N nodes in a controlled environment:
- **Join & converge**
  - start 3 nodes; ensure same job ledger heads converge within T seconds
- **Claiming**
  - two nodes race to claim the same task; verify deterministic winner
- **Failure recovery**
  - node claims task then “crashes”; after lease expiry another node reclaims and completes

### 3) End-to-end tests (documents v1)
- Create a “Document Job” with fixed prompts and a deterministic model config (as much as possible).
- Assert:
  - output file exists
  - ledger contains attempts + review artifacts
  - iteration count <= limits

### 4) Property tests (recommended)
- Generate random concurrent ledger updates and ensure convergence/invariants:
  - task status in allowed set
  - at most one “active” claim per task at a time (modulo lease expiry window)

## CI strategy
- Run unit tests on all platforms (Windows/macOS/Linux) where feasible.
- Run integration tests on Linux with multi-process nodes.
- Keep model-dependent tests behind a tag (can be run locally).

## Quality gates for release
- All unit tests pass.
- Integration tests pass for 3-node mesh scenarios.
- Basic security checks (dependency audit, secrets scan).

