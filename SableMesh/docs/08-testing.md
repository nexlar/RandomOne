## Testing strategy

### Test goals

- **Correctness**: task state derivation is deterministic and convergent.
- **Interoperability**: protocol messages are parsed/validated consistently.
- **Resilience**: partitions, retries, node restarts, and duplicate work do not break jobs.
- **Safety**: policies prevent tool misuse and secrets leakage.

### Test layers

#### 1) Unit tests (fast, deterministic)

- Event hashing/canonicalization and signature verification
- Task state reducer (replay events → derived state)
- Lease expiry and tie-break logic
- Capability matching and task eligibility filters
- Artifact hashing (BLAKE3) and chunking boundaries

#### 2) Property-based tests

- Randomized event sequences with concurrency to assert:
  - replay determinism,
  - convergence under reordering,
  - idempotency (duplicate events do not corrupt state).

#### 3) Protocol conformance tests

- Golden test vectors for:
  - canonical serialization,
  - event_id hashes,
  - signatures.
- Node-to-node message exchange simulation:
  - capability request/response,
  - job announce + join,
  - artifact request/response.

#### 4) Integration tests (multi-node, local)

Spin up N nodes on localhost and assert:

- mesh formation (bootstrap + mDNS)
- job replication converges (plan + event log)
- task claiming works without duplicates “sticking”
- node restart resumes correctly
- artifact fetch works across nodes

Recommended harness:

- a test runner that launches multiple daemon processes with isolated data dirs and deterministic ports

#### 5) Chaos / fault-injection tests

- network partitions (drop pubsub)
- message delays/reordering
- node kill -9 during task execution
- disk full / artifact corruption (hash mismatch handling)

### Phase 1 (documents) acceptance tests

End-to-end scenario tests:

- Submit a document job manifest
- Require Planner+Writer+Critic+Reviewer roles
- Assert:
  - a final document artifact is produced
  - iterations do not exceed budget
  - acceptance criteria are explicitly satisfied (checked by reviewer role + deterministic rubric)

### Phase 2 (code) acceptance tests (planned)

End-to-end pipeline tests:

- create a small target repo with known failing tests
- run job: implement + test + fix loop
- assert:
  - tests end green OR stop with a clear failure summary and artifacts
  - tool policies are enforced (no shell unless allowed)

### Continuous verification (CI later)

CI should run:

- unit + property tests
- protocol conformance suite
- multi-node integration tests (2–5 nodes)

