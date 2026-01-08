# Mycelium Swarm (codename: MYCELIUM)

Mycelium Swarm is a **truly distributed** network of AI agent nodes that can plan, execute, self-review, improve, and re-review work **without human intervention**. The first supported workflow targets **document creation**; later phases extend to **code generation, deployment, testing, defect fixing, and re-testing**.

## Status
This repo is currently **docs-first**: requirements, architecture, protocols, configuration, and testing plans are fully specified before substantial implementation begins.

## Docs
- `docs/00-vision.md`
- `docs/01-requirements.md`
- `docs/02-architecture.md`
- `docs/03-protocol.md`
- `docs/04-configuration.md`
- `docs/05-testing-plan.md`
- `docs/06-roadmap.md`
- `docs/07-security.md`
- `docs/08-packaging.md`
- `docs/09-delivery-process.md`

## Example job spec (documents v1)
See `examples/job.document.v1.yaml`.

## Local dev (early scaffold)
```bash
npm i
npm test

# validate the example job spec
npm run dev -- job validate --spec examples/job.document.v1.yaml

# validate node config + generate identity (does not run networking yet)
npm run dev -- node start --config mycelium.example.yaml
```

## GitHub project creation note
In this environment, GitHub repository creation is blocked by the current token permissions (“Resource not accessible by integration”). To create the private repo from a machine with a repo-creation-capable token:

```bash
gh repo create mycelium-swarm --private --description "Truly distributed agent network for autonomous document/code workflows"
git remote add origin <new-repo-url>
git push -u origin HEAD
```

