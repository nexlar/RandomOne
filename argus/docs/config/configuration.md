# ARGUS System Configuration Specification

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 0.1.0 | 2026-01-08 | ARGUS Team | Initial draft |

## 1. Overview

This document specifies all configuration options for the ARGUS (Autonomous Reasoning Grid for Unified Systems) platform. Configuration is designed to be flexible, hierarchical, and environment-aware.

## 2. Configuration Architecture

### 2.1 Configuration Hierarchy

Configuration values are resolved in the following priority order (highest to lowest):

1. **Command-line arguments** - Runtime overrides
2. **Environment variables** - Deployment-specific settings
3. **User configuration file** - `~/.argus/config.yaml`
4. **Project configuration file** - `./argus.yaml`
5. **System configuration file** - `/etc/argus/config.yaml` (Linux/Mac) or `%PROGRAMDATA%\argus\config.yaml` (Windows)
6. **Default values** - Built-in defaults

### 2.2 Configuration File Format

ARGUS uses YAML as the primary configuration format for human readability and ease of editing.

```yaml
# Example configuration file structure
argus:
  version: "1.0"
  node:
    # Node-specific settings
  network:
    # Network settings
  models:
    # Model configurations
  agents:
    # Agent configurations
  storage:
    # Storage settings
  logging:
    # Logging configuration
  security:
    # Security settings
```

## 3. Node Configuration

### 3.1 Basic Node Settings

```yaml
node:
  # Unique identifier for this node (auto-generated if not specified)
  id: "node-uuid-here"
  
  # Human-readable name for this node
  name: "my-workstation"
  
  # Node operation mode: worker | coordinator | hybrid | observer
  mode: "hybrid"
  
  # Node description (optional)
  description: "Development workstation with GPU"
  
  # Tags for node categorization and task routing
  tags:
    - "gpu"
    - "high-memory"
    - "development"
```

### 3.2 Resource Configuration

```yaml
node:
  resources:
    # CPU allocation
    cpu:
      # Maximum CPU cores to use (0 = auto-detect)
      max_cores: 0
      # CPU usage limit percentage (0-100)
      usage_limit: 80
    
    # Memory allocation
    memory:
      # Maximum memory in GB (0 = auto-detect)
      max_gb: 0
      # Memory usage limit percentage
      usage_limit: 75
      # Reserved memory for system in GB
      reserved_gb: 2
    
    # GPU configuration
    gpu:
      # Enable GPU usage
      enabled: true
      # Specific GPU devices to use (empty = all available)
      devices: []
      # VRAM usage limit percentage
      vram_limit: 90
    
    # Disk configuration
    disk:
      # Maximum disk space for ARGUS data in GB
      max_gb: 100
      # Path for ARGUS data storage
      data_path: "~/.argus/data"
      # Temporary file location
      temp_path: "~/.argus/temp"
```

### 3.3 Node Capabilities Declaration

```yaml
node:
  capabilities:
    # Supported task types
    task_types:
      - "analysis"
      - "code_generation"
      - "document_generation"
      - "testing"
      - "review"
    
    # Supported programming languages
    languages:
      - "python"
      - "javascript"
      - "typescript"
      - "rust"
      - "go"
    
    # Supported document formats
    document_formats:
      - "markdown"
      - "pdf"
      - "docx"
      - "html"
    
    # Custom capabilities
    custom:
      - name: "gpu_inference"
        description: "Fast GPU-based model inference"
        parameters:
          vram_available: 24
```

## 4. Network Configuration

### 4.1 P2P Network Settings

```yaml
network:
  # Network protocol version
  protocol_version: "1.0"
  
  # Listen configuration
  listen:
    # Primary listen address
    address: "0.0.0.0"
    # P2P communication port
    port: 7654
    # Enable QUIC transport
    quic_enabled: true
    # Enable TCP fallback
    tcp_enabled: true
  
  # Public address (for NAT traversal)
  public:
    # Auto-detect public address
    auto_detect: true
    # Manual public address (if auto_detect is false)
    address: ""
    port: 7654
```

