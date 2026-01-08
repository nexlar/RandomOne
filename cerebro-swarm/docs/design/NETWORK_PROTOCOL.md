# Network Protocol Specification
## Cerebro Swarm - Distributed AI Agent Network

**Version:** 1.0  
**Date:** January 2026  
**Status:** Draft

---

## Table of Contents
1. [Overview](#1-overview)
2. [Transport Layer](#2-transport-layer)
3. [Discovery Protocol](#3-discovery-protocol)
4. [Message Protocol](#4-message-protocol)
5. [State Synchronization](#5-state-synchronization)
6. [Security Protocol](#6-security-protocol)
7. [Error Handling](#7-error-handling)

---

## 1. Overview

### 1.1 Design Principles

1. **Decentralization**: No central server or coordinator required
2. **Resilience**: Network survives node failures gracefully
3. **Efficiency**: Minimal bandwidth overhead
4. **Security**: All communication encrypted and authenticated
5. **Simplicity**: Protocol is easy to implement and debug

### 1.2 Protocol Stack

```
┌─────────────────────────────────────────┐
│          APPLICATION LAYER               │
│  • Job/Task Messages                     │
│  • State Synchronization                 │
│  • Capability Exchange                   │
├─────────────────────────────────────────┤
│          MESSAGE LAYER                   │
│  • Message Framing                       │
│  • Serialization (MessagePack)           │
│  • Compression (optional)                │
├─────────────────────────────────────────┤
│          SECURITY LAYER                  │
│  • TLS 1.3 / Noise Protocol             │
│  • Node Authentication                   │
│  • Message Signing                       │
├─────────────────────────────────────────┤
│          TRANSPORT LAYER                 │
│  • QUIC (primary)                        │
│  • TCP (fallback)                        │
│  • WebSocket (browser support)           │
└─────────────────────────────────────────┘
```

---

## 2. Transport Layer

### 2.1 Supported Transports

| Transport | Port | Use Case | Priority |
|-----------|------|----------|----------|
| QUIC | 7777/udp | Primary, best performance | 1 |
| TCP | 7778/tcp | Fallback, firewall-friendly | 2 |
| WebSocket | 7779/tcp | Browser-based nodes | 3 |

### 2.2 Connection Establishment

```
    Node A                              Node B
       │                                   │
       │   ─────── SYN (QUIC/TCP) ───────► │
       │                                   │
       │   ◄─────── SYN-ACK ─────────────  │
       │                                   │
       │   ─────── TLS Handshake ────────► │
       │   ◄────── (mutual auth) ─────────  │
       │                                   │
       │   ─────── HELLO Message ────────► │
       │                                   │
       │   ◄─────── HELLO Message ─────── │
       │                                   │
       │   ◄═══════ CONNECTED ═══════════► │
       │                                   │
```

### 2.3 Connection Configuration

```yaml
connection:
  # Maximum concurrent connections per node
  max_connections: 50
  
  # Idle timeout before disconnect
  idle_timeout_seconds: 300
  
  # Heartbeat interval
  heartbeat_interval_seconds: 30
  
  # Connection retry settings
  retry:
    initial_delay_ms: 100
    max_delay_ms: 30000
    max_attempts: 10
    backoff_multiplier: 2.0
  
  # Buffer sizes
  send_buffer_size: 65536
  recv_buffer_size: 65536
```

---

## 3. Discovery Protocol

### 3.1 Discovery Methods

#### 3.1.1 Local Network Discovery (mDNS)

```
Service Type: _cerebro._udp.local
TXT Records:
  - version=1.0
  - node_id=<base58_encoded_id>
  - capabilities=<comma_separated_list>
  - port=7777
```

```
Node A                                   LAN
   │                                      │
   │  ─────── mDNS Query ───────────────► │
   │  _cerebro._udp.local?                │
   │                                      │
   │  ◄─────── mDNS Response ──────────── │
   │  Node B @ 192.168.1.100:7777         │
   │  Node C @ 192.168.1.101:7777         │
   │                                      │
   │  ─────── Connect to Node B ─────────►│
   │                                      │
```

#### 3.1.2 Internet Discovery (DHT)

```
DHT: Kademlia-based distributed hash table

Operations:
  - STORE: Publish node presence
  - FIND_NODE: Locate specific node
  - FIND_VALUE: Query for nodes by capability

Key Structure:
  - Node presence: SHA256(node_id)
  - Capability index: SHA256("capability:" + capability_name)
```

#### 3.1.3 Bootstrap Nodes

```yaml
bootstrap:
  nodes:
    - /dns4/bootstrap1.cerebro.network/tcp/7778/p2p/<node_id>
    - /dns4/bootstrap2.cerebro.network/tcp/7778/p2p/<node_id>
    - /ip4/203.0.113.1/udp/7777/quic/p2p/<node_id>
  
  # Custom bootstrap nodes (private networks)
  custom:
    - /ip4/192.168.1.1/tcp/7778/p2p/<node_id>
```

### 3.2 Peer Exchange

Nodes share their peer lists to accelerate discovery:

```
┌──────────────────────────────────────────┐
│           PEER EXCHANGE MESSAGE           │
├──────────────────────────────────────────┤
│ type: PEER_EXCHANGE                       │
│ peers:                                    │
│   - node_id: <base58>                     │
│     addresses:                            │
│       - /ip4/192.168.1.100/udp/7777/quic │
│       - /ip4/203.0.113.50/tcp/7778       │
│     last_seen: <timestamp>                │
│     capabilities: ["llm:gpt-4", "gpu:1"] │
│   - node_id: ...                          │
│ ttl: 3600                                 │
└──────────────────────────────────────────┘
```

### 3.3 Capability Advertisement

```
┌──────────────────────────────────────────┐
│         CAPABILITY MESSAGE                │
├──────────────────────────────────────────┤
│ type: CAPABILITY_ANNOUNCE                 │
│ node_id: <base58>                         │
│ timestamp: <unix_ms>                      │
│ signature: <ed25519_signature>            │
│ capabilities:                             │
│   models:                                 │
│     - name: llama-2-70b                   │
│       type: local                         │
│       context_length: 4096                │
│       quantization: Q4_K_M                │
│     - name: gpt-4-turbo                   │
│       type: api                           │
│       provider: openai                    │
│   resources:                              │
│     cpu_cores: 8                          │
│     memory_gb: 32                         │
│     gpu:                                  │
│       available: true                     │
│       name: RTX 4090                      │
│       vram_gb: 24                         │
│   roles: [worker, orchestrator]           │
│   max_concurrent_tasks: 4                 │
└──────────────────────────────────────────┘
```

---

## 4. Message Protocol

### 4.1 Message Frame Format

```
┌─────────────────────────────────────────────────────────┐
│                    MESSAGE FRAME                         │
├────────────┬────────────┬────────────┬─────────────────┤
│   Magic    │   Length   │   Flags    │    Reserved     │
│  (4 bytes) │  (4 bytes) │  (1 byte)  │    (3 bytes)    │
├────────────┴────────────┴────────────┴─────────────────┤
│                     Message ID                          │
│                      (16 bytes)                         │
├─────────────────────────────────────────────────────────┤
│                      Payload                            │
│                   (variable length)                     │
├─────────────────────────────────────────────────────────┤
│                      Signature                          │
│                      (64 bytes)                         │
└─────────────────────────────────────────────────────────┘

Magic: 0x43455245 ("CERE")
Length: Payload length (big-endian uint32)
Flags:
  - Bit 0: Compressed (0=no, 1=yes, zstd)
  - Bit 1: Request/Response (0=request, 1=response)
  - Bit 2: Requires ACK (0=no, 1=yes)
  - Bits 3-7: Reserved
```

### 4.2 Message Types

```rust
enum MessageType {
    // Discovery (0x01 - 0x0F)
    Hello           = 0x01,
    Ping            = 0x02,
    Pong            = 0x03,
    Capability      = 0x04,
    PeerExchange    = 0x05,
    
    // Job Management (0x10 - 0x2F)
    JobSubmit       = 0x10,
    JobAccept       = 0x11,
    JobReject       = 0x12,
    JobStatus       = 0x13,
    JobCancel       = 0x14,
    JobComplete     = 0x15,
    
    // Task Management (0x30 - 0x4F)
    TaskAssign      = 0x30,
    TaskClaim       = 0x31,
    TaskProgress    = 0x32,
    TaskResult      = 0x33,
    TaskFailed      = 0x34,
    TaskCancel      = 0x35,
    
    // State Sync (0x50 - 0x5F)
    StateDelta      = 0x50,
    StateRequest    = 0x51,
    StateResponse   = 0x52,
    
    // Artifact Transfer (0x60 - 0x6F)
    ArtifactRequest = 0x60,
    ArtifactChunk   = 0x61,
    ArtifactComplete= 0x62,
    
    // Control (0xF0 - 0xFF)
    Shutdown        = 0xF0,
    Error           = 0xFE,
    Ack             = 0xFF,
}
```

### 4.3 Core Message Schemas

#### 4.3.1 Hello Message

```yaml
Hello:
  type: 0x01
  payload:
    protocol_version: uint16      # Current: 1
    node_id: bytes[32]            # Ed25519 public key
    timestamp: uint64             # Unix timestamp (ms)
    nonce: bytes[16]              # Random nonce
    user_agent: string            # e.g., "cerebro-swarm/1.0.0"
    capabilities_hash: bytes[32]  # Hash of capabilities
```

#### 4.3.2 Job Submit Message

```yaml
JobSubmit:
  type: 0x10
  payload:
    job_id: bytes[16]             # UUID v4
    definition:
      type: string                # "document", "analysis", etc.
      description: string         # Natural language description
      requirements:
        models: [string]          # Preferred models
        min_quality: float        # 0.0 - 1.0
        max_time_seconds: uint32  # Deadline
      inputs:                     # Input data
        - name: string
          type: string
          data: bytes
      outputs:                    # Expected outputs
        - name: string
          format: string
    priority: uint8               # 0-255 (higher = more urgent)
    metadata:
      created_by: bytes[32]       # Node ID
      tags: [string]
```

#### 4.3.3 Task Assign Message

```yaml
TaskAssign:
  type: 0x30
  payload:
    task_id: bytes[16]
    job_id: bytes[16]
    type: string                  # "analyze", "write", "review"
    specification:
      description: string
      model_preference: string
      inputs: [TaskInput]
      expected_output: OutputSpec
    dependencies: [bytes[16]]     # Task IDs that must complete first
    timeout_seconds: uint32
    retry_policy:
      max_attempts: uint8
      backoff_ms: uint32
```

#### 4.3.4 Task Result Message

```yaml
TaskResult:
  type: 0x33
  payload:
    task_id: bytes[16]
    job_id: bytes[16]
    status: enum                  # success, partial, failed
    result:
      type: string
      data: bytes
      metadata:
        model_used: string
        tokens_input: uint32
        tokens_output: uint32
        duration_ms: uint32
        quality_score: float
    artifacts: [ArtifactRef]
```

### 4.4 Serialization

All payloads are serialized using MessagePack:

```python
import msgpack

# Encoding
message = {
    "type": 0x10,
    "payload": {
        "job_id": uuid.uuid4().bytes,
        "definition": {...}
    }
}
encoded = msgpack.packb(message, use_bin_type=True)

# Decoding
decoded = msgpack.unpackb(encoded, raw=False)
```

---

## 5. State Synchronization

### 5.1 CRDT Data Types

```
┌─────────────────────────────────────────────────────────┐
│                 CRDT DATA TYPES                          │
├─────────────────────────────────────────────────────────┤
│                                                          │
│   G-Counter (Grow-only Counter)                         │
│   ├── Used for: task counts, message counts             │
│   └── Merge: max of each node's value                   │
│                                                          │
│   LWW-Register (Last-Writer-Wins)                       │
│   ├── Used for: job status, node status                 │
│   └── Merge: highest timestamp wins                     │
│                                                          │
│   OR-Set (Observed-Remove Set)                          │
│   ├── Used for: node list, capability list              │
│   └── Merge: union of adds minus observed removes       │
│                                                          │
│   LWW-Map                                                │
│   ├── Used for: job definitions, task results           │
│   └── Merge: LWW-Register per key                       │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### 5.2 Sync Protocol

```
     Node A                    Node B
        │                         │
        │                         │
        │   [Local State Change]  │
        │                         │
        │   ─── StateDelta ─────► │
        │   {                     │
        │     vector_clock: {...} │
        │     operations: [...]   │
        │   }                     │
        │                         │
        │                         │ [Merge & Apply]
        │                         │
        │   ◄── Ack ────────────  │
        │                         │
        │                         │
```

### 5.3 Vector Clock

```yaml
VectorClock:
  # Node ID -> Logical timestamp
  clocks:
    "node_a_id": 42
    "node_b_id": 38
    "node_c_id": 51

# Comparison rules:
# VC1 < VC2 if all entries in VC1 <= corresponding in VC2
#            and at least one is strictly less
# VC1 || VC2 (concurrent) if neither VC1 < VC2 nor VC2 < VC1
```

### 5.4 State Delta Message

```yaml
StateDelta:
  type: 0x50
  payload:
    source_node: bytes[32]
    vector_clock: map[bytes[32], uint64]
    operations:
      - path: ["jobs", "<job_id>", "status"]
        op: "set"
        value: "running"
        timestamp: uint64
      - path: ["nodes", "<node_id>"]
        op: "update"
        value: {status: "online", last_seen: ...}
        timestamp: uint64
```

### 5.5 Gossip Protocol

```
Gossip Parameters:
  - Fanout: 3 (number of peers to gossip to)
  - Interval: 1 second
  - Max hops: 5 (TTL for messages)

Anti-Entropy:
  - Full sync every 60 seconds with random peer
  - Merkle tree for efficient diff detection
```

---

## 6. Security Protocol

### 6.1 Node Identity

```
Key Generation:
  1. Generate Ed25519 key pair
  2. Node ID = Base58(SHA256(PublicKey)[:20])

Storage:
  - Private key encrypted with user passphrase
  - PBKDF2 with 100,000 iterations for key derivation
  - AES-256-GCM for encryption
```

### 6.2 Handshake Protocol

```
Based on Noise Protocol Framework: Noise_XX_25519_AESGCM_SHA256

     Initiator                           Responder
         │                                   │
         │   ─────── e ────────────────────► │
         │                                   │
         │   ◄─────── e, ee, s, es ─────────  │
         │                                   │
         │   ─────── s, se ────────────────► │
         │                                   │
         │   ◄═══════ Encrypted Channel ════► │
         │                                   │

e = ephemeral key
s = static key
ee, es, se = DH operations
```

### 6.3 Message Signing

```
All messages are signed using Ed25519:

1. Serialize message payload
2. Compute signature = Ed25519_Sign(private_key, payload)
3. Append signature to message frame
4. Recipient verifies: Ed25519_Verify(public_key, payload, signature)
```

### 6.4 Access Control

```yaml
access_control:
  # Network membership
  membership:
    mode: open | allowlist | denylist
    allowlist: [<node_id>, ...]
    denylist: [<node_id>, ...]
  
  # Job submission
  job_submission:
    allowed_nodes: [<node_id>, ...]
    require_auth: true
  
  # Capability restrictions
  capabilities:
    expose: all | [<capability>, ...]
    hide: [<capability>, ...]
```

---

## 7. Error Handling

### 7.1 Error Codes

```rust
enum ErrorCode {
    // General errors (0x00 - 0x0F)
    Unknown             = 0x00,
    InvalidMessage      = 0x01,
    AuthenticationFailed= 0x02,
    PermissionDenied    = 0x03,
    RateLimited         = 0x04,
    
    // Job errors (0x10 - 0x1F)
    JobNotFound         = 0x10,
    JobInvalidState     = 0x11,
    JobResourcesUnavail = 0x12,
    
    // Task errors (0x20 - 0x2F)
    TaskNotFound        = 0x20,
    TaskTimeout         = 0x21,
    TaskExecutionFailed = 0x22,
    
    // Network errors (0x30 - 0x3F)
    PeerNotFound        = 0x30,
    ConnectionFailed    = 0x31,
    SyncConflict        = 0x32,
    
    // Model errors (0x40 - 0x4F)
    ModelNotAvailable   = 0x40,
    ModelExecutionFailed= 0x41,
    ModelContextExceeded= 0x42,
}
```

### 7.2 Error Message

```yaml
Error:
  type: 0xFE
  payload:
    code: uint8
    message: string
    details: map[string, any]
    request_id: bytes[16]  # ID of failed request
    timestamp: uint64
```

### 7.3 Retry Strategies

```yaml
retry_strategies:
  # Transient errors (connection, timeout)
  transient:
    max_attempts: 5
    initial_delay_ms: 100
    max_delay_ms: 10000
    backoff: exponential
    jitter: true
  
  # Resource errors (model unavailable)
  resource:
    max_attempts: 3
    initial_delay_ms: 5000
    max_delay_ms: 60000
    backoff: linear
  
  # Permanent errors (auth, permission)
  permanent:
    max_attempts: 1
    # No retry
```

---

## Appendix A: Wire Format Examples

### A.1 Complete Message Example

```
Hex dump of a HELLO message:

43 45 52 45  # Magic: "CERE"
00 00 00 4A  # Length: 74 bytes
00           # Flags: 0 (uncompressed, request, no ACK)
00 00 00     # Reserved

# Message ID (16 bytes)
f4 7a c1 0b 58 cc 4e 8b 9e 51 7f 3b 8d 26 9a 1c

# Payload (MessagePack encoded)
82                      # fixmap, 2 elements
  a4 74 79 70 65        # "type"
  01                    # 0x01 (Hello)
  a7 70 61 79 6c 6f 61 64  # "payload"
  84                    # fixmap, 4 elements
    ...                 # (payload fields)

# Signature (64 bytes)
3d 4a 7b 2c ... (64 bytes Ed25519 signature)
```

### A.2 MessagePack Payload Example

```python
# Job Submit payload
{
    "job_id": b"\xf4\x7a\xc1...",  # 16 bytes
    "definition": {
        "type": "document",
        "description": "Generate a report on AI trends in 2025",
        "requirements": {
            "models": ["gpt-4", "claude-3"],
            "min_quality": 0.8,
            "max_time_seconds": 3600
        },
        "inputs": [],
        "outputs": [
            {"name": "report", "format": "markdown"}
        ]
    },
    "priority": 100,
    "metadata": {
        "created_by": b"\x1a\x2b\x3c...",
        "tags": ["ai", "research", "report"]
    }
}
```

---

## Appendix B: Protocol Versioning

### Version Negotiation

```
During HELLO exchange:
1. Both nodes send their protocol_version
2. Use minimum of both versions
3. If versions incompatible, disconnect with error

Version compatibility matrix:
  v1.x - v1.y: Compatible (use min version)
  v1.x - v2.x: May require bridge node
```

---

**Document History**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Jan 2026 | Cerebro Team | Initial draft |
