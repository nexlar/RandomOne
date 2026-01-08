# Security & trust model (v1)

## Threat model (v1)
We assume a **mostly trusted peer set** (your devices / team machines). The primary risks addressed in v1:
- accidental exposure of secrets (API keys)
- unintended remote execution of tools
- unauthorized nodes joining a mesh
- tampering with job outputs or provenance

We explicitly do **not** claim strong protection against a fully malicious insider in v1.

## Security principles
- **Local-first**: artifacts and raw prompts stay on the producing node by default.
- **Least privilege**: tools are disabled by default; enabled explicitly in config.
- **Authenticated mesh**: peers must prove membership (simple cluster key / allowlist in v1).
- **Encrypted transport**: all peer connections are encrypted.
- **Auditable actions**: task claims/execution/reviews are recorded in the ledger.

## Secrets handling
- Store secrets outside the ledger (never replicate API keys).
- Recommended: OS keychain integration later; for v1 use `.secrets/` with strict file perms.

## Tool safety
- Tool providers (shell/git/docker/deploy) must be:
  - explicitly enabled
  - constrained by allowlists (paths/commands)
  - logged (command + exit status + redacted outputs)

## Future hardening (v2+)
- Per-node certificates and job-level ACLs
- Signed ledger events and artifact attestations
- Quarantine/sandboxing for tool execution (containers, seccomp)

