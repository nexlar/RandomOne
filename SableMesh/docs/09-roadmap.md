## Roadmap

### Milestone A — Docs-first foundation (this repo state)

- Requirements and architecture finalized
- Protocol and schemas defined
- Security and testing strategy defined

### Milestone B — Minimal mesh + document jobs (v0.1)

- Node daemon runs locally
- P2P mesh formation (bootstrap + optional mDNS)
- Capability announce/request/response
- Job replication (events + plan CRDT)
- Task claiming + leases
- Ollama adapter (local inference) for roles
- CLI to start/join job and export document artifact

### Milestone C — Hardened distributed correctness (v0.2)

- Protocol test vectors and conformance suite
- Multi-node integration harness
- Artifact replication with chunking + backpressure
- Better conflict handling + reconciliation reports

### Milestone D — Tool execution framework (v0.3)

- Sandboxed tool runner (containers where available)
- Policy enforcement and audit logs
- Git adapter (read-only first, then write gated)

### Milestone E — Code/test/fix loop (v0.4+)

- Implementer + Tester + Fixer roles
- Build/test orchestration on capable nodes
- Failure triage loop and reruns

### Milestone F — Deployment automation (v0.5+)

- Pluggable deploy targets (docker/ssh/k8s)
- Smoke tests and rollback artifacts

### Milestone G — UI and usability (parallel track)

- Web UI / TUI for plan, status, artifacts
- Node onboarding UX and safe defaults

