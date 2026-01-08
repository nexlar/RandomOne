## Security and threat model

### Security objectives

- **Confidentiality**: job data and artifacts are encrypted in transit; secrets are not leaked to unauthorized nodes.
- **Integrity**: job events and artifacts are tamper-evident; nodes cannot silently rewrite history.
- **Auditability**: who did what (node identity) is recorded.
- **Least privilege**: tools and secrets are explicitly permissioned.

### Trust assumptions (v1)

- Mesh membership is assumed to be among **trusted machines/users** (e.g., your own devices or a small team).
- Despite this, SableMesh treats every action as potentially unsafe and enforces permissions and audit logs.

### Threats and mitigations

#### T1: Eavesdropping on mesh traffic

- Mitigation: encrypted transports (libp2p secure channels) by default.

#### T2: Unauthorized node joins the mesh

- Mitigations:
  - allowlist join policy (node public keys)
  - explicit “job join” handshake
  - optional pre-shared bootstrap secret (out-of-band)

#### T3: Malicious node injects fake task results

- Mitigations:
  - signed events (node identity)
  - reviewer/gatekeeper agents validate against acceptance criteria
  - redundancy: run critical tasks on multiple nodes and compare (optional policy)

#### T4: Supply-chain risk from model/runtime downloads

- Mitigations:
  - explicit “allow auto-download” policy per runtime
  - pin versions and verify checksums where possible
  - maintain an artifact hash allowlist for approved models (future)

#### T5: Tool misuse (shell/git/docker) causes damage or data exfiltration

- Mitigations:
  - default-deny tools (`tools_allowed = ["none"]`)
  - sandboxing for execution (Phase 2 required): containers, restricted FS, no-network modes
  - per-task tool grants and timeouts
  - full logging of tool invocations and outputs (with redaction rules)

#### T6: Secrets leakage

- Mitigations:
  - secrets scopes in capabilities and job policy
  - secrets never broadcast; only accessed locally on eligible nodes
  - redaction layer for logs/artifacts
  - “no secrets to model” policy toggle (future: prompt scrubbing + allowlisted sinks)

#### T7: State divergence / conflicting edits

- Mitigations:
  - CRDT for plan text
  - deterministic replay for event-sourced task state
  - detection of inconsistent views with periodic reconciliation

### Data handling

- **Artifacts** are content-addressed; integrity can be checked by hash.
- **Events** are signed; invalid signatures are rejected.
- **At-rest encryption** is recommended (OS-level full disk encryption); app-level encryption can be added later.

### Security roadmap (post-v1)

- Role-based access control (RBAC) across meshes
- Fine-grained secrets broker integration (e.g., 1Password/HashiCorp Vault)
- Secure enclaves / remote attestation for “high trust” compute
- Policy-as-code (OPA-like) for tool and network permissions

