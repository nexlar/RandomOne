# SynapseGrid Architecture & Design

## 1. High-Level Architecture
SynapseGrid operates as a peer-to-peer (P2P) mesh of nodes. Each node is a standalone application that can perform two primary roles (often simultaneously):
1.  **Coordinator:** Orchestrates jobs, manages the global plan, and aggregates results. (Usually the node that initiates the job).
2.  **Worker:** Executes specific tasks using installed AI models.

## 2. Component Design

### 2.1 The Node (Agent)
Each node consists of:
-   **Communication Layer:** REST API (FastAPI) for receiving tasks and status updates.
-   **Discovery Module:** Uses Zeroconf (mDNS) for local network discovery of other nodes.
-   **Capability Registry:** Lists installed models and hardware specs (GPU/CPU).
-   **Task Runner:** An execution engine that runs the actual model inference or logic.

### 2.2 The "Plan" (Shared State)
The Plan is the central data structure for a Job. It is maintained by the Job Initiator (Coordinator) and replicated/broadcast to Workers.
-   **Structure:** Directed Acyclic Graph (DAG) of Tasks.
-   **Status:** Pending, In-Progress, Completed, Failed, Review-Needed.
-   **Visibility:** All participating nodes can query the Coordinator for the live Plan.

### 2.3 Workflow Engine
1.  **Job Definition:** User submits a problem statement.
2.  **Planner Agent:** A specialized Large Language Model (LLM) breaks the problem into a Task DAG.
3.  **Broadcasting:** The Coordinator broadcasts the required capabilities for the tasks.
4.  **Bidding:** Worker nodes response with "I can do Task X using Model Y".
5.  **Assignment:** Coordinator assigns tasks.
6.  **Execution:** Workers execute tasks and report results.
7.  **Review Loop:** A "Reviewer" task is automatically triggered upon completion of creative tasks. If rejected, a "Fix" task is generated.

## 3. Technology Stack
-   **Language:** Python 3.10+
-   **Web Framework:** FastAPI (Async IO)
-   **Model Runtime:**
    -   **Ollama:** For local LLM inference.
    -   **HuggingFace Transformers:** For specific NLP tasks.
    -   **Custom Wrappers:** For external APIs or other tools.
-   **Discovery:** python-zeroconf
-   **Data Serialization:** Pydantic models (JSON)

## 4. Cross-Platform Strategy
-   **Containerization (Optional):** Docker files provided for consistent environments.
-   **Native Support:** Python virtual environments managed by `uv` or `poetry` for Windows/Linux/Mac compatibility.
-   **Path Handling:** Use `pathlib` for OS-agnostic file system operations.

## 5. Security (Preliminary)
-   **Transport:** HTTPS/TLS for node communication.
-   **Auth:** Shared secret token or PKI for node trust (MVP: Shared Secret).

## 6. Modular Extension API
-   **Worker Interface:** Standard abstract base class `WorkerAgent` that new modules must implement.
    -   `get_capabilities()`
    -   `execute_task(task_payload)`
