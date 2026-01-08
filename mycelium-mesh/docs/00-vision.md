# Vision

## Goal

Build a **distributed network of AI agent nodes** that can take a job definition, determine what agent network and models are required, self-organize based on node capabilities, execute iteratively (analyze → propose improvements → act → re-review), and produce high-quality outputs **without human intervention**.

## First use case (MVP)

**Document production** as the job output:
- Create structured documents (PRDs, architecture docs, runbooks, policies, RFCs).
- Iterative improvement loops with independent review/critique agents.
- Traceable provenance: every claim, change, and decision is attributable to events in the job ledger.

## Later use cases

1. **Software delivery**
   - Generate or modify code in a repo.
   - Create deployment artifacts and deploy automatically.
   - Run test agents, analyze failures, propose fixes, apply fixes, and rerun tests.

2. **Autonomous maintenance**
   - Regression monitoring, vulnerability detection, dependency updates, and safe rollbacks.

## Product principles

- **Local-first**: runs on user machines; can operate fully offline if all required models/tools are local.
- **Cross-platform**: Windows, macOS, Linux.
- **Modular**: models, tools, and agents are plug-ins, not hard-coded.
- **Truly distributed**: no required central server; job state replicated across nodes.
- **Observable**: all nodes can view plan and status; events are inspectable and replayable.
- **Safe-by-default**: explicit policy gates for destructive actions (deployments, external network calls, secrets).

## Definition of “job”

A **job** is a bounded unit of work with:
- A **problem statement** and acceptance criteria.
- A required **output type** (initially documents).
- A desired **agent topology** (roles + models/tools), expressed declaratively.
- A distributed **event log** capturing plan, task claims, artifacts, reviews, and outcomes.

## Success criteria (MVP)

- A user can start a job with a problem statement and target document template.
- Nodes discover each other on the local network (and optionally across networks).
- Nodes advertise capabilities and self-assign tasks.
- The network produces a document that passes objective checks:
  - completeness against template sections
  - consistency (no contradictions)
  - citations to job events (why a decision was made)
  - linting (spelling, style, structure)

