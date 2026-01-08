# NeuroMesh Testing Strategy

## 1. System Testing Levels

### 1.1. Unit Testing
- **Scope**: Core logic of the Node (Networking, State Management, Plan Decomposition).
- **Tooling**: Standard framework for the chosen language (e.g., `pytest` for Python, `go test` for Go).
- **Goal**: 80%+ code coverage on core logic.

### 1.2. Integration Testing (Simulated Mesh)
- **Concept**: Run multiple Node instances in memory or as local processes/containers to simulate a mesh.
- **Scenarios**:
    -   Leader Election / Coordination.
    -   Split-brain recovery (simulating network partition).
    -   Task hand-off between Node A and Node B.

### 1.3. End-to-End (E2E) Testing
-   **Golden Path**: Run a full "Create Document" job. Verify the output file exists and contains expected keywords.
-   **Loop Validation**: Ensure the "Review -> Fix -> Re-review" loop eventually settles (stops looping).

## 2. The "Test Agent" (Phase 2 Requirement)
This describes the testing agents *within* the NeuroMesh network that test the *work produced*.

### 2.1. Role Definition
-   **Test Agent**: A specialized worker node capability focused on quality assurance.
-   **Inputs**: The artifact (Code or Document) + The Requirements.

### 2.2. Workflow
1.  **Test Plan Generation**: The Test Agent reads the requirements and generates a `test_plan.json` (list of test cases).
2.  **Execution**:
    -   For **Documents**: It uses an LLM to "Read" the document and verify against the checklist.
    -   For **Code**: It generates unit test files (e.g., `test_module.py`), executes them in a sandbox, and reports exit codes/logs.
3.  **Reporting**: Failures are fed back to the "Fixer Agent" as new Problem Definitions.

## 3. Continuous Integration for NeuroMesh Development
-   **Pipeline**: GitHub Actions.
-   **Steps**:
    1.  Lint & Static Analysis.
    2.  Unit Tests.
    3.  Integration Simulation (spin up 3 docker containers, form mesh, execute hello world).
