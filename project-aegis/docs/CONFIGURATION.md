# AEGIS Configuration Guide

**Version:** 1.0.0  
**Status:** Design Phase  
**Last Updated:** January 2026  

---

## Table of Contents

1. [Overview](#1-overview)
2. [Configuration Files](#2-configuration-files)
3. [Node Configuration](#3-node-configuration)
4. [Network Configuration](#4-network-configuration)
5. [Agent Configuration](#5-agent-configuration)
6. [Model Configuration](#6-model-configuration)
7. [Security Configuration](#7-security-configuration)
8. [Logging Configuration](#8-logging-configuration)
9. [Environment Variables](#9-environment-variables)
10. [Configuration Templates](#10-configuration-templates)
11. [Configuration Validation](#11-configuration-validation)

---

## 1. Overview

### 1.1 Configuration Philosophy

AEGIS follows these configuration principles:

- **Sensible Defaults**: Works out-of-the-box with minimal configuration
- **Environment Override**: Environment variables override file settings
- **Hot Reload**: Most settings can be changed without restart
- **Validation**: All configurations validated against schemas
- **Documentation**: Each setting is self-documented

### 1.2 Configuration Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                 CONFIGURATION HIERARCHY                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Priority (Highest to Lowest):                              │
│                                                              │
│  1. Command Line Arguments                                  │
│     └── aegis start --port 8080                             │
│                                                              │
│  2. Environment Variables                                   │
│     └── AEGIS_PORT=8080                                     │
│                                                              │
│  3. User Configuration File                                 │
│     └── ~/.aegis/config.yaml                                │
│                                                              │
│  4. System Configuration File                               │
│     └── /etc/aegis/config.yaml (Linux)                      │
│                                                              │
│  5. Built-in Defaults                                       │
│     └── Compiled into binary                                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 Configuration Locations

| Platform | User Config | System Config | Data Directory |
|----------|-------------|---------------|----------------|
| **Windows** | `%LOCALAPPDATA%\AEGIS\config.yaml` | `%PROGRAMDATA%\AEGIS\config.yaml` | `%LOCALAPPDATA%\AEGIS\` |
| **Linux** | `~/.aegis/config.yaml` | `/etc/aegis/config.yaml` | `~/.aegis/` |
| **macOS** | `~/Library/Application Support/AEGIS/config.yaml` | `/Library/Application Support/AEGIS/config.yaml` | `~/Library/Application Support/AEGIS/` |

---

## 2. Configuration Files

### 2.1 Main Configuration File

**Location**: `~/.aegis/config.yaml`

```yaml
# AEGIS Configuration File
# Version: 1.0.0

# ============================================================
# NODE CONFIGURATION
# ============================================================
node:
  # Unique identifier for this node (auto-generated if not set)
  id: "node-abc123def456"
  
  # Human-readable name for this node
  name: "my-workstation"
  
  # Node description (optional)
  description: "Development workstation with GPU"
  
  # Tags for categorization
  tags:
    - development
    - gpu-enabled
    - high-memory

# ============================================================
# NETWORK CONFIGURATION
# ============================================================
network:
  # Listen address for P2P connections
  listen_address: "0.0.0.0"
  
  # Port for P2P connections (0 for auto-assign)
  port: 9000
  
  # Enable local network discovery (mDNS)
  local_discovery: true
  
  # Bootstrap nodes for global discovery
  bootstrap_nodes:
    - "/dns4/bootstrap1.aegis.network/tcp/9000/p2p/QmXyz..."
    - "/dns4/bootstrap2.aegis.network/tcp/9000/p2p/QmAbc..."
  
  # Maximum number of peer connections
  max_peers: 50
  
  # Connection timeout in seconds
  connection_timeout: 30
  
  # Enable NAT traversal
  nat_traversal: true
  
  # STUN servers for NAT detection
  stun_servers:
    - "stun:stun.l.google.com:19302"
    - "stun:stun.aegis.network:3478"

# ============================================================
# RESOURCE LIMITS
# ============================================================
resources:
  # Maximum CPU usage percentage (0-100)
  max_cpu_percent: 80
  
  # Maximum memory usage in MB (0 for no limit)
  max_memory_mb: 8192
  
  # Maximum disk usage in GB for cache and artifacts
  max_disk_gb: 50
  
  # GPU configuration
  gpu:
    # Enable GPU usage
    enabled: true
    
    # Maximum VRAM usage in MB (0 for auto)
    max_vram_mb: 0
    
    # Specific GPU device IDs to use (empty for all)
    device_ids: []
  
  # Maximum concurrent tasks
  max_concurrent_tasks: 4
  
  # Maximum concurrent model instances
  max_model_instances: 2

# ============================================================
# AGENT CONFIGURATION
# ============================================================
agents:
  # Default iteration limit for autonomous improvement
  default_iteration_limit: 5
  
  # Quality threshold for auto-approval (0.0-1.0)
  quality_threshold: 0.8
  
  # Agent timeout in seconds
  task_timeout: 300
  
  # Enable agent state checkpointing
  enable_checkpointing: true
  
  # Checkpoint interval in seconds
  checkpoint_interval: 60

# ============================================================
# MODEL CONFIGURATION
# ============================================================
models:
  # Default model provider
  default_provider: "ollama"
  
  # Ollama configuration
  ollama:
    # Ollama server URL (empty for auto-start)
    server_url: ""
    
    # Auto-start Ollama server
    auto_start: true
    
    # Default model for general tasks
    default_model: "llama3:8b"
  
  # OpenAI configuration
  openai:
    # API key (prefer environment variable)
    api_key: "${OPENAI_API_KEY}"
    
    # Organization ID (optional)
    organization: ""
    
    # Default model
    default_model: "gpt-4o"
    
    # API base URL (for Azure or proxies)
    base_url: "https://api.openai.com/v1"
  
  # Anthropic configuration
  anthropic:
    api_key: "${ANTHROPIC_API_KEY}"
    default_model: "claude-3-5-sonnet"
  
  # Model cache settings
  cache:
    # Enable model caching
    enabled: true
    
    # Cache directory (empty for default)
    directory: ""
    
    # Maximum cache size in GB
    max_size_gb: 20
    
    # Cache eviction policy (lru, fifo, none)
    eviction_policy: "lru"

# ============================================================
# STORAGE CONFIGURATION
# ============================================================
storage:
  # Data directory (empty for default)
  data_dir: ""
  
  # Artifact storage
  artifacts:
    # Local artifact storage path
    path: ""
    
    # Maximum storage size in GB
    max_size_gb: 10
    
    # Retention period in days (0 for indefinite)
    retention_days: 30
  
  # Database configuration
  database:
    # Database type (sqlite)
    type: "sqlite"
    
    # Database file path (empty for default)
    path: ""

# ============================================================
# SECURITY CONFIGURATION
# ============================================================
security:
  # Enable TLS for all connections
  tls_enabled: true
  
  # Minimum TLS version (1.2, 1.3)
  min_tls_version: "1.3"
  
  # Key storage
  keys:
    # Key storage directory
    directory: ""
    
    # Key file encryption
    encrypt_at_rest: true
  
  # Network authentication
  authentication:
    # Require authentication for network join
    required: true
    
    # Authentication method (key, token, certificate)
    method: "key"
  
  # API security
  api:
    # Enable API authentication
    enabled: true
    
    # API key (auto-generated if empty)
    api_key: ""
    
    # Allowed origins for CORS
    allowed_origins:
      - "http://localhost:*"

# ============================================================
# LOGGING CONFIGURATION
# ============================================================
logging:
  # Log level (trace, debug, info, warn, error)
  level: "info"
  
  # Log format (text, json)
  format: "text"
  
  # Log to file
  file:
    enabled: true
    path: ""  # Empty for default
    max_size_mb: 100
    max_files: 5
    compress: true
  
  # Log to console
  console:
    enabled: true
    color: true
  
  # Component-specific log levels
  components:
    network: "info"
    agents: "debug"
    models: "info"
    storage: "warn"

# ============================================================
# API SERVER CONFIGURATION
# ============================================================
api:
  # Enable local API server
  enabled: true
  
  # API server address
  address: "127.0.0.1"
  
  # API server port
  port: 9001
  
  # Enable Swagger documentation
  swagger: true

# ============================================================
# WEB UI CONFIGURATION
# ============================================================
ui:
  # Enable web dashboard
  enabled: true
  
  # Web UI address
  address: "127.0.0.1"
  
  # Web UI port
  port: 9002
  
  # Auto-open browser on start
  auto_open: false

# ============================================================
# TELEMETRY CONFIGURATION
# ============================================================
telemetry:
  # Enable anonymous usage statistics
  enabled: false
  
  # Telemetry endpoint
  endpoint: "https://telemetry.aegis.network"
```

---

## 3. Node Configuration

### 3.1 Node Identity

```yaml
node:
  # Unique node identifier
  # Auto-generated using UUID v4 if not specified
  # Format: node-[random-hex-string]
  id: "node-abc123def456"
  
  # Human-readable node name
  # Used for display in network status
  # Default: hostname of the machine
  name: "my-workstation"
  
  # Node description
  # Optional metadata for administrators
  description: "Development workstation"
  
  # Tags for node categorization
  # Used for task routing and filtering
  tags:
    - gpu-enabled
    - high-memory
    - development
```

### 3.2 Resource Configuration

```yaml
resources:
  # CPU limiting
  # Prevents AEGIS from consuming all CPU resources
  max_cpu_percent: 80  # 0-100, 0 = no limit
  
  # Memory limiting
  # Hard limit on memory usage
  max_memory_mb: 8192  # 0 = no limit
  
  # Disk usage for artifacts and cache
  max_disk_gb: 50
  
  # GPU configuration
  gpu:
    enabled: true
    max_vram_mb: 0      # 0 = auto-detect
    device_ids: []       # Empty = use all GPUs
    # Example: device_ids: [0, 1] for specific GPUs
  
  # Task concurrency
  max_concurrent_tasks: 4
  max_model_instances: 2
```

### 3.3 Node Capability Declaration

```yaml
# Advanced capability configuration
capabilities:
  # Manually declare capabilities
  # (Auto-detected if not specified)
  
  # Processing capabilities
  processing:
    - text-generation
    - code-generation
    - analysis
    - review
  
  # Available memory tiers
  memory_tier: "high"  # low (<8GB), medium (8-16GB), high (>16GB)
  
  # GPU capabilities
  gpu_capabilities:
    - cuda
    - tensor-cores
  
  # Specialized capabilities
  specialized:
    - document-generation
    - technical-writing
```

---

## 4. Network Configuration

### 4.1 Connection Settings

```yaml
network:
  # Primary listen configuration
  listen_address: "0.0.0.0"  # Listen on all interfaces
  port: 9000                  # P2P port (0 for random)
  
  # Alternative listen addresses
  additional_listeners:
    - "/ip4/0.0.0.0/tcp/9000"
    - "/ip4/0.0.0.0/udp/9000/quic-v1"
  
  # Advertised addresses (if behind NAT with port forwarding)
  announce_addresses: []
  # Example: ["/ip4/203.0.113.1/tcp/9000"]
  
  # Connection limits
  max_peers: 50
  max_inbound: 30
  max_outbound: 20
  
  # Timeouts
  connection_timeout: 30
  dial_timeout: 15
  handshake_timeout: 10
```

### 4.2 Discovery Configuration

```yaml
network:
  # Local network discovery
  local_discovery: true
  mdns_interval: 60  # Seconds between mDNS announcements
  
  # DHT configuration
  dht:
    enabled: true
    mode: "auto"  # auto, client, server
    bootstrap_interval: 300
  
  # Bootstrap nodes
  bootstrap_nodes:
    - "/dns4/bootstrap1.aegis.network/tcp/9000/p2p/Qm..."
    - "/dns4/bootstrap2.aegis.network/tcp/9000/p2p/Qm..."
  
  # Custom bootstrap (for private networks)
  custom_bootstrap:
    enabled: false
    nodes: []
```

### 4.3 NAT Traversal

```yaml
network:
  nat_traversal: true
  
  # STUN configuration
  stun:
    enabled: true
    servers:
      - "stun:stun.l.google.com:19302"
      - "stun:stun.aegis.network:3478"
  
  # TURN configuration (for relay)
  turn:
    enabled: false
    servers: []
    username: ""
    password: ""
  
  # Hole punching
  hole_punching:
    enabled: true
    timeout: 10
```

### 4.4 Network Membership

```yaml
network:
  # Auto-join configuration
  auto_join:
    enabled: false
    network_id: ""
    invite_token: ""
  
  # Network creation defaults
  create_defaults:
    require_authentication: true
    max_members: 100
    allow_anonymous_join: false
```

---

## 5. Agent Configuration

### 5.1 General Agent Settings

```yaml
agents:
  # Iteration control
  default_iteration_limit: 5    # Max improvement iterations
  min_iterations: 1             # Minimum iterations before completion
  
  # Quality control
  quality_threshold: 0.8        # Auto-approve if quality >= threshold
  quality_model: "default"      # Model used for quality assessment
  
  # Timeouts
  task_timeout: 300             # Seconds per task
  iteration_timeout: 600        # Seconds per iteration cycle
  total_timeout: 3600           # Maximum total job time
  
  # State management
  enable_checkpointing: true
  checkpoint_interval: 60
  max_checkpoints: 10
```

### 5.2 Agent Type Configuration

```yaml
agents:
  # Analyst agent configuration
  analyst:
    model: "default"            # Model to use
    temperature: 0.3            # Lower = more focused
    max_tokens: 4096
    system_prompt: ""           # Custom system prompt
  
  # Planner agent configuration
  planner:
    model: "default"
    temperature: 0.2
    max_tokens: 4096
    planning_depth: 3           # Max task hierarchy depth
  
  # Executor agent configuration
  executor:
    model: "default"
    temperature: 0.7            # Higher for creativity
    max_tokens: 8192
    retry_on_failure: true
    max_retries: 3
  
  # Reviewer agent configuration
  reviewer:
    model: "default"
    temperature: 0.2
    max_tokens: 4096
    review_criteria:
      - accuracy
      - completeness
      - clarity
      - consistency
  
  # Coordinator agent configuration
  coordinator:
    model: "default"
    temperature: 0.1
    scheduling_strategy: "capability-aware"
```

### 5.3 Custom Agent Templates

```yaml
agents:
  # Custom agent definitions
  custom:
    technical_writer:
      base: "executor"
      model: "claude-3-5-sonnet"
      temperature: 0.5
      system_prompt: |
        You are a technical writer specializing in clear,
        concise documentation. Follow these guidelines:
        - Use active voice
        - Define technical terms
        - Include examples
      
    security_reviewer:
      base: "reviewer"
      model: "gpt-4o"
      temperature: 0.1
      review_criteria:
        - security_vulnerabilities
        - input_validation
        - authentication
        - authorization
```

---

## 6. Model Configuration

### 6.1 Provider Configuration

```yaml
models:
  # Default provider for unspecified models
  default_provider: "ollama"
  
  # Provider priority for fallback
  provider_priority:
    - ollama
    - openai
    - anthropic
  
  # Ollama configuration
  ollama:
    server_url: ""              # Empty = localhost:11434
    auto_start: true            # Start Ollama if not running
    pull_timeout: 3600          # Model download timeout
    default_model: "llama3:8b"
    
    # Model-specific overrides
    models:
      "llama3:70b":
        num_gpu: 2              # GPUs to use
        num_thread: 8           # CPU threads
      "codellama:34b":
        num_ctx: 16384          # Context window
  
  # OpenAI configuration
  openai:
    api_key: "${OPENAI_API_KEY}"
    organization: ""
    base_url: "https://api.openai.com/v1"
    default_model: "gpt-4o"
    
    # Rate limiting
    rate_limit:
      requests_per_minute: 60
      tokens_per_minute: 90000
    
    # Retry configuration
    retry:
      max_retries: 3
      initial_delay: 1.0
      max_delay: 60.0
  
  # Anthropic configuration
  anthropic:
    api_key: "${ANTHROPIC_API_KEY}"
    base_url: "https://api.anthropic.com"
    default_model: "claude-3-5-sonnet"
    api_version: "2024-01-01"
```

### 6.2 Model Selection Rules

```yaml
models:
  # Selection rules for automatic model choice
  selection:
    # Task-to-model mapping
    task_models:
      analysis: "claude-3-5-sonnet"
      coding: "codellama:34b"
      writing: "gpt-4o"
      review: "claude-3-5-sonnet"
      general: "llama3:8b"
    
    # Fallback chain
    fallback_chain:
      "gpt-4o":
        - "claude-3-5-sonnet"
        - "llama3:70b"
      "claude-3-5-sonnet":
        - "gpt-4o"
        - "llama3:70b"
    
    # Selection criteria weights
    weights:
      capability_match: 0.4
      performance: 0.2
      availability: 0.2
      cost: 0.1
      preference: 0.1
```

### 6.3 Model Caching

```yaml
models:
  cache:
    enabled: true
    directory: ""               # Empty = default location
    max_size_gb: 20
    eviction_policy: "lru"      # lru, fifo, none
    
    # Preload models on startup
    preload:
      enabled: true
      models:
        - "llama3:8b"
    
    # Keep models in memory
    keep_alive:
      enabled: true
      duration: 300             # Seconds
      max_models: 2
```

---

## 7. Security Configuration

### 7.1 Transport Security

```yaml
security:
  # TLS configuration
  tls:
    enabled: true
    min_version: "1.3"          # 1.2 or 1.3
    
    # Certificate configuration (auto-generated if not specified)
    certificate:
      cert_file: ""
      key_file: ""
      ca_file: ""
    
    # Cipher suites (for TLS 1.2)
    cipher_suites:
      - "TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384"
      - "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256"
```

### 7.2 Authentication

```yaml
security:
  authentication:
    # Node authentication
    node:
      required: true
      method: "key"             # key, token, certificate
      
      # Key-based authentication
      key:
        algorithm: "ed25519"
        key_file: ""            # Empty = auto-generated
    
    # API authentication
    api:
      enabled: true
      methods:
        - api_key
        - jwt
      
      # API key configuration
      api_key:
        key: ""                 # Auto-generated if empty
        header: "X-API-Key"
      
      # JWT configuration
      jwt:
        secret: ""
        algorithm: "HS256"
        expiration: 3600
```

### 7.3 Authorization

```yaml
security:
  authorization:
    # Role-based access control
    rbac:
      enabled: true
      default_role: "member"
      
      roles:
        admin:
          permissions:
            - "*"
        member:
          permissions:
            - "job:create"
            - "job:read"
            - "job:cancel:own"
            - "node:read"
        viewer:
          permissions:
            - "job:read"
            - "node:read"
    
    # Network-level permissions
    network:
      allow_job_creation: true
      allow_model_installation: true
      require_approval_for_join: false
```

### 7.4 Data Protection

```yaml
security:
  data:
    # Encryption at rest
    encryption_at_rest:
      enabled: true
      algorithm: "aes-256-gcm"
      key_derivation: "argon2id"
    
    # Sensitive data handling
    sensitive:
      mask_in_logs: true
      encrypt_artifacts: false
      auto_delete_on_completion: false
    
    # Data isolation
    isolation:
      job_isolation: true
      network_isolation: true
```

---

## 8. Logging Configuration

### 8.1 Log Levels and Output

```yaml
logging:
  # Global log level
  level: "info"                 # trace, debug, info, warn, error
  
  # Log format
  format: "text"                # text, json
  
  # Include timestamps
  timestamps: true
  timestamp_format: "RFC3339"
  
  # Include source location
  include_source: false
  
  # File logging
  file:
    enabled: true
    path: ""                    # Empty = default
    max_size_mb: 100
    max_files: 5
    compress: true
    
  # Console logging
  console:
    enabled: true
    color: true
    
  # Syslog (Linux/macOS)
  syslog:
    enabled: false
    facility: "local0"
    tag: "aegis"
```

### 8.2 Component-Specific Logging

```yaml
logging:
  components:
    # Network layer logging
    network:
      level: "info"
      include_peer_ids: false
      
    # Agent logging
    agents:
      level: "debug"
      include_prompts: false    # Privacy consideration
      include_responses: false
      
    # Model logging
    models:
      level: "info"
      log_inference_time: true
      
    # Storage logging
    storage:
      level: "warn"
      
    # Security logging
    security:
      level: "info"
      log_auth_events: true
      log_access_events: true
```

### 8.3 Audit Logging

```yaml
logging:
  audit:
    enabled: true
    
    # Audit log file
    file:
      path: ""                  # Empty = default
      max_size_mb: 500
      retention_days: 90
      
    # Events to audit
    events:
      - authentication
      - authorization
      - job_creation
      - job_completion
      - configuration_change
      - node_join
      - node_leave
    
    # Audit log format
    format: "json"
    include_request_body: false
```

---

## 9. Environment Variables

### 9.1 Core Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `AEGIS_CONFIG` | Config file path | Platform default |
| `AEGIS_DATA_DIR` | Data directory | Platform default |
| `AEGIS_LOG_LEVEL` | Log level | `info` |
| `AEGIS_NODE_ID` | Node identifier | Auto-generated |
| `AEGIS_NODE_NAME` | Node name | Hostname |

### 9.2 Network Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `AEGIS_PORT` | P2P port | `9000` |
| `AEGIS_API_PORT` | API server port | `9001` |
| `AEGIS_UI_PORT` | Web UI port | `9002` |
| `AEGIS_BOOTSTRAP` | Bootstrap nodes (comma-separated) | Built-in |
| `AEGIS_NETWORK_ID` | Auto-join network ID | None |

### 9.3 Model Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `AEGIS_OLLAMA_URL` | Ollama server URL | `http://localhost:11434` |
| `OPENAI_API_KEY` | OpenAI API key | None |
| `ANTHROPIC_API_KEY` | Anthropic API key | None |
| `AEGIS_DEFAULT_MODEL` | Default model | `llama3:8b` |

### 9.4 Security Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `AEGIS_API_KEY` | API authentication key | Auto-generated |
| `AEGIS_TLS_CERT` | TLS certificate path | Auto-generated |
| `AEGIS_TLS_KEY` | TLS private key path | Auto-generated |
| `AEGIS_ENCRYPTION_KEY` | Data encryption key | Derived |

---

## 10. Configuration Templates

### 10.1 Minimal Configuration

```yaml
# Minimal configuration - uses all defaults
node:
  name: "my-node"

models:
  ollama:
    default_model: "llama3:8b"
```

### 10.2 Development Configuration

```yaml
# Development configuration with verbose logging
node:
  name: "dev-node"
  tags: ["development"]

network:
  port: 9000
  local_discovery: true

logging:
  level: "debug"
  console:
    enabled: true
    color: true

agents:
  default_iteration_limit: 2
  task_timeout: 60

models:
  ollama:
    default_model: "llama3:8b"
```

### 10.3 Production Configuration

```yaml
# Production configuration with security hardening
node:
  name: "prod-node-01"
  tags: ["production"]

network:
  port: 9000
  max_peers: 100
  nat_traversal: true

resources:
  max_cpu_percent: 70
  max_memory_mb: 16384
  max_concurrent_tasks: 8

security:
  tls:
    enabled: true
    min_version: "1.3"
  authentication:
    node:
      required: true
    api:
      enabled: true
  authorization:
    rbac:
      enabled: true

logging:
  level: "info"
  format: "json"
  file:
    enabled: true
    max_size_mb: 500
  audit:
    enabled: true

models:
  provider_priority:
    - ollama
    - openai
```

### 10.4 Air-Gapped Configuration

```yaml
# Configuration for isolated/air-gapped networks
node:
  name: "airgap-node"
  tags: ["airgapped", "secure"]

network:
  local_discovery: true
  bootstrap_nodes: []  # No external bootstrap
  nat_traversal: false
  
  # Custom local bootstrap
  custom_bootstrap:
    enabled: true
    nodes:
      - "/ip4/192.168.1.100/tcp/9000/p2p/Qm..."

models:
  # Only local models
  default_provider: "ollama"
  ollama:
    auto_start: true
    default_model: "llama3:8b"
  
  # Disable cloud providers
  openai:
    api_key: ""
  anthropic:
    api_key: ""

telemetry:
  enabled: false
```

---

## 11. Configuration Validation

### 11.1 JSON Schema

Configuration files are validated against JSON Schema. The schema is available at:

- `config/schemas/config.schema.json`

### 11.2 Validation Commands

```bash
# Validate configuration
aegis config validate

# Validate with specific file
aegis config validate --config /path/to/config.yaml

# Show effective configuration (merged from all sources)
aegis config show

# Show configuration with defaults
aegis config show --show-defaults

# Export configuration schema
aegis config schema > config.schema.json
```

### 11.3 Common Validation Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `invalid_port` | Port number out of range | Use port 1-65535 |
| `invalid_percentage` | Percentage > 100 | Use value 0-100 |
| `missing_required` | Required field missing | Add required field |
| `invalid_model` | Model not found | Install model first |
| `permission_denied` | Cannot write to path | Check file permissions |

---

*Document Version: 1.0.0*  
*Last Updated: January 2026*  
*Status: Draft for Review*