### 4.2 Peer Discovery

```yaml
network:
  discovery:
    # Discovery mechanisms to use
    mechanisms:
      - "mdns"      # Local network discovery
      - "dht"       # Distributed hash table
      - "bootstrap" # Bootstrap nodes
    
    # mDNS configuration
    mdns:
      enabled: true
      # Service name for mDNS discovery
      service_name: "_argus._udp"
      # Discovery interval in seconds
      interval: 30
    
    # DHT configuration
    dht:
      enabled: true
      # Bootstrap nodes for DHT
      bootstrap_nodes:
        - "/ip4/bootstrap1.argus.network/tcp/7654/p2p/QmBootstrap1..."
        - "/ip4/bootstrap2.argus.network/tcp/7654/p2p/QmBootstrap2..."
      # DHT replication factor
      replication_factor: 3
    
    # Custom bootstrap nodes
    bootstrap:
      # Static peer addresses
      static_peers:
        - "/ip4/192.168.1.100/tcp/7654/p2p/QmPeer1..."
        - "/ip4/192.168.1.101/tcp/7654/p2p/QmPeer2..."
```

### 4.3 Connection Management

```yaml
network:
  connections:
    # Maximum number of peer connections
    max_peers: 50
    # Minimum number of peer connections to maintain
    min_peers: 3
    # Connection timeout in seconds
    connect_timeout: 30
    # Idle timeout before disconnection (seconds)
    idle_timeout: 300
    # Heartbeat interval (seconds)
    heartbeat_interval: 15
    # Maximum reconnection attempts
    max_reconnect_attempts: 5
    # Reconnection backoff multiplier
    reconnect_backoff: 2.0
```

### 4.4 Bandwidth Management

```yaml
network:
  bandwidth:
    # Maximum upload bandwidth (bytes/sec, 0 = unlimited)
    max_upload: 0
    # Maximum download bandwidth (bytes/sec, 0 = unlimited)
    max_download: 0
    # Priority bandwidth allocation
    priorities:
      task_results: 1.0    # Highest priority
      state_sync: 0.8
      model_transfer: 0.5
      telemetry: 0.2       # Lowest priority
```

## 5. Model Configuration

### 5.1 Local Model Runtime Settings

```yaml
models:
  local:
    # Default local model runtime
    default_runtime: "ollama"
    
    # Ollama configuration
    ollama:
      enabled: true
      # Ollama server URL
      url: "http://localhost:11434"
      # Auto-start Ollama if not running
      auto_start: true
      # Models to pre-load
      preload_models:
        - "llama3:70b"
        - "codellama:34b"
    
    # LM Studio configuration
    lm_studio:
      enabled: false
      url: "http://localhost:1234"
      auto_start: false
    
    # llama.cpp configuration
    llama_cpp:
      enabled: false
      # Path to llama.cpp binary
      binary_path: ""
      # Model files directory
      models_path: "~/.argus/models/gguf"
      # Default context size
      context_size: 4096
      # Number of GPU layers
      gpu_layers: -1
    
    # vLLM configuration
    vllm:
      enabled: false
      url: "http://localhost:8000"
      # Tensor parallelism
      tensor_parallel_size: 1
    
    # LocalAI configuration
    local_ai:
      enabled: false
      url: "http://localhost:8080"
```

### 5.2 Cloud API Configuration

