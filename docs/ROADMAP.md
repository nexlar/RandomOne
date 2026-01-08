# NeuroMesh Roadmap

## Phase 1: Foundation & Design (Current)
- [x] Requirements Gathering
- [x] Architecture Design
- [x] Configuration Specification
- [ ] Project Skeleton Initialization
- [ ] Technology Stack Selection (Decision: Python for MVP speed + AI ecosystem)

## Phase 2: The Mesh Core (v0.1)
- [ ] Implement `Node` class.
- [ ] Implement `MeshDiscovery` (Localhost peer finding).
- [ ] Implement `StateStore` (Simple in-memory + JSON sync).
- [ ] CLI Interface for starting a node and viewing status.

## Phase 3: The Worker Interface (v0.2)
- [ ] `CapabilityScanner`: Detect local RAM/GPU and installed tools.
- [ ] `ModelClient`: Wrapper for Ollama API.
- [ ] `JobOrchestrator`: Simple task queuing logic.

## Phase 4: Use Case 1 - Document Creation (v0.3)
- [ ] Define `DocumentJob` schema.
- [ ] Implement `WriterAgent` prompt chain.
- [ ] Implement `ReviewerAgent` prompt chain.
- [ ] End-to-End run: User asks for a story -> Mesh writes it -> Saves to disk.

## Phase 5: UI & Packaging (v0.4)
- [ ] Web Dashboard (React/Simple HTML) to visualize the mesh.
- [ ] Installers (PyInstaller/Electron) for Windows/Mac/Linux.

## Phase 6: Use Case 2 - Software Factory (v1.0)
- [ ] Implement `CodeAgent` capability.
- [ ] Implement Docker Sandbox for code execution.
- [ ] Implement `TestAgent` logic.
- [ ] Deployment hooks.
