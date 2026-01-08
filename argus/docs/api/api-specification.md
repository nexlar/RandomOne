# ARGUS API Specification

## Overview

This document specifies the programmatic interfaces for the ARGUS Distributed AI Agent Network. ARGUS provides three primary interfaces:

1. **REST API** - HTTP-based API for job management and node control
2. **Command Line Interface (CLI)** - Terminal-based interface for all operations
3. **Python SDK** - Programmatic access for integration and automation

## API Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Applications                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │   REST API   │    │     CLI      │    │  Python SDK  │      │
│  │  (HTTP/WS)   │    │   (argus)    │    │  (argus-py)  │      │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘      │
│         │                   │                   │               │
│         └───────────────────┼───────────────────┘               │
│                             │                                    │
│                    ┌────────▼────────┐                          │
│                    │   Core Engine   │                          │
│                    │  (Rust + PyO3)  │                          │
│                    └─────────────────┘                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## REST API

### Base URL

```
http://localhost:8080/api/v1
```

### Authentication

All API requests require authentication via API key or JWT token.

```http
Authorization: Bearer <token>
```

Or:

```http
X-API-Key: <api-key>
```

### Response Format

All responses follow a standard JSON format:

```json
{
  "success": true,
  "data": { ... },
  "error": null,
  "metadata": {
    "timestamp": "2026-01-08T12:00:00Z",
    "request_id": "req-uuid-here"
  }
}
```

Error responses:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": { ... }
  },
  "metadata": {
    "timestamp": "2026-01-08T12:00:00Z",
    "request_id": "req-uuid-here"
  }
}
```

---

### Node Management

#### GET /nodes

List all nodes in the network.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by status: `online`, `offline`, `busy` |
| `mode` | string | Filter by mode: `worker`, `coordinator`, `hybrid`, `observer` |
| `capability` | string | Filter by capability tag |
| `limit` | integer | Maximum results (default: 100) |
| `offset` | integer | Pagination offset |

**Response:**
```json
{
  "success": true,
  "data": {
    "nodes": [
      {
        "id": "node-uuid-001",
        "name": "workstation-1",
        "mode": "hybrid",
        "status": "online",
        "capabilities": {
          "models": ["llama-3-70b", "gpt-4"],
          "agents": ["analyzer", "improver", "executor"],
          "resources": {
            "cpu_cores": 16,
            "memory_gb": 64,
            "gpu": "NVIDIA RTX 4090"
          }
        },
        "metrics": {
          "tasks_completed": 142,
          "avg_task_time_ms": 3500,
          "uptime_hours": 48.5
        },
        "last_seen": "2026-01-08T11:59:30Z"
      }
    ],
    "total": 1,
    "limit": 100,
    "offset": 0
  }
}
```

#### GET /nodes/{node_id}

Get details for a specific node.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "node-uuid-001",
    "name": "workstation-1",
    "mode": "hybrid",
    "status": "online",
    "description": "Main development workstation",
    "tags": ["gpu", "high-memory", "development"],
    "capabilities": {
      "models": [
        {
          "id": "llama-3-70b",
          "type": "local",
          "runtime": "ollama",
          "status": "loaded",
          "memory_usage_gb": 42
        }
      ],
      "agents": ["analyzer", "improver", "executor", "reviewer"],
      "max_concurrent_tasks": 4
    },
    "network": {
      "peer_id": "QmPeerId...",
      "addresses": ["/ip4/192.168.1.100/tcp/9000"],
      "connected_peers": 5
    },
    "resources": {
      "cpu": {
        "cores": 16,
        "usage_percent": 45.2
      },
      "memory": {
        "total_gb": 64,
        "available_gb": 18.5
      },
      "gpu": {
        "name": "NVIDIA RTX 4090",
        "memory_gb": 24,
        "usage_percent": 78.0
      }
    },
    "created_at": "2026-01-01T00:00:00Z",
    "last_seen": "2026-01-08T11:59:30Z"
  }
}
```

#### POST /nodes/{node_id}/configure

Update node configuration.

**Request Body:**
```json
{
  "name": "new-node-name",
  "mode": "worker",
  "tags": ["gpu", "production"],
  "resource_limits": {
    "max_cpu_percent": 80,
    "max_memory_percent": 75
  }
}
```

