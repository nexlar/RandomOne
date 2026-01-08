# NebulaWeaver — Protocol & Replicated State (v0)

## 1) Overview

NebulaWeaver nodes form a secure peer-to-peer overlay and exchange **signed events** that describe:

- node capabilities,
- job membership and job revisions,
- plan/task changes,
- task leases and results,
- artifacts and their content addresses.

Nodes derive the “current plan + status” by replaying and merging events.

## 2) Node identity & addressing

- Each node has an ID derived from a public key.
- Transport sessions are encrypted and authenticated.
- Nodes may have multiple network addresses; reachability is best-effort.

## 3) Core message families

### 3.1 Capability advertisement

`CAPS_ANNOUNCE` (periodic + on change)

Minimum fields:

- node_id, node_name
- os, arch
- compute: cpu_cores, mem_gb, gpu (optional)
- providers:
  - models: provider_id, kind (ollama/vllm/api/etc), supported_models, max_context, notes
  - tools: provider_id, kind (git/build/test/deploy/files), sandboxing flags
- policies: allowed_tool_classes, risk_level, network_access, max_parallel_tasks
- availability: online, busy, battery/thermal hints (optional)

### 3.2 Job creation and membership

- `JOB_CREATE`: job_id, job_spec_hash, creator_id, stopping_rules, initial_deliverables
- `JOB_INVITE`: job_id, invitee_pubkey, role_constraints (optional), expiry
- `JOB_JOIN`: job_id, node_id, accepted_constraints

### 3.3 Plan and tasks

Plan is expressed as tasks with stable IDs:

- `PLAN_SET`: plan_id, plan_revision, rationale, acceptance_criteria, task_graph
- `TASK_CREATE`: task_id, title, description, inputs, expected_outputs, deps
- `TASK_UPDATE`: state changes (blocked/ready/in_progress/done/failed), notes

### 3.4 Scheduling and leasing

- `LEASE_GRANT`: task_id, node_id, lease_id, expiry
- `LEASE_RENEW`: lease_id, new_expiry
- `LEASE_RELEASE`: lease_id, outcome

Leases prevent duplicate work while permitting recovery if a node disappears.

### 3.5 Artifacts

Artifacts are content addressed:

- `ARTIFACT_PUT`: artifact_id (hash), media_type, size, description, produced_by_task
- `ARTIFACT_GET`: request by id; response uses chunked transfer or out-of-band provider.

For v0, artifacts can be transferred directly peer-to-peer; later can add optional caches.

## 4) Replicated state model

### 4.1 Event log

Each event has:

- event_id (hash of canonical encoding)
- job_id
- author_node_id
- timestamp + monotonic counter (Lamport-style)
- type + payload
- signature
- causal links (optional): parent event_ids

Events are gossiped; duplicates are ignored via `event_id`.

### 4.2 Convergence rules

- Task state is derived from the **highest-priority valid transition** consistent with dependencies and leases.
- Conflicts are resolved deterministically using:
  - causal ordering (parents),
  - then Lamport time,
  - then author ID tie-breaker.

### 4.3 Plan visibility

Nodes render a “canonical” plan view:

- latest `PLAN_SET` event by convergence rules
- plus subsequent `TASK_*` mutations that are valid under that plan revision

## 5) Capability-aware role/model selection (v0)

When a job starts:

1. Nodes advertise capabilities.
2. A Planner agent proposes:
   - topology (roles → nodes),
   - model assignments per role,
   - task breakdown.
3. A Reviewer agent critiques the plan.
4. Coordinator assigns tasks using:
   - capability requirements,
   - node policies,
   - load and availability,
   - data locality (if artifacts are large).

## 6) Minimal bootstrap

To enable “distributed but practical”:

- A job may specify one or more **bootstrap peers** for discovery.
- Bootstrap peers do not have special authority; they only help nodes find each other.

