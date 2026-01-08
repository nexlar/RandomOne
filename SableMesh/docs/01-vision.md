## Vision

SableMesh is a **local-first**, **peer-to-peer** network of AI agent nodes that can autonomously deliver outcomes through iterative planning, execution, critique, and re-review—without requiring a central orchestrator or human-in-the-loop.

### What “autonomous” means here

Given a job definition (goal, constraints, acceptance criteria, permissions), SableMesh should see it through end-to-end by:

- decomposing the work into a task graph,
- selecting models/tools across nodes based on capabilities,
- executing tasks with auditable artifacts,
- performing multi-agent critique and improvement loops,
- converging on acceptance criteria,
- producing a final, versioned output artifact (Phase 1: documents; Phase 2: code + deploy + tests).

### Principles

- **Truly distributed**: no required server; the mesh can continue if any single node disappears.
- **Replicated shared truth**: plan/status/task state is replicated so every node can observe progress.
- **Capability-driven scheduling**: tasks are assigned based on declared compute, model, tool, and trust capabilities.
- **Safety by design**: explicit permissions, sandboxed execution, signed artifacts, and audit logs.
- **Modular adapters**: model runtimes, toolchains, and deployment targets are pluggable.
- **Cross-platform**: Windows/macOS/Linux nodes are first-class.

### Non-goals (initially)

- Replacing enterprise identity/security platforms (SSO, MDM) in v1.
- Guaranteeing perfect privacy in hostile networks (v1 focuses on trusted meshes; hardening is planned).
- Running every model locally (remote APIs remain optional, configured per org/job).

### Key concepts (shared vocabulary)

- **Node**: a machine running the SableMesh daemon, with an identity and declared capabilities.
- **Mesh**: the P2P overlay network formed by nodes (discovery + transport + pubsub).
- **Job**: a top-level unit of work with a manifest, plan, task graph, artifacts, and acceptance criteria.
- **Task**: an addressable unit of work within a job, with inputs/outputs, permissions, and quality gates.
- **Agent**: a role-specific policy + prompt + toolset that performs tasks (Planner, Critic, Writer, Tester, Fixer, Reviewer, etc.).
- **Capability**: what a node can offer (models available, GPU/CPU, tools allowed, environments, secrets scopes).
- **Artifact**: a content-addressed output (document, diff, test report, build log) replicated/available across the mesh.

