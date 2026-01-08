# Configuration

## Files
- `mycelium.yaml`: node configuration (primary)
- `jobs/*.yaml`: job definitions (optional; can also be created via CLI)
- `.secrets/`: local-only secrets (ignored by git)

## Node config (`mycelium.yaml`) – v1 fields

### Identity
- `identity.store_path`: path to key material (generated on first run)
- `identity.node_name`: friendly name (optional)

### Network
- `network.listen_addrs[]`: multiaddrs/host:port to listen on
- `network.discovery.mdns`: enable LAN discovery (default true)
- `network.bootstrap_peers[]`: known peers (optional)
- `network.cluster_key`: shared key or token to join (v1 simple authorization)

### Ledger storage
- `storage.data_dir`: base directory for node state
- `storage.ledger_snapshot_interval_s`
- `storage.retention_days` (for event logs)

### Providers
- `providers.models[]`:
  - `kind`: `ollama | llama_cpp | openai_compatible | anthropic_compatible`
  - `endpoint`: URL or local socket
  - `models_allowlist[]`
  - `max_concurrency`
- `providers.tools[]`:
  - `kind`: `pdf_render | git | shell | python | docker`
  - `enabled`: boolean

### Scheduling
- `scheduler.max_claims`: number of concurrent tasks this node will claim
- `scheduler.task_poll_interval_ms`
- `scheduler.prefer_local_artifacts`: boolean

### Safety & limits
- `limits.max_iterations_per_task`
- `limits.max_tokens_per_job` (best-effort)
- `limits.max_wall_clock_minutes`

## Example `mycelium.yaml`

```yaml
identity:
  store_path: "~/.mycelium/identity"
  node_name: "laptop-alice"

network:
  listen_addrs:
    - "0.0.0.0:4949"
  discovery:
    mdns: true
  bootstrap_peers: []
  cluster_key: "change-me"

storage:
  data_dir: "~/.mycelium"
  ledger_snapshot_interval_s: 10
  retention_days: 30

providers:
  models:
    - kind: "ollama"
      endpoint: "http://127.0.0.1:11434"
      models_allowlist: ["llama3.1", "qwen2.5"]
      max_concurrency: 2
  tools:
    - kind: "pdf_render"
      enabled: true

scheduler:
  max_claims: 2
  task_poll_interval_ms: 500
  prefer_local_artifacts: true

limits:
  max_iterations_per_task: 4
  max_tokens_per_job: 200000
  max_wall_clock_minutes: 60
```

