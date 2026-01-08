# NeuroMesh Architecture Design

## 1. High-Level Architecture

NeuroMesh is a peer-to-peer (P2P) distributed system where each installation acts as a **Node**. The network is designed to be resilient, modular, and capable of heterogeneous processing (different nodes running different models).

### 1.1. Network Topology
- **Mesh Network**: Nodes connect to peers to form a mesh.
- **Shared State**: A distributed ledger or shared state mechanism (e.g., Raft consensus or eventual consistency gossip protocol) ensures all nodes have a synchronized view of the **Job Plan** and **Task Status**.
- **Discovery**: Nodes discover each other via local network broadcasting (mDNS) or known seed nodes for wider networks.

## 2. Component Design

### 2.1. The Node (Core Binary)
Each NeuroMesh installation consists of:
- **Core Engine**: Handles networking, state synchronization, and job orchestration.
- **Worker Interface**: A plugin system to interface with AI models.
- **Local Store**: Stores the local copy of the Plan, Status, and temporary artifacts (documents, code).

### 2.2. Functional Modules
1.  **Orchestrator Module**:
    -   Receives the problem definition.
    -   Decomposes the problem into a **Job Plan**.
    -   Broadcasts the "Call for Capabilities".
2.  **Capability Manager**:
    -   Inspects local resources (GPU, RAM, installed models like Ollama, HF Transformers).
    -   Responds to the Orchestrator with "Offers" (e.g., "I can run Llama3-70b for Drafting").
3.  **Task Executor**:
    -   Runs the assigned specific sub-task.
    -   Sandboxes execution (especially for code generation/testing).
4.  **Reviewer Module**:
    -   Specialized agent workflow for critique and improvement suggestions.

## 3. Workflow Sequence

1.  **Job Initiation**: User inputs a problem statement on Node A.
2.  **Plan Generation**: Node A (or a selected Leader) generates a decomposition plan using a Planner Model.
3.  **State Broadcast**: The Plan is written to the Distributed State. All nodes see the pending tasks.
4.  **Capability Auction**:
    -   Tasks are advertised.
    -   Nodes B, C, D respond with capabilities.
    -   Orchestrator assigns tasks to the best-suited nodes.
5.  **Execution Loop**:
    -   **Action**: Node B executes "Draft Document". Result stored in shared storage (IPFS or synced folder).
    -   **Review**: Node C executes "Review Document". Generates "Improvement Suggestions".
    -   **Refinement**: Node B (or D) picks up "Implement Suggestions".
    -   **Loop**: Continues until exit criteria (quality gate) is met.

## 4. Technology Stack Strategy (Proposed)
-   **Language**: Go or Rust for the Core Node (performance, concurrency, single binary distribution). *Alternatively Python for ease of AI integration, bundled with PyInstaller.*
-   **Communication**: gRPC or HTTP/2 over local LAN/VPN.
-   **AI Runtime**: Integration with **Ollama** (for local LLMs), **HuggingFace** (transformers), and Docker (for sandboxed code execution).
-   **Frontend**: Lightweight Web UI served by the local node (React/Vue) for visibility.

## 5. Security & Isolation
-   **Sandboxing**: Code execution and testing must run in isolated containers (Docker/Podman) to prevent damage to the host machine.
-   **Encryption**: Node-to-node communication should be encrypted (TLS).