#### DELETE /nodes/{node_id}

Remove a node from the network (graceful shutdown).

---

### Job Management

#### POST /jobs

Create and submit a new job.

**Request Body:**
```json
{
  "name": "Technical Specification Document",
  "description": "Create a comprehensive technical specification for the new payment gateway",
  "type": "document_generation",
  "priority": "high",
  "workflow": "iterative_refinement",
  "inputs": {
    "problem_statement": "We need a technical specification document for integrating a new payment gateway...",
    "context_documents": [
      {
        "name": "existing_architecture.md",
        "content": "..."
      }
    ],
    "constraints": [
      "Must support PCI-DSS compliance",
      "Maximum latency of 200ms"
    ],
    "output_format": "markdown",
    "quality_threshold": 0.85
  },
  "model_requirements": {
    "reasoning": {
      "min_capability": "advanced",
      "preferred_models": ["gpt-4", "claude-3-opus"]
    },
    "writing": {
      "min_capability": "standard",
      "preferred_models": ["claude-3-sonnet", "gpt-4"]
    }
  },
  "iteration_config": {
    "max_iterations": 5,
    "convergence_threshold": 0.95,
    "review_criteria": [
      "technical_accuracy",
      "completeness",
      "clarity"
    ]
  },
  "scheduling": {
    "deadline": "2026-01-09T18:00:00Z",
    "node_preferences": ["gpu", "high-memory"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "job_id": "job-uuid-001",
    "status": "submitted",
    "created_at": "2026-01-08T12:00:00Z",
    "estimated_completion": "2026-01-08T14:30:00Z"
  }
}
```

#### GET /jobs

List all jobs.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter: `pending`, `running`, `completed`, `failed`, `cancelled` |
| `type` | string | Filter by job type |
| `priority` | string | Filter by priority |
| `created_after` | datetime | Filter by creation date |
| `created_before` | datetime | Filter by creation date |
| `limit` | integer | Maximum results |
| `offset` | integer | Pagination offset |

**Response:**
```json
{
  "success": true,
  "data": {
    "jobs": [
      {
        "id": "job-uuid-001",
        "name": "Technical Specification Document",
        "type": "document_generation",
        "status": "running",
        "progress": {
          "phase": "improvement",
          "iteration": 2,
          "percent_complete": 65
        },
        "created_at": "2026-01-08T12:00:00Z"
      }
    ],
    "total": 1
  }
}
```

#### GET /jobs/{job_id}

Get detailed job information.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "job-uuid-001",
    "name": "Technical Specification Document",
    "description": "Create a comprehensive technical specification...",
    "type": "document_generation",
    "status": "running",
    "priority": "high",
    "workflow": "iterative_refinement",
    "progress": {
      "phase": "improvement",
      "iteration": 2,
      "max_iterations": 5,
      "percent_complete": 65,
      "tasks_total": 12,
      "tasks_completed": 8,
      "tasks_running": 2,
      "tasks_pending": 2
    },
    "capability_matching": {
      "required_capabilities": ["reasoning:advanced", "writing:standard"],
      "matched_nodes": [
        {
          "node_id": "node-uuid-001",
          "capabilities_offered": ["reasoning:advanced", "writing:advanced"],
          "assigned_tasks": 5
        }
      ]
    },
    "iterations": [
      {
        "number": 1,
        "status": "completed",
        "quality_score": 0.72,
        "improvements_suggested": 8,
        "improvements_applied": 8,
        "duration_ms": 45000
      },
      {
        "number": 2,
        "status": "running",
        "quality_score": null,
        "started_at": "2026-01-08T12:45:00Z"
      }
    ],
    "metrics": {
      "total_tokens_used": 125000,
      "total_cost_usd": 2.45,
      "elapsed_time_ms": 2700000
    },
    "created_at": "2026-01-08T12:00:00Z",
    "updated_at": "2026-01-08T12:45:00Z"
  }
}
```

#### GET /jobs/{job_id}/tasks

List all tasks within a job.

**Response:**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "task-uuid-001",
        "job_id": "job-uuid-001",
        "type": "analyze",
        "agent": "AnalyzerAgent",
        "status": "completed",
        "assigned_node": "node-uuid-001",
        "model_used": "gpt-4",
        "started_at": "2026-01-08T12:01:00Z",
        "completed_at": "2026-01-08T12:02:30Z",
        "duration_ms": 90000
      },
      {
        "id": "task-uuid-002",
        "job_id": "job-uuid-001",
        "type": "improve",
        "agent": "ImproverAgent",
        "status": "running",
        "assigned_node": "node-uuid-001",
        "model_used": "claude-3-opus",
        "started_at": "2026-01-08T12:45:00Z"
      }
    ],
    "total": 12
  }
}
```

