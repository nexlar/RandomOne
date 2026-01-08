# AEGIS API Specification

## Document Information

| Field | Value |
|-------|-------|
| Document Version | 1.0.0 |
| Last Updated | 2026-01-08 |
| API Version | v1 |
| Status | Draft |

---

## Table of Contents

1. [Overview](#1-overview)
2. [Authentication](#2-authentication)
3. [Common Patterns](#3-common-patterns)
4. [Node API](#4-node-api)
5. [Job API](#5-job-api)
6. [Agent API](#6-agent-api)
7. [Network API](#7-network-api)
8. [Model API](#8-model-api)
9. [WebSocket API](#9-websocket-api)
10. [gRPC API](#10-grpc-api)
11. [Error Handling](#11-error-handling)
12. [Rate Limiting](#12-rate-limiting)

---

## 1. Overview

### 1.1 API Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        AEGIS API Architecture                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  External Clients                                                   │
│  ┌───────┐  ┌───────┐  ┌───────┐  ┌───────┐                        │
│  │  CLI  │  │ Web UI│  │ gRPC  │  │Custom │                        │
│  │       │  │       │  │Client │  │ Apps  │                        │
│  └───┬───┘  └───┬───┘  └───┬───┘  └───┬───┘                        │
│      │          │          │          │                             │
│      └──────────┴──────────┴──────────┘                             │
│                     │                                               │
│  ┌──────────────────▼──────────────────┐                           │
│  │            API Gateway              │                           │
│  │  ┌────────────────────────────────┐ │                           │
│  │  │  Authentication │ Rate Limit   │ │                           │
│  │  └────────────────────────────────┘ │                           │
│  └──────────────────┬──────────────────┘                           │
│                     │                                               │
│      ┌──────────────┼──────────────┐                               │
│      │              │              │                                │
│  ┌───▼───┐     ┌────▼────┐    ┌───▼───┐                            │
│  │ REST  │     │WebSocket│    │ gRPC  │                            │
│  │  API  │     │   API   │    │  API  │                            │
│  └───────┘     └─────────┘    └───────┘                            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 1.2 Base URLs

| Environment | Base URL |
|-------------|----------|
| Local | `http://localhost:8080/api/v1` |
| Custom | `http://{host}:{port}/api/v1` |

### 1.3 API Versioning

The API uses URL path versioning:
- Current version: `v1`
- Format: `/api/v1/{resource}`
- Deprecated versions receive 6 months of support

---

## 2. Authentication

### 2.1 Authentication Methods

AEGIS supports multiple authentication methods:

```
┌─────────────────────────────────────────────────────────────────────┐
│                     Authentication Methods                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐     │
│  │  API Key        │  │  JWT Token      │  │  mTLS           │     │
│  │                 │  │                 │  │                 │     │
│  │  Simple, static │  │  Session-based  │  │  Certificate    │     │
│  │  For CLI/tools  │  │  For Web UI     │  │  For P2P/inter- │     │
│  │                 │  │                 │  │  node comms     │     │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘     │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 API Key Authentication

Include the API key in the `Authorization` header:

```http
GET /api/v1/jobs HTTP/1.1
Host: localhost:8080
Authorization: Bearer aegis_k_xxxxxxxxxxxxxxxxxxxx
```

### 2.3 JWT Authentication

**Obtain Token:**

```http
POST /api/v1/auth/token HTTP/1.1
Host: localhost:8080
Content-Type: application/json

{
  "username": "admin",
  "password": "secret"
}
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
```

**Use Token:**

```http
GET /api/v1/jobs HTTP/1.1
Host: localhost:8080
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2.4 Permission Scopes

| Scope | Description | Endpoints |
|-------|-------------|-----------|
| `read:jobs` | View jobs | GET /jobs/* |
| `write:jobs` | Create/modify jobs | POST/PUT/DELETE /jobs/* |
| `read:nodes` | View nodes | GET /nodes/* |
| `admin:nodes` | Manage nodes | POST/PUT/DELETE /nodes/* |
| `read:agents` | View agents | GET /agents/* |
| `admin:system` | System administration | /admin/* |

---

## 3. Common Patterns

### 3.1 Request Format

All requests use JSON:

```http
POST /api/v1/jobs HTTP/1.1
Host: localhost:8080
Content-Type: application/json
Authorization: Bearer <token>

{
  "field": "value"
}
```

### 3.2 Response Format

Standard response envelope:

```json
{
  "data": { },
  "meta": {
    "request_id": "req_abc123",
    "timestamp": "2026-01-08T12:00:00Z"
  }
}
```

Error response:

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Human readable message",
    "details": { }
  },
  "meta": {
    "request_id": "req_abc123",
    "timestamp": "2026-01-08T12:00:00Z"
  }
}
```

### 3.3 Pagination

List endpoints support cursor-based pagination:

```http
GET /api/v1/jobs?limit=20&cursor=eyJpZCI6MTAwfQ
```

Response includes pagination metadata:

```json
{
  "data": [...],
  "pagination": {
    "total": 150,
    "limit": 20,
    "has_more": true,
    "next_cursor": "eyJpZCI6MTIwfQ",
    "prev_cursor": "eyJpZCI6ODB9"
  }
}
```

### 3.4 Filtering

Use query parameters for filtering:

```http
GET /api/v1/jobs?status=running&priority=high&created_after=2026-01-01
```

### 3.5 Sorting

Use `sort` parameter with field and direction:

```http
GET /api/v1/jobs?sort=created_at:desc,priority:asc
```

### 3.6 Field Selection

Use `fields` parameter to select specific fields:

```http
GET /api/v1/jobs?fields=id,name,status,created_at
```

---

## 4. Node API

### 4.1 Node Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /nodes | List all nodes |
| GET | /nodes/{id} | Get node details |
| GET | /nodes/self | Get current node |
| PUT | /nodes/self | Update current node |
| POST | /nodes/self/restart | Restart node |
| GET | /nodes/{id}/health | Get node health |
| GET | /nodes/{id}/metrics | Get node metrics |

### 4.2 List Nodes

**Request:**

```http
GET /api/v1/nodes HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": [
    {
      "id": "node_abc123",
      "name": "my-workstation",
      "peer_id": "12D3KooWGzBsdY...",
      "status": "online",
      "address": "192.168.1.100:9090",
      "capabilities": {
        "available_memory_mb": 16384,
        "has_gpu": true,
        "gpu_vram_mb": 8192,
        "supported_models": ["llama2", "codellama", "mistral"]
      },
      "stats": {
        "active_jobs": 2,
        "completed_jobs": 127,
        "uptime_seconds": 86400
      },
      "created_at": "2026-01-01T00:00:00Z",
      "last_seen_at": "2026-01-08T12:00:00Z"
    }
  ],
  "pagination": {
    "total": 5,
    "limit": 20,
    "has_more": false
  }
}
```

### 4.3 Get Node Details

**Request:**

```http
GET /api/v1/nodes/node_abc123 HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": {
    "id": "node_abc123",
    "name": "my-workstation",
    "peer_id": "12D3KooWGzBsdY...",
    "status": "online",
    "address": "192.168.1.100:9090",
    "public_key": "ed25519:abc123...",
    "capabilities": {
      "available_memory_mb": 16384,
      "cpu_cores": 8,
      "has_gpu": true,
      "gpu_model": "NVIDIA RTX 4090",
      "gpu_vram_mb": 24576,
      "supported_models": ["llama2", "codellama", "mistral"],
      "max_context_length": 4096
    },
    "config": {
      "max_concurrent_jobs": 3,
      "model_preferences": ["codellama", "llama2"],
      "auto_accept_jobs": true
    },
    "stats": {
      "active_jobs": 2,
      "queued_jobs": 5,
      "completed_jobs": 127,
      "failed_jobs": 3,
      "total_tokens_processed": 1500000,
      "uptime_seconds": 86400,
      "cpu_usage_percent": 45.5,
      "memory_usage_percent": 62.3,
      "gpu_usage_percent": 78.0
    },
    "network": {
      "connected_peers": 4,
      "bandwidth_in_kbps": 1250,
      "bandwidth_out_kbps": 890
    },
    "created_at": "2026-01-01T00:00:00Z",
    "last_seen_at": "2026-01-08T12:00:00Z"
  }
}
```

### 4.4 Get Node Health

**Request:**

```http
GET /api/v1/nodes/node_abc123/health HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": {
    "status": "healthy",
    "checks": {
      "storage": {
        "status": "healthy",
        "message": "OK",
        "latency_ms": 2
      },
      "model_server": {
        "status": "healthy",
        "message": "Ollama responding",
        "latency_ms": 15
      },
      "network": {
        "status": "healthy",
        "message": "4 peers connected",
        "latency_ms": 5
      },
      "memory": {
        "status": "warning",
        "message": "Memory usage at 85%",
        "details": {
          "total_mb": 16384,
          "used_mb": 13926,
          "available_mb": 2458
        }
      }
    },
    "timestamp": "2026-01-08T12:00:00Z"
  }
}
```

---

## 5. Job API

### 5.1 Job Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /jobs | List jobs |
| POST | /jobs | Create job |
| GET | /jobs/{id} | Get job details |
| PUT | /jobs/{id} | Update job |
| DELETE | /jobs/{id} | Cancel job |
| GET | /jobs/{id}/status | Get job status |
| GET | /jobs/{id}/logs | Get job logs |
| GET | /jobs/{id}/result | Get job result |
| POST | /jobs/{id}/retry | Retry failed job |

### 5.2 Create Job

**Request:**

```http
POST /api/v1/jobs HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Generate API Documentation",
  "type": "document_generation",
  "priority": "normal",
  "config": {
    "template": "technical_documentation",
    "output_format": "markdown",
    "max_iterations": 3,
    "quality_threshold": 0.85
  },
  "input": {
    "topic": "REST API Design Best Practices",
    "sections": [
      "Introduction",
      "Authentication",
      "Endpoints",
      "Error Handling",
      "Best Practices"
    ],
    "style": "technical",
    "length": "comprehensive"
  },
  "requirements": {
    "min_memory_mb": 4096,
    "requires_gpu": false,
    "preferred_models": ["llama2-70b", "codellama"]
  },
  "metadata": {
    "project": "aegis-docs",
    "requestor": "dev-team"
  }
}
```

**Response:**

```json
{
  "data": {
    "id": "job_xyz789",
    "name": "Generate API Documentation",
    "type": "document_generation",
    "status": "pending",
    "priority": "normal",
    "config": {...},
    "input": {...},
    "requirements": {...},
    "metadata": {...},
    "created_at": "2026-01-08T12:00:00Z",
    "created_by": "user_123"
  }
}
```

### 5.3 Get Job Status

**Request:**

```http
GET /api/v1/jobs/job_xyz789/status HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": {
    "id": "job_xyz789",
    "status": "running",
    "progress": {
      "percent": 65,
      "current_phase": "generation",
      "phases": [
        {"name": "analysis", "status": "completed", "duration_ms": 5200},
        {"name": "planning", "status": "completed", "duration_ms": 3100},
        {"name": "generation", "status": "in_progress", "started_at": "2026-01-08T12:01:00Z"},
        {"name": "review", "status": "pending"},
        {"name": "finalization", "status": "pending"}
      ]
    },
    "agents": [
      {"id": "agent_001", "type": "analyst", "status": "idle"},
      {"id": "agent_002", "type": "executor", "status": "working", "current_task": "section_3"}
    ],
    "metrics": {
      "tokens_processed": 15000,
      "iterations_completed": 1,
      "quality_score": 0.78
    },
    "started_at": "2026-01-08T12:00:30Z",
    "estimated_completion": "2026-01-08T12:05:00Z"
  }
}
```

### 5.4 Get Job Result

**Request:**

```http
GET /api/v1/jobs/job_xyz789/result HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": {
    "id": "job_xyz789",
    "status": "completed",
    "output": {
      "format": "markdown",
      "content": "# REST API Design Best Practices\n\n## Introduction\n...",
      "sections": [
        {"title": "Introduction", "word_count": 250},
        {"title": "Authentication", "word_count": 480},
        {"title": "Endpoints", "word_count": 620},
        {"title": "Error Handling", "word_count": 390},
        {"title": "Best Practices", "word_count": 550}
      ],
      "total_word_count": 2290
    },
    "quality": {
      "overall_score": 0.92,
      "coherence": 0.95,
      "completeness": 0.90,
      "accuracy": 0.91
    },
    "artifacts": [
      {
        "name": "api_documentation.md",
        "type": "markdown",
        "size_bytes": 15240,
        "url": "/api/v1/jobs/job_xyz789/artifacts/api_documentation.md"
      }
    ],
    "metrics": {
      "total_duration_ms": 285000,
      "tokens_processed": 45000,
      "iterations": 2,
      "model_used": "llama2-70b"
    },
    "completed_at": "2026-01-08T12:04:45Z"
  }
}
```

### 5.5 Job Types

| Type | Description | Input Schema |
|------|-------------|--------------|
| `document_generation` | Generate documents | Topic, sections, format |
| `code_generation` | Generate code | Requirements, language, tests |
| `code_review` | Review existing code | Code, criteria |
| `analysis` | Analyze content | Content, analysis_type |
| `translation` | Translate content | Content, source_lang, target_lang |
| `summarization` | Summarize content | Content, max_length |
| `custom` | Custom workflow | Workflow definition |

---

## 6. Agent API

### 6.1 Agent Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /agents | List active agents |
| GET | /agents/{id} | Get agent details |
| GET | /agents/{id}/logs | Get agent logs |
| POST | /agents/{id}/interrupt | Interrupt agent |

### 6.2 List Agents

**Request:**

```http
GET /api/v1/agents HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": [
    {
      "id": "agent_001",
      "type": "analyst",
      "status": "working",
      "job_id": "job_xyz789",
      "node_id": "node_abc123",
      "current_task": {
        "id": "task_101",
        "name": "Analyze requirements",
        "started_at": "2026-01-08T12:00:00Z"
      },
      "stats": {
        "tasks_completed": 5,
        "tokens_processed": 8000,
        "active_duration_ms": 120000
      },
      "created_at": "2026-01-08T11:55:00Z"
    },
    {
      "id": "agent_002",
      "type": "executor",
      "status": "idle",
      "job_id": "job_xyz789",
      "node_id": "node_abc123",
      "current_task": null,
      "stats": {
        "tasks_completed": 3,
        "tokens_processed": 12000,
        "active_duration_ms": 95000
      },
      "created_at": "2026-01-08T11:55:00Z"
    }
  ]
}
```

### 6.3 Agent Types

```
┌─────────────────────────────────────────────────────────────────────┐
│                          Agent Types                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Type         │ Role              │ Capabilities                    │
│  ─────────────┼───────────────────┼───────────────────────────────  │
│  analyst      │ Analyze input     │ Understanding, decomposition    │
│  planner      │ Create plans      │ Task breakdown, sequencing      │
│  executor     │ Execute tasks     │ Generation, implementation      │
│  reviewer     │ Review output     │ Quality assessment, feedback    │
│  coordinator  │ Orchestrate       │ Agent management, routing       │
│  synthesizer  │ Aggregate         │ Combining results               │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 7. Network API

### 7.1 Network Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /network | Get network overview |
| GET | /network/peers | List connected peers |
| GET | /network/peers/{id} | Get peer details |
| POST | /network/peers | Connect to peer |
| DELETE | /network/peers/{id} | Disconnect peer |
| GET | /network/topology | Get network topology |
| GET | /network/stats | Get network statistics |

### 7.2 Get Network Overview

**Request:**

```http
GET /api/v1/network HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": {
    "self": {
      "peer_id": "12D3KooWGzBsdY...",
      "addresses": [
        "/ip4/192.168.1.100/tcp/9090",
        "/ip4/192.168.1.100/udp/9090/quic-v1"
      ]
    },
    "status": "connected",
    "peers": {
      "total": 5,
      "connected": 4,
      "known": 12
    },
    "dht": {
      "mode": "server",
      "routing_table_size": 45
    },
    "bandwidth": {
      "rate_in_kbps": 1250,
      "rate_out_kbps": 890,
      "total_in_mb": 1520,
      "total_out_mb": 980
    },
    "protocols": [
      "/aegis/sync/1.0.0",
      "/aegis/jobs/1.0.0",
      "/aegis/agents/1.0.0"
    ]
  }
}
```

### 7.3 List Peers

**Request:**

```http
GET /api/v1/network/peers HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": [
    {
      "peer_id": "12D3KooWHBG...",
      "node_id": "node_def456",
      "node_name": "server-1",
      "addresses": [
        "/ip4/192.168.1.101/tcp/9090"
      ],
      "connection": {
        "status": "connected",
        "direction": "inbound",
        "established_at": "2026-01-08T10:00:00Z",
        "latency_ms": 15
      },
      "capabilities": {
        "has_gpu": true,
        "supported_models": ["llama2", "codellama"]
      },
      "stats": {
        "messages_sent": 1250,
        "messages_received": 1180,
        "bytes_sent": 52428800,
        "bytes_received": 48318464
      }
    }
  ]
}
```

### 7.4 Connect to Peer

**Request:**

```http
POST /api/v1/network/peers HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "address": "/ip4/10.0.0.50/tcp/9090/p2p/12D3KooWXYZ..."
}
```

**Response:**

```json
{
  "data": {
    "peer_id": "12D3KooWXYZ...",
    "status": "connecting",
    "message": "Connection initiated"
  }
}
```

### 7.5 Get Network Topology

**Request:**

```http
GET /api/v1/network/topology HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": {
    "nodes": [
      {"id": "node_abc123", "peer_id": "12D3KooWGzBsdY...", "type": "full"},
      {"id": "node_def456", "peer_id": "12D3KooWHBG...", "type": "full"},
      {"id": "node_ghi789", "peer_id": "12D3KooWJKL...", "type": "light"}
    ],
    "edges": [
      {"from": "node_abc123", "to": "node_def456", "latency_ms": 15},
      {"from": "node_abc123", "to": "node_ghi789", "latency_ms": 25},
      {"from": "node_def456", "to": "node_ghi789", "latency_ms": 20}
    ],
    "clusters": [
      {"id": "lan_192.168.1.0", "nodes": ["node_abc123", "node_def456"]}
    ]
  }
}
```

---

## 8. Model API

### 8.1 Model Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /models | List available models |
| GET | /models/{id} | Get model details |
| POST | /models/{id}/load | Load model |
| POST | /models/{id}/unload | Unload model |
| POST | /models/{id}/generate | Generate completion |
| GET | /models/providers | List model providers |

### 8.2 List Models

**Request:**

```http
GET /api/v1/models HTTP/1.1
Authorization: Bearer <token>
```

**Response:**

```json
{
  "data": [
    {
      "id": "llama2-7b",
      "name": "Llama 2 7B",
      "provider": "ollama",
      "status": "loaded",
      "capabilities": {
        "chat": true,
        "completion": true,
        "embedding": false,
        "code": true,
        "max_context_length": 4096
      },
      "requirements": {
        "memory_mb": 4096,
        "requires_gpu": false
      },
      "performance": {
        "tokens_per_second": 25,
        "time_to_first_token_ms": 150
      }
    },
    {
      "id": "codellama-34b",
      "name": "Code Llama 34B",
      "provider": "ollama",
      "status": "available",
      "capabilities": {
        "chat": true,
        "completion": true,
        "embedding": false,
        "code": true,
        "max_context_length": 16384
      },
      "requirements": {
        "memory_mb": 20480,
        "requires_gpu": true,
        "min_vram_mb": 24576
      }
    },
    {
      "id": "gpt-4",
      "name": "GPT-4",
      "provider": "openai",
      "status": "available",
      "capabilities": {
        "chat": true,
        "completion": true,
        "embedding": false,
        "code": true,
        "max_context_length": 128000
      },
      "requirements": {
        "api_key": true
      }
    }
  ]
}
```

### 8.3 Generate Completion

**Request:**

```http
POST /api/v1/models/llama2-7b/generate HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "prompt": "Write a function that calculates fibonacci numbers:",
  "options": {
    "temperature": 0.7,
    "max_tokens": 500,
    "top_p": 0.9,
    "stop": ["\n\n"]
  },
  "stream": false
}
```

**Response:**

```json
{
  "data": {
    "id": "gen_abc123",
    "model": "llama2-7b",
    "output": "```python\ndef fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)\n```",
    "usage": {
      "prompt_tokens": 12,
      "completion_tokens": 45,
      "total_tokens": 57
    },
    "timing": {
      "total_ms": 1850,
      "time_to_first_token_ms": 120,
      "tokens_per_second": 24.3
    },
    "finish_reason": "stop"
  }
}
```

### 8.4 Streaming Generation

**Request:**

```http
POST /api/v1/models/llama2-7b/generate HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json
Accept: text/event-stream

{
  "prompt": "Explain quantum computing:",
  "stream": true
}
```

**Response (Server-Sent Events):**

```
event: token
data: {"token": "Quantum", "index": 0}

event: token
data: {"token": " computing", "index": 1}

event: token
data: {"token": " is", "index": 2}

...

event: done
data: {"finish_reason": "stop", "usage": {"total_tokens": 150}}
```

---

## 9. WebSocket API

### 9.1 Connection

Connect to the WebSocket endpoint:

```
ws://localhost:8080/api/v1/ws
```

**Authentication:**

```json
{
  "type": "auth",
  "token": "Bearer <token>"
}
```

### 9.2 Message Format

All WebSocket messages use JSON:

```json
{
  "type": "message_type",
  "id": "msg_123",
  "payload": { }
}
```

### 9.3 Subscription Messages

**Subscribe to Job Updates:**

```json
{
  "type": "subscribe",
  "id": "sub_001",
  "payload": {
    "channel": "job",
    "job_id": "job_xyz789"
  }
}
```

**Subscribe to Network Events:**

```json
{
  "type": "subscribe",
  "id": "sub_002",
  "payload": {
    "channel": "network"
  }
}
```

**Subscribe to All Jobs:**

```json
{
  "type": "subscribe",
  "id": "sub_003",
  "payload": {
    "channel": "jobs",
    "filter": {
      "status": ["running", "pending"]
    }
  }
}
```

### 9.4 Event Messages

**Job Status Update:**

```json
{
  "type": "event",
  "channel": "job",
  "event": "status_changed",
  "payload": {
    "job_id": "job_xyz789",
    "old_status": "pending",
    "new_status": "running",
    "timestamp": "2026-01-08T12:00:00Z"
  }
}
```

**Job Progress Update:**

```json
{
  "type": "event",
  "channel": "job",
  "event": "progress",
  "payload": {
    "job_id": "job_xyz789",
    "progress": 65,
    "phase": "generation",
    "message": "Generating section 3 of 5",
    "timestamp": "2026-01-08T12:01:30Z"
  }
}
```

**Peer Connected:**

```json
{
  "type": "event",
  "channel": "network",
  "event": "peer_connected",
  "payload": {
    "peer_id": "12D3KooWXYZ...",
    "node_id": "node_new123",
    "node_name": "new-node",
    "timestamp": "2026-01-08T12:00:00Z"
  }
}
```

**Agent Activity:**

```json
{
  "type": "event",
  "channel": "job",
  "event": "agent_activity",
  "payload": {
    "job_id": "job_xyz789",
    "agent_id": "agent_001",
    "agent_type": "executor",
    "activity": "started_task",
    "task": {
      "id": "task_102",
      "name": "Generate section 3"
    },
    "timestamp": "2026-01-08T12:01:45Z"
  }
}
```

### 9.5 Command Messages

**Ping/Pong:**

```json
// Client sends
{"type": "ping", "id": "ping_001"}

// Server responds
{"type": "pong", "id": "ping_001", "timestamp": "2026-01-08T12:00:00Z"}
```

**Unsubscribe:**

```json
{
  "type": "unsubscribe",
  "id": "unsub_001",
  "payload": {
    "subscription_id": "sub_001"
  }
}
```

---

## 10. gRPC API

### 10.1 Service Definitions

```protobuf
syntax = "proto3";

package aegis.v1;

// Node Service
service NodeService {
  rpc GetNode(GetNodeRequest) returns (Node);
  rpc ListNodes(ListNodesRequest) returns (ListNodesResponse);
  rpc GetNodeHealth(GetNodeHealthRequest) returns (NodeHealth);
  rpc StreamNodeMetrics(StreamMetricsRequest) returns (stream NodeMetrics);
}

// Job Service
service JobService {
  rpc CreateJob(CreateJobRequest) returns (Job);
  rpc GetJob(GetJobRequest) returns (Job);
  rpc ListJobs(ListJobsRequest) returns (ListJobsResponse);
  rpc CancelJob(CancelJobRequest) returns (Job);
  rpc GetJobResult(GetJobResultRequest) returns (JobResult);
  rpc StreamJobStatus(StreamJobStatusRequest) returns (stream JobStatus);
}

// Agent Service
service AgentService {
  rpc ListAgents(ListAgentsRequest) returns (ListAgentsResponse);
  rpc GetAgent(GetAgentRequest) returns (Agent);
  rpc StreamAgentLogs(StreamAgentLogsRequest) returns (stream AgentLog);
}

// Network Service
service NetworkService {
  rpc GetNetworkInfo(GetNetworkInfoRequest) returns (NetworkInfo);
  rpc ListPeers(ListPeersRequest) returns (ListPeersResponse);
  rpc ConnectPeer(ConnectPeerRequest) returns (ConnectPeerResponse);
  rpc DisconnectPeer(DisconnectPeerRequest) returns (DisconnectPeerResponse);
}

// Model Service
service ModelService {
  rpc ListModels(ListModelsRequest) returns (ListModelsResponse);
  rpc GetModel(GetModelRequest) returns (Model);
  rpc Generate(GenerateRequest) returns (GenerateResponse);
  rpc StreamGenerate(GenerateRequest) returns (stream GenerateChunk);
}
```

### 10.2 Message Types

```protobuf
message Job {
  string id = 1;
  string name = 2;
  JobType type = 3;
  JobStatus status = 4;
  Priority priority = 5;
  JobConfig config = 6;
  google.protobuf.Struct input = 7;
  JobRequirements requirements = 8;
  map<string, string> metadata = 9;
  google.protobuf.Timestamp created_at = 10;
  string created_by = 11;
}

enum JobType {
  JOB_TYPE_UNSPECIFIED = 0;
  JOB_TYPE_DOCUMENT_GENERATION = 1;
  JOB_TYPE_CODE_GENERATION = 2;
  JOB_TYPE_CODE_REVIEW = 3;
  JOB_TYPE_ANALYSIS = 4;
  JOB_TYPE_TRANSLATION = 5;
  JOB_TYPE_SUMMARIZATION = 6;
  JOB_TYPE_CUSTOM = 7;
}

enum JobStatus {
  JOB_STATUS_UNSPECIFIED = 0;
  JOB_STATUS_PENDING = 1;
  JOB_STATUS_QUEUED = 2;
  JOB_STATUS_RUNNING = 3;
  JOB_STATUS_COMPLETED = 4;
  JOB_STATUS_FAILED = 5;
  JOB_STATUS_CANCELLED = 6;
}

message CreateJobRequest {
  string name = 1;
  JobType type = 2;
  Priority priority = 3;
  JobConfig config = 4;
  google.protobuf.Struct input = 5;
  JobRequirements requirements = 6;
  map<string, string> metadata = 7;
}
```

### 10.3 gRPC Client Example

```rust
use aegis_proto::v1::{job_service_client::JobServiceClient, CreateJobRequest, JobType, Priority};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut client = JobServiceClient::connect("http://localhost:9090").await?;
    
    let request = tonic::Request::new(CreateJobRequest {
        name: "Generate Documentation".to_string(),
        r#type: JobType::DocumentGeneration as i32,
        priority: Priority::Normal as i32,
        config: Some(JobConfig { ... }),
        input: Some(prost_types::Struct { ... }),
        requirements: Some(JobRequirements { ... }),
        metadata: HashMap::new(),
    });
    
    let response = client.create_job(request).await?;
    println!("Created job: {:?}", response.into_inner());
    
    Ok(())
}
```

---

## 11. Error Handling

### 11.1 Error Response Format

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "specific_field",
      "reason": "Additional context"
    },
    "request_id": "req_abc123"
  }
}
```

### 11.2 Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `INVALID_REQUEST` | 400 | Malformed request |
| `VALIDATION_ERROR` | 400 | Input validation failed |
| `UNAUTHORIZED` | 401 | Authentication required |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `SERVICE_UNAVAILABLE` | 503 | Service temporarily unavailable |

### 11.3 Validation Errors

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "errors": [
        {
          "field": "name",
          "code": "required",
          "message": "Name is required"
        },
        {
          "field": "priority",
          "code": "invalid_enum",
          "message": "Priority must be one of: low, normal, high, critical"
        }
      ]
    }
  }
}
```

### 11.4 Error Handling Best Practices

```
┌─────────────────────────────────────────────────────────────────────┐
│                   Error Handling Guidelines                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  1. Always check HTTP status code first                             │
│  2. Parse error response for detailed information                   │
│  3. Use request_id for support inquiries                            │
│  4. Implement exponential backoff for retries                       │
│  5. Don't retry 4xx errors (except 429)                             │
│  6. Retry 5xx errors with backoff                                   │
│                                                                     │
│  Retry Strategy:                                                    │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │  Attempt 1: Immediate                                       │    │
│  │  Attempt 2: Wait 1 second                                   │    │
│  │  Attempt 3: Wait 2 seconds                                  │    │
│  │  Attempt 4: Wait 4 seconds                                  │    │
│  │  Attempt 5: Wait 8 seconds                                  │    │
│  │  Give up after 5 attempts                                   │    │
│  └────────────────────────────────────────────────────────────┘    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 12. Rate Limiting

### 12.1 Rate Limit Headers

All responses include rate limit headers:

```http
HTTP/1.1 200 OK
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 950
X-RateLimit-Reset: 1704715200
X-RateLimit-Window: 3600
```

### 12.2 Rate Limits

| Endpoint Category | Limit | Window |
|-------------------|-------|--------|
| Read operations | 1000/hour | 1 hour |
| Write operations | 100/hour | 1 hour |
| Model generation | 50/hour | 1 hour |
| WebSocket connections | 10 concurrent | - |

### 12.3 Rate Limited Response

```http
HTTP/1.1 429 Too Many Requests
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1704715200
Retry-After: 1800

{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Rate limit exceeded. Please retry after 30 minutes.",
    "details": {
      "limit": 100,
      "window": "1 hour",
      "retry_after": 1800
    }
  }
}
```

---

## Appendix A: SDK Examples

### Python SDK

```python
from aegis import AegisClient

# Initialize client
client = AegisClient(
    base_url="http://localhost:8080",
    api_key="aegis_k_xxx"
)

# Create a job
job = client.jobs.create(
    name="Generate Report",
    type="document_generation",
    input={
        "topic": "Quarterly Sales Report",
        "format": "markdown"
    }
)

# Wait for completion
result = client.jobs.wait(job.id, timeout=300)
print(result.output.content)

# Stream job progress
for event in client.jobs.stream(job.id):
    print(f"Progress: {event.progress}%")
```

### JavaScript/TypeScript SDK

```typescript
import { AegisClient } from '@aegis/sdk';

const client = new AegisClient({
  baseUrl: 'http://localhost:8080',
  apiKey: 'aegis_k_xxx'
});

// Create and monitor job
const job = await client.jobs.create({
  name: 'Generate Report',
  type: 'document_generation',
  input: {
    topic: 'Quarterly Sales Report',
    format: 'markdown'
  }
});

// Subscribe to updates
client.jobs.subscribe(job.id, (event) => {
  console.log(`Status: ${event.status}, Progress: ${event.progress}%`);
});

// Get result
const result = await client.jobs.getResult(job.id);
console.log(result.output.content);
```

### Rust SDK

```rust
use aegis_sdk::{AegisClient, JobType, CreateJobRequest};

#[tokio::main]
async fn main() -> Result<(), aegis_sdk::Error> {
    let client = AegisClient::new("http://localhost:8080")
        .with_api_key("aegis_k_xxx")
        .build()?;
    
    // Create job
    let job = client.jobs().create(CreateJobRequest {
        name: "Generate Report".to_string(),
        job_type: JobType::DocumentGeneration,
        input: serde_json::json!({
            "topic": "Quarterly Sales Report",
            "format": "markdown"
        }),
        ..Default::default()
    }).await?;
    
    // Stream progress
    let mut stream = client.jobs().stream(&job.id).await?;
    while let Some(event) = stream.next().await {
        println!("Progress: {}%", event.progress);
    }
    
    // Get result
    let result = client.jobs().get_result(&job.id).await?;
    println!("{}", result.output.content);
    
    Ok(())
}
```

---

## Appendix B: OpenAPI Specification

The complete OpenAPI 3.0 specification is available at:
- JSON: `/api/v1/openapi.json`
- YAML: `/api/v1/openapi.yaml`
- Swagger UI: `/api/v1/docs`
- ReDoc: `/api/v1/redoc`

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-01-08 | AEGIS Team | Initial version |

---

*This document is part of the Project AEGIS documentation suite.*
