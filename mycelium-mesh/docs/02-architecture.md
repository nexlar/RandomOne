# Architecture

## High-level overview

Mycelium Mesh is a **peer-to-peer mesh** of nodes. Each node runs:
- a **Node Runtime** (networking, storage, scheduling)
- a set of **Agent Workers** (role implementations)
- optional **Model Runners** (local model serving) and **Tool Providers**
- a **Local UI/CLI** to create jobs and observe progress

The system is designed so that **no single node is required** for correct operation.

## Core components

### 1) Node Runtime
Responsible for:
- peer discovery and secure transport
- capability advertisement and selection
- job event log replication and validation
- task scheduling (claim/lease/retry)
- artifact storage and distribution

### 2) Job Controller (derived, not centralized)
There is no mandatory “master.” Instead, each node runs identical logic to:
- derive job state from the replicated event log
- detect missing work (e.g., unclaimed tasks)
- propose new tasks (e.g., “revise section 3 based on critique”)

### 3) Agent Workers (role-based)
Agents are role implementations (plugins), e.g.:
- **Planner**: expands job definition into a plan graph
- **Researcher** (optional MVP): gathers internal sources (policy-controlled)
- **Drafter**: produces initial document sections
- **Critic**: independent review against checklists
- **Reviser**: applies fixes and responds to critiques
- **Consistency Checker**: contradiction and cross-reference validation
- **Finalizer**: assembles the final artifact + provenance appendix

### 4) Model Providers (adapters)
Standard interface to invoke models via:
- local runtimes (preferred): Ollama, llama.cpp server, LM Studio, vLLM, etc.
- remote APIs (optional): OpenAI/Anthropic/etc, policy-gated

### 5) Tool Providers (adapters)
Standard interface for tools like:
- document linting, spell-checking, markdown formatting
- repository operations (future phases)
- build/test runners (future phases)

### 6) Storage
Two planes:
- **Control plane**: replicated job event log + derived state snapshots
- **Data plane**: artifacts (documents, intermediate drafts, logs)

MVP stores artifacts locally and can exchange them peer-to-peer on demand, with integrity hashes recorded in the control plane.

## Data flow (MVP: documents)

1. User creates a job (problem + template + constraints).
2. Nodes discover job, replicate the initial events, and advertise capabilities.
3. Plan is proposed (Planner agent), converted into tasks.
4. Nodes claim tasks (leases) and run agents using local/remote models.
5. Agents publish outputs as artifacts + review issues as events.
6. Revision loop continues until acceptance criteria satisfied.
7. Final document is published as the “final artifact” for the job.

## Modularity boundaries

### Agent plugin boundary
Agents must be:
- pure functions over (job state + task input + tool/model handles)
- side effects routed through the tool/model abstraction

### Model adapter boundary
All model calls go through:
- `ModelProvider.Invoke(prompt, settings) -> stream/result`
- structured metadata for latency, cost (if any), and provenance

### Transport boundary
Networking implementation is swappable. The MVP should prefer a proven P2P stack:
- **libp2p** (recommended) for secure transport, pubsub, and peer discovery

## Suggested implementation choices (for later coding phases)

These are design recommendations, not commitments:
- **Node daemon**: Go or Rust (cross-platform single binary, strong networking)
- **P2P**: libp2p (GossipSub for pubsub; mDNS for LAN discovery)
- **State**: replicated append-only event log + deterministic reducer
- **UI**: local web UI (served by daemon) or Tauri desktop app

