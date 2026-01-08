# Architecture

## Top-level approach
Mycelium Swarm is a **peer-to-peer mesh** of nodes that replicate a shared **Job Ledger** (plan/status/artifact references) using **conflict-free replicated data types (CRDTs)**. Task execution is decentralized: nodes **claim** tasks based on capabilities and availability, execute them with local/remote models and tools, then publish results back to the ledger for review and iteration.

## Component diagram (conceptual)

### Node (single machine install)
- **P2P Network Layer**
  - peer discovery (LAN mDNS + optional bootstrap)
  - secure transport (Noise/TLS equivalents)
  - pubsub/gossip for announcements
- **Ledger**
  - CRDT document per job (replicated)
  - local persistence (append-only log + snapshots)
- **Scheduler**
  - watches ledger for unclaimed tasks
  - matches tasks to node capabilities
  - claims tasks (lease + heartbeat) and executes
- **Agent Runtime**
  - “roles” (planner/writer/critic/editor)
  - policies (iteration limits, quality gates)
- **Provider Layer**
  - model providers (Ollama, llama.cpp, remote APIs)
  - tool providers (PDF render, filesystem, git, test runner, deployment)
- **UI**
  - CLI for v1
  - optional local web UI later

## Data model

### Job Ledger (replicated CRDT document)
Minimum entities:
- `Job`: id, title, problem, constraints, acceptance criteria, state
- `Plan`: tasks (DAG), dependencies, quality gates
- `Task`: id, type, requirements, status, claims, attempts, artifacts
- `ArtifactRef`: content-addressed hash + local path/URI + mime + metadata
- `NodePresence`: node id, capabilities, last-seen, offers
- `EventLog`: append-only task events (for audit & replay)

**Conflict resolution strategy**:
- CRDT handles concurrent edits to plan/status.
- Task claiming uses **leases** (time-bounded claims) to prevent indefinite lock.

## Task claiming & execution (coordinatorless)
1. Nodes gossip `NodePresence` and `CapabilityOffer`.
2. A node that wants work selects a candidate task and writes a `Claim` with:
   - `node_id`, `lease_expires_at`, `heartbeat_interval`, `capability_snapshot_hash`
3. Other nodes treat the claim as valid if:
   - lease is current
   - requirements match capability snapshot
   - no conflicting “stronger” claim exists (tie-break via deterministic ordering)
4. Claiming node executes, writing `Attempt` records and artifact references.
5. Review agents (possibly on different nodes) produce `Review` artifacts and update task status.

### Tie-break rule (deterministic)
If two valid claims overlap:
- choose claim with earliest `created_at`; if equal, lowest lexicographic `(node_id, claim_id)`.

## Document workflow (v1)
Task types:
- `analyze_problem`
- `draft_outline`
- `write_section:<n>`
- `review_draft`
- `revise_draft`
- `finalize_output`

Quality gate:
- acceptance criteria checklist satisfaction
- “critic score” above threshold (configurable)
- max iteration count / budget enforcement

## Storage & artifact distribution
Artifacts are stored **locally** on the producing node; the ledger stores:
- content hash (sha256)
- size, mime
- origin node
- optional replication hints

Optional later:
- peer-to-peer artifact replication (by request) using content-addressed transfers.

## Extensibility / modularity
- Agents are pluggable modules registered by type.
- Providers are pluggable modules (model/tool backends).
- Protocol is versioned; schemas evolve with compatibility rules.

## Technology choices (recommended)
To satisfy “distributed + cross-platform + local install”, a pragmatic stack is:
- **Node runtime**: TypeScript/Node.js (fast iteration, strong libp2p ecosystem)
- **P2P**: libp2p (mDNS discovery, pubsub, secure channels)
- **Ledger CRDT**: Automerge (or Yjs) persisted locally
- **Packaging**: `pkg` or platform installers; later consider Rust for a single static binary
- **Local models**: Ollama integration first; llama.cpp second

> We can swap the language/runtime later without changing the protocol if we keep schemas stable.

