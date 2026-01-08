# Delivery process (agentic, iterative)

## How Mycelium Swarm will build Mycelium Swarm
We’ll build the system using the same patterns it will later execute:
- **Plan first**: define job, acceptance criteria, and task graph.
- **Implement small**: ship thin vertical slices (mesh → ledger → claim → document job).
- **Review loops**: each slice includes automated review (lint/test) and “critic” checks against requirements.
- **Re-run and converge**: failures trigger defect-fix loops until gates pass.

## Engineering rules
- No major feature lands without:
  - schema changes documented
  - tests added/updated
  - backward compatibility notes
- Prefer capability-driven design:
  - task declares requirements
  - nodes advertise offers
  - scheduler matches deterministically

## Definition of done (per phase)
- Phase acceptance criteria met (see `docs/06-roadmap.md`)
- Unit + integration tests passing per `docs/05-testing-plan.md`
- Security checklist reviewed per `docs/07-security.md`

