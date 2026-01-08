## Configuration

SableMesh uses two primary configuration categories:

- **Node config**: how a machine participates in the mesh and what it can do.
- **Job manifest**: what work to do, what agents/models/tools are allowed, and what “done” means.

### Node configuration

Node config controls:

- node identity (key storage)
- network listen addresses and bootstrap peers
- storage locations and cache limits
- enabled runtimes (Ollama, llama.cpp, Docker, remote APIs)
- policy (tools allowed, secrets scopes)

Reference:

- Schema: `spec/node-config.schema.json`
- Example: `config/node.example.toml`

### Job manifests

Job manifests define:

- the problem statement and constraints
- acceptance criteria
- budgets (iterations/time/compute)
- policies (e.g., remote APIs allowed, shell allowed)
- phases and required roles/capabilities

Reference:

- Schema: `spec/job-manifest.schema.json`
- Example: `config/job.document.example.json`

### Capability declarations

Nodes publish capabilities to the mesh so that scheduling can match tasks to eligible workers.

Reference:

- Schema: `spec/capabilities.schema.json`

### Config precedence (v1)

From lowest to highest priority:

1) node default config
2) node local override file
3) job manifest policies (can further restrict)

Jobs MUST NOT elevate permissions above what a node config allows.

