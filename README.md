# NebulaWeaver (codename)

A **truly distributed** local-first network of AI agent nodes that collaborate to:

- **Create documents** (first use case)
- **Develop, deploy, test, and auto-fix code** (next milestone)

NebulaWeaver is designed to run on **Windows, macOS, and Linux**, with nodes installed on every computer you have access to. Each node can run **different models** (local and/or remote), expose its **capabilities**, and participate in a shared **plan + status** that is visible across the network.

## Key ideas

- **Job-first workflow**: problems are defined up-front as a “job spec”; the network proposes a topology and roles, then executes iteratively (plan → act → review → improve) without human intervention.
- **Peer-to-peer by default**: no required central server; optional bootstrap peers help discovery.
- **Replicated state**: plan, tasks, and progress are replicated across nodes so “all nodes can see the plan and status”.
- **Pluggable runtimes**: nodes can use existing model runtimes (e.g. Ollama/llama.cpp/vLLM) or embed model runners later.

## Design docs (read first — code comes later)

- `docs/DESIGN.md` — end-to-end architecture, roles, security, and iteration loop
- `docs/REQUIREMENTS.md` — functional + non-functional requirements and acceptance criteria
- `docs/PROTOCOL.md` — capability exchange, task assignment, replicated plan/status model
- `docs/CONFIG.md` — config schema and examples
- `docs/TESTING.md` — test strategy from unit → multi-node integration → e2e
- `docs/ROADMAP.md` — phased delivery plan (documents → code→deploy→test→auto-fix)

## Repository status

This repository currently contains **design and planning documentation only**. Implementation starts once the design is locked and test strategy is in place.
