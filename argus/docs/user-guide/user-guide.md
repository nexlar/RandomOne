# ARGUS User Guide

## Welcome to ARGUS

ARGUS (Autonomous Reasoning Grid for Unified Systems) is a distributed AI agent network that enables autonomous deep analysis, improvement, and execution of complex tasks. This guide will help you get started with installing, configuring, and using ARGUS for your projects.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Your First Job](#your-first-job)
5. [Working with Nodes](#working-with-nodes)
6. [Managing Models](#managing-models)
7. [Understanding Agents](#understanding-agents)
8. [Document Generation](#document-generation)
9. [Code Development](#code-development)
10. [Monitoring & Troubleshooting](#monitoring--troubleshooting)

---

## Quick Start

Get ARGUS running in 5 minutes:

```bash
# 1. Install ARGUS
curl -sSL https://get.argus-project.io | bash

# 2. Start a node
argus node start --mode hybrid

# 3. Download a model
argus model download llama-3-8b

# 4. Submit your first job
argus job submit --type document --prompt "Write a project proposal for a mobile app"

# 5. Watch the magic happen
argus job watch
```

---

## Installation

### System Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| CPU | 4 cores | 8+ cores |
| RAM | 8 GB | 32+ GB |
| Storage | 20 GB | 100+ GB SSD |
| GPU | Optional | NVIDIA RTX 3060+ |

### Supported Platforms

- **Windows** 10/11 (x64)
- **macOS** 12+ (Intel & Apple Silicon)
- **Linux** Ubuntu 20.04+, Debian 11+, Fedora 35+

### Installation Methods

#### Option 1: One-Line Installer (Recommended)

```bash
# Linux/macOS
curl -sSL https://get.argus-project.io | bash

# Windows (PowerShell)
iwr -useb https://get.argus-project.io/install.ps1 | iex
```

#### Option 2: Package Manager

```bash
# macOS
brew install argus

# Ubuntu/Debian
sudo apt install argus

# Windows
choco install argus
```

#### Option 3: From Source

```bash
# Requires Rust 1.75+ and Python 3.10+
git clone https://github.com/argus-project/argus.git
cd argus
cargo build --release
./install.sh
```

#### Option 4: Docker

```bash
docker pull argus/argus:latest
docker run -d --name argus \
  -p 8080:8080 -p 9000:9000 \
  -v argus-data:/data \
  argus/argus:latest
```

### Post-Installation Setup

```bash
# Verify installation
argus --version

# Initialize configuration
argus init

# Start the node
argus node start
```

---

## Configuration

### Configuration File Location

| Platform | Path |
|----------|------|
| Linux | `~/.config/argus/config.yaml` |
| macOS | `~/Library/Application Support/argus/config.yaml` |
| Windows | `%APPDATA%\argus\config.yaml` |

### Basic Configuration

```yaml
# config.yaml
node:
  name: "my-workstation"
  mode: "hybrid"  # worker, coordinator, hybrid, or observer

network:
  listen_port: 9000
  api_port: 8080
  
  # Bootstrap nodes for network discovery
  bootstrap_nodes:
    - "/dns4/bootstrap1.argus-project.io/tcp/9000/p2p/QmBootstrap1..."

models:
  # Local model runtimes
  ollama:
    enabled: true
    host: "http://localhost:11434"
    
  # Cloud APIs (optional)
  openai:
    enabled: false
    api_key: "${OPENAI_API_KEY}"

resources:
  # Resource limits
  max_cpu_percent: 80
  max_memory_percent: 75
  max_concurrent_tasks: 4
```

### Environment Variables

```bash
# API keys (recommended to use env vars for secrets)
export OPENAI_API_KEY="sk-..."
export ANTHROPIC_API_KEY="sk-ant-..."

# Node configuration
export ARGUS_NODE_NAME="my-node"
export ARGUS_NODE_MODE="hybrid"

# Network
export ARGUS_API_PORT=8080
export ARGUS_P2P_PORT=9000
```

### Using the Configuration Wizard

```bash
# Interactive configuration
argus config wizard

# This will guide you through:
# 1. Node name and mode selection
# 2. Network settings
# 3. Model configuration
# 4. Resource limits
```

---

## Your First Job

### Understanding Jobs

A **job** is a unit of work that ARGUS processes. Jobs can be:
- **Document Generation** - Create reports, proposals, specifications
- **Code Generation** - Write code from requirements
- **Code Review** - Analyze and improve existing code
- **Analysis** - Deep analysis of problems or data

### Submitting a Job via CLI

```bash
# Simple document generation
argus job submit \
  --type document \
  --name "Project Proposal" \
  --prompt "Write a project proposal for a mobile fitness tracking app"

# With more options
argus job submit \
  --type document \
  --name "Technical Specification" \
  --input-file requirements.txt \
  --output-format markdown \
  --quality-threshold 0.9 \
  --max-iterations 5
```

### Submitting a Job via YAML File

Create a job definition file:

```yaml
# my-job.yaml
name: "Technical Architecture Document"
type: "document_generation"
priority: "high"

inputs:
  problem_statement: |
    Create a comprehensive technical architecture document for a 
    microservices-based e-commerce platform that handles 10,000 
    concurrent users.
    
  constraints:
    - Must use cloud-native technologies
    - Security is a top priority
    - Must be horizontally scalable
    
  output_format: "markdown"
  sections:
    - "Executive Summary"
    - "System Overview"
    - "Architecture Diagram"
    - "Component Details"
    - "Security Considerations"
    - "Scalability Strategy"
    - "Technology Stack"

iteration_config:
  max_iterations: 5
  quality_threshold: 0.85
  review_criteria:
    - "technical_accuracy"
    - "completeness"
    - "clarity"
```

Submit the job:

```bash
argus job submit my-job.yaml
```

### Monitoring Job Progress

```bash
# Watch real-time progress
argus job watch job-uuid-001

# Check status
argus job status job-uuid-001

# View logs
argus job logs job-uuid-001 --follow

# List all jobs
argus job list
```

### Getting Job Output

```bash
# View output in terminal
argus job output job-uuid-001

# Save to file
argus job output job-uuid-001 --output architecture.md

# Get all artifacts
argus job artifacts job-uuid-001 --output-dir ./results/
```

---

## Working with Nodes

### Node Modes

| Mode | Description | Best For |
|------|-------------|----------|
| `worker` | Executes tasks only | Dedicated compute machines |
| `coordinator` | Orchestrates jobs only | Central management |
| `hybrid` | Both worker and coordinator | Single-machine setups |
| `observer` | Read-only network access | Monitoring |

### Starting a Node

```bash
# Start with default settings
argus node start

# Start with specific mode
argus node start --mode worker

# Start with custom name
argus node start --name "gpu-server-01"

# Start in background
argus node start --daemon
```

### Joining a Network

```bash
# Join via bootstrap node
argus node join --bootstrap bootstrap.argus-project.io

# Join via specific peer
argus node join /ip4/192.168.1.100/tcp/9000/p2p/QmPeerId...

# Join local network (auto-discovery)
argus node join --local
```

### Managing Your Node

```bash
# Check node status
argus node status

# View node details
argus node info

# List peers
argus node peers

# Stop node
argus node stop

# Restart node
argus node restart
```

### Viewing the Network

```bash
# Network overview
argus network status

# List all nodes
argus node list

# View network topology
argus network topology

# Ping a peer
argus network ping QmPeerId...
```

---

## Managing Models

### Supported Model Runtimes

ARGUS supports multiple ways to run AI models:

| Runtime | Type | Best For |
|---------|------|----------|
| Ollama | Local | Easy setup, good performance |
| LM Studio | Local | GUI-based, user friendly |
| llama.cpp | Local | Maximum performance |
| vLLM | Local | High throughput serving |
| OpenAI | Cloud | GPT-4, best quality |
| Anthropic | Cloud | Claude, long context |

### Using Ollama (Recommended for Local)

```bash
# Install Ollama (if not installed)
curl -fsSL https://ollama.ai/install.sh | sh

# Download a model via ARGUS
argus model download llama-3-8b

# Or download directly via Ollama
ollama pull llama3:8b

# List available models
argus model list
```

### Configuring Cloud APIs

```bash
# Configure OpenAI
argus model config openai --api-key sk-your-key

# Configure Anthropic
argus model config anthropic --api-key sk-ant-your-key

# Test configuration
argus model test gpt-4 --prompt "Hello, world"
```

### Model Selection

ARGUS automatically selects the best model for each task, but you can specify preferences:

```yaml
# In job definition
model_requirements:
  reasoning:
    preferred_models:
      - "gpt-4"
      - "claude-3-opus"
    fallback_models:
      - "llama-3-70b"
      
  writing:
    preferred_models:
      - "claude-3-sonnet"
    min_capability: "standard"
```

### Downloading Models

```bash
# Download popular models
argus model download llama-3-8b      # 4.7 GB
argus model download llama-3-70b     # 40 GB
argus model download codellama-34b   # 19 GB
argus model download mistral-7b      # 4.1 GB

# With specific quantization
argus model download llama-3-70b --quantization q4_k_m

# List downloaded models
argus model list --local
```

---

## Understanding Agents

### Core Agent Types

ARGUS uses specialized AI agents that work together:

```
┌─────────────────────────────────────────────────────────────────┐
│                    ARGUS AGENT WORKFLOW                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│     ┌──────────┐                                                │
│     │ ANALYZER │  Understands the problem                       │
│     │  Agent   │  Breaks into sub-tasks                         │
│     └────┬─────┘                                                │
│          │                                                       │
│          ▼                                                       │
│     ┌──────────┐                                                │
│     │ IMPROVER │  Suggests enhancements                         │
│     │  Agent   │  Identifies gaps                               │
│     └────┬─────┘                                                │
│          │                                                       │
│          ▼                                                       │
│     ┌──────────┐                                                │
│     │ EXECUTOR │  Performs the work                             │
│     │  Agent   │  Creates output                                │
│     └────┬─────┘                                                │
│          │                                                       │
│          ▼                                                       │
│     ┌──────────┐                                                │
│     │ REVIEWER │  Checks quality                                │
│     │  Agent   │  Scores output                                 │
│     └────┬─────┘                                                │
│          │                                                       │
│          ▼                                                       │
│   [Quality OK?]──No──► Back to IMPROVER                         │
│          │                                                       │
│         Yes                                                      │
│          │                                                       │
│          ▼                                                       │
│     ┌──────────┐                                                │
│     │  DONE!   │                                                │
│     └──────────┘                                                │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Agent Descriptions

| Agent | Purpose | Key Capabilities |
|-------|---------|------------------|
| **Analyzer** | Understands problems | Problem decomposition, context extraction, risk assessment |
| **Improver** | Enhances solutions | Gap analysis, best practices, optimization suggestions |
| **Executor** | Does the work | Content generation, code writing, task execution |
| **Reviewer** | Ensures quality | Quality scoring, completeness checking, feedback generation |

### Configuring Agents

```yaml
# In config.yaml
agents:
  analyzer:
    depth: "deep"          # shallow, standard, deep
    timeout_seconds: 300
    
  improver:
    max_suggestions: 10
    improvement_threshold: 0.1
    
  executor:
    parallel_execution: true
    max_parallel_tasks: 3
    
  reviewer:
    strictness: "high"     # low, medium, high
    criteria:
      - "accuracy"
      - "completeness"
      - "clarity"
      - "formatting"
```

### Viewing Agent Activity

```bash
# List running agents
argus agent instances

# View agent logs
argus agent logs analyzer --job job-uuid-001

# Check agent performance
argus agent stats
```

---

## Document Generation

### Basic Document Generation

```bash
# Quick document
argus doc create "Write a product requirements document for a task management app"

# From template
argus doc create --template technical-spec \
  --var product="Mobile Banking App" \
  --var audience="Engineering Team"
```

### Document Templates

ARGUS includes pre-built templates:

| Template | Description |
|----------|-------------|
| `technical-spec` | Technical specification document |
| `architecture` | System architecture document |
| `api-spec` | API specification |
| `user-guide` | User documentation |
| `project-proposal` | Project proposal |
| `requirements` | Requirements document |

```bash
# List available templates
argus doc templates

# Use a template
argus doc create --template requirements \
  --input project-brief.md \
  --output requirements.md
```

### Document Job Definition

```yaml
# document-job.yaml
name: "API Documentation"
type: "document_generation"

inputs:
  problem_statement: |
    Generate comprehensive API documentation for our REST API.
    Include all endpoints, request/response formats, and examples.
    
  context_documents:
    - path: "openapi.yaml"
    - path: "existing-docs.md"
    
  output_format: "markdown"
  
  style_guide:
    tone: "professional"
    audience: "developers"
    include_examples: true

iteration_config:
  max_iterations: 3
  quality_threshold: 0.9
  review_criteria:
    - "technical_accuracy"
    - "completeness"
    - "code_examples"
```

### Iterative Refinement

ARGUS automatically improves documents through multiple iterations:

```
Iteration 1: Initial draft (Quality: 0.72)
  → Reviewer finds 8 improvement areas
  
Iteration 2: Improved version (Quality: 0.84)
  → Reviewer finds 3 improvement areas
  
Iteration 3: Final version (Quality: 0.92)
  → Quality threshold met ✓
```

Monitor iterations:

```bash
argus job watch job-uuid-001 --iterations
```

---

## Code Development

### Code Generation

```bash
# Generate code from description
argus code generate \
  --language python \
  --description "Create a REST API for user management with CRUD operations" \
  --framework fastapi

# Generate from specification
argus code generate \
  --spec api-spec.yaml \
  --output ./src/
```

### Code Review

```bash
# Review a file
argus code review src/main.py

# Review entire project
argus code review ./src/ --recursive

# Review with specific focus
argus code review ./src/ \
  --focus security,performance \
  --output review-report.md
```

### Automated Testing

```bash
# Generate tests
argus code test generate ./src/

# Run test agents
argus code test run ./tests/

# Full test cycle (generate + run + fix)
argus code test cycle ./src/
```

### Code Job Definition

```yaml
# code-job.yaml
name: "User Service Implementation"
type: "code_development"

inputs:
  requirements: |
    Implement a user service with the following features:
    - User registration with email verification
    - Login with JWT authentication
    - Password reset functionality
    - User profile management
    
  language: "python"
  framework: "fastapi"
  
  constraints:
    - "Use PostgreSQL for database"
    - "Follow PEP 8 style guide"
    - "Include unit tests"
    - "Add API documentation"

output_config:
  structure:
    - "src/models/"
    - "src/routes/"
    - "src/services/"
    - "tests/"
  
  include_tests: true
  test_coverage_target: 80
  include_docs: true

iteration_config:
  max_iterations: 5
  include_code_review: true
  auto_fix_issues: true
```

### Deployment Automation

```yaml
# In job definition
deployment:
  enabled: true
  
  build:
    command: "pip install -r requirements.txt"
    test_command: "pytest tests/"
    
  deploy:
    type: "docker"
    dockerfile: "auto_generate"
    registry: "ghcr.io/myorg"
    
  post_deploy:
    - "run_smoke_tests"
    - "notify_team"
```

---

## Monitoring & Troubleshooting

### Desktop Dashboard

Launch the ARGUS desktop application for visual monitoring:

```bash
argus ui
```

Features:
- Real-time network topology
- Job progress visualization
- Node resource monitoring
- Model performance metrics

### CLI Monitoring

```bash
# Overall status
argus status

# Network health
argus network status

# Resource usage
argus node resources

# Job queue
argus job queue
```

### Logs

```bash
# View node logs
argus logs

# Follow logs
argus logs --follow

# Filter by level
argus logs --level error

# Job-specific logs
argus job logs job-uuid-001
```

### Common Issues & Solutions

#### Node won't start

```bash
# Check if port is in use
argus diagnose port

# Verify configuration
argus config validate

# Start with verbose logging
argus node start --verbose
```

#### Can't connect to network

```bash
# Check network connectivity
argus network diagnose

# Test bootstrap connection
argus network ping bootstrap.argus-project.io

# Check firewall
argus diagnose firewall
```

#### Model not responding

```bash
# Test model directly
argus model test llama-3-8b --prompt "Hello"

# Check model status
argus model status

# Restart model runtime
argus model restart ollama
```

#### Job stuck or failed

```bash
# Check job status
argus job status job-uuid-001

# View detailed logs
argus job logs job-uuid-001 --verbose

# Retry failed job
argus job retry job-uuid-001

# Cancel stuck job
argus job cancel job-uuid-001 --force
```

### Getting Help

```bash
# Built-in help
argus --help
argus <command> --help

# Diagnostics report
argus diagnose --full --output report.txt

# Community support
# - Discord: https://discord.gg/argus
# - GitHub: https://github.com/argus-project/argus/issues
```

---

## Tips & Best Practices

### For Document Generation

1. **Be specific** - Detailed prompts produce better results
2. **Provide context** - Include relevant background documents
3. **Set quality thresholds** - Higher thresholds = more iterations
4. **Use templates** - Start with proven structures

### For Code Development

1. **Start small** - Generate modules, not entire applications
2. **Review generated code** - AI output should be reviewed
3. **Include tests** - Always generate tests alongside code
4. **Use constraints** - Specify frameworks, patterns, standards

### For Performance

1. **Use local models** - Faster and cheaper for routine tasks
2. **Reserve cloud APIs** - Use for complex reasoning tasks
3. **Set resource limits** - Prevent system overload
4. **Distribute load** - Use multiple nodes for large jobs

### For Security

1. **Protect API keys** - Use environment variables
2. **Enable encryption** - Encrypt sensitive data at rest
3. **Review outputs** - Check for leaked sensitive information
4. **Update regularly** - Keep ARGUS and models updated

---

## Keyboard Shortcuts (Desktop App)

| Shortcut | Action |
|----------|--------|
| `Ctrl+N` | New job |
| `Ctrl+O` | Open job file |
| `Ctrl+S` | Save configuration |
| `Ctrl+,` | Settings |
| `Ctrl+L` | View logs |
| `Ctrl+D` | Dashboard |
| `F5` | Refresh |
| `Esc` | Cancel/Close |

---

## Next Steps

- Join the [ARGUS Discord](https://discord.gg/argus) community
- Read the [API Documentation](/docs/api/api-specification.md)
- Explore [Example Jobs](https://github.com/argus-project/examples)
- Contribute on [GitHub](https://github.com/argus-project/argus)
