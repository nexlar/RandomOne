# NebulaWeaver — Configuration (v0)

NebulaWeaver uses a single local config file per node.

## 1) File locations

- Linux/macOS: `~/.nebulaweaver/config.yaml`
- Windows: `%USERPROFILE%\.nebulaweaver\config.yaml`

## 2) Schema (draft)

```yaml
node:
  name: "alice-laptop"
  data_dir: "~/.nebulaweaver"
  identity_key_path: "~/.nebulaweaver/keys/node_ed25519"

network:
  listen:
    - "tcp://0.0.0.0:7788"
  bootstrap_peers:
    - "peer://<peer_id>@<host>:7788"
  advertise:
    enable_lan_discovery: true

policies:
  allowed_tool_classes:
    - "read_files"
    - "write_files"
    - "git"
    - "run_tests"
  denied_tool_classes:
    - "deploy_prod"
  max_parallel_tasks: 2
  network_access: "restricted" # restricted|open

providers:
  models:
    - id: "ollama-local"
      kind: "ollama"
      endpoint: "http://127.0.0.1:11434"
      models:
        - name: "llama3.1:8b"
        - name: "qwen2.5:14b"
  tools:
    - id: "local-shell"
      kind: "shell"
      sandbox: "none" # none|container|vm (future)
```

## 3) Job spec (draft)

Jobs are separate files (shared into the job event log on create).

```yaml
job:
  title: "Create project charter"
  objective: "Produce a project charter document for <X>."
  deliverables:
    - "charter.md"
    - "review_report.md"
    - "acceptance_mapping.md"
  constraints:
    audience: "executives"
    tone: "concise"
    sources_allowed: ["user_input_only"]
  acceptance_criteria:
    - "All required sections present"
    - "Clear scope and out-of-scope"
    - "Risks + mitigations included"
  stopping_rules:
    max_iterations: 6
    max_hours: 2
  topology_preferences:
    roles:
      planner:
        min_nodes: 1
      writer:
        min_nodes: 1
      reviewer:
        min_nodes: 1
```

