# SynapseGrid Configuration Guide

## Global Configuration
Configuration is managed via a `config.yaml` file located in the root directory or `~/.synapsegrid/config.yaml`.

```yaml
node:
  id: "uuid-or-friendly-name"
  port: 8000
  host: "0.0.0.0"
  role: "auto" # can be 'coordinator', 'worker', or 'auto'

network:
  discovery_enabled: true
  known_peers: [] # List of explicit IP:PORT if multicast is disabled
  auth_token: "change-me-to-secure-shared-secret"

models:
  backend: "ollama" # or 'transformers', 'openai'
  ollama_url: "http://localhost:11434"
  default_model: "llama3"
  
logging:
  level: "INFO"
  file: "synapse.log"
```

## Environment Variables
All configuration options can be overridden by environment variables prefixed with `SYNAPSE_`.
Example: `SYNAPSE_NODE_PORT=8080` overrides `node.port`.

## Model Configuration
### Ollama Setup
Ensure Ollama is running (`ollama serve`). The agent will auto-detect available models via the API.

### HuggingFace Setup
Set `HF_TOKEN` environment variable if accessing gated models.
```yaml
models:
  backend: "transformers"
  cache_dir: "./model_cache"
```
