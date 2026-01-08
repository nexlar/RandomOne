## Agent framework (roles, loops, quality gates)

SableMesh is not “one big agent”. It is a **role-based system** where each task is executed with:

- an explicit role definition,
- a constrained tool/model policy,
- measurable quality gates,
- iterative critique and revision.

### Agent definition (conceptual)

An agent role is defined by:

- **Role name**: e.g., `Planner`, `Writer`, `Critic`, `Reviewer`, `Tester`, `Fixer`
- **Objective**: what success looks like for the role
- **Inputs**: task context, prior artifacts, constraints, acceptance criteria
- **Outputs**: structured contract (artifact types + required metadata)
- **Tool policy**: which tools the agent may call (none/shell/git/docker/browser/fs)
- **Model policy**: preferred runtimes/models; fallbacks; maximum context and cost budgets
- **Rubric**: scoring/checklist used by critics/reviewers

### Iterative loop (Phase 1: documents)

Per document deliverable:

1) **Planner**
   - emits a task graph and document outline mapped to acceptance criteria
2) **Writer**
   - drafts sections as artifacts
3) **Critic**
   - produces improvement suggestions with severity + rationale, referencing acceptance criteria
4) **Editor**
   - applies accepted suggestions and revises artifacts
5) **Reviewer/Gatekeeper**
   - evaluates against quality gates and acceptance criteria; accepts or requests another iteration

Loop control:

- stops when all gates pass, OR budget exhausted
- can run multiple critics (e.g., “security critic”, “clarity critic”) for deeper analysis

### Iterative loop (Phase 2: code + deploy + test)

Per change set:

1) Planner → task graph
2) Implementer → code diff artifact
3) Reviewer → static review gates (style, correctness, risk)
4) Builder/Tester → build + tests produce reports
5) Fixer → targeted fixes from failing tests
6) Repeat until green or budgets exhausted

### Quality gates (examples)

#### Document gates

- **Completeness**: every acceptance criterion is explicitly addressed
- **Consistency**: terminology matches the shared vocabulary
- **Actionability**: includes config examples and test plan steps
- **Risk coverage**: security threats and mitigations listed

#### Code gates (future)

- **Compilation/build**: must build in a clean environment
- **Tests**: unit/integration/e2e pass
- **Static analysis**: lints, formatting, vulnerability scans (pluggable)

### Suggestion handling (autonomous “actioning”)

Critics produce structured suggestions:

- id
- severity (nit/minor/major/blocker)
- evidence (artifact refs, lines/sections, failing gate)
- proposed change (patch or directive)
- expected impact on gates

Editors/Implementers:

- accept/reject each suggestion with rationale
- apply changes and emit revised artifacts

### Model selection across nodes

The scheduler can pick a node+model per role based on:

- context size needs (plan synthesis vs. small edits)
- GPU availability (fast drafting)
- model specialization (e.g., “code-focused” vs “writing-focused”)
- trust/policy labels (secrets access, deployment permissions)

### Tool execution boundary

All tool usage is mediated by:

- policy (job + node + role),
- sandboxing (Phase 2 required),
- logging (every tool call becomes an auditable event).