#### GET /jobs/{job_id}/output

Get the current output/artifacts of a job.

**Response:**
```json
{
  "success": true,
  "data": {
    "job_id": "job-uuid-001",
    "status": "running",
    "outputs": [
      {
        "type": "document",
        "name": "technical_specification.md",
        "format": "markdown",
        "version": 2,
        "content": "# Technical Specification\n\n## Overview\n...",
        "metadata": {
          "word_count": 4500,
          "sections": 12,
          "quality_score": 0.78
        },
        "created_at": "2026-01-08T12:40:00Z"
      }
    ],
    "intermediate_artifacts": [
      {
        "type": "analysis_report",
        "iteration": 1,
        "content": "..."
      }
    ]
  }
}
```

#### POST /jobs/{job_id}/cancel

Cancel a running job.

**Request Body:**
```json
{
  "reason": "No longer needed",
  "force": false
}
```

#### POST /jobs/{job_id}/retry

Retry a failed job.

**Request Body:**
```json
{
  "from_checkpoint": true,
  "override_config": {
    "max_iterations": 10
  }
}
```

---

### Model Management

#### GET /models

List available models across the network.

**Response:**
```json
{
  "success": true,
  "data": {
    "models": [
      {
        "id": "llama-3-70b",
        "name": "LLaMA 3 70B",
        "type": "local",
        "provider": "meta",
        "capabilities": ["reasoning", "coding", "analysis"],
        "availability": {
          "nodes": ["node-uuid-001", "node-uuid-002"],
          "total_instances": 2
        },
        "performance": {
          "avg_tokens_per_second": 45,
          "avg_latency_ms": 150
        }
      },
      {
        "id": "gpt-4",
        "name": "GPT-4",
        "type": "cloud",
        "provider": "openai",
        "capabilities": ["reasoning", "coding", "analysis", "writing"],
        "availability": {
          "api_status": "available",
          "rate_limit_remaining": 4500
        },
        "cost": {
          "input_per_1k_tokens": 0.03,
          "output_per_1k_tokens": 0.06
        }
      }
    ]
  }
}
```

#### POST /models/download

Download a model to specified nodes.

**Request Body:**
```json
{
  "model_id": "llama-3-70b",
  "source": "huggingface",
  "target_nodes": ["node-uuid-001"],
  "runtime": "ollama",
  "quantization": "q4_k_m"
}
```

#### DELETE /models/{model_id}/nodes/{node_id}

Remove a model from a specific node.

---

### Agent Management

#### GET /agents

List all available agent types.

**Response:**
```json
{
  "success": true,
  "data": {
    "agents": [
      {
        "type": "AnalyzerAgent",
        "purpose": "Deep analysis and understanding of problems",
        "capabilities": [
          "problem_decomposition",
          "context_extraction",
          "dependency_mapping",
          "risk_assessment"
        ],
        "required_models": ["reasoning_model"],
        "configuration_schema": {
          "depth": {
            "type": "string",
            "enum": ["shallow", "standard", "deep"],
            "default": "standard"
          }
        }
      }
    ]
  }
}
```

#### GET /agents/instances

List running agent instances.

**Response:**
```json
{
  "success": true,
  "data": {
    "instances": [
      {
        "id": "agent-inst-001",
        "type": "AnalyzerAgent",
        "node_id": "node-uuid-001",
        "status": "busy",
        "current_task": "task-uuid-001",
        "tasks_completed": 45,
        "created_at": "2026-01-08T10:00:00Z"
      }
    ]
  }
}
```