```yaml
models:
  cloud:
    # OpenAI configuration
    openai:
      enabled: true
      api_key: "${OPENAI_API_KEY}"  # Environment variable reference
      organization: ""
      # Default model
      default_model: "gpt-4-turbo"
      # Rate limiting
      rate_limit:
        requests_per_minute: 60
        tokens_per_minute: 90000
      # Timeout in seconds
      timeout: 120
    
    # Anthropic configuration
    anthropic:
      enabled: true
      api_key: "${ANTHROPIC_API_KEY}"
      default_model: "claude-3-opus-20240229"
      rate_limit:
        requests_per_minute: 50
      timeout: 120
    
    # Google AI configuration
    google:
      enabled: false
      api_key: "${GOOGLE_AI_API_KEY}"
      default_model: "gemini-pro"
      timeout: 120
    
    # Mistral configuration
    mistral:
      enabled: false
      api_key: "${MISTRAL_API_KEY}"
      default_model: "mistral-large-latest"
      timeout: 120
    
    # Cohere configuration
    cohere:
      enabled: false
      api_key: "${COHERE_API_KEY}"
      default_model: "command-r-plus"
      timeout: 120
```

### 5.3 Model Routing Configuration

```yaml
models:
  routing:
    # Default routing strategy: quality | speed | cost | balanced
    strategy: "balanced"
    
    # Task-specific model preferences
    task_preferences:
      analysis:
        preferred_models:
          - "claude-3-opus"
          - "gpt-4-turbo"
          - "llama3:70b"
        min_quality_score: 0.8
      
      code_generation:
        preferred_models:
          - "gpt-4-turbo"
          - "codellama:34b"
          - "claude-3-opus"
        min_quality_score: 0.7
      
      document_generation:
        preferred_models:
          - "claude-3-opus"
          - "gpt-4-turbo"
        min_quality_score: 0.8
      
      review:
        preferred_models:
          - "claude-3-opus"
          - "gpt-4-turbo"
        min_quality_score: 0.9
    
    # Fallback configuration
    fallback:
      enabled: true
      # Maximum fallback attempts
      max_attempts: 3
      # Fallback order
      order:
        - "local"
        - "cloud"
    
    # Cost management
    cost:
      # Monthly budget limit in USD (0 = unlimited)
      monthly_budget: 0
      # Alert threshold percentage
      alert_threshold: 80
      # Prefer local models when possible
      prefer_local: true
```

### 5.4 Model Performance Profiles

```yaml
models:
  profiles:
    # Quality-focused profile
    quality:
      quality_weight: 0.6
      speed_weight: 0.2
      cost_weight: 0.2
    
    # Speed-focused profile
    speed:
      quality_weight: 0.2
      speed_weight: 0.6
      cost_weight: 0.2
    
    # Cost-focused profile
    economy:
      quality_weight: 0.3
      speed_weight: 0.2
      cost_weight: 0.5
    
    # Balanced profile (default)
    balanced:
      quality_weight: 0.4
      speed_weight: 0.3
      cost_weight: 0.3
```

## 6. Agent Configuration

### 6.1 Core Agent Settings

```yaml
agents:
  # Global agent settings
  global:
    # Default timeout for agent tasks (seconds)
    task_timeout: 300
    # Maximum concurrent tasks per agent
    max_concurrent_tasks: 3
    # Enable agent telemetry
    telemetry_enabled: true
    # Agent communication timeout (seconds)
    communication_timeout: 30
```

### 6.2 Agent Type Configurations

