# Mycelium Mesh (codename)

**Mycelium Mesh** is a truly distributed, cross-platform network of AI agent nodes that collaborate on jobs end-to-end without human intervention.

The system is designed to:
- Create high-quality **documents** as the first MVP output.
- Evolve to **code generation**, **automatic deployment**, **test-agent validation**, **defect fixing**, and **re-testing**.
- Run locally on **Windows, macOS, and Linux**, with each node optionally hosting its own local models (or accessing remote models) as worker capabilities.
- Share a common plan, status, and artifact history across all participating nodes.

This repository currently contains **design-first documentation**. Implementation should start only after the architecture, protocol, configuration, and testing plans are approved and internally consistent.

## What “truly distributed” means here

- **No required central coordinator**: the job state is replicated across nodes as an append-only event log; any node can propose work, claim tasks, and publish results.
- **Dynamic capability discovery**: nodes advertise model/tool capabilities; the job’s agent network is derived from live capabilities.
- **Deterministic state from events**: plan/status is computed from the replicated log so every node can render the same view.

## Key docs

- `docs/00-vision.md`
- `docs/01-requirements.md`
- `docs/02-architecture.md`
- `docs/03-protocol-and-state.md`
- `docs/04-agent-workflows.md`
- `docs/05-configuration.md`
- `docs/06-security-and-safety.md`
- `docs/07-testing-plan.md`
- `docs/08-delivery-plan.md`
- `docs/09-model-adapters.md`

## Quickstart (docs-only)

Read `docs/08-delivery-plan.md` to see the phased roadmap:
- **Phase 1 (MVP)**: distributed document creation with iterative critique + revision loops.
- **Phase 2**: code generation and repository operations.
- **Phase 3**: deployment and test agents, automated defect fixing.

## Creating the private GitHub repo (manual step)

This environment cannot create repos due to GitHub token restrictions. From your machine (authenticated as you), run:

```bash
gh repo create mycelium-mesh --private --source . --remote origin --push
```

Or create the repo in the GitHub UI, then push:

```bash
git init
git add .
git commit -m "Initial design docs for Mycelium Mesh"
git branch -M main
git remote add origin git@github.com:<you-or-org>/mycelium-mesh.git
git push -u origin main
```

