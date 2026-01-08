# NeuroMesh Configuration Plan

## 1. Node Configuration
Each node is configured via a YAML file (`neuromesh_node.yaml`) located in the user's home directory or installation path.

### 1.1. Identity & Network
```yaml
node:
  id: "uuid-v4-generated"
  name: "Desktop-Worker-01"
  role: "worker" # or "coordinator", "hybrid"
  port: 8080
  
network:
  discovery: "mdns" # or "static"
  peers:
    - "192.168.1.10:8080"
    - "192.168.1.15:8080"
  secret_key: "shared-cluster-key"
```

### 1.2. Resources & Capabilities
```yaml
resources:
  max_cpu_usage: "80%"
  max_ram_usage: "16GB"
  use_gpu: true
  allowed_models: ["llama3", "mistral", "codellama"] # Allowlist of models this node acts as
  
execution:
  allow_code_execution: false # Security flag, requires Docker if true
  sandbox_type: "docker"
```

## 2. Job Definition Configuration
Jobs are defined by the user in a declarative format (JSON or YAML) which serves as the "Problem Definition".

### 2.1. Structure
```yaml
job:
  name: "Create Technical Spec for Project X"
  type: "document_creation" # Maps to Phase 1 Use Case
  
  initial_prompt: |
    We need a technical specification for a new REST API handling user payments.
    Include endpoints, security, and schema.
    
  constraints:
    output_format: "markdown"
    max_iterations: 5
    required_capabilities: ["research", "technical_writing", "security_review"]
    
  workflow:
    strategy: "iterative_refinement"
```

## 3. Environment Setup
### 3.1. First Run
-   On first launch, the application checks for `neuromesh_node.yaml`.
-   If missing, runs an interactive setup wizard:
    1.  Ask for Node Name.
    2.  Detect Hardware (GPU/CPU).
    3.  Ask for permission to install external tools (Ollama, Docker).
    4.  Generate unique Node ID.

### 3.2. Model Management
-   Configuration includes a `models_dir` path.
-   The system maintains a manifest of installed models `installed_models.json` to quickly answer Capability Auctions.
