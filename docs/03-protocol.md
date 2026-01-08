# Protocol & schemas (v1)

## Goals
- P2P mesh connectivity + discovery
- Replicated job ledger synchronization
- Capability advertisement
- Task claiming (leases) + execution events
- Protocol versioning

## Transports & security
- **Encrypted channels**: end-to-end encryption between peers.
- **Node identity**: Ed25519 keypair stored locally; `node_id` is derived from public key.
- **Authorization (v1)**: shared “cluster key” / allowlist to limit who can join a mesh (configurable).

## Message categories

### 1) Presence & discovery
`presence.announce`
- `node_id`
- `protocol_version`
- `capabilities` (summary)
- `addresses`
- `timestamp`

### 2) Ledger sync
We treat the Job Ledger as a replicated CRDT document. Nodes exchange:
- **document heads** (lightweight “what I have”)
- **changes** (incremental updates)

Messages:
- `ledger.heads`
  - `job_id`
  - `heads` (CRDT heads)
- `ledger.changes`
  - `job_id`
  - `from_heads`
  - `changes` (CRDT changes, compressed)

### 3) Capability advertisement
`capability.offer`
- `node_id`
- `offers[]`
  - `offer_id`
  - `kind`: `model_provider | tool_provider`
  - `name`: e.g. `ollama`, `llama.cpp`, `openai-compatible`
  - `details`: provider-specific metadata (models available, limits, etc.)
- `signature` (optional in v1; recommended)

### 4) Task claiming & leases
`task.claim`
- `job_id`
- `task_id`
- `claim_id`
- `node_id`
- `created_at`
- `lease_expires_at`
- `capability_snapshot_hash`

`task.heartbeat`
- `job_id`
- `task_id`
- `claim_id`
- `node_id`
- `timestamp`

`task.release`
- `job_id`
- `task_id`
- `claim_id`
- `node_id`
- `reason`

### 5) Execution events
Execution events are also written into the ledger for auditability; the network may optionally gossip them for low-latency UI updates.

`task.event`
- `job_id`
- `task_id`
- `event_id`
- `node_id`
- `type`: `attempt_started | attempt_progress | attempt_finished | review_added | task_state_changed`
- `payload` (schema depends on type)

## Data schemas (canonical)
For v1, we standardize on JSON schemas and YAML for human-authored job specs.

### Job spec (YAML)
See `examples/job.document.v1.yaml`.

### Ledger schema (JSON, conceptual)
- `protocol_version`: semver string
- `jobs`: map of `job_id -> Job`
- `nodes`: map of `node_id -> NodePresence`
- `events`: append-only list of Event records

## Versioning & compatibility
- `protocol_version` uses semver.
- Nodes must refuse to join if major versions mismatch.
- Minor versions may add optional fields; unknown fields must be ignored.

