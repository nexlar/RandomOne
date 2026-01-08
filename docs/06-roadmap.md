# Roadmap (agentic, iterative delivery)

## Phase 0 — Docs-first (current)
- Finalize requirements, architecture, protocol, configuration, and testing plan.
- Add example job specs and acceptance criteria templates.

## Phase 1 — Minimal distributed core (no fancy UI)
Outcome: nodes can connect, share a ledger, and coordinate tasks.
- Node identity + secure P2P networking
- Ledger replication (CRDT) + persistence
- Capability advertisement
- Task claiming (leases) + basic scheduler
- CLI to start node, create job, watch status

## Phase 2 — Document pipeline (v1 feature complete)
Outcome: end-to-end autonomous document creation across multiple nodes.
- Document job schema + planner agent
- Writer/critic/editor agents with iterative loops
- Artifact hashing + provenance report
- Optional PDF rendering tool provider

## Phase 3 — Code+test automation (v2)
Outcome: autonomous code changes + tests + defect fixing loops.
- Repo workspace tool provider (git, filesystem)
- Test agent (runs unit/integration tests)
- Fix agent (patches defects) + rerun loop
- Deployment provider (initially local scripts; later cloud adapters)

## Phase 4 — Hardening
- Stronger authN/authZ (per-node certs, allowlists, job-level ACLs)
- Artifact replication and caching
- UI (local web UI)
- Smarter scheduling (cost/perf aware, queue fairness)

