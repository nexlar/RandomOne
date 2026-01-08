## Protocol (mesh + jobs)

This document specifies the minimal interoperability contract between SableMesh nodes.

### Design goals

- **P2P first**: no central broker required
- **Versioned**: forwards/backwards compatibility
- **Auditable**: signed events, deterministic state derivation
- **Efficient**: pubsub for announcements; request/response for large payloads

### Transport (recommended)

- libp2p with:
  - QUIC (preferred) and TCP fallback
  - gossipsub for pubsub topics
  - request/response protocol for artifacts and direct queries

### Identities

- Each node has a long-lived keypair.
- `node_id` is derived from the public key.
- All job events MUST be signed by the producing node.

### Versioning

All messages include:

- `protocol_version` (semver-like string)
- `message_type`
- `message_id`

Nodes MUST ignore unknown message types (but MAY log), and MUST reject messages with incompatible major versions.

### Pubsub topics

Topics are namespaced by job:

- `sablemesh/global/capabilities`
- `sablemesh/job/<job_id>/announcements`
- `sablemesh/job/<job_id>/events`
- `sablemesh/job/<job_id>/plan` (CRDT sync messages)

### Message types (conceptual)

#### 1) Capability announcements

- `CapabilityAnnounce`
  - `node_id`
  - `caps` (compute, runtimes, models, permissions, labels)
  - `expires_at`
  - signature

- `CapabilityRequest`
  - `job_id` (optional; if present, request job-scoped caps)
  - `requirements_hint` (optional: “need ollama + 24GB VRAM”)

- `CapabilityResponse`
  - `job_id` (if requested)
  - `node_id`
  - `caps`
  - signature

#### 2) Job lifecycle

- `JobAnnounce`
  - `job_id`
  - `manifest_hash`
  - `join_policy` (open/allowlist)
  - signature

- `JobManifestRequest` / `JobManifestResponse`
  - used to fetch the job manifest by hash

- `JobJoinRequest` / `JobJoinResponse`
  - optional allowlist/approval hooks (v1 may start as open within a trusted mesh)

#### 3) Events (append-only log)

- `JobEventPublish`
  - `job_id`
  - `event` (one of the event types below)
  - `event_id` (hash over canonical event bytes)
  - `prev_event_ids` (optional; supports partial ordering)
  - signature

Event types (minimum):

- `TaskCreated`
- `TaskClaimed(lease_id, node_id, expires_at)`
- `TaskHeartbeat(lease_id)`
- `TaskOutput(artifact_refs, summary, metrics)`
- `TaskFailed(error, retry_hint)`
- `TaskReleased`
- `TaskAccepted(gate_results)`

Rules:

- Nodes MUST derive task state by deterministic replay of accepted events.
- Conflicting claims MUST be resolved by deterministic tie-break (see `docs/03-architecture.md`).

#### 4) Plan replication (CRDT)

- `PlanSync`
  - CRDT sync messages (implementation-specific; e.g., Automerge sync protocol)
  - authenticated to a node identity

#### 5) Artifacts (content addressed)

- Hash function: v1 recommends **BLAKE3**.
- `ArtifactRequest(hash)`
- `ArtifactResponse(hash, bytes|chunk, metadata)`

Artifacts MAY be chunked for large payloads; nodes MAY implement backpressure.

### Canonicalization and signing

- Events MUST be serialized in a canonical form before hashing/signing.
- Recommendation: protobuf with deterministic serialization OR canonical JSON (JCS).

### Compatibility test vectors (required)

The repo will include:

- fixed test vectors for hashing/signing
- protocol conformance tests (node ↔ node)

