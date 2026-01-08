# Packaging & local installation

## Goal
Users can install Mycelium Swarm on Windows/macOS/Linux on every machine they control, run a node, and join a mesh.

## Packaging strategy (recommended)

### v1 (fast path)
- Implement node in **Node.js/TypeScript**.
- Package as:
  - **Windows**: installer wrapping a bundled executable (`pkg`/`nexe`) + config directory
  - **macOS**: signed app bundle or pkg installer (later); initially a bundled executable
  - **Linux**: tarball + systemd unit template (optional)

### v2+ (single static binary)
- Consider porting the runtime core to **Rust** (or Go) for a single cross-platform binary,
  while keeping protocol compatibility and provider adapters as separate modules.

## Model runtime installation
For local inference we integrate with existing best-in-class runners rather than shipping large model binaries:
- **Ollama**: user installs Ollama; node connects to `http://localhost:11434`
- **llama.cpp**: user installs or downloads a compatible build; node launches or connects via a configured interface

The node will:
- detect runners on startup
- advertise available models as capabilities

## Upgrade and backward compatibility
- Keep user data in a versioned `data_dir`.
- Migrate ledger schema forward; never silently downgrade.

