# Model Integration Strategy

## Document Information

| Property | Value |
|----------|-------|
| Document ID | CEREBRO-INT-001 |
| Version | 1.0.0 |
| Status | Draft |
| Last Updated | 2026-01-08 |

---

## Table of Contents

1. [Overview](#1-overview)
2. [Integration Architecture](#2-integration-architecture)
3. [Local Model Integration](#3-local-model-integration)
4. [Cloud API Integration](#4-cloud-api-integration)
5. [Model Abstraction Layer](#5-model-abstraction-layer)
6. [Model Selection Strategy](#6-model-selection-strategy)
7. [Model Management](#7-model-management)
8. [Performance Optimization](#8-performance-optimization)
9. [Error Handling & Fallbacks](#9-error-handling--fallbacks)
10. [Security Considerations](#10-security-considerations)

---

## 1. Overview

### 1.1 Purpose

This document defines the strategy for integrating various AI models into the Cerebro Swarm network. The system supports both local models (running directly on nodes) and cloud-based models (accessed via APIs), providing flexibility and optimizing for different use cases.

### 1.2 Goals

- **Unified Interface**: Single abstraction layer for all model types
- **Flexibility**: Support for diverse model providers and architectures
- **Efficiency**: Optimal model selection based on task requirements
- **Resilience**: Graceful fallback when models are unavailable
- **Privacy**: Local processing options for sensitive data

### 1.3 Supported Model Categories

| Category | Examples | Use Cases |
|----------|----------|-----------|
| Large Language Models | GPT-4, Claude, LLaMA | Analysis, writing, coding |
| Code Models | CodeLlama, StarCoder, Codex | Code generation, review |
| Embedding Models | ada-002, sentence-transformers | Semantic search, similarity |
| Vision Models | LLaVA, GPT-4V | Image analysis |
| Specialized Models | Fine-tuned variants | Domain-specific tasks |

---

## 2. Integration Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CEREBRO NODE                                   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    AGENT FRAMEWORK                               │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │    │
│  │  │ Analyst  │  │  Writer  │  │ Reviewer │  │  Coder   │        │    │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘        │    │
│  │       │             │             │             │               │    │
│  └───────┼─────────────┼─────────────┼─────────────┼───────────────┘    │
│          │             │             │             │                     │
│          └─────────────┴─────────────┴─────────────┘                     │
│                               │                                          │
│                    ┌──────────▼──────────┐                              │
│                    │  MODEL ABSTRACTION  │                              │
│                    │       LAYER         │                              │
│                    └──────────┬──────────┘                              │
│                               │                                          │
│          ┌────────────────────┼────────────────────┐                    │
│          │                    │                    │                    │
│  ┌───────▼───────┐   ┌───────▼───────┐   ┌───────▼───────┐            │
│  │ LOCAL ADAPTER │   │ CLOUD ADAPTER │   │HYBRID ADAPTER │            │
│  └───────┬───────┘   └───────┬───────┘   └───────┬───────┘            │
│          │                   │                   │                      │
│  ┌───────▼───────┐   ┌───────▼───────┐   ┌───────▼───────┐            │
│  │    Ollama     │   │   OpenAI API  │   │  Load Balancer │           │
│  │   llama.cpp   │   │ Anthropic API │   │   + Routing    │           │
│  │   vLLM        │   │  Google API   │   │                │           │
│  └───────────────┘   └───────────────┘   └───────────────┘            │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Component Responsibilities

| Component | Responsibility |
|-----------|---------------|
| Model Abstraction Layer | Unified interface for all model operations |
| Local Adapter | Interface to locally running models |
| Cloud Adapter | Interface to cloud API providers |
| Hybrid Adapter | Intelligent routing between local and cloud |
| Model Registry | Catalog of available models and capabilities |
| Model Manager | Lifecycle management of local models |

---

## 3. Local Model Integration

### 3.1 Supported Runtimes

#### 3.1.1 Ollama Integration

Ollama provides the primary local model runtime due to its ease of use and cross-platform support.

```yaml
# Ollama Integration Configuration
ollama:
  enabled: true
  host: "localhost"
  port: 11434
  
  # Model pull settings
  auto_pull: true
  pull_timeout: 3600  # seconds
  
  # Resource limits
  max_concurrent_requests: 4
  
  # Default parameters
  defaults:
    temperature: 0.7
    top_p: 0.9
    max_tokens: 4096
```

**Supported Models via Ollama:**

| Model | Size | VRAM Required | Use Case |
|-------|------|---------------|----------|
| llama3.1:8b | 4.7GB | 8GB | General purpose |
| llama3.1:70b | 40GB | 48GB | Complex reasoning |
| codellama:34b | 19GB | 24GB | Code generation |
| mistral:7b | 4.1GB | 8GB | Fast inference |
| mixtral:8x7b | 26GB | 32GB | Quality + speed |
| phi-3:mini | 2.3GB | 4GB | Edge deployment |

#### 3.1.2 llama.cpp Integration

Direct llama.cpp integration for maximum performance and control.

```yaml
# llama.cpp Configuration
llama_cpp:
  enabled: true
  
  # Model paths
  model_directory: "${CEREBRO_DATA}/models/gguf"
  
  # Inference settings
  n_ctx: 4096           # Context window
  n_batch: 512          # Batch size
  n_threads: 8          # CPU threads
  n_gpu_layers: -1      # -1 = all layers on GPU
  
  # Quantization support
  supported_quants:
    - Q4_K_M
    - Q5_K_M
    - Q6_K
    - Q8_0
    - F16
```

#### 3.1.3 vLLM Integration (High-Performance)

For nodes with powerful GPUs requiring high-throughput inference.

```yaml
# vLLM Configuration
vllm:
  enabled: false  # Requires manual setup
  
  # Server settings
  host: "localhost"
  port: 8000
  
  # Performance tuning
  tensor_parallel_size: 1
  gpu_memory_utilization: 0.9
  max_num_seqs: 256
  
  # Continuous batching
  enable_chunked_prefill: true
```

### 3.2 Local Model Interface

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import AsyncIterator, Optional, List, Dict, Any

@dataclass
class ModelCapabilities:
    """Describes what a model can do"""
    max_context_length: int
    supports_streaming: bool
    supports_function_calling: bool
    supports_vision: bool
    supports_embeddings: bool
    input_cost_per_token: Optional[float]  # None for local
    output_cost_per_token: Optional[float]

@dataclass
class InferenceRequest:
    """Request to generate text"""
    messages: List[Dict[str, str]]
    max_tokens: int = 4096
    temperature: float = 0.7
    top_p: float = 0.9
    stop_sequences: Optional[List[str]] = None
    stream: bool = False

@dataclass
class InferenceResponse:
    """Response from model inference"""
    content: str
    model: str
    usage: Dict[str, int]  # prompt_tokens, completion_tokens
    finish_reason: str
    latency_ms: float

class LocalModelAdapter(ABC):
    """Abstract interface for local model runtimes"""
    
    @abstractmethod
    async def list_models(self) -> List[str]:
        """List available models"""
        pass
    
    @abstractmethod
    async def get_capabilities(self, model: str) -> ModelCapabilities:
        """Get capabilities of a specific model"""
        pass
    
    @abstractmethod
    async def generate(self, 
                       model: str, 
                       request: InferenceRequest) -> InferenceResponse:
        """Generate completion"""
        pass
    
    @abstractmethod
    async def generate_stream(self,
                              model: str,
                              request: InferenceRequest) -> AsyncIterator[str]:
        """Stream completion tokens"""
        pass
    
    @abstractmethod
    async def embed(self, 
                    model: str, 
                    texts: List[str]) -> List[List[float]]:
        """Generate embeddings"""
        pass
    
    @abstractmethod
    async def health_check(self) -> bool:
        """Check if runtime is available"""
        pass
```

### 3.3 Ollama Adapter Implementation

```python
import aiohttp
from typing import AsyncIterator, List, Dict, Any

class OllamaAdapter(LocalModelAdapter):
    """Adapter for Ollama runtime"""
    
    def __init__(self, host: str = "localhost", port: int = 11434):
        self.base_url = f"http://{host}:{port}"
        self._session: Optional[aiohttp.ClientSession] = None
    
    async def _get_session(self) -> aiohttp.ClientSession:
        if self._session is None or self._session.closed:
            self._session = aiohttp.ClientSession()
        return self._session
    
    async def list_models(self) -> List[str]:
        session = await self._get_session()
        async with session.get(f"{self.base_url}/api/tags") as resp:
            data = await resp.json()
            return [m["name"] for m in data.get("models", [])]
    
    async def get_capabilities(self, model: str) -> ModelCapabilities:
        session = await self._get_session()
        async with session.post(
            f"{self.base_url}/api/show",
            json={"name": model}
        ) as resp:
            data = await resp.json()
            
            # Parse model info to determine capabilities
            params = data.get("parameters", "")
            return ModelCapabilities(
                max_context_length=self._parse_context_length(params),
                supports_streaming=True,
                supports_function_calling=False,  # Depends on model
                supports_vision="llava" in model.lower(),
                supports_embeddings=True,
                input_cost_per_token=None,
                output_cost_per_token=None
            )
    
    async def generate(self, 
                       model: str, 
                       request: InferenceRequest) -> InferenceResponse:
        import time
        start_time = time.monotonic()
        
        session = await self._get_session()
        
        # Convert messages to Ollama format
        payload = {
            "model": model,
            "messages": request.messages,
            "stream": False,
            "options": {
                "temperature": request.temperature,
                "top_p": request.top_p,
                "num_predict": request.max_tokens,
            }
        }
        
        if request.stop_sequences:
            payload["options"]["stop"] = request.stop_sequences
        
        async with session.post(
            f"{self.base_url}/api/chat",
            json=payload
        ) as resp:
            data = await resp.json()
            
            latency = (time.monotonic() - start_time) * 1000
            
            return InferenceResponse(
                content=data["message"]["content"],
                model=model,
                usage={
                    "prompt_tokens": data.get("prompt_eval_count", 0),
                    "completion_tokens": data.get("eval_count", 0)
                },
                finish_reason="stop",
                latency_ms=latency
            )
    
    async def generate_stream(self,
                              model: str,
                              request: InferenceRequest) -> AsyncIterator[str]:
        session = await self._get_session()
        
        payload = {
            "model": model,
            "messages": request.messages,
            "stream": True,
            "options": {
                "temperature": request.temperature,
                "top_p": request.top_p,
                "num_predict": request.max_tokens,
            }
        }
        
        async with session.post(
            f"{self.base_url}/api/chat",
            json=payload
        ) as resp:
            async for line in resp.content:
                if line:
                    import json
                    data = json.loads(line)
                    if "message" in data:
                        yield data["message"].get("content", "")
    
    async def embed(self, 
                    model: str, 
                    texts: List[str]) -> List[List[float]]:
        session = await self._get_session()
        embeddings = []
        
        for text in texts:
            async with session.post(
                f"{self.base_url}/api/embeddings",
                json={"model": model, "prompt": text}
            ) as resp:
                data = await resp.json()
                embeddings.append(data["embedding"])
        
        return embeddings
    
    async def health_check(self) -> bool:
        try:
            session = await self._get_session()
            async with session.get(f"{self.base_url}/api/tags") as resp:
                return resp.status == 200
        except Exception:
            return False
    
    async def pull_model(self, model: str) -> AsyncIterator[Dict[str, Any]]:
        """Pull a model from Ollama registry"""
        session = await self._get_session()
        
        async with session.post(
            f"{self.base_url}/api/pull",
            json={"name": model, "stream": True}
        ) as resp:
            async for line in resp.content:
                if line:
                    import json
                    yield json.loads(line)
    
    def _parse_context_length(self, params: str) -> int:
        """Parse context length from model parameters"""
        # Default context lengths by model family
        defaults = {
            "llama": 4096,
            "llama3": 8192,
            "mistral": 8192,
            "mixtral": 32768,
            "phi": 4096,
        }
        return 4096  # Safe default
```

---

## 4. Cloud API Integration

### 4.1 Supported Providers

| Provider | Models | Features |
|----------|--------|----------|
| OpenAI | GPT-4, GPT-4 Turbo, GPT-3.5 | Function calling, vision, embeddings |
| Anthropic | Claude 3 Opus, Sonnet, Haiku | Long context, safety features |
| Google | Gemini Pro, Gemini Ultra | Multimodal, large context |
| Cohere | Command, Embed | RAG-optimized, multilingual |
| Together AI | Open-source models | Cost-effective inference |

### 4.2 Cloud Provider Configuration

```yaml
# Cloud API Configuration
cloud_providers:
  openai:
    enabled: true
    api_key: "${OPENAI_API_KEY}"
    organization: "${OPENAI_ORG_ID}"
    base_url: "https://api.openai.com/v1"
    
    # Rate limiting
    rate_limit:
      requests_per_minute: 60
      tokens_per_minute: 90000
    
    # Model preferences
    models:
      - id: "gpt-4-turbo"
        priority: 1
        max_tokens: 128000
      - id: "gpt-4"
        priority: 2
        max_tokens: 8192
      - id: "gpt-3.5-turbo"
        priority: 3
        max_tokens: 16384
    
    # Cost management
    cost_limits:
      daily_budget: 50.00
      alert_threshold: 0.8
  
  anthropic:
    enabled: true
    api_key: "${ANTHROPIC_API_KEY}"
    base_url: "https://api.anthropic.com"
    
    rate_limit:
      requests_per_minute: 60
      tokens_per_minute: 100000
    
    models:
      - id: "claude-3-opus-20240229"
        priority: 1
        max_tokens: 200000
      - id: "claude-3-sonnet-20240229"
        priority: 2
        max_tokens: 200000
      - id: "claude-3-haiku-20240307"
        priority: 3
        max_tokens: 200000
  
  google:
    enabled: true
    api_key: "${GOOGLE_API_KEY}"
    
    models:
      - id: "gemini-1.5-pro"
        priority: 1
        max_tokens: 1000000
      - id: "gemini-1.5-flash"
        priority: 2
        max_tokens: 1000000
```

### 4.3 Cloud Adapter Interface

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Optional, List, Dict
import asyncio

@dataclass
class CloudProviderConfig:
    """Configuration for a cloud provider"""
    api_key: str
    base_url: str
    organization: Optional[str] = None
    requests_per_minute: int = 60
    tokens_per_minute: int = 90000
    daily_budget: Optional[float] = None

class CloudModelAdapter(ABC):
    """Abstract interface for cloud model providers"""
    
    def __init__(self, config: CloudProviderConfig):
        self.config = config
        self._rate_limiter = RateLimiter(
            config.requests_per_minute,
            config.tokens_per_minute
        )
        self._cost_tracker = CostTracker(config.daily_budget)
    
    @abstractmethod
    async def generate(self,
                       model: str,
                       request: InferenceRequest) -> InferenceResponse:
        """Generate completion via cloud API"""
        pass
    
    @abstractmethod
    async def generate_stream(self,
                              model: str,
                              request: InferenceRequest) -> AsyncIterator[str]:
        """Stream completion from cloud API"""
        pass
    
    async def _check_rate_limit(self, estimated_tokens: int):
        """Wait if necessary to respect rate limits"""
        await self._rate_limiter.acquire(estimated_tokens)
    
    def _track_cost(self, model: str, usage: Dict[str, int]):
        """Track API costs"""
        cost = self._calculate_cost(model, usage)
        self._cost_tracker.add(cost)
        
        if self._cost_tracker.is_over_budget():
            raise BudgetExceededException(
                f"Daily budget of ${self.config.daily_budget} exceeded"
            )
    
    @abstractmethod
    def _calculate_cost(self, model: str, usage: Dict[str, int]) -> float:
        """Calculate cost for a request"""
        pass


class RateLimiter:
    """Token bucket rate limiter"""
    
    def __init__(self, requests_per_minute: int, tokens_per_minute: int):
        self.rpm = requests_per_minute
        self.tpm = tokens_per_minute
        self._request_tokens = requests_per_minute
        self._token_tokens = tokens_per_minute
        self._last_update = asyncio.get_event_loop().time()
        self._lock = asyncio.Lock()
    
    async def acquire(self, estimated_tokens: int = 1000):
        async with self._lock:
            now = asyncio.get_event_loop().time()
            elapsed = now - self._last_update
            
            # Refill buckets
            self._request_tokens = min(
                self.rpm,
                self._request_tokens + (elapsed * self.rpm / 60)
            )
            self._token_tokens = min(
                self.tpm,
                self._token_tokens + (elapsed * self.tpm / 60)
            )
            self._last_update = now
            
            # Wait if necessary
            if self._request_tokens < 1 or self._token_tokens < estimated_tokens:
                wait_time = max(
                    (1 - self._request_tokens) * 60 / self.rpm,
                    (estimated_tokens - self._token_tokens) * 60 / self.tpm
                )
                await asyncio.sleep(wait_time)
                return await self.acquire(estimated_tokens)
            
            # Consume tokens
            self._request_tokens -= 1
            self._token_tokens -= estimated_tokens
```

### 4.4 OpenAI Adapter Implementation

```python
import aiohttp
from typing import AsyncIterator, Dict, List

# Cost per 1K tokens (as of 2024)
OPENAI_PRICING = {
    "gpt-4-turbo": {"input": 0.01, "output": 0.03},
    "gpt-4": {"input": 0.03, "output": 0.06},
    "gpt-3.5-turbo": {"input": 0.0005, "output": 0.0015},
    "text-embedding-3-small": {"input": 0.00002, "output": 0},
    "text-embedding-3-large": {"input": 0.00013, "output": 0},
}

class OpenAIAdapter(CloudModelAdapter):
    """Adapter for OpenAI API"""
    
    async def generate(self,
                       model: str,
                       request: InferenceRequest) -> InferenceResponse:
        import time
        
        # Estimate tokens for rate limiting
        estimated_tokens = sum(len(m["content"]) // 4 for m in request.messages)
        await self._check_rate_limit(estimated_tokens + request.max_tokens)
        
        start_time = time.monotonic()
        
        headers = {
            "Authorization": f"Bearer {self.config.api_key}",
            "Content-Type": "application/json",
        }
        if self.config.organization:
            headers["OpenAI-Organization"] = self.config.organization
        
        payload = {
            "model": model,
            "messages": request.messages,
            "max_tokens": request.max_tokens,
            "temperature": request.temperature,
            "top_p": request.top_p,
            "stream": False,
        }
        
        if request.stop_sequences:
            payload["stop"] = request.stop_sequences
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.config.base_url}/chat/completions",
                headers=headers,
                json=payload
            ) as resp:
                if resp.status != 200:
                    error = await resp.json()
                    raise APIError(f"OpenAI API error: {error}")
                
                data = await resp.json()
        
        latency = (time.monotonic() - start_time) * 1000
        
        usage = {
            "prompt_tokens": data["usage"]["prompt_tokens"],
            "completion_tokens": data["usage"]["completion_tokens"]
        }
        
        self._track_cost(model, usage)
        
        return InferenceResponse(
            content=data["choices"][0]["message"]["content"],
            model=model,
            usage=usage,
            finish_reason=data["choices"][0]["finish_reason"],
            latency_ms=latency
        )
    
    async def generate_stream(self,
                              model: str,
                              request: InferenceRequest) -> AsyncIterator[str]:
        estimated_tokens = sum(len(m["content"]) // 4 for m in request.messages)
        await self._check_rate_limit(estimated_tokens + request.max_tokens)
        
        headers = {
            "Authorization": f"Bearer {self.config.api_key}",
            "Content-Type": "application/json",
        }
        
        payload = {
            "model": model,
            "messages": request.messages,
            "max_tokens": request.max_tokens,
            "temperature": request.temperature,
            "stream": True,
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.config.base_url}/chat/completions",
                headers=headers,
                json=payload
            ) as resp:
                async for line in resp.content:
                    line = line.decode().strip()
                    if line.startswith("data: ") and line != "data: [DONE]":
                        import json
                        data = json.loads(line[6:])
                        delta = data["choices"][0].get("delta", {})
                        if "content" in delta:
                            yield delta["content"]
    
    async def embed(self,
                    model: str,
                    texts: List[str]) -> List[List[float]]:
        headers = {
            "Authorization": f"Bearer {self.config.api_key}",
            "Content-Type": "application/json",
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.config.base_url}/embeddings",
                headers=headers,
                json={"model": model, "input": texts}
            ) as resp:
                data = await resp.json()
                return [item["embedding"] for item in data["data"]]
    
    def _calculate_cost(self, model: str, usage: Dict[str, int]) -> float:
        pricing = OPENAI_PRICING.get(model, {"input": 0.01, "output": 0.03})
        input_cost = (usage["prompt_tokens"] / 1000) * pricing["input"]
        output_cost = (usage["completion_tokens"] / 1000) * pricing["output"]
        return input_cost + output_cost
```

---

## 5. Model Abstraction Layer

### 5.1 Unified Model Interface

The Model Abstraction Layer provides a consistent interface regardless of whether models are local or cloud-based.

```python
from dataclasses import dataclass
from enum import Enum
from typing import Optional, List, Dict, Any, AsyncIterator

class ModelProvider(Enum):
    OLLAMA = "ollama"
    LLAMA_CPP = "llama_cpp"
    VLLM = "vllm"
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GOOGLE = "google"
    COHERE = "cohere"

@dataclass
class ModelInfo:
    """Information about an available model"""
    id: str
    provider: ModelProvider
    display_name: str
    capabilities: ModelCapabilities
    is_local: bool
    size_bytes: Optional[int]
    cost_tier: str  # "free", "low", "medium", "high"

class ModelAbstractionLayer:
    """
    Unified interface for all model operations.
    Abstracts away provider-specific details.
    """
    
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self._adapters: Dict[ModelProvider, Any] = {}
        self._model_registry: Dict[str, ModelInfo] = {}
        self._initialize_adapters()
    
    def _initialize_adapters(self):
        """Initialize configured model adapters"""
        
        # Local adapters
        if self.config.get("ollama", {}).get("enabled"):
            self._adapters[ModelProvider.OLLAMA] = OllamaAdapter(
                host=self.config["ollama"].get("host", "localhost"),
                port=self.config["ollama"].get("port", 11434)
            )
        
        if self.config.get("llama_cpp", {}).get("enabled"):
            self._adapters[ModelProvider.LLAMA_CPP] = LlamaCppAdapter(
                model_dir=self.config["llama_cpp"]["model_directory"]
            )
        
        # Cloud adapters
        if self.config.get("openai", {}).get("enabled"):
            self._adapters[ModelProvider.OPENAI] = OpenAIAdapter(
                CloudProviderConfig(
                    api_key=self.config["openai"]["api_key"],
                    base_url=self.config["openai"].get(
                        "base_url", "https://api.openai.com/v1"
                    )
                )
            )
        
        if self.config.get("anthropic", {}).get("enabled"):
            self._adapters[ModelProvider.ANTHROPIC] = AnthropicAdapter(
                CloudProviderConfig(
                    api_key=self.config["anthropic"]["api_key"],
                    base_url=self.config["anthropic"].get(
                        "base_url", "https://api.anthropic.com"
                    )
                )
            )
    
    async def refresh_model_registry(self):
        """Refresh the list of available models from all providers"""
        self._model_registry.clear()
        
        for provider, adapter in self._adapters.items():
            try:
                if hasattr(adapter, 'list_models'):
                    models = await adapter.list_models()
                    for model_id in models:
                        capabilities = await adapter.get_capabilities(model_id)
                        
                        self._model_registry[f"{provider.value}:{model_id}"] = ModelInfo(
                            id=model_id,
                            provider=provider,
                            display_name=model_id,
                            capabilities=capabilities,
                            is_local=provider in [
                                ModelProvider.OLLAMA,
                                ModelProvider.LLAMA_CPP,
                                ModelProvider.VLLM
                            ],
                            size_bytes=None,
                            cost_tier=self._determine_cost_tier(provider, model_id)
                        )
            except Exception as e:
                # Log but continue with other providers
                print(f"Failed to list models from {provider}: {e}")
    
    def list_available_models(self, 
                               filter_local: Optional[bool] = None,
                               filter_capability: Optional[str] = None) -> List[ModelInfo]:
        """List available models with optional filtering"""
        models = list(self._model_registry.values())
        
        if filter_local is not None:
            models = [m for m in models if m.is_local == filter_local]
        
        if filter_capability:
            models = [m for m in models 
                      if getattr(m.capabilities, f"supports_{filter_capability}", False)]
        
        return models
    
    async def generate(self,
                       model_id: str,
                       request: InferenceRequest,
                       prefer_local: bool = True) -> InferenceResponse:
        """
        Generate completion using specified or best available model.
        
        Args:
            model_id: Model identifier (provider:model or just model name)
            request: The inference request
            prefer_local: Prefer local models when available
            
        Returns:
            InferenceResponse with generated content
        """
        provider, model = self._resolve_model(model_id, prefer_local)
        adapter = self._adapters[provider]
        
        return await adapter.generate(model, request)
    
    async def generate_stream(self,
                              model_id: str,
                              request: InferenceRequest,
                              prefer_local: bool = True) -> AsyncIterator[str]:
        """Stream completion tokens"""
        provider, model = self._resolve_model(model_id, prefer_local)
        adapter = self._adapters[provider]
        
        async for token in adapter.generate_stream(model, request):
            yield token
    
    async def embed(self,
                    texts: List[str],
                    model_id: Optional[str] = None) -> List[List[float]]:
        """Generate embeddings for texts"""
        if model_id is None:
            # Use default embedding model
            model_id = self._get_default_embedding_model()
        
        provider, model = self._resolve_model(model_id)
        adapter = self._adapters[provider]
        
        return await adapter.embed(model, texts)
    
    def _resolve_model(self, 
                       model_id: str,
                       prefer_local: bool = True) -> tuple[ModelProvider, str]:
        """Resolve model identifier to provider and model name"""
        
        # If provider is specified (e.g., "openai:gpt-4")
        if ":" in model_id:
            provider_str, model = model_id.split(":", 1)
            provider = ModelProvider(provider_str)
            if provider in self._adapters:
                return provider, model
        
        # Search for model in registry
        for full_id, info in self._model_registry.items():
            if info.id == model_id or full_id == model_id:
                if prefer_local and info.is_local:
                    return info.provider, info.id
                elif not prefer_local and not info.is_local:
                    return info.provider, info.id
        
        # Fallback: return first match
        for full_id, info in self._model_registry.items():
            if info.id == model_id or full_id == model_id:
                return info.provider, info.id
        
        raise ModelNotFoundError(f"Model {model_id} not found in any provider")
    
    def _determine_cost_tier(self, provider: ModelProvider, model_id: str) -> str:
        """Determine cost tier for a model"""
        if provider in [ModelProvider.OLLAMA, ModelProvider.LLAMA_CPP, ModelProvider.VLLM]:
            return "free"
        
        # Cloud model cost tiers
        if "gpt-4" in model_id or "opus" in model_id or "ultra" in model_id:
            return "high"
        elif "gpt-3.5" in model_id or "sonnet" in model_id or "pro" in model_id:
            return "medium"
        else:
            return "low"
    
    def _get_default_embedding_model(self) -> str:
        """Get the default embedding model"""
        # Prefer local embedding models
        for full_id, info in self._model_registry.items():
            if info.is_local and info.capabilities.supports_embeddings:
                return full_id
        
        # Fallback to cloud
        return "openai:text-embedding-3-small"
```

---

## 6. Model Selection Strategy

### 6.1 Selection Criteria

The system automatically selects the best model based on multiple factors:

```python
from dataclasses import dataclass
from typing import List, Optional, Dict, Any
from enum import Enum

class TaskComplexity(Enum):
    SIMPLE = "simple"        # Basic tasks, short responses
    MEDIUM = "medium"        # Standard tasks, moderate complexity
    COMPLEX = "complex"      # Multi-step reasoning, long context
    EXPERT = "expert"        # Specialized, highest quality needed

@dataclass
class TaskRequirements:
    """Requirements for selecting a model"""
    task_type: str                      # "analysis", "writing", "coding", etc.
    complexity: TaskComplexity
    context_length: int                 # Estimated tokens in context
    output_length: int                  # Expected output tokens
    requires_vision: bool = False
    requires_function_calling: bool = False
    requires_streaming: bool = False
    prefer_local: bool = True           # Prefer local for privacy/cost
    max_latency_ms: Optional[int] = None
    max_cost: Optional[float] = None

class ModelSelector:
    """
    Intelligent model selection based on task requirements.
    """
    
    # Model capability scores (0-100)
    MODEL_SCORES = {
        # Local models
        "llama3.1:70b": {
            "analysis": 85, "writing": 85, "coding": 80,
            "speed": 40, "cost": 100
        },
        "llama3.1:8b": {
            "analysis": 70, "writing": 70, "coding": 65,
            "speed": 90, "cost": 100
        },
        "codellama:34b": {
            "analysis": 60, "writing": 50, "coding": 90,
            "speed": 60, "cost": 100
        },
        "mistral:7b": {
            "analysis": 68, "writing": 68, "coding": 60,
            "speed": 95, "cost": 100
        },
        
        # Cloud models
        "gpt-4-turbo": {
            "analysis": 95, "writing": 95, "coding": 92,
            "speed": 70, "cost": 20
        },
        "gpt-4": {
            "analysis": 95, "writing": 95, "coding": 90,
            "speed": 50, "cost": 10
        },
        "claude-3-opus": {
            "analysis": 98, "writing": 98, "coding": 90,
            "speed": 60, "cost": 15
        },
        "claude-3-sonnet": {
            "analysis": 88, "writing": 88, "coding": 85,
            "speed": 75, "cost": 40
        },
        "gemini-1.5-pro": {
            "analysis": 90, "writing": 88, "coding": 85,
            "speed": 70, "cost": 30
        },
    }
    
    def __init__(self, model_layer: ModelAbstractionLayer):
        self.model_layer = model_layer
    
    def select_model(self, requirements: TaskRequirements) -> str:
        """
        Select the best model for the given requirements.
        
        Returns:
            Model identifier string
        """
        available_models = self.model_layer.list_available_models()
        candidates = []
        
        for model in available_models:
            score = self._score_model(model, requirements)
            if score > 0:
                candidates.append((model, score))
        
        if not candidates:
            raise NoSuitableModelError(
                f"No suitable model found for requirements: {requirements}"
            )
        
        # Sort by score descending
        candidates.sort(key=lambda x: x[1], reverse=True)
        
        return f"{candidates[0][0].provider.value}:{candidates[0][0].id}"
    
    def _score_model(self, model: ModelInfo, requirements: TaskRequirements) -> float:
        """Calculate a score for how well a model matches requirements"""
        
        # Check hard constraints first
        if requirements.requires_vision and not model.capabilities.supports_vision:
            return 0
        
        if requirements.requires_function_calling and not model.capabilities.supports_function_calling:
            return 0
        
        if requirements.context_length > model.capabilities.max_context_length:
            return 0
        
        # Get base scores
        scores = self.MODEL_SCORES.get(model.id, {})
        if not scores:
            # Unknown model, use defaults based on provider
            scores = self._default_scores(model)
        
        # Task type score
        task_score = scores.get(requirements.task_type, 50)
        
        # Adjust for complexity
        complexity_multiplier = {
            TaskComplexity.SIMPLE: 0.7,    # Speed matters more
            TaskComplexity.MEDIUM: 1.0,
            TaskComplexity.COMPLEX: 1.3,   # Quality matters more
            TaskComplexity.EXPERT: 1.5,
        }[requirements.complexity]
        
        # Local preference
        local_bonus = 10 if requirements.prefer_local and model.is_local else 0
        if not requirements.prefer_local and not model.is_local:
            local_bonus = 5
        
        # Cost consideration
        cost_score = scores.get("cost", 50)
        if requirements.max_cost is not None:
            # Penalize expensive models when budget is tight
            cost_score *= 1.5
        
        # Speed consideration
        speed_score = scores.get("speed", 50)
        if requirements.max_latency_ms is not None:
            speed_score *= 1.5
        
        # Calculate final score
        final_score = (
            task_score * complexity_multiplier * 0.4 +
            cost_score * 0.25 +
            speed_score * 0.2 +
            local_bonus
        )
        
        return final_score
    
    def _default_scores(self, model: ModelInfo) -> Dict[str, int]:
        """Default scores for unknown models"""
        if model.is_local:
            return {
                "analysis": 60, "writing": 60, "coding": 55,
                "speed": 80, "cost": 100
            }
        else:
            return {
                "analysis": 75, "writing": 75, "coding": 70,
                "speed": 60, "cost": 30
            }
```

### 6.2 Selection Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                    MODEL SELECTION WORKFLOW                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────┐      ┌─────────────┐      ┌─────────────┐         │
│  │  Task   │─────►│   Extract   │─────►│   Filter    │         │
│  │ Request │      │Requirements │      │ Candidates  │         │
│  └─────────┘      └─────────────┘      └──────┬──────┘         │
│                                                │                 │
│                         ┌──────────────────────┘                 │
│                         ▼                                        │
│                   ┌─────────────┐                                │
│                   │   Score &   │                                │
│                   │    Rank     │                                │
│                   └──────┬──────┘                                │
│                          │                                       │
│           ┌──────────────┼──────────────┐                       │
│           ▼              ▼              ▼                       │
│     ┌──────────┐   ┌──────────┐   ┌──────────┐                 │
│     │ Primary  │   │ Fallback │   │ Fallback │                 │
│     │  Model   │   │  Model 1 │   │  Model 2 │                 │
│     │(Score:95)│   │(Score:82)│   │(Score:78)│                 │
│     └──────────┘   └──────────┘   └──────────┘                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. Model Management

### 7.1 Model Lifecycle

```python
from enum import Enum
from dataclasses import dataclass
from typing import Optional, Callable, AsyncIterator
import asyncio

class ModelStatus(Enum):
    NOT_INSTALLED = "not_installed"
    DOWNLOADING = "downloading"
    INSTALLED = "installed"
    LOADING = "loading"
    READY = "ready"
    ERROR = "error"

@dataclass
class DownloadProgress:
    """Progress information for model download"""
    model_id: str
    total_bytes: int
    downloaded_bytes: int
    speed_bytes_per_sec: float
    eta_seconds: float

class ModelManager:
    """
    Manages the lifecycle of local models.
    """
    
    def __init__(self, 
                 model_layer: ModelAbstractionLayer,
                 storage_path: str):
        self.model_layer = model_layer
        self.storage_path = storage_path
        self._model_status: Dict[str, ModelStatus] = {}
        self._download_tasks: Dict[str, asyncio.Task] = {}
    
    def get_status(self, model_id: str) -> ModelStatus:
        """Get the current status of a model"""
        return self._model_status.get(model_id, ModelStatus.NOT_INSTALLED)
    
    async def install_model(self,
                            model_id: str,
                            provider: ModelProvider = ModelProvider.OLLAMA,
                            progress_callback: Optional[Callable[[DownloadProgress], None]] = None
                           ) -> bool:
        """
        Install/download a model.
        
        Args:
            model_id: The model to install
            provider: Which runtime to use
            progress_callback: Called with download progress
            
        Returns:
            True if successful
        """
        self._model_status[model_id] = ModelStatus.DOWNLOADING
        
        try:
            adapter = self.model_layer._adapters.get(provider)
            if adapter is None:
                raise ValueError(f"Provider {provider} not configured")
            
            if provider == ModelProvider.OLLAMA:
                async for progress in adapter.pull_model(model_id):
                    if progress_callback and "total" in progress:
                        progress_callback(DownloadProgress(
                            model_id=model_id,
                            total_bytes=progress.get("total", 0),
                            downloaded_bytes=progress.get("completed", 0),
                            speed_bytes_per_sec=0,  # Not provided by Ollama
                            eta_seconds=0
                        ))
                    
                    if progress.get("status") == "success":
                        self._model_status[model_id] = ModelStatus.INSTALLED
                        return True
            
            # For other providers, implement specific download logic
            
        except Exception as e:
            self._model_status[model_id] = ModelStatus.ERROR
            raise ModelInstallError(f"Failed to install {model_id}: {e}")
        
        return False
    
    async def uninstall_model(self, model_id: str) -> bool:
        """Remove a model from local storage"""
        # Implementation depends on provider
        pass
    
    async def preload_model(self, model_id: str) -> bool:
        """
        Preload a model into memory for faster inference.
        Useful for models that will be used frequently.
        """
        self._model_status[model_id] = ModelStatus.LOADING
        
        try:
            # Make a minimal inference request to load the model
            await self.model_layer.generate(
                model_id,
                InferenceRequest(
                    messages=[{"role": "user", "content": "Hello"}],
                    max_tokens=1
                )
            )
            self._model_status[model_id] = ModelStatus.READY
            return True
        except Exception as e:
            self._model_status[model_id] = ModelStatus.ERROR
            return False
    
    def get_installed_models(self) -> List[str]:
        """List all installed models"""
        return [
            model_id for model_id, status in self._model_status.items()
            if status in [ModelStatus.INSTALLED, ModelStatus.READY]
        ]
    
    async def get_model_info(self, model_id: str) -> Dict[str, Any]:
        """Get detailed information about a model"""
        provider, model = self.model_layer._resolve_model(model_id)
        adapter = self.model_layer._adapters[provider]
        
        capabilities = await adapter.get_capabilities(model)
        
        return {
            "id": model_id,
            "provider": provider.value,
            "status": self.get_status(model_id).value,
            "capabilities": {
                "max_context_length": capabilities.max_context_length,
                "supports_streaming": capabilities.supports_streaming,
                "supports_vision": capabilities.supports_vision,
                "supports_function_calling": capabilities.supports_function_calling,
            }
        }
```

### 7.2 Model Discovery and Recommendations

```python
@dataclass
class ModelRecommendation:
    """A recommended model for the user's needs"""
    model_id: str
    provider: str
    reason: str
    requirements: Dict[str, Any]  # Hardware requirements
    use_cases: List[str]

class ModelDiscovery:
    """
    Helps users discover and choose appropriate models.
    """
    
    # Popular models with their characteristics
    MODEL_CATALOG = {
        "llama3.1:8b": {
            "display_name": "LLaMA 3.1 8B",
            "description": "Meta's latest open model, great balance of speed and quality",
            "vram_gb": 8,
            "ram_gb": 16,
            "disk_gb": 5,
            "use_cases": ["general", "chat", "analysis", "writing"],
            "quality_tier": "good"
        },
        "llama3.1:70b": {
            "display_name": "LLaMA 3.1 70B",
            "description": "Largest open LLaMA model, near GPT-4 quality",
            "vram_gb": 48,
            "ram_gb": 64,
            "disk_gb": 40,
            "use_cases": ["general", "analysis", "writing", "complex_reasoning"],
            "quality_tier": "excellent"
        },
        "codellama:34b": {
            "display_name": "Code LLaMA 34B",
            "description": "Specialized for code generation and understanding",
            "vram_gb": 24,
            "ram_gb": 32,
            "disk_gb": 20,
            "use_cases": ["coding", "code_review", "debugging"],
            "quality_tier": "excellent"
        },
        "mistral:7b": {
            "display_name": "Mistral 7B",
            "description": "Fast and efficient, great for quick tasks",
            "vram_gb": 8,
            "ram_gb": 16,
            "disk_gb": 4,
            "use_cases": ["general", "chat", "quick_tasks"],
            "quality_tier": "good"
        },
        "mixtral:8x7b": {
            "display_name": "Mixtral 8x7B",
            "description": "Mixture of experts, excellent quality-to-speed ratio",
            "vram_gb": 32,
            "ram_gb": 48,
            "disk_gb": 26,
            "use_cases": ["general", "analysis", "writing", "coding"],
            "quality_tier": "excellent"
        },
        "phi-3:mini": {
            "display_name": "Phi-3 Mini",
            "description": "Microsoft's small but capable model",
            "vram_gb": 4,
            "ram_gb": 8,
            "disk_gb": 2,
            "use_cases": ["general", "edge_deployment", "quick_tasks"],
            "quality_tier": "good"
        }
    }
    
    def recommend_models(self,
                         use_case: str,
                         available_vram_gb: Optional[int] = None,
                         available_ram_gb: Optional[int] = None,
                         prefer_quality: bool = True) -> List[ModelRecommendation]:
        """
        Recommend models based on user's needs and hardware.
        """
        recommendations = []
        
        for model_id, info in self.MODEL_CATALOG.items():
            # Check use case match
            if use_case not in info["use_cases"]:
                continue
            
            # Check hardware requirements
            if available_vram_gb and info["vram_gb"] > available_vram_gb:
                continue
            if available_ram_gb and info["ram_gb"] > available_ram_gb:
                continue
            
            recommendations.append(ModelRecommendation(
                model_id=model_id,
                provider="ollama",
                reason=info["description"],
                requirements={
                    "vram_gb": info["vram_gb"],
                    "ram_gb": info["ram_gb"],
                    "disk_gb": info["disk_gb"]
                },
                use_cases=info["use_cases"]
            ))
        
        # Sort by quality if preferred, otherwise by speed (smaller = faster)
        if prefer_quality:
            quality_order = {"excellent": 0, "good": 1, "basic": 2}
            recommendations.sort(
                key=lambda r: quality_order.get(
                    self.MODEL_CATALOG[r.model_id]["quality_tier"], 99
                )
            )
        else:
            recommendations.sort(
                key=lambda r: self.MODEL_CATALOG[r.model_id]["vram_gb"]
            )
        
        return recommendations
    
    def detect_hardware(self) -> Dict[str, Any]:
        """Detect available hardware for model recommendations"""
        import subprocess
        import re
        
        hardware = {
            "vram_gb": None,
            "ram_gb": None,
            "gpu_name": None,
            "cpu_cores": None
        }
        
        # Detect GPU (NVIDIA)
        try:
            result = subprocess.run(
                ["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"],
                capture_output=True, text=True
            )
            if result.returncode == 0:
                parts = result.stdout.strip().split(", ")
                hardware["gpu_name"] = parts[0]
                vram_match = re.search(r"(\d+)", parts[1])
                if vram_match:
                    hardware["vram_gb"] = int(vram_match.group(1)) // 1024
        except FileNotFoundError:
            pass
        
        # Detect RAM
        try:
            import psutil
            hardware["ram_gb"] = psutil.virtual_memory().total // (1024**3)
            hardware["cpu_cores"] = psutil.cpu_count()
        except ImportError:
            pass
        
        return hardware
```

---

## 8. Performance Optimization

### 8.1 Caching Strategy

```python
import hashlib
import json
from typing import Optional, Dict, Any
from datetime import datetime, timedelta

class ResponseCache:
    """
    Caches model responses to avoid redundant API calls.
    Useful for repeated queries or system prompts.
    """
    
    def __init__(self, 
                 max_size_mb: int = 100,
                 default_ttl_hours: int = 24):
        self.max_size_bytes = max_size_mb * 1024 * 1024
        self.default_ttl = timedelta(hours=default_ttl_hours)
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._current_size = 0
    
    def _compute_key(self, 
                     model: str, 
                     messages: list,
                     params: Dict[str, Any]) -> str:
        """Compute cache key from request parameters"""
        key_data = {
            "model": model,
            "messages": messages,
            "temperature": params.get("temperature", 0.7),
            "max_tokens": params.get("max_tokens", 4096)
        }
        key_string = json.dumps(key_data, sort_keys=True)
        return hashlib.sha256(key_string.encode()).hexdigest()
    
    def get(self, 
            model: str, 
            messages: list,
            params: Dict[str, Any]) -> Optional[InferenceResponse]:
        """Retrieve cached response if available and not expired"""
        key = self._compute_key(model, messages, params)
        
        if key in self._cache:
            entry = self._cache[key]
            if datetime.now() < entry["expires"]:
                return entry["response"]
            else:
                # Expired, remove from cache
                self._remove(key)
        
        return None
    
    def set(self,
            model: str,
            messages: list,
            params: Dict[str, Any],
            response: InferenceResponse,
            ttl: Optional[timedelta] = None):
        """Cache a response"""
        key = self._compute_key(model, messages, params)
        
        entry = {
            "response": response,
            "expires": datetime.now() + (ttl or self.default_ttl),
            "size": len(response.content)
        }
        
        # Evict if necessary
        while self._current_size + entry["size"] > self.max_size_bytes:
            self._evict_oldest()
        
        self._cache[key] = entry
        self._current_size += entry["size"]
    
    def _remove(self, key: str):
        if key in self._cache:
            self._current_size -= self._cache[key]["size"]
            del self._cache[key]
    
    def _evict_oldest(self):
        if not self._cache:
            return
        
        oldest_key = min(
            self._cache.keys(),
            key=lambda k: self._cache[k]["expires"]
        )
        self._remove(oldest_key)


class SemanticCache(ResponseCache):
    """
    Advanced cache that uses semantic similarity.
    Returns cached responses for semantically similar queries.
    """
    
    def __init__(self, 
                 embedding_model: str,
                 similarity_threshold: float = 0.95,
                 **kwargs):
        super().__init__(**kwargs)
        self.embedding_model = embedding_model
        self.similarity_threshold = similarity_threshold
        self._embeddings: Dict[str, List[float]] = {}
    
    async def get_semantic(self,
                           model_layer: ModelAbstractionLayer,
                           query: str) -> Optional[InferenceResponse]:
        """Get cached response for semantically similar query"""
        query_embedding = await model_layer.embed([query], self.embedding_model)
        query_embedding = query_embedding[0]
        
        best_match = None
        best_similarity = 0
        
        for key, embedding in self._embeddings.items():
            similarity = self._cosine_similarity(query_embedding, embedding)
            if similarity > best_similarity and similarity >= self.similarity_threshold:
                best_similarity = similarity
                best_match = key
        
        if best_match and best_match in self._cache:
            entry = self._cache[best_match]
            if datetime.now() < entry["expires"]:
                return entry["response"]
        
        return None
    
    def _cosine_similarity(self, a: List[float], b: List[float]) -> float:
        import math
        dot_product = sum(x * y for x, y in zip(a, b))
        norm_a = math.sqrt(sum(x * x for x in a))
        norm_b = math.sqrt(sum(x * x for x in b))
        return dot_product / (norm_a * norm_b) if norm_a and norm_b else 0
```

### 8.2 Batching and Concurrency

```python
import asyncio
from typing import List, Callable

class RequestBatcher:
    """
    Batches multiple inference requests for efficiency.
    Useful when multiple agents need similar processing.
    """
    
    def __init__(self,
                 model_layer: ModelAbstractionLayer,
                 batch_size: int = 8,
                 batch_timeout_ms: int = 100):
        self.model_layer = model_layer
        self.batch_size = batch_size
        self.batch_timeout = batch_timeout_ms / 1000
        self._pending: List[tuple] = []
        self._lock = asyncio.Lock()
        self._batch_event = asyncio.Event()
    
    async def submit(self, 
                     model: str,
                     request: InferenceRequest) -> InferenceResponse:
        """Submit a request for batched processing"""
        future = asyncio.Future()
        
        async with self._lock:
            self._pending.append((model, request, future))
            
            if len(self._pending) >= self.batch_size:
                self._batch_event.set()
        
        # Start batch processor if not running
        asyncio.create_task(self._process_batch())
        
        return await future
    
    async def _process_batch(self):
        """Process a batch of requests"""
        # Wait for batch to fill or timeout
        try:
            await asyncio.wait_for(
                self._batch_event.wait(),
                timeout=self.batch_timeout
            )
        except asyncio.TimeoutError:
            pass
        
        async with self._lock:
            if not self._pending:
                return
            
            batch = self._pending[:self.batch_size]
            self._pending = self._pending[self.batch_size:]
            self._batch_event.clear()
        
        # Process batch concurrently
        tasks = []
        for model, request, future in batch:
            task = asyncio.create_task(
                self.model_layer.generate(model, request)
            )
            tasks.append((task, future))
        
        for task, future in tasks:
            try:
                result = await task
                future.set_result(result)
            except Exception as e:
                future.set_exception(e)


class ConcurrencyManager:
    """
    Manages concurrent model requests across the node.
    Prevents resource exhaustion.
    """
    
    def __init__(self, max_concurrent_local: int = 4,
                 max_concurrent_cloud: int = 10):
        self._local_semaphore = asyncio.Semaphore(max_concurrent_local)
        self._cloud_semaphore = asyncio.Semaphore(max_concurrent_cloud)
    
    async def acquire(self, is_local: bool):
        sem = self._local_semaphore if is_local else self._cloud_semaphore
        await sem.acquire()
    
    def release(self, is_local: bool):
        sem = self._local_semaphore if is_local else self._cloud_semaphore
        sem.release()
    
    async def run_with_limit(self, 
                             coro: Callable,
                             is_local: bool):
        """Run a coroutine with concurrency limit"""
        await self.acquire(is_local)
        try:
            return await coro()
        finally:
            self.release(is_local)
```

---

## 9. Error Handling & Fallbacks

### 9.1 Error Types

```python
from enum import Enum
from dataclasses import dataclass
from typing import Optional

class ErrorCategory(Enum):
    NETWORK = "network"           # Connection issues
    RATE_LIMIT = "rate_limit"     # API rate limiting
    QUOTA = "quota"               # Usage quota exceeded
    MODEL_ERROR = "model_error"   # Model-specific error
    TIMEOUT = "timeout"           # Request timeout
    INVALID_REQUEST = "invalid"   # Bad request format
    RESOURCE = "resource"         # Resource exhaustion (OOM, etc.)

@dataclass
class ModelError:
    """Structured error information"""
    category: ErrorCategory
    message: str
    provider: str
    model: str
    retryable: bool
    retry_after_seconds: Optional[int] = None
    fallback_suggested: Optional[str] = None
```

### 9.2 Fallback Strategy

```python
from typing import List, Optional, Callable, TypeVar
import asyncio

T = TypeVar('T')

class FallbackChain:
    """
    Implements fallback logic when primary model fails.
    """
    
    def __init__(self, 
                 model_layer: ModelAbstractionLayer,
                 model_selector: ModelSelector):
        self.model_layer = model_layer
        self.model_selector = model_selector
    
    async def execute_with_fallback(self,
                                    request: InferenceRequest,
                                    primary_model: str,
                                    requirements: TaskRequirements,
                                    max_retries: int = 3,
                                    fallback_models: Optional[List[str]] = None
                                   ) -> InferenceResponse:
        """
        Execute request with automatic fallback on failure.
        """
        models_to_try = [primary_model]
        
        if fallback_models:
            models_to_try.extend(fallback_models)
        else:
            # Auto-select fallback models
            models_to_try.extend(
                self._get_fallback_models(primary_model, requirements)
            )
        
        last_error = None
        
        for model in models_to_try:
            for attempt in range(max_retries):
                try:
                    return await self.model_layer.generate(model, request)
                
                except RateLimitError as e:
                    if e.retry_after_seconds:
                        await asyncio.sleep(e.retry_after_seconds)
                    else:
                        await asyncio.sleep(2 ** attempt)  # Exponential backoff
                    last_error = e
                
                except TimeoutError as e:
                    # Try with shorter output for timeout
                    request.max_tokens = request.max_tokens // 2
                    last_error = e
                
                except QuotaExceededError as e:
                    # Can't retry, move to fallback
                    last_error = e
                    break
                
                except ResourceError as e:
                    # Local resource issue, try cloud fallback
                    last_error = e
                    break
                
                except Exception as e:
                    last_error = e
                    await asyncio.sleep(1)
        
        raise AllModelsFailedError(
            f"All models failed. Last error: {last_error}"
        )
    
    def _get_fallback_models(self,
                              primary_model: str,
                              requirements: TaskRequirements) -> List[str]:
        """Get suitable fallback models"""
        available = self.model_layer.list_available_models()
        
        fallbacks = []
        for model in available:
            full_id = f"{model.provider.value}:{model.id}"
            if full_id == primary_model:
                continue
            
            # Different provider/type for diversity
            primary_provider = primary_model.split(":")[0] if ":" in primary_model else ""
            if model.provider.value != primary_provider:
                fallbacks.append(full_id)
        
        return fallbacks[:3]  # Return top 3 fallbacks


class CircuitBreaker:
    """
    Implements circuit breaker pattern for model endpoints.
    Prevents cascading failures.
    """
    
    def __init__(self,
                 failure_threshold: int = 5,
                 recovery_timeout: int = 60):
        self.failure_threshold = failure_threshold
        self.recovery_timeout = recovery_timeout
        self._failures: Dict[str, int] = {}
        self._last_failure: Dict[str, float] = {}
        self._state: Dict[str, str] = {}  # "closed", "open", "half-open"
    
    def can_execute(self, model: str) -> bool:
        """Check if requests to this model are allowed"""
        state = self._state.get(model, "closed")
        
        if state == "closed":
            return True
        
        if state == "open":
            # Check if recovery timeout has passed
            import time
            if time.time() - self._last_failure.get(model, 0) > self.recovery_timeout:
                self._state[model] = "half-open"
                return True
            return False
        
        if state == "half-open":
            return True  # Allow one test request
        
        return False
    
    def record_success(self, model: str):
        """Record successful request"""
        self._failures[model] = 0
        self._state[model] = "closed"
    
    def record_failure(self, model: str):
        """Record failed request"""
        import time
        
        self._failures[model] = self._failures.get(model, 0) + 1
        self._last_failure[model] = time.time()
        
        if self._failures[model] >= self.failure_threshold:
            self._state[model] = "open"
```

---

## 10. Security Considerations

### 10.1 API Key Management

```yaml
# Secure API Key Configuration
# Keys should NEVER be committed to version control

security:
  # Use environment variables
  env_prefix: "CEREBRO_"
  
  # Or use a secrets manager
  secrets_provider: "system_keyring"  # Options: env, file, keyring, vault
  
  # Key rotation
  key_rotation:
    enabled: true
    warn_days_before_expiry: 30
  
  # Audit logging
  audit:
    log_api_calls: true
    log_model_usage: true
    redact_content: true  # Don't log actual prompts/responses
```

### 10.2 Data Privacy

```python
class PrivacyManager:
    """
    Manages data privacy for model interactions.
    """
    
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.sensitive_patterns = self._compile_patterns()
    
    def _compile_patterns(self) -> List[re.Pattern]:
        """Compile regex patterns for sensitive data"""
        import re
        
        patterns = [
            r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b',  # Email
            r'\b\d{3}-\d{2}-\d{4}\b',  # SSN
            r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b',  # Credit card
            r'(?i)api[_-]?key["\s:=]+["\']?[\w-]+',  # API keys
            r'(?i)password["\s:=]+["\']?[\w-]+',  # Passwords
        ]
        
        return [re.compile(p) for p in patterns]
    
    def should_use_local(self, content: str) -> bool:
        """Determine if content should be processed locally"""
        for pattern in self.sensitive_patterns:
            if pattern.search(content):
                return True
        return False
    
    def redact_for_logging(self, content: str) -> str:
        """Redact sensitive information for logging"""
        redacted = content
        for pattern in self.sensitive_patterns:
            redacted = pattern.sub("[REDACTED]", redacted)
        return redacted
    
    def can_send_to_cloud(self, 
                          content: str,
                          user_consent: bool = False) -> bool:
        """Check if content can be sent to cloud APIs"""
        if self.config.get("cloud_processing_disabled"):
            return False
        
        if self.should_use_local(content) and not user_consent:
            return False
        
        return True
```

### 10.3 Model Output Validation

```python
class OutputValidator:
    """
    Validates model outputs for safety and correctness.
    """
    
    def __init__(self):
        self.validators: List[Callable] = []
    
    def add_validator(self, validator: Callable[[str], bool]):
        """Add a custom validator"""
        self.validators.append(validator)
    
    def validate(self, output: str, context: Dict[str, Any]) -> ValidationResult:
        """Validate model output"""
        issues = []
        
        # Check for common issues
        if self._contains_hallucinated_urls(output):
            issues.append("Contains potentially hallucinated URLs")
        
        if self._contains_harmful_content(output):
            issues.append("Contains potentially harmful content")
        
        if self._contains_code_injection(output, context):
            issues.append("Contains potential code injection")
        
        # Run custom validators
        for validator in self.validators:
            if not validator(output):
                issues.append(f"Failed custom validation: {validator.__name__}")
        
        return ValidationResult(
            is_valid=len(issues) == 0,
            issues=issues
        )
    
    def _contains_hallucinated_urls(self, output: str) -> bool:
        """Check for fake URLs that models sometimes generate"""
        import re
        urls = re.findall(r'https?://[^\s]+', output)
        
        # Common hallucinated patterns
        fake_patterns = [
            r'example\.com/\w{20,}',
            r'fake-api\.com',
            r'placeholder\.org',
        ]
        
        for url in urls:
            for pattern in fake_patterns:
                if re.search(pattern, url):
                    return True
        
        return False
    
    def _contains_harmful_content(self, output: str) -> bool:
        """Basic check for harmful content"""
        # This would integrate with a content moderation API in production
        return False
    
    def _contains_code_injection(self, output: str, context: Dict[str, Any]) -> bool:
        """Check for potential code injection in code generation"""
        if context.get("task_type") != "coding":
            return False
        
        # Look for suspicious patterns
        suspicious = [
            r'rm\s+-rf\s+/',
            r'eval\s*\(',
            r'exec\s*\(',
            r'__import__',
            r'subprocess\.call.*shell=True',
        ]
        
        import re
        for pattern in suspicious:
            if re.search(pattern, output, re.IGNORECASE):
                return True
        
        return False
```

---

## Appendix A: Configuration Reference

### Complete Model Integration Configuration

```yaml
# /etc/cerebro-swarm/models.yaml

# Global settings
global:
  prefer_local: true
  max_concurrent_requests: 10
  request_timeout_seconds: 300
  enable_caching: true
  cache_ttl_hours: 24

# Local model runtimes
local:
  ollama:
    enabled: true
    host: "localhost"
    port: 11434
    auto_pull: true
    models:
      - llama3.1:8b
      - codellama:34b
      - mistral:7b
  
  llama_cpp:
    enabled: false
    model_directory: "${CEREBRO_DATA}/models/gguf"
    default_context: 4096

# Cloud providers
cloud:
  openai:
    enabled: true
    api_key: "${OPENAI_API_KEY}"
    models:
      default: gpt-4-turbo
      fallback: gpt-3.5-turbo
    rate_limits:
      rpm: 60
      tpm: 90000
    budget:
      daily: 50.00
      monthly: 500.00
  
  anthropic:
    enabled: true
    api_key: "${ANTHROPIC_API_KEY}"
    models:
      default: claude-3-sonnet-20240229
      premium: claude-3-opus-20240229
    rate_limits:
      rpm: 60
      tpm: 100000
  
  google:
    enabled: false
    api_key: "${GOOGLE_API_KEY}"

# Model selection rules
selection:
  rules:
    - task: analysis
      complexity: expert
      model: anthropic:claude-3-opus
    
    - task: coding
      complexity: complex
      model: local:codellama:34b
      fallback: openai:gpt-4-turbo
    
    - task: writing
      complexity: simple
      model: local:mistral:7b

# Privacy settings
privacy:
  sensitive_data_detection: true
  force_local_for_sensitive: true
  redact_logs: true

# Performance tuning
performance:
  enable_batching: true
  batch_size: 8
  batch_timeout_ms: 100
  enable_semantic_cache: false
```

---

## Appendix B: Supported Model Matrix

| Model | Provider | Context | Streaming | Vision | Functions | Embeddings | Quality | Speed |
|-------|----------|---------|-----------|--------|-----------|------------|---------|-------|
| LLaMA 3.1 8B | Ollama | 8K | ✓ | ✗ | ✗ | ✓ | ★★★☆☆ | ★★★★★ |
| LLaMA 3.1 70B | Ollama | 8K | ✓ | ✗ | ✗ | ✓ | ★★★★☆ | ★★☆☆☆ |
| CodeLlama 34B | Ollama | 16K | ✓ | ✗ | ✗ | ✓ | ★★★★★ | ★★★☆☆ |
| Mistral 7B | Ollama | 8K | ✓ | ✗ | ✗ | ✓ | ★★★☆☆ | ★★★★★ |
| Mixtral 8x7B | Ollama | 32K | ✓ | ✗ | ✗ | ✓ | ★★★★☆ | ★★★☆☆ |
| GPT-4 Turbo | OpenAI | 128K | ✓ | ✓ | ✓ | ✗ | ★★★★★ | ★★★☆☆ |
| GPT-4 | OpenAI | 8K | ✓ | ✓ | ✓ | ✗ | ★★★★★ | ★★☆☆☆ |
| GPT-3.5 Turbo | OpenAI | 16K | ✓ | ✗ | ✓ | ✗ | ★★★☆☆ | ★★★★☆ |
| Claude 3 Opus | Anthropic | 200K | ✓ | ✓ | ✗ | ✗ | ★★★★★ | ★★★☆☆ |
| Claude 3 Sonnet | Anthropic | 200K | ✓ | ✓ | ✗ | ✗ | ★★★★☆ | ★★★★☆ |
| Claude 3 Haiku | Anthropic | 200K | ✓ | ✓ | ✗ | ✗ | ★★★☆☆ | ★★★★★ |
| Gemini 1.5 Pro | Google | 1M | ✓ | ✓ | ✓ | ✓ | ★★★★☆ | ★★★☆☆ |

---

*Document End - Model Integration Strategy v1.0.0*
