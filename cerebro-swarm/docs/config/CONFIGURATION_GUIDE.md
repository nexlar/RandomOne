# Configuration Guide

## Document Information

| Property | Value |
|----------|-------|
| Document ID | CEREBRO-CFG-001 |
| Version | 1.0.0 |
| Status | Draft |
| Last Updated | 2026-01-08 |

---

## Table of Contents

1. [Overview](#1-overview)
2. [Configuration File Structure](#2-configuration-file-structure)
3. [Node Configuration](#3-node-configuration)
4. [Network Configuration](#4-network-configuration)
5. [Model Configuration](#5-model-configuration)
6. [Agent Configuration](#6-agent-configuration)
7. [Job Configuration](#7-job-configuration)
8. [Security Configuration](#8-security-configuration)
9. [Environment Variables](#9-environment-variables)
10. [Configuration Templates](#10-configuration-templates)
11. [Validation & Schema](#11-validation--schema)

---

## 1. Overview

### 1.1 Configuration Philosophy

Cerebro Swarm follows these configuration principles:

- **Convention over Configuration**: Sensible defaults that work out of the box
- **Environment-Aware**: Different configurations for dev/staging/production
- **Secure by Default**: Sensitive data handled via environment variables or secrets
- **Hierarchical**: Global → Node → Job → Task level overrides
- **Validated**: All configurations validated against JSON Schema

### 1.2 Configuration Locations

| Platform | Config Directory | Data Directory |
|----------|-----------------|----------------|
| Linux | `~/.config/cerebro-swarm/` | `~/.local/share/cerebro-swarm/` |
| macOS | `~/Library/Application Support/cerebro-swarm/` | Same as config |
| Windows | `%APPDATA%\cerebro-swarm\` | `%LOCALAPPDATA%\cerebro-swarm\` |

### 1.3 Configuration Files

```
cerebro-swarm/
├── config.yaml              # Main configuration
├── models.yaml              # Model provider settings
├── agents.yaml              # Agent definitions
├── network.yaml             # Network & peer settings
├── security.yaml            # Security & auth settings
└── jobs/                    # Job templates
    ├── document.yaml
    └── code-review.yaml
```

---

## 2. Configuration File Structure

### 2.1 Main Configuration (config.yaml)

```yaml
# Cerebro Swarm Main Configuration
# Version: 1.0.0

# Node identification
node:
  # Unique identifier (auto-generated if not provided)
  id: "${CEREBRO_NODE_ID}"
  
  # Human-readable name
  name: "workstation-01"
  
  # Node role: worker, orchestrator, hybrid
  role: hybrid
  
  # Node description for network discovery
  description: "Development workstation with RTX 4090"
  
  # Tags for capability matching
  tags:
    - gpu
    - high-memory
    - development

# Logging configuration
logging:
  level: info  # trace, debug, info, warn, error
  format: json  # json, pretty
  
  # Log outputs
  outputs:
    - type: console
      level: info
    - type: file
      level: debug
      path: "${CEREBRO_DATA}/logs/cerebro.log"
      max_size_mb: 100
      max_files: 10

# Data storage
storage:
  # Base data directory
  data_dir: "${CEREBRO_DATA}"
  
  # Database settings
  database:
    type: sqlite  # sqlite, postgres
    path: "${CEREBRO_DATA}/cerebro.db"
  
  # Artifact storage
  artifacts:
    path: "${CEREBRO_DATA}/artifacts"
    max_size_gb: 50
    cleanup_after_days: 30

# Feature flags
features:
  experimental_agents: false
  distributed_training: false
  web_ui: true
  metrics_collection: true

# Telemetry (opt-in)
telemetry:
  enabled: false
  anonymous: true
  endpoint: "https://telemetry.cerebro-swarm.io"
```

### 2.2 Configuration Precedence

Configuration values are resolved in the following order (later overrides earlier):

1. **Built-in Defaults** - Hardcoded sensible defaults
2. **System Config** - `/etc/cerebro-swarm/config.yaml` (Linux/macOS)
3. **User Config** - `~/.config/cerebro-swarm/config.yaml`
4. **Environment Variables** - `CEREBRO_*` prefixed variables
5. **Command Line Arguments** - `--config-key=value`
6. **Runtime Overrides** - API/programmatic changes

---

## 3. Node Configuration

### 3.1 Node Identity

```yaml
node:
  # Auto-generated Ed25519 key pair for node identity
  # Located at: ${CEREBRO_DATA}/keys/node.key
  identity:
    key_file: "${CEREBRO_DATA}/keys/node.key"
    # Generate new key if missing
    auto_generate: true
  
  # Public node information
  public_info:
    name: "node-alpha"
    organization: "My Company"
    contact: "admin@example.com"
    location: "US-East"
```

### 3.2 Resource Limits

```yaml
node:
  resources:
    # CPU limits
    cpu:
      # Max cores to use (null = all available)
      max_cores: null
      # Reserved cores for system
      reserved_cores: 1
    
    # Memory limits
    memory:
      # Max memory for inference (MB)
      max_inference_mb: 32768
      # Max memory for caching
      max_cache_mb: 4096
    
    # GPU configuration
    gpu:
      # Enable GPU acceleration
      enabled: true
      # Specific GPU indices to use (null = all)
      devices: null
      # Max VRAM per model (MB)
      max_vram_mb: 20480
      # Reserved VRAM for system
      reserved_vram_mb: 1024
    
    # Storage limits
    storage:
      # Max disk space for models (GB)
      max_models_gb: 100
      # Max disk space for artifacts (GB)
      max_artifacts_gb: 50
    
    # Network bandwidth
    network:
      # Max upload bandwidth (Mbps, null = unlimited)
      max_upload_mbps: null
      # Max download bandwidth (Mbps)
      max_download_mbps: null
```

### 3.3 Node Capabilities Advertisement

```yaml
node:
  capabilities:
    # Automatically detected capabilities
    auto_detect: true
    
    # Manual capability overrides
    overrides:
      # Supported task types
      task_types:
        - analysis
        - writing
        - coding
        - review
      
      # Model sizes this node can run
      model_sizes:
        - small   # < 7B parameters
        - medium  # 7B - 30B parameters
        - large   # > 30B parameters
      
      # Special capabilities
      special:
        - vision           # Can process images
        - long_context     # Can handle 100K+ tokens
        - fast_inference   # Optimized for speed
```

---

## 4. Network Configuration

### 4.1 Network Settings (network.yaml)

```yaml
# Network Configuration
network:
  # Listen addresses
  listen:
    # Primary P2P port
    p2p_port: 9876
    # Web UI port (if enabled)
    web_port: 8080
    # API port
    api_port: 8081
    # Bind address (0.0.0.0 for all interfaces)
    bind_address: "0.0.0.0"
  
  # Transport protocols
  transports:
    quic:
      enabled: true
      # Prefer QUIC for low latency
      priority: 1
    tcp:
      enabled: true
      priority: 2
    websocket:
      enabled: true
      priority: 3
      # WebSocket path
      path: "/ws"
  
  # Connection limits
  connections:
    # Maximum peer connections
    max_peers: 50
    # Minimum peers to maintain
    min_peers: 3
    # Connection timeout (seconds)
    timeout_seconds: 30
    # Idle connection timeout
    idle_timeout_seconds: 300
    # Max concurrent streams per connection
    max_streams: 100
```

### 4.2 Peer Discovery

```yaml
network:
  discovery:
    # Local network discovery (mDNS)
    mdns:
      enabled: true
      # Service name for discovery
      service_name: "_cerebro._tcp"
    
    # DHT-based discovery
    dht:
      enabled: true
      # DHT protocol
      protocol: "/cerebro/kad/1.0.0"
      # Replication factor
      replication: 20
      # Query parallelism
      parallelism: 3
    
    # Bootstrap nodes for initial connection
    bootstrap:
      # Public bootstrap nodes
      - "/dnsaddr/bootstrap.cerebro-swarm.io"
      # Manual peer addresses
      - "/ip4/192.168.1.100/tcp/9876/p2p/12D3KooW..."
    
    # Private network mode
    private:
      enabled: false
      # Pre-shared key for private networks
      psk: "${CEREBRO_NETWORK_PSK}"
```

### 4.3 Network Security

```yaml
network:
  security:
    # TLS/Noise encryption
    encryption:
      # Force encryption for all connections
      required: true
      # Minimum TLS version
      min_tls_version: "1.3"
    
    # Peer authentication
    authentication:
      # Require known peers only
      require_known_peers: false
      # Trusted peer list
      trusted_peers:
        - "12D3KooWExample1..."
        - "12D3KooWExample2..."
      # Blocked peer list
      blocked_peers: []
    
    # Rate limiting
    rate_limiting:
      # Max requests per peer per minute
      requests_per_minute: 1000
      # Max bandwidth per peer (Mbps)
      bandwidth_per_peer_mbps: 100
    
    # Firewall-friendly mode
    firewall:
      # Enable hole punching
      hole_punching: true
      # Use relay if direct connection fails
      relay_enabled: true
```

---

## 5. Model Configuration

### 5.1 Model Providers (models.yaml)

```yaml
# Model Provider Configuration
models:
  # Global model settings
  global:
    # Prefer local models over cloud
    prefer_local: true
    # Default temperature
    default_temperature: 0.7
    # Default max tokens
    default_max_tokens: 4096
    # Enable response caching
    caching:
      enabled: true
      ttl_hours: 24
      max_size_mb: 500

  # Local model runtimes
  local:
    # Ollama runtime
    ollama:
      enabled: true
      host: "localhost"
      port: 11434
      
      # Auto-pull models when requested
      auto_pull: true
      
      # Pre-installed models
      models:
        - name: "llama3.1:8b"
          preload: true  # Keep in memory
        - name: "codellama:34b"
          preload: false
        - name: "mistral:7b"
          preload: false
      
      # Default inference parameters
      defaults:
        num_ctx: 4096
        num_gpu: 99  # All layers on GPU
        num_thread: 8
    
    # llama.cpp runtime (alternative)
    llama_cpp:
      enabled: false
      model_path: "${CEREBRO_DATA}/models/gguf"
      
      # Quantization preferences
      preferred_quant: "Q4_K_M"

  # Cloud providers
  cloud:
    # OpenAI
    openai:
      enabled: true
      api_key: "${OPENAI_API_KEY}"
      organization: "${OPENAI_ORG_ID}"
      
      # Model aliases
      models:
        default: "gpt-4-turbo"
        fast: "gpt-3.5-turbo"
        premium: "gpt-4"
      
      # Rate limiting
      rate_limits:
        requests_per_minute: 60
        tokens_per_minute: 90000
      
      # Cost management
      budget:
        daily_limit: 50.00
        monthly_limit: 500.00
        alert_threshold: 0.8
    
    # Anthropic
    anthropic:
      enabled: true
      api_key: "${ANTHROPIC_API_KEY}"
      
      models:
        default: "claude-3-sonnet-20240229"
        premium: "claude-3-opus-20240229"
        fast: "claude-3-haiku-20240307"
      
      rate_limits:
        requests_per_minute: 60
        tokens_per_minute: 100000
    
    # Google AI
    google:
      enabled: false
      api_key: "${GOOGLE_API_KEY}"
      
      models:
        default: "gemini-1.5-pro"
        fast: "gemini-1.5-flash"
```

### 5.2 Model Selection Rules

```yaml
models:
  # Automatic model selection
  selection:
    # Default model for each task type
    defaults:
      analysis: "local:llama3.1:8b"
      writing: "local:llama3.1:8b"
      coding: "local:codellama:34b"
      review: "anthropic:claude-3-sonnet"
    
    # Complexity-based overrides
    complexity_rules:
      - complexity: expert
        task: analysis
        model: "anthropic:claude-3-opus"
      
      - complexity: expert
        task: coding
        model: "openai:gpt-4"
      
      - complexity: simple
        task: "*"
        model: "local:mistral:7b"
    
    # Fallback chain
    fallbacks:
      "local:*":
        - "openai:gpt-3.5-turbo"
        - "anthropic:claude-3-haiku"
      
      "openai:gpt-4":
        - "anthropic:claude-3-opus"
        - "local:llama3.1:70b"
```

---

## 6. Agent Configuration

### 6.1 Agent Definitions (agents.yaml)

```yaml
# Agent Configuration
agents:
  # Global agent settings
  global:
    # Maximum retries on failure
    max_retries: 3
    # Retry delay (seconds)
    retry_delay: 5
    # Task timeout (seconds)
    task_timeout: 600
    # Enable autonomous decision making
    autonomous_mode: true
  
  # Agent type definitions
  types:
    # Analyst Agent
    analyst:
      enabled: true
      description: "Analyzes requirements and decomposes problems"
      
      # Preferred models for this agent
      preferred_models:
        - "anthropic:claude-3-opus"
        - "openai:gpt-4-turbo"
        - "local:llama3.1:70b"
      
      # Agent-specific settings
      settings:
        # Analysis depth: shallow, medium, deep
        depth: deep
        # Include uncertainty estimates
        uncertainty_estimation: true
        # Max iterations for iterative analysis
        max_iterations: 5
      
      # System prompt template
      system_prompt: |
        You are an expert analyst agent in the Cerebro Swarm network.
        Your role is to deeply analyze problems, identify requirements,
        and decompose complex tasks into actionable subtasks.
        
        Always structure your analysis with:
        1. Problem Statement
        2. Key Requirements
        3. Constraints & Assumptions
        4. Recommended Approach
        5. Task Decomposition
    
    # Writer Agent
    writer:
      enabled: true
      description: "Creates and refines written content"
      
      preferred_models:
        - "anthropic:claude-3-opus"
        - "openai:gpt-4-turbo"
        - "local:llama3.1:70b"
      
      settings:
        # Writing style: formal, casual, technical
        default_style: technical
        # Enable iterative refinement
        iterative_refinement: true
        # Quality threshold (0-1)
        quality_threshold: 0.8
      
      system_prompt: |
        You are a professional writer agent in the Cerebro Swarm network.
        Your role is to create high-quality, well-structured content
        that meets the specified requirements and style guidelines.
    
    # Reviewer Agent
    reviewer:
      enabled: true
      description: "Reviews and improves content quality"
      
      preferred_models:
        - "anthropic:claude-3-opus"
        - "openai:gpt-4"
      
      settings:
        # Review criteria
        criteria:
          - accuracy
          - clarity
          - completeness
          - consistency
          - style
        # Minimum score to pass
        pass_threshold: 0.75
        # Provide improvement suggestions
        provide_suggestions: true
      
      system_prompt: |
        You are a meticulous reviewer agent in the Cerebro Swarm network.
        Your role is to critically evaluate content quality and provide
        actionable feedback for improvement.
    
    # Coder Agent
    coder:
      enabled: true
      description: "Generates and modifies code"
      
      preferred_models:
        - "local:codellama:34b"
        - "openai:gpt-4-turbo"
        - "anthropic:claude-3-opus"
      
      settings:
        # Programming languages
        languages:
          - python
          - rust
          - typescript
          - go
        # Include tests
        include_tests: true
        # Documentation style
        doc_style: docstring
        # Code style
        style_guide: null  # Use project's style guide
      
      system_prompt: |
        You are an expert software engineer agent in the Cerebro Swarm network.
        Your role is to write clean, efficient, and well-documented code
        that follows best practices and project conventions.
    
    # Executor Agent
    executor:
      enabled: true
      description: "Executes commands and actions"
      
      settings:
        # Allowed actions
        allowed_actions:
          - run_tests
          - lint_code
          - build_project
          - deploy_staging
        # Disallowed actions (safety)
        blocked_actions:
          - deploy_production
          - delete_files
          - modify_system
        # Require confirmation for dangerous actions
        require_confirmation:
          - deploy_staging
        # Sandbox mode
        sandbox: true
```

### 6.2 Agent Workflow Configuration

```yaml
agents:
  # Workflow templates
  workflows:
    # Document creation workflow
    document_creation:
      name: "Document Creation"
      description: "Create a document through analysis, writing, and review"
      
      steps:
        - agent: analyst
          action: analyze_requirements
          outputs: [requirements, outline]
        
        - agent: writer
          action: create_draft
          inputs: [requirements, outline]
          outputs: [draft]
        
        - agent: reviewer
          action: review_content
          inputs: [draft, requirements]
          outputs: [review_result, suggestions]
        
        - agent: writer
          action: revise_draft
          inputs: [draft, suggestions]
          outputs: [final_document]
          condition: "review_result.score < 0.8"
      
      # Iteration settings
      max_iterations: 3
      quality_target: 0.85
    
    # Code development workflow
    code_development:
      name: "Code Development"
      description: "Develop code with tests and review"
      
      steps:
        - agent: analyst
          action: analyze_task
          outputs: [spec, design]
        
        - agent: coder
          action: implement
          inputs: [spec, design]
          outputs: [code, tests]
        
        - agent: executor
          action: run_tests
          inputs: [code, tests]
          outputs: [test_results]
        
        - agent: reviewer
          action: code_review
          inputs: [code, spec]
          outputs: [review_result]
        
        - agent: coder
          action: fix_issues
          inputs: [code, test_results, review_result]
          condition: "test_results.failed > 0 or review_result.issues > 0"
```

---

## 7. Job Configuration

### 7.1 Job Definition Schema

```yaml
# Job Definition Template
# File: jobs/document.yaml

job:
  # Job metadata
  metadata:
    name: "Create Technical Specification"
    description: "Generate a technical specification document"
    version: "1.0.0"
    author: "system"
    tags:
      - documentation
      - technical
  
  # Job parameters (user-provided)
  parameters:
    - name: topic
      type: string
      required: true
      description: "The topic for the specification"
    
    - name: audience
      type: string
      required: false
      default: "technical"
      enum: [technical, business, general]
    
    - name: max_pages
      type: integer
      required: false
      default: 10
      min: 1
      max: 100
  
  # Resource requirements
  requirements:
    # Minimum node capabilities
    min_memory_gb: 8
    preferred_gpu: true
    
    # Model requirements
    models:
      required:
        - capability: text_generation
          min_context: 4096
      preferred:
        - "anthropic:claude-3-opus"
        - "local:llama3.1:70b"
    
    # Estimated resources
    estimated:
      duration_minutes: 30
      tokens: 50000
      cost_usd: 5.00
  
  # Workflow to execute
  workflow: document_creation
  
  # Input context
  context:
    # System context
    system: |
      You are creating a technical specification document.
      Topic: {{ parameters.topic }}
      Target audience: {{ parameters.audience }}
      Maximum length: {{ parameters.max_pages }} pages
    
    # Additional context files
    files:
      - path: "templates/spec_template.md"
        type: template
      - path: "context/company_style_guide.md"
        type: reference
  
  # Output configuration
  output:
    # Output format
    format: markdown
    
    # Output location
    destination:
      type: file
      path: "output/{{ job_id }}/specification.md"
    
    # Additional outputs
    artifacts:
      - name: outline
        format: yaml
      - name: review_history
        format: json
  
  # Quality settings
  quality:
    # Minimum quality score
    min_score: 0.8
    
    # Review requirements
    reviews:
      min_count: 2
      require_pass: true
    
    # Iteration limits
    max_iterations: 5
```

### 7.2 Job Templates

```yaml
# jobs/templates/quick_analysis.yaml
job:
  metadata:
    name: "Quick Analysis"
    template: true
    category: analysis
  
  parameters:
    - name: content
      type: string
      required: true
    - name: analysis_type
      type: string
      enum: [summary, critique, comparison]
  
  workflow: single_agent
  
  steps:
    - agent: analyst
      action: analyze
      config:
        depth: shallow
        max_tokens: 2000

---

# jobs/templates/code_review.yaml
job:
  metadata:
    name: "Code Review"
    template: true
    category: development
  
  parameters:
    - name: code_path
      type: string
      required: true
    - name: review_depth
      type: string
      default: standard
      enum: [quick, standard, thorough]
  
  workflow: review_only
  
  steps:
    - agent: reviewer
      action: code_review
      config:
        criteria:
          - correctness
          - security
          - performance
          - style
```

---

## 8. Security Configuration

### 8.1 Security Settings (security.yaml)

```yaml
# Security Configuration
security:
  # Authentication
  authentication:
    # Node authentication method
    method: key_pair  # key_pair, psk, certificate
    
    # Key storage
    keys:
      # Private key location
      private_key: "${CEREBRO_DATA}/keys/node.key"
      # Public key location
      public_key: "${CEREBRO_DATA}/keys/node.pub"
      # Key algorithm
      algorithm: Ed25519
    
    # Session management
    sessions:
      # Session timeout (hours)
      timeout_hours: 24
      # Max concurrent sessions
      max_sessions: 10
  
  # Authorization
  authorization:
    # Role-based access control
    rbac:
      enabled: true
      
      # Default role for new nodes
      default_role: worker
      
      # Role definitions
      roles:
        admin:
          permissions:
            - "*"
        orchestrator:
          permissions:
            - job:create
            - job:cancel
            - task:assign
            - node:query
        worker:
          permissions:
            - task:execute
            - task:report
            - node:register
        viewer:
          permissions:
            - job:view
            - task:view
            - node:view
    
    # Access control lists
    acl:
      # Allow list (empty = allow all)
      allow: []
      # Deny list
      deny: []
  
  # Encryption
  encryption:
    # Transport encryption
    transport:
      # Require encryption
      required: true
      # Cipher suites
      ciphers:
        - TLS_AES_256_GCM_SHA384
        - TLS_CHACHA20_POLY1305_SHA256
    
    # Data at rest encryption
    at_rest:
      enabled: true
      # Encryption algorithm
      algorithm: AES-256-GCM
      # Key derivation
      kdf: argon2id
  
  # API security
  api:
    # API authentication
    auth:
      # Enable API key authentication
      api_keys: true
      # Enable JWT authentication
      jwt: true
    
    # CORS settings
    cors:
      enabled: true
      allowed_origins:
        - "http://localhost:*"
        - "https://*.cerebro-swarm.io"
      allowed_methods:
        - GET
        - POST
        - PUT
        - DELETE
    
    # Rate limiting
    rate_limiting:
      enabled: true
      requests_per_minute: 100
      burst: 20
  
  # Audit logging
  audit:
    enabled: true
    
    # Events to log
    events:
      - authentication
      - authorization
      - job_creation
      - task_execution
      - configuration_change
    
    # Log destination
    destination:
      type: file
      path: "${CEREBRO_DATA}/logs/audit.log"
    
    # Log retention
    retention_days: 90
  
  # Secrets management
  secrets:
    # Secrets provider
    provider: environment  # environment, file, vault, keyring
    
    # Secret rotation
    rotation:
      enabled: false
      interval_days: 90
```

---

## 9. Environment Variables

### 9.1 Core Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `CEREBRO_NODE_ID` | Unique node identifier | Auto-generated |
| `CEREBRO_DATA` | Data directory path | Platform-specific |
| `CEREBRO_CONFIG` | Config directory path | Platform-specific |
| `CEREBRO_LOG_LEVEL` | Logging level | `info` |
| `CEREBRO_ENV` | Environment (dev/staging/prod) | `production` |

### 9.2 Network Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `CEREBRO_P2P_PORT` | P2P listen port | `9876` |
| `CEREBRO_API_PORT` | API listen port | `8081` |
| `CEREBRO_WEB_PORT` | Web UI port | `8080` |
| `CEREBRO_BOOTSTRAP_PEERS` | Bootstrap peer addresses | Public bootstrap |
| `CEREBRO_NETWORK_PSK` | Private network key | None |

### 9.3 Model Provider Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API key | If using OpenAI |
| `OPENAI_ORG_ID` | OpenAI organization ID | No |
| `ANTHROPIC_API_KEY` | Anthropic API key | If using Anthropic |
| `GOOGLE_API_KEY` | Google AI API key | If using Google |
| `COHERE_API_KEY` | Cohere API key | If using Cohere |

### 9.4 Security Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `CEREBRO_API_KEY` | API authentication key | For API access |
| `CEREBRO_JWT_SECRET` | JWT signing secret | For JWT auth |
| `CEREBRO_ENCRYPTION_KEY` | Data encryption key | If encryption enabled |

### 9.5 Setting Environment Variables

**Linux/macOS (bash):**
```bash
# Add to ~/.bashrc or ~/.zshrc
export CEREBRO_DATA="$HOME/.local/share/cerebro-swarm"
export CEREBRO_LOG_LEVEL="debug"
export OPENAI_API_KEY="sk-..."
export ANTHROPIC_API_KEY="sk-ant-..."
```

**Windows (PowerShell):**
```powershell
# Add to $PROFILE
$env:CEREBRO_DATA = "$env:LOCALAPPDATA\cerebro-swarm"
$env:CEREBRO_LOG_LEVEL = "debug"
$env:OPENAI_API_KEY = "sk-..."
```

**Docker:**
```dockerfile
# docker-compose.yml
services:
  cerebro:
    environment:
      - CEREBRO_LOG_LEVEL=info
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    env_file:
      - .env
```

---

## 10. Configuration Templates

### 10.1 Minimal Configuration (Getting Started)

```yaml
# config.yaml - Minimal setup for quick start
node:
  name: "my-node"
  role: hybrid

models:
  local:
    ollama:
      enabled: true
      models:
        - name: "llama3.1:8b"

logging:
  level: info
```

### 10.2 Development Configuration

```yaml
# config.yaml - Development setup with debugging
node:
  name: "dev-workstation"
  role: hybrid
  
  resources:
    gpu:
      enabled: true
      max_vram_mb: 16384

logging:
  level: debug
  format: pretty
  outputs:
    - type: console
      level: debug

features:
  experimental_agents: true
  web_ui: true

models:
  global:
    prefer_local: true
    caching:
      enabled: true
      ttl_hours: 1
  
  local:
    ollama:
      enabled: true
      auto_pull: true
      models:
        - name: "llama3.1:8b"
          preload: true
        - name: "codellama:7b"
  
  cloud:
    openai:
      enabled: true
      api_key: "${OPENAI_API_KEY}"
      budget:
        daily_limit: 10.00

network:
  listen:
    p2p_port: 9876
    web_port: 8080
  
  discovery:
    mdns:
      enabled: true
    dht:
      enabled: false  # Local only for dev
```

### 10.3 Production Worker Node

```yaml
# config.yaml - Production worker with GPU
node:
  name: "worker-gpu-01"
  role: worker
  
  resources:
    cpu:
      max_cores: 16
      reserved_cores: 2
    memory:
      max_inference_mb: 65536
    gpu:
      enabled: true
      devices: [0, 1]
      max_vram_mb: 45056

logging:
  level: info
  format: json
  outputs:
    - type: file
      path: "/var/log/cerebro/cerebro.log"
      max_size_mb: 500
      max_files: 30

models:
  local:
    ollama:
      enabled: true
      models:
        - name: "llama3.1:70b"
          preload: true
        - name: "codellama:34b"
        - name: "mixtral:8x7b"

network:
  listen:
    bind_address: "0.0.0.0"
    p2p_port: 9876
  
  connections:
    max_peers: 100
    min_peers: 10
  
  discovery:
    bootstrap:
      - "/dnsaddr/bootstrap.cerebro-swarm.io"

security:
  authentication:
    method: key_pair
  authorization:
    rbac:
      enabled: true
      default_role: worker
```

### 10.4 Production Orchestrator Node

```yaml
# config.yaml - Production orchestrator
node:
  name: "orchestrator-01"
  role: orchestrator
  
  resources:
    cpu:
      max_cores: 8
    memory:
      max_inference_mb: 16384

logging:
  level: info
  format: json
  outputs:
    - type: file
      path: "/var/log/cerebro/cerebro.log"
    - type: syslog
      facility: local0

models:
  global:
    prefer_local: false  # Use cloud for orchestration
  
  cloud:
    openai:
      enabled: true
      api_key: "${OPENAI_API_KEY}"
      models:
        default: "gpt-4-turbo"
      budget:
        daily_limit: 100.00
        monthly_limit: 2000.00
    
    anthropic:
      enabled: true
      api_key: "${ANTHROPIC_API_KEY}"
      models:
        default: "claude-3-opus-20240229"

network:
  listen:
    bind_address: "0.0.0.0"
    p2p_port: 9876
    api_port: 8081
    web_port: 8080
  
  connections:
    max_peers: 200
  
  security:
    authentication:
      require_known_peers: false

features:
  web_ui: true
  metrics_collection: true

security:
  authorization:
    rbac:
      enabled: true
      default_role: worker
  api:
    auth:
      api_keys: true
      jwt: true
  audit:
    enabled: true
```

### 10.5 Air-Gapped / Private Network

```yaml
# config.yaml - Isolated private network
node:
  name: "secure-node-01"
  role: hybrid

models:
  global:
    prefer_local: true
  
  local:
    ollama:
      enabled: true
      # No auto-pull in air-gapped
      auto_pull: false
      models:
        - name: "llama3.1:70b"
        - name: "codellama:34b"
  
  # Cloud disabled for air-gapped
  cloud:
    openai:
      enabled: false
    anthropic:
      enabled: false

network:
  listen:
    bind_address: "10.0.0.100"
    p2p_port: 9876
  
  discovery:
    mdns:
      enabled: true
    dht:
      enabled: false
    bootstrap: []  # No external bootstrap
  
  security:
    private:
      enabled: true
      psk: "${CEREBRO_NETWORK_PSK}"
    authentication:
      require_known_peers: true
      trusted_peers:
        - "12D3KooWTrustedPeer1..."
        - "12D3KooWTrustedPeer2..."

security:
  encryption:
    transport:
      required: true
    at_rest:
      enabled: true
```

---

## 11. Validation & Schema

### 11.1 JSON Schema for Configuration

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://cerebro-swarm.io/schemas/config.json",
  "title": "Cerebro Swarm Configuration",
  "type": "object",
  "properties": {
    "node": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "name": { 
          "type": "string",
          "pattern": "^[a-zA-Z0-9-_]+$",
          "maxLength": 64
        },
        "role": {
          "type": "string",
          "enum": ["worker", "orchestrator", "hybrid"]
        },
        "resources": {
          "type": "object",
          "properties": {
            "cpu": {
              "type": "object",
              "properties": {
                "max_cores": { "type": ["integer", "null"], "minimum": 1 },
                "reserved_cores": { "type": "integer", "minimum": 0 }
              }
            },
            "memory": {
              "type": "object",
              "properties": {
                "max_inference_mb": { "type": "integer", "minimum": 1024 },
                "max_cache_mb": { "type": "integer", "minimum": 0 }
              }
            },
            "gpu": {
              "type": "object",
              "properties": {
                "enabled": { "type": "boolean" },
                "devices": { 
                  "type": ["array", "null"],
                  "items": { "type": "integer" }
                },
                "max_vram_mb": { "type": "integer", "minimum": 0 }
              }
            }
          }
        }
      },
      "required": ["name", "role"]
    },
    "logging": {
      "type": "object",
      "properties": {
        "level": {
          "type": "string",
          "enum": ["trace", "debug", "info", "warn", "error"]
        },
        "format": {
          "type": "string",
          "enum": ["json", "pretty"]
        }
      }
    },
    "network": {
      "type": "object",
      "properties": {
        "listen": {
          "type": "object",
          "properties": {
            "p2p_port": { "type": "integer", "minimum": 1, "maximum": 65535 },
            "web_port": { "type": "integer", "minimum": 1, "maximum": 65535 },
            "api_port": { "type": "integer", "minimum": 1, "maximum": 65535 },
            "bind_address": { "type": "string" }
          }
        }
      }
    },
    "models": {
      "type": "object",
      "properties": {
        "global": {
          "type": "object",
          "properties": {
            "prefer_local": { "type": "boolean" },
            "default_temperature": { "type": "number", "minimum": 0, "maximum": 2 }
          }
        },
        "local": { "type": "object" },
        "cloud": { "type": "object" }
      }
    }
  },
  "required": ["node"]
}
```

### 11.2 Configuration Validation

```python
# Configuration validation utility
import yaml
import jsonschema
from pathlib import Path
from typing import Dict, Any, List

class ConfigValidator:
    """Validates Cerebro Swarm configuration files"""
    
    def __init__(self, schema_path: str):
        with open(schema_path) as f:
            self.schema = yaml.safe_load(f)
    
    def validate(self, config: Dict[str, Any]) -> List[str]:
        """
        Validate configuration against schema.
        
        Returns:
            List of validation errors (empty if valid)
        """
        errors = []
        
        try:
            jsonschema.validate(config, self.schema)
        except jsonschema.ValidationError as e:
            errors.append(f"Schema validation error: {e.message}")
            errors.append(f"  Path: {'.'.join(str(p) for p in e.path)}")
        
        # Additional semantic validations
        errors.extend(self._validate_ports(config))
        errors.extend(self._validate_resources(config))
        errors.extend(self._validate_models(config))
        
        return errors
    
    def _validate_ports(self, config: Dict[str, Any]) -> List[str]:
        """Validate port configurations"""
        errors = []
        network = config.get("network", {}).get("listen", {})
        
        ports = [
            network.get("p2p_port"),
            network.get("web_port"),
            network.get("api_port")
        ]
        ports = [p for p in ports if p is not None]
        
        if len(ports) != len(set(ports)):
            errors.append("Duplicate port numbers detected")
        
        return errors
    
    def _validate_resources(self, config: Dict[str, Any]) -> List[str]:
        """Validate resource configurations"""
        errors = []
        resources = config.get("node", {}).get("resources", {})
        
        cpu = resources.get("cpu", {})
        if cpu.get("reserved_cores", 0) >= (cpu.get("max_cores") or float('inf')):
            errors.append("Reserved CPU cores must be less than max cores")
        
        return errors
    
    def _validate_models(self, config: Dict[str, Any]) -> List[str]:
        """Validate model configurations"""
        errors = []
        models = config.get("models", {})
        
        # Check that at least one model provider is enabled
        local = models.get("local", {})
        cloud = models.get("cloud", {})
        
        local_enabled = any(
            p.get("enabled", False) 
            for p in [local.get("ollama", {}), local.get("llama_cpp", {})]
        )
        cloud_enabled = any(
            p.get("enabled", False)
            for p in cloud.values() if isinstance(p, dict)
        )
        
        if not local_enabled and not cloud_enabled:
            errors.append("At least one model provider must be enabled")
        
        return errors


def load_config(config_path: str) -> Dict[str, Any]:
    """Load and validate configuration file"""
    import os
    
    with open(config_path) as f:
        config = yaml.safe_load(f)
    
    # Expand environment variables
    config = _expand_env_vars(config)
    
    return config


def _expand_env_vars(obj: Any) -> Any:
    """Recursively expand environment variables in config"""
    import os
    import re
    
    if isinstance(obj, str):
        # Match ${VAR} or $VAR patterns
        pattern = r'\$\{([^}]+)\}|\$([A-Za-z_][A-Za-z0-9_]*)'
        
        def replace(match):
            var_name = match.group(1) or match.group(2)
            return os.environ.get(var_name, match.group(0))
        
        return re.sub(pattern, replace, obj)
    
    elif isinstance(obj, dict):
        return {k: _expand_env_vars(v) for k, v in obj.items()}
    
    elif isinstance(obj, list):
        return [_expand_env_vars(item) for item in obj]
    
    return obj
```

### 11.3 CLI Configuration Commands

```bash
# Validate configuration
cerebro config validate

# Show effective configuration
cerebro config show

# Get specific value
cerebro config get node.name

# Set configuration value
cerebro config set node.name "my-new-name"

# Generate default configuration
cerebro config init

# Generate configuration from template
cerebro config init --template production-worker

# Check configuration health
cerebro config check
```

---

*Document End - Configuration Guide v1.0.0*