---

### Network Operations

#### GET /network/status

Get overall network status.

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "nodes": {
      "total": 5,
      "online": 4,
      "offline": 1
    },
    "jobs": {
      "running": 3,
      "pending": 2,
      "completed_today": 15
    },
    "capacity": {
      "total_models": 8,
      "total_agents": 20,
      "utilization_percent": 45.2
    },
    "performance": {
      "avg_task_latency_ms": 3200,
      "tasks_per_minute": 12.5
    }
  }
}
```

#### GET /network/peers

List all connected peers.

**Response:**
```json
{
  "success": true,
  "data": {
    "peers": [
      {
        "peer_id": "QmPeerId...",
        "node_id": "node-uuid-001",
        "addresses": ["/ip4/192.168.1.100/tcp/9000"],
        "connection_status": "connected",
        "latency_ms": 15,
        "connected_since": "2026-01-08T08:00:00Z"
      }
    ]
  }
}
```

#### POST /network/discover

Trigger network discovery.

**Request Body:**
```json
{
  "method": "mdns",
  "timeout_seconds": 30
}
```

---

### WebSocket API

Real-time updates are available via WebSocket connection.

**Connection URL:**
```
ws://localhost:8080/api/v1/ws
```

**Authentication:**
Send authentication message after connection:
```json
{
  "type": "auth",
  "token": "Bearer <token>"
}
```

**Subscription Message:**
```json
{
  "type": "subscribe",
  "channels": ["jobs", "nodes", "tasks"],
  "filters": {
    "job_id": "job-uuid-001"
  }
}
```

**Event Types:**

```json
// Job status update
{
  "type": "job.status",
  "data": {
    "job_id": "job-uuid-001",
    "status": "running",
    "progress": 65
  },
  "timestamp": "2026-01-08T12:45:00Z"
}

// Task completed
{
  "type": "task.completed",
  "data": {
    "task_id": "task-uuid-001",
    "job_id": "job-uuid-001",
    "result": "success"
  },
  "timestamp": "2026-01-08T12:45:00Z"
}

// Node status change
{
  "type": "node.status",
  "data": {
    "node_id": "node-uuid-001",
    "status": "offline"
  },
  "timestamp": "2026-01-08T12:45:00Z"
}

// Iteration complete
{
  "type": "job.iteration_complete",
  "data": {
    "job_id": "job-uuid-001",
    "iteration": 2,
    "quality_score": 0.82
  },
  "timestamp": "2026-01-08T12:45:00Z"
}
```

---

## Command Line Interface (CLI)

### Installation

```bash
# Via package manager
brew install argus-cli        # macOS
apt install argus-cli         # Debian/Ubuntu
choco install argus-cli       # Windows

# Via cargo
cargo install argus-cli
```

### Global Options

| Option | Description |
|--------|-------------|
| `--config, -c` | Path to configuration file |
| `--profile, -p` | Configuration profile to use |
| `--format, -f` | Output format: `table`, `json`, `yaml` |
| `--verbose, -v` | Increase verbosity |
| `--quiet, -q` | Suppress non-error output |
| `--help, -h` | Show help |
| `--version, -V` | Show version |

### Node Commands

```bash
# Start node
argus node start [--mode worker|coordinator|hybrid] [--name <name>]

# Stop node
argus node stop [--graceful] [--timeout <seconds>]

# Show node status
argus node status

# Configure node
argus node config set <key> <value>
argus node config get <key>
argus node config list

# List network nodes
argus node list [--status online|offline] [--mode worker|coordinator]

# Join network
argus node join <peer-address>
argus node join --bootstrap <bootstrap-server>

# Leave network
argus node leave [--graceful]
```

### Job Commands

```bash
# Submit job from file
argus job submit <job-definition.yaml>

# Submit job interactively
argus job create --type document_generation --name "My Document"

# List jobs
argus job list [--status running|completed|failed] [--limit 10]

# Show job details
argus job show <job-id>

# Watch job progress
argus job watch <job-id>

# Get job output
argus job output <job-id> [--format markdown|json] [--output <file>]

# Cancel job
argus job cancel <job-id> [--force]

