## SableMesh

**SableMesh** is a **truly distributed** network of AI agent nodes that can autonomously plan, execute, critique, improve, and re-review work without human intervention.

### Primary goals

- **Local-first install**: run on **Windows, macOS, and Linux**; each machine can join the mesh as a node.
- **Distributed processing**: no required central server; nodes coordinate via a P2P overlay and replicate shared job state.
- **Multi-model execution**: each node can run local models (e.g. via Ollama / llama.cpp) and/or call remote APIs (optional) as worker “capability providers”.
- **Shared plan + status**: every node can see the job plan, task graph, progress, and artifacts via replicated state.
- **Agentic iteration**: planner → critics → executors → reviewers loops, with measurable quality gates.

### Use cases (phased)

- **Phase 1 (documents)**: define a problem once; the mesh produces high-quality documents (specs, reports, ADRs, guides) with iterative self-review.
- **Phase 2 (code)**: implement code changes, deploy automatically, run tests via test agents, fix defects, and rerun until green.

### Repository contents (docs-first)

- `docs/`: requirements, architecture, protocol, config, security, testing plan, roadmap
- `spec/`: machine-readable manifests and schemas (job spec, capabilities, events)
- `adr/`: architecture decision records

### Why “SableMesh”?

“Sable” (dark, strong) + “Mesh” (distributed network). The codename emphasizes **resilient, decentralized coordination**.

### Creating the GitHub repo (private)

Repo creation is intentionally separated from implementation. If your GitHub token/user has permission to create private repos:

```bash
gh repo create <your-org-or-user>/SableMesh --private --description "Truly distributed multi-agent network for autonomous document+code workflows"
```

### Next step

Start with the docs:

- `docs/01-vision.md`
- `docs/02-requirements.md`
- `docs/03-architecture.md`
- `docs/08-testing.md`