```yaml
agents:
  types:
    # Analyzer agent configuration
    analyzer:
      enabled: true
      # Models preferred for analysis
      preferred_models:
        - "claude-3-opus"
        - "gpt-4-turbo"
      # Analysis depth: shallow | medium | deep
      default_depth: "deep"
      # Maximum context tokens
      max_context_tokens: 100000
      # Enable parallel sub-problem analysis
      parallel_analysis: true
    
    # Improver agent configuration
    improver:
      enabled: true
      preferred_models:
        - "claude-3-opus"
        - "gpt-4-turbo"
      # Maximum improvement iterations
      max_iterations: 5
      # Improvement threshold (0-1)
      improvement_threshold: 0.1
      # Enable creative suggestions
      creative_mode: true
    
    # Executor agent configuration
    executor:
      enabled: true
      preferred_models:
        - "gpt-4-turbo"
        - "codellama:34b"
      # Sandbox execution environment
      sandbox:
        enabled: true
        # Container image for sandboxed execution
        container_image: "argus/executor-sandbox:latest"
        # Resource limits
        memory_limit: "2g"
        cpu_limit: "2"
        # Network access in sandbox
        network_enabled: false
      # Code execution timeout (seconds)
      execution_timeout: 120
    
    # Reviewer agent configuration
    reviewer:
      enabled: true
      preferred_models:
        - "claude-3-opus"
        - "gpt-4-turbo"
      # Review criteria weights
      criteria_weights:
        correctness: 0.3
        completeness: 0.2
        quality: 0.2
        security: 0.2
        performance: 0.1
      # Minimum approval score (0-1)
      min_approval_score: 0.7
      # Require multiple reviewer consensus
      consensus_required: false
      consensus_count: 2
    
    # Test agent configuration
    test_agent:
      enabled: true
      preferred_models:
        - "gpt-4-turbo"
        - "codellama:34b"
      # Test generation settings
      test_generation:
        # Test frameworks by language
        frameworks:
          python: "pytest"
          javascript: "jest"
          typescript: "jest"
          rust: "cargo test"
          go: "go test"
        # Minimum test coverage target
        min_coverage: 80
        # Generate edge case tests
        edge_cases: true
        # Generate integration tests
        integration_tests: true
      # Test execution settings
      test_execution:
        # Maximum test execution time (seconds)
        timeout: 300
        # Retry failed tests
        retry_count: 2
        # Parallel test execution
        parallel: true
```

### 6.3 Custom Agent Templates

```yaml
agents:
  custom:
    # Define custom agent types
    - name: "DocumentWriter"
      base: "executor"
      description: "Specialized agent for document creation"
      capabilities:
        - "document_generation"
        - "formatting"
        - "citation_management"
      preferred_models:
        - "claude-3-opus"
      parameters:
        output_formats:
          - "markdown"
          - "pdf"
          - "docx"
        style_guide: "~/.argus/style-guides/default.yaml"
    
    - name: "SecurityAnalyzer"
      base: "analyzer"
      description: "Security-focused code analysis"
      capabilities:
        - "vulnerability_detection"
        - "security_review"
        - "compliance_check"
      preferred_models:
        - "gpt-4-turbo"
      parameters:
        scan_rules: "~/.argus/security-rules/"
        compliance_standards:
          - "OWASP"
          - "CWE"
```

## 7. Job Configuration

### 7.1 Job Defaults

```yaml
jobs:
  defaults:
    # Default priority (1-10, 10 is highest)
    priority: 5
    # Default timeout for entire job (seconds, 0 = no limit)
    timeout: 0
    # Maximum retries for failed tasks
    max_task_retries: 3
    # Enable automatic improvement iterations
    auto_iterate: true
    # Maximum improvement iterations
    max_iterations: 3
    # Quality threshold to stop iterations (0-1)
    quality_threshold: 0.85
```

### 7.2 Job Templates

```yaml
jobs:
  templates:
    # Document creation template
    document_creation:
      agents:
        - "analyzer"
        - "improver"
        - "executor"
        - "reviewer"
      workflow:
        - stage: "analysis"
          agent: "analyzer"
          outputs: ["requirements", "outline"]
        - stage: "creation"
          agent: "executor"
          inputs: ["outline"]
          outputs: ["draft"]
        - stage: "review"
          agent: "reviewer"
          inputs: ["draft", "requirements"]
          outputs: ["feedback"]
        - stage: "improvement"
          agent: "improver"
          inputs: ["draft", "feedback"]
          outputs: ["improved_draft"]
          iterate_until: "quality_threshold"
      
    # Code development template
    code_development:
      agents:
        - "analyzer"
        - "executor"
        - "test_agent"
        - "reviewer"
      workflow:
        - stage: "analysis"
          agent: "analyzer"
          outputs: ["design", "specifications"]
        - stage: "implementation"
          agent: "executor"
          inputs: ["design", "specifications"]
          outputs: ["code"]
        - stage: "testing"
          agent: "test_agent"
          inputs: ["code", "specifications"]
          outputs: ["test_results", "coverage"]
        - stage: "review"
          agent: "reviewer"
          inputs: ["code", "test_results"]
          outputs: ["review_feedback"]
        - stage: "fix_and_improve"
          agent: "executor"
          inputs: ["code", "review_feedback", "test_results"]
          outputs: ["improved_code"]
          iterate_until: "tests_pass AND quality_threshold"
```