# Retry failed job
argus job retry <job-id> [--from-checkpoint]

# View job logs
argus job logs <job-id> [--follow] [--tail 100]
```

### Model Commands

```bash
# List available models
argus model list [--type local|cloud] [--capability reasoning|coding]

# Download model
argus model download <model-id> [--runtime ollama|llamacpp] [--quantization q4_k_m]

# Remove model
argus model remove <model-id>

# Show model info
argus model info <model-id>

# Test model
argus model test <model-id> --prompt "Test prompt"

# Configure cloud API
argus model config openai --api-key <key>
argus model config anthropic --api-key <key>
```

### Agent Commands

```bash
# List agent types
argus agent list

# Show agent details
argus agent info <agent-type>

# List running instances
argus agent instances [--node <node-id>]

# Create custom agent
argus agent create --from-template analyzer --name CustomAnalyzer

# Configure agent
argus agent config <agent-type> set <key> <value>
```

### Network Commands

```bash
# Show network status
argus network status

# List peers
argus network peers

# Discover nodes
argus network discover [--method mdns|dht] [--timeout 30]

# Test connectivity
argus network ping <peer-id>

# Show network topology
argus network topology [--format dot|json]
```

### Workflow Commands

```bash
# List workflow templates
argus workflow list

# Show workflow details
argus workflow show <workflow-name>

# Create custom workflow
argus workflow create <name> --from-template iterative_refinement

# Validate workflow
argus workflow validate <workflow-file.yaml>
```

### Example Usage

```bash
# Start a hybrid node
argus node start --mode hybrid --name "dev-workstation"

# Join an existing network
argus node join /ip4/192.168.1.100/tcp/9000/p2p/QmPeerId...

# Submit a document generation job
argus job submit document-job.yaml

# Watch job progress in real-time
argus job watch job-uuid-001

# Get the generated document
argus job output job-uuid-001 --output technical-spec.md

# Check network health
argus network status
```

---

## Python SDK

### Installation

```bash
pip install argus-sdk
```

### Quick Start

```python
from argus import ArgusClient, Job, JobType

# Connect to local node
client = ArgusClient()

# Or connect to remote node
client = ArgusClient(host="192.168.1.100", port=8080)

# Authenticate
client.authenticate(api_key="your-api-key")

# Create and submit a job
job = Job(
    name="Technical Specification",
    type=JobType.DOCUMENT_GENERATION,
    inputs={
        "problem_statement": "Create a technical spec for...",
        "output_format": "markdown"
    }
)

result = client.jobs.submit(job)
print(f"Job submitted: {result.job_id}")

# Wait for completion
output = client.jobs.wait(result.job_id, timeout=3600)
print(output.content)
```

### Client API

```python
from argus import ArgusClient

client = ArgusClient(
    host="localhost",
    port=8080,
    api_key="your-api-key",
    timeout=30
)

# Node operations
nodes = client.nodes.list(status="online")
node = client.nodes.get("node-uuid-001")
client.nodes.configure("node-uuid-001", mode="worker")

# Job operations
jobs = client.jobs.list(status="running")
job = client.jobs.get("job-uuid-001")
client.jobs.cancel("job-uuid-001")
output = client.jobs.output("job-uuid-001")

# Model operations
models = client.models.list()
client.models.download("llama-3-70b", nodes=["node-uuid-001"])

# Network operations
status = client.network.status()
peers = client.network.peers()
```

### Async Support

```python
import asyncio
from argus import AsyncArgusClient

async def main():
    async with AsyncArgusClient() as client:
        # Submit job
        result = await client.jobs.submit(job)
        
        # Stream progress updates
        async for update in client.jobs.stream(result.job_id):
            print(f"Progress: {update.progress}%")
            if update.status == "completed":
                break
        
        # Get output
        output = await client.jobs.output(result.job_id)
        return output

asyncio.run(main())
```

### Job Builder

```python
from argus import JobBuilder, Workflow

