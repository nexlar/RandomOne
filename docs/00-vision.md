# Mycelium Swarm (codename: **MYCELIUM**)

Mycelium Swarm is a **truly distributed** network of AI agent nodes that collaboratively plan, execute, self-review, and iteratively improve work **without human intervention**. The initial target use case is **document creation**; later phases extend to **code generation, deployment, testing, defect fixing, and re-testing**.

This repository is intentionally **docs-first**: we fully specify requirements, architecture, protocols, configuration, and testing before substantial implementation.

## Product vision

### What “distributed” means here
- **No always-on central coordinator**: any node can propose/claim work; the network converges on state via replicated data structures.
- **Shared plan/status**: every node sees the same job plan, task states, and artifacts (or references) via a replicated ledger.
- **Work runs where resources exist**: nodes advertise capabilities (models, runtimes, hardware), and tasks are matched to those capabilities.

### How users will use it
1. A user defines a **Job** (problem statement, desired outputs, constraints, quality bar).
2. Nodes respond with **Capabilities** they can offer.
3. The network builds a **Plan** (task graph) and begins execution:
   - analyze → propose → critique → improve → re-review loops
   - artifacts are produced (e.g., documents) and stored locally, with hashes/URIs shared to the ledger
4. The job completes when acceptance criteria are satisfied, or stops with a structured report of blockers.

## Non-goals (initially)
- Perfect optimal task scheduling (we’ll start with “good enough” heuristics).
- Training models from scratch.
- Guaranteeing anonymity against a fully malicious participant (we’ll focus on practical security for trusted clusters first).

## Cool code name & repo creation
Codename: **MYCELIUM** (inspired by fungal networks: resilient, distributed, cooperative).

> Note: In this environment, GitHub repo creation via API is blocked (“Resource not accessible by integration”). The design and implementation can proceed locally; when you run `gh` with a token permitted to create repos, you can create a **private** repository and push.

## Success criteria (v1: documents)
- Multiple nodes can join a mesh and **see the same plan/status**.
- Nodes can advertise local model providers (e.g., **Ollama**, **llama.cpp**) and/or remote APIs.
- A “Document Job” runs end-to-end producing:
  - `output.md` (and optionally `output.pdf`)
  - a traceable log of iterations and review feedback
  - deterministic job metadata (hashes, versions, prompts, model IDs)