## 8. Storage Configuration

### 8.1 Local Storage

```yaml
storage:
  local:
    # Base data directory
    base_path: "~/.argus/data"
    
    # Job artifacts storage
    artifacts:
      path: "~/.argus/data/artifacts"
      # Maximum storage size in GB
      max_size_gb: 50
      # Retention period in days (0 = forever)
      retention_days: 30
    
    # Model cache
    model_cache:
      path: "~/.argus/data/models"
      max_size_gb: 100
      # Cache cleanup threshold percentage
      cleanup_threshold: 90
    
    # State storage
    state:
      path: "~/.argus/data/state"
      # Backup interval in seconds
      backup_interval: 300
      # Number of state backups to keep
      backup_count: 10
```

### 8.2 Distributed Storage (CRDT)

```yaml
storage:
  distributed:
    # CRDT implementation
    crdt:
      # Sync interval in seconds
      sync_interval: 5
      # Conflict resolution strategy
      conflict_resolution: "last-write-wins"
      # State compaction interval (seconds)
      compaction_interval: 3600
    
    # Replication settings
    replication:
      # Minimum replicas for data durability
      min_replicas: 2
      # Target replicas
      target_replicas: 3
      # Sync timeout (seconds)
      sync_timeout: 30
```

## 9. Logging Configuration

### 9.1 Log Settings

```yaml
logging:
  # Global log level: trace | debug | info | warn | error
  level: "info"
  
  # Log format: json | pretty | compact
  format: "pretty"
  
  # Log outputs
  outputs:
    # Console logging
    console:
      enabled: true
      level: "info"
      colored: true
    
    # File logging
    file:
      enabled: true
      path: "~/.argus/logs/argus.log"
      level: "debug"
      # Maximum file size in MB
      max_size_mb: 100
      # Maximum number of rotated files
      max_files: 10
      # Compress rotated files
      compress: true
    
    # Structured logging (for log aggregation)
    structured:
      enabled: false
      # Output destination: file | stdout | syslog
      destination: "file"
      path: "~/.argus/logs/argus.json"
      format: "json"
  
  # Component-specific log levels
  components:
    network: "info"
    agents: "debug"
    models: "info"
    jobs: "info"
    state: "warn"
```

### 9.2 Telemetry Configuration

```yaml
telemetry:
  # Enable telemetry collection
  enabled: true
  
  # Metrics collection
  metrics:
    enabled: true
    # Collection interval in seconds
    interval: 60
    # Metrics to collect
    collect:
      - "task_throughput"
      - "model_latency"
      - "resource_usage"
      - "network_stats"
      - "agent_performance"
  
  # Tracing configuration
  tracing:
    enabled: false
    # Tracing backend: jaeger | zipkin | otlp
    backend: "otlp"
    endpoint: "http://localhost:4317"
    # Sampling rate (0-1)
    sampling_rate: 0.1
```

## 10. Security Configuration

### 10.1 Authentication

```yaml
security:
  authentication:
    # Node authentication method: psk | certificate | oauth
    method: "certificate"
    
    # Pre-shared key (if method is psk)
    psk:
      key: "${ARGUS_PSK}"
      # Key rotation interval in days
      rotation_days: 30
    
    # Certificate authentication
    certificate:
      # Path to node certificate
      cert_path: "~/.argus/certs/node.crt"
      # Path to node private key
      key_path: "~/.argus/certs/node.key"
      # Path to CA certificate
      ca_path: "~/.argus/certs/ca.crt"
      # Verify peer certificates
      verify_peers: true
```