# Build job using fluent API
job = (
    JobBuilder()
    .name("Code Review Analysis")
    .type("code_analysis")
    .input("repository", "https://github.com/user/repo")
    .input("branch", "main")
    .workflow(Workflow.ITERATIVE_REFINEMENT)
    .max_iterations(5)
    .quality_threshold(0.9)
    .prefer_models(["gpt-4", "claude-3-opus"])
    .deadline("2026-01-09T18:00:00Z")
    .build()
)

result = client.jobs.submit(job)
```

### Event Callbacks

```python
from argus import ArgusClient, JobEvents

client = ArgusClient()

# Register callbacks
@client.on(JobEvents.PROGRESS)
def on_progress(event):
    print(f"Job {event.job_id}: {event.progress}%")

@client.on(JobEvents.ITERATION_COMPLETE)
def on_iteration(event):
    print(f"Iteration {event.iteration} complete, score: {event.quality_score}")

@client.on(JobEvents.COMPLETED)
def on_complete(event):
    print(f"Job completed: {event.job_id}")

# Submit and wait
job_id = client.jobs.submit(job).job_id
client.jobs.wait(job_id)
```

### Custom Agents

```python
from argus import Agent, AgentConfig

class CustomAnalyzerAgent(Agent):
    """Custom analyzer with domain-specific logic."""
    
    def __init__(self, config: AgentConfig):
        super().__init__(config)
        self.domain = config.get("domain", "general")
    
    async def analyze(self, context):
        # Custom analysis logic
        prompt = self.build_prompt(context)
        result = await self.model.generate(prompt)
        return self.parse_analysis(result)
    
    def build_prompt(self, context):
        return f"""
        Analyze the following in the context of {self.domain}:
        
        {context.problem_statement}
        
        Consider:
        - Domain-specific requirements
        - Best practices for {self.domain}
        - Potential risks
        """

# Register custom agent
client.agents.register(CustomAnalyzerAgent, name="DomainAnalyzer")
```

### Error Handling

```python
from argus import ArgusClient
from argus.exceptions import (
    ArgusConnectionError,
    ArgusAuthenticationError,
    JobNotFoundError,
    JobFailedError,
    NetworkError
)

try:
    client = ArgusClient()
    result = client.jobs.submit(job)
    output = client.jobs.wait(result.job_id)
    
except ArgusConnectionError as e:
    print(f"Failed to connect: {e}")
    
except ArgusAuthenticationError as e:
    print(f"Authentication failed: {e}")
    
except JobFailedError as e:
    print(f"Job failed: {e.reason}")
    print(f"Failed tasks: {e.failed_tasks}")
    
except NetworkError as e:
    print(f"Network error: {e}")
```

---

## Error Codes

| Code | Description |
|------|-------------|
| `AUTH_FAILED` | Authentication failed |
| `AUTH_EXPIRED` | Token expired |
| `FORBIDDEN` | Insufficient permissions |
| `NOT_FOUND` | Resource not found |
| `INVALID_REQUEST` | Malformed request |
| `VALIDATION_ERROR` | Request validation failed |
| `JOB_FAILED` | Job execution failed |
| `NODE_UNAVAILABLE` | Node is unavailable |
| `MODEL_UNAVAILABLE` | Model is unavailable |
| `CAPACITY_EXCEEDED` | System capacity exceeded |
| `TIMEOUT` | Operation timed out |
| `NETWORK_ERROR` | Network communication error |
| `INTERNAL_ERROR` | Internal server error |

---

## Rate Limiting

API requests are rate-limited per API key:

| Tier | Requests/minute | Concurrent jobs |
|------|----------------|-----------------|
| Free | 60 | 2 |
| Standard | 300 | 10 |
| Enterprise | Unlimited | Unlimited |

Rate limit headers:
```http
X-RateLimit-Limit: 300
X-RateLimit-Remaining: 295
X-RateLimit-Reset: 1704715200
```

---

## Versioning

The API follows semantic versioning. The current version is `v1`.

Breaking changes will be introduced in new major versions. The API version is included in the URL path.

Deprecation notices will be provided at least 6 months before removing deprecated endpoints.

---

## SDK Availability

| Language | Package | Status |
|----------|---------|--------|
| Python | `argus-sdk` | Available |
| Rust | `argus-rs` | Available |
| TypeScript | `@argus/sdk` | Planned |
| Go | `argus-go` | Planned |
