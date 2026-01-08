# NebulaWeaver — Design (v0)

## 1) Goal

Build a **local-install**, **cross-platform**, **peer-to-peer** network of AI agent nodes that can autonomously:

- produce **high-quality documents** as outputs (first target),
- then evolve into a full **code → deploy → test → fix → retest** loop.

The system must be **modular**, support a **variety of models** across nodes, and allow **truly distributed processing** where each node can contribute compute, tools, and model runtimes.

## 2) Principles

- **Local-first**: nodes can run fully offline; remote services are optional providers.
- **Distributed by default**: coordination and state replication do not require a central server.
- **Auditability**: every plan revision, task assignment, artifact, and decision is logged as signed events.
- **Safety rails**: explicit policies for tool use, deployment scopes, secrets handling, and rollback.
- **Interoperability**: integrate with existing model runners/tools where possible.

## 3) Concepts and vocabulary

- **Node**: an installed NebulaWeaver instance on a machine (laptop/desktop/server).
- **Job**: a bounded unit of work with an initial problem definition (job spec).
- **Topology**: the set of nodes participating in a job and their assigned roles.
- **Role**: responsibility pattern (Planner, Researcher, Writer, Reviewer, Implementer, Tester, Fixer, Release).
- **Capability**: what a node can offer (models, tools, OS, CPU/GPU, disk, network, policy approvals).
- **Artifact**: any produced output (docs, plans, code diffs, build logs, test reports).

## 4) Architecture overview

NebulaWeaver is split into 3 layers:

### 4.1 Core (distributed runtime)

The core is a small daemon + CLI that provides:

- peer discovery + secure transport
- capability exchange
- task scheduling + leasing
- replicated job state (plan/status)
- artifact addressing and transfer
- plugin/provider framework (models/tools)

**Implementation target** (later): a single cross-platform binary (likely Go or Rust) with a stable wire protocol and a plugin boundary.

### 4.2 Providers (pluggable integrations)

Providers are adapters for:

- **Model runtimes**: local (Ollama, llama.cpp, LM Studio, vLLM), remote APIs (optional)
- **Tools**: git, file editing, container builds, package managers, test runners, deployment mechanisms
- **Storage**: local filesystem, object store, content-addressed cache

Providers are declared in config and exposed as capabilities. They can run in-process or as external processes (gRPC/stdio) to keep the core stable and secure.

### 4.3 Agents (role behaviors)

Agents are **role implementations** that produce/consume events:

- **Planner**: turns job spec into a plan (WBS), milestones, acceptance criteria, and risk controls.
- **Coordinator**: assigns tasks to nodes based on capabilities and load.
- **Worker agents** (Writer/Implementer/Tester/etc.): execute tasks using local tools/models.
- **Reviewer**: critiques outputs, requests improvements, triggers additional iterations.

Agents can use different models; selection is per role and can be policy-constrained.

## 5) “Agentic iterative” execution loop

Each job progresses through repeated cycles:

1. **Problem capture**: job spec is created (scope, constraints, acceptance criteria).
2. **Network formation**: nodes join; capabilities are broadcast and summarized.
3. **Plan synthesis**: Planner proposes topology + plan; Reviewer validates; plan is refined.
4. **Task execution**: Coordinator assigns tasks with leases; workers produce artifacts + logs.
5. **Re-review**: Reviewer evaluates artifacts against acceptance criteria and requests changes.
6. **Improve & converge**: iterate until acceptance criteria are met or stopping rules fire.

Stopping rules include: max iterations, time budget, risk threshold, missing capabilities, or repeated non-improvement.

## 6) Distributed plan/status visibility

All nodes see the same job view via **replicated state**, not a central database:

- Every meaningful change is an **event** (signed, timestamped, causally ordered).
- State is derived from events (event-sourcing).
- Conflicts are resolved deterministically (CRDT-style merges where appropriate).

This enables:

- offline work with later merge,
- audit trails,
- replays for debugging,
- consistent “plan + status” across the network.

## 7) Security model (baseline)

- **Identity**: each node has a long-term keypair (e.g., Ed25519).
- **Secure transport**: encrypted sessions (e.g., Noise/TLS depending on library choice).
- **AuthZ**: jobs have membership lists; invites are signed; roles may be restricted.
- **Policy gates**: tool categories (deploy, secrets, destructive ops) require explicit policy rules (and later optional human approval modes).
- **Secrets**: never broadcast secrets in plaintext; use local secret stores and capability “can deploy” flags without sharing credentials.

## 8) Document-first use case (v0 target)

Inputs:

- job spec describing desired document(s), audience, tone, sources allowed, constraints

Outputs:

- versioned markdown (and optional PDF later)
- reviewer report (“what changed, what’s still missing”)
- final acceptance report mapping requirements → sections

Roles suggested for v0:

- Planner (outline + acceptance criteria)
- Researcher (optional; local sources or curated prompts)
- Writer
- Reviewer (quality + completeness + coherence)

## 9) Code/deploy/test loop (v1+)

Adds:

- repo workspace provider (git clone, branch mgmt, diff artifacts)
- build provider
- deploy provider (configurable: local, SSH, k8s, etc.)
- test provider and test agents
- defect loop: failing tests → bug triage → fix → rerun → regression

## 10) Key design tradeoffs (explicit)

- **“Truly distributed” vs simplicity**: we will support optional bootstrap peers but avoid a required central coordinator.
- **Event log vs shared database**: event log replication provides auditability and offline merge; costs are more protocol complexity.
- **Pluggable providers**: keeps core minimal; reduces lock-in to any model vendor/runtime.