### 10.2 Encryption

```yaml
security:
  encryption:
    # Enable end-to-end encryption
    enabled: true
    # Encryption protocol: noise | tls
    protocol: "noise"
    # Cipher suite
    cipher: "ChaChaPoly"
    
    # Data at rest encryption
    at_rest:
      enabled: true
      # Encryption algorithm
      algorithm: "AES-256-GCM"
      # Key derivation
      key_derivation: "argon2id"
```

### 10.3 Access Control

```yaml
security:
  access_control:
    # Enable role-based access control
    enabled: true
    
    # Default permissions for new peers
    default_permissions:
      - "read_status"
      - "submit_tasks"
    
    # Role definitions
    roles:
      admin:
        permissions:
          - "*"
      operator:
        permissions:
          - "read_status"
          - "submit_jobs"
          - "cancel_jobs"
          - "view_results"
      viewer:
        permissions:
          - "read_status"
          - "view_results"
```

## 11. User Interface Configuration

### 11.1 Desktop Application

```yaml
ui:
  desktop:
    # Window settings
    window:
      width: 1280
      height: 800
      min_width: 800
      min_height: 600
      # Start minimized to tray
      start_minimized: false
    
    # Theme settings
    theme:
      # Theme mode: light | dark | system
      mode: "system"
      # Accent color
      accent_color: "#3B82F6"
    
    # Notification settings
    notifications:
      enabled: true
      # Show notifications for
      events:
        - "job_completed"
        - "job_failed"
        - "peer_connected"
        - "peer_disconnected"
      # Sound notifications
      sound: true
```

### 11.2 CLI Configuration

```yaml
ui:
  cli:
    # Output format: text | json | yaml
    default_format: "text"
    # Enable colored output
    colored: true
    # Pager for long output
    pager: "less"
    # Auto-complete enabled
    autocomplete: true
```

### 11.3 API Server

```yaml
ui:
  api:
    # Enable REST API server
    enabled: true
    # API listen address
    listen: "127.0.0.1"
    # API port
    port: 7655
    # Enable CORS
    cors:
      enabled: true
      origins:
        - "http://localhost:*"
    # Rate limiting
    rate_limit:
      enabled: true
      requests_per_minute: 100
    # API authentication
    auth:
      enabled: true
      # Authentication method: api_key | jwt
      method: "api_key"
```

## 12. Environment Variables

### 12.1 Core Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ARGUS_CONFIG` | Path to configuration file | `~/.argus/config.yaml` |
| `ARGUS_DATA_DIR` | Data directory path | `~/.argus/data` |
| `ARGUS_LOG_LEVEL` | Override log level | `info` |
| `ARGUS_NODE_ID` | Override node ID | Auto-generated |
| `ARGUS_NODE_MODE` | Override node mode | `hybrid` |

### 12.2 Network Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ARGUS_LISTEN_ADDRESS` | Network listen address | `0.0.0.0` |
| `ARGUS_LISTEN_PORT` | Network listen port | `7654` |
| `ARGUS_BOOTSTRAP_PEERS` | Comma-separated bootstrap peers | - |

### 12.3 API Key Environment Variables

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | OpenAI API key |
| `ANTHROPIC_API_KEY` | Anthropic API key |
| `GOOGLE_AI_API_KEY` | Google AI API key |
| `MISTRAL_API_KEY` | Mistral API key |
| `COHERE_API_KEY` | Cohere API key |

### 12.4 Security Environment Variables

| Variable | Description |
|----------|-------------|
| `ARGUS_PSK` | Pre-shared key for authentication |
| `ARGUS_CERT_PATH` | Path to node certificate |
| `ARGUS_KEY_PATH` | Path to node private key |
| `ARGUS_CA_PATH` | Path to CA certificate |

## 13. Configuration Validation

### 13.1 Validation Rules

ARGUS validates configuration on startup and reports any issues:

```yaml
validation:
  # Strict mode fails on any validation error
  strict: false
  
  # Validation checks
  checks:
    - name: "required_fields"
      description: "Ensure all required fields are present"
    - name: "type_validation"
      description: "Validate field types"
    - name: "range_validation"
      description: "Validate numeric ranges"
    - name: "path_validation"
      description: "Validate file paths exist"
    - name: "network_validation"
      description: "Validate network addresses and ports"
    - name: "api_key_validation"
      description: "Validate API keys are set for enabled services"
```

### 13.2 Configuration Commands

```bash
# Validate configuration
argus config validate

# Show effective configuration
argus config show

# Show configuration with resolved values
argus config show --resolved

# Generate default configuration
argus config init

# Export configuration as JSON
argus config export --format json
```

## 14. Platform-Specific Configuration

### 14.1 Windows

```yaml
# Windows-specific paths
windows:
  data_path: "%LOCALAPPDATA%\\ARGUS\\data"
  config_path: "%LOCALAPPDATA%\\ARGUS\\config.yaml"
  log_path: "%LOCALAPPDATA%\\ARGUS\\logs"
  
  # Windows service configuration
  service:
    name: "ARGUS"
    display_name: "ARGUS Distributed Agent Network"
    start_type: "automatic"
```

### 14.2 macOS

```yaml
# macOS-specific paths
macos:
  data_path: "~/Library/Application Support/ARGUS/data"
  config_path: "~/Library/Application Support/ARGUS/config.yaml"
  log_path: "~/Library/Logs/ARGUS"
  
  # Launch agent configuration
  launch_agent:
    run_at_login: false
    keep_alive: true
```

### 14.3 Linux

```yaml
# Linux-specific paths
linux:
  data_path: "~/.local/share/argus/data"
  config_path: "~/.config/argus/config.yaml"
  log_path: "~/.local/share/argus/logs"
  
  # Systemd service configuration
  systemd:
    unit_name: "argus"
    restart_policy: "on-failure"
    restart_sec: 5
```

## 15. Complete Configuration Example

```yaml
# Complete ARGUS configuration example
argus:
  version: "1.0"

node:
  name: "my-workstation"
  mode: "hybrid"
  tags: ["gpu", "high-memory"]
  resources:
    cpu:
      max_cores: 8
      usage_limit: 80
    memory:
      max_gb: 32
      usage_limit: 75
    gpu:
      enabled: true
      vram_limit: 90

network:
  listen:
    port: 7654
  discovery:
    mechanisms: ["mdns", "dht"]

models:
  local:
    default_runtime: "ollama"
    ollama:
      enabled: true
      url: "http://localhost:11434"
  cloud:
    openai:
      enabled: true
      api_key: "${OPENAI_API_KEY}"
    anthropic:
      enabled: true
      api_key: "${ANTHROPIC_API_KEY}"
  routing:
    strategy: "balanced"
    cost:
      prefer_local: true

agents:
  global:
    task_timeout: 300
  types:
    analyzer:
      enabled: true
      default_depth: "deep"
    executor:
      enabled: true
      sandbox:
        enabled: true
    reviewer:
      enabled: true
      min_approval_score: 0.7

storage:
  local:
    base_path: "~/.argus/data"
    artifacts:
      max_size_gb: 50
      retention_days: 30

logging:
  level: "info"
  outputs:
    console:
      enabled: true
    file:
      enabled: true
      path: "~/.argus/logs/argus.log"

security:
  encryption:
    enabled: true
    protocol: "noise"
  access_control:
    enabled: true

ui:
  desktop:
    theme:
      mode: "system"
  api:
    enabled: true
    port: 7655
```

---

**Next Steps:**
- Review configuration options with your team
- Set up environment-specific configuration files
- Configure API keys for cloud model providers
- Set up certificate-based authentication for production deployments
