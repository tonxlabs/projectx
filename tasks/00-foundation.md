# Foundation and executable contracts

Status: implementation backlog; all cards start not started. Design: [architecture](../docs/02-system-architecture.md), [API](../docs/04-data-api-media.md), D01–D03/D10/D20/D22. Sizes estimate focused engineering effort after dependencies; external procurement and review lead time are additional. Split a card further if implementation exceeds two engineering days. P0 is the first production release baseline; P1 is gated self-service/payment expansion; P2 is optional enterprise/performance/agent scale.

## FND-001 — Pin the workspace toolchain and module boundaries

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: none

**Scope:** Create TS web/admin and Go module skeleton, supported version/lockfile policy and dependency direction checks; no feature implementation.

**Acceptance:** Clean checkout builds both languages; forbidden finance/media dependency fixture fails; exact supported versions and update owner recorded.

**Evidence:** Build log, lockfiles and dependency-check fixture.

## FND-002 — Compile a minimal OpenAPI contract end to end

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-001

**Scope:** Define health, session and problem-response schemas; generate Go/TS bindings and runtime validation for one fixture route.

**Acceptance:** Malformed input rejected; integer-string money round-trip preserves a value beyond JS safe integers; generated contract has no silently omitted security-critical schema rules.

**Evidence:** Contract snapshot, generator conformance output and negative fixture.

## FND-003 — Create migration ownership and runtime database roles

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-001

**Scope:** Set up reviewed migrations, schema classification and separate API, worker, finance and migration grants. Roles are `app_api`, `app_staff`, `app_worker`, `app_media` and `app_migrate` as in the runtime inventory of document 07; grant `record_fixed_fee_earning` to `app_api` only.

**Acceptance:** Runtime cannot DDL/TRUNCATE/edit posted finance records; migration ownership is not used by runtime; forward migration exercised against an empty and prior schema. Migrations run as a one-off task inside the network under `app_migrate`; every migration sets `lock_timeout`; indexes on existing tables build concurrently; CI runs the previous release's tests against the migrated schema; an unclassified new table fails the check.

**Evidence:** Real-role SQL grant tests and migration logs.

## FND-004 — Implement scoped database units of work

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-003

**Scope:** Implement actor/workspace/cell transaction context, explicitly scoped queries and deny-by-default RLS helpers; define narrow session/identity bootstrap access.

**Acceptance:** Alternating tenants on one pooled connection never leaks context; missing scope denies; rollback resets state; caller workspace string cannot establish membership. The four pre-context lookups of document 04 are fixed-shape functions: each returns nothing for a wrong input, and the calling role is denied direct reads of the underlying tables; no table has a permissive policy.

**Evidence:** PostgreSQL integration test with actual runtime roles and tenant fixtures.

## FND-005 — Provide a reproducible synthetic local environment

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-001,FND-003

**Scope:** Local Postgres/cache/queue substitutes and provider stubs with seed data; prohibit production data/keys in developer defaults.

**Acceptance:** New checkout starts documented commands; stubs demonstrate timeout/duplicate events; every seeded identity and financial record is synthetic.

**Evidence:** Setup run from clean environment and sample configuration.

## FND-006 — Build the protected CI verification pipeline

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-001,FND-002

**Scope:** Compile, unit/race, dependency/secret and contract checks; isolate untrusted PR execution; produce immutable artifact identifiers.

**Acceptance:** Test secret blocked; untrusted PR cannot obtain deploy credentials; production deployment selects already tested digest rather than rebuild.

**Evidence:** CI positive/negative fixtures and artifact manifest.

## FND-007 — Persist audit events with domain transactions

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-003

**Scope:** Implement append-only audit event contract and transactional writer with data allowlist; restricted read/export surface.

**Acceptance:** Business mutation and required audit commit together or both fail; tokens/addresses/raw media never enter event payload; API cannot rewrite committed audit. A gap in the audit sequence is detected and alerts; archived audit segments verify against their recorded hash.

**Evidence:** Audit rollback, redaction and role-denial tests.

## FND-008 — Implement relational outbox and consumer inbox

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-003,FND-007

**Scope:** Create lease, event envelope/version, bounded dispatch query and unique consumer receipt schema; no provider calls yet.

**Acceptance:** Crash after state commit preserves event; duplicate local consumer effect commits once; transaction rollback cannot leave processed receipt without effect.

**Evidence:** Fault-injection transaction fixtures and schema keys.

## FND-009 — Add safe tracing and request correlation

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-002

**Scope:** Instrument Go request/database and TS error boundary with redacted structured logs and metrics; explicitly omit private UI session replay.

**Acceptance:** Trace propagates across original event IDs; signed URLs/cookies/request bodies absent in captured telemetry; metric labels exclude tenant/user unbounded cardinality.

**Evidence:** Telemetry capture inspection and label-budget test.

## FND-010 — Implement audited server-side feature gates

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-003,FND-007

**Scope:** Environment/cell/tenant capability flags with safe defaults, reason, expiry and privileged changes; flags cannot override authz.

**Acceptance:** Client edits cannot enable feature; unknown flag disables risky action; kill switch blocks new effects while preserving owed obligations and reconciliation.

**Evidence:** Flag-state matrix and audit fixture.

## FND-011 — Bound Go HTTP and dependency resources

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-002,FND-009

**Scope:** Request/header/body deadlines, goroutine and pool ceilings, cancellation propagation and graceful shutdown for API skeleton.

**Acceptance:** Slow client and huge body terminate within configured limits; deployment SIGTERM drains safely; dependency cancellation releases connections.

**Evidence:** Resource-limit test logs and shutdown timeline.

## FND-012 — Implement idempotent commands and version preconditions

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-002,FND-004,FND-007

**Scope:** Reusable request-key reservation, canonical payload hash, safe response replay and If-Match contract.

**Acceptance:** Idempotency is scoped `(actor_id, operation, key)` and works for commands with no workspace; missing `If-Match` returns 428; changed body same key returns409; stale precondition412; current authz checked before saved result; duplicate actors still rely on separate business invariant keys.

**Evidence:** Concurrent command/revocation contract tests.

## FND-013 — Specify the P0 schema and API contract first

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-002,FND-003

**Scope:** Turn the P0 entity sheet, transition tables, route table and problem-type catalogue of documents 01, 04 and 05 into reviewed DDL and the OpenAPI source in `contracts/`, with generated mocks for the frontend. No handlers.

**Acceptance:** Every P0 table has primary, tenant and unique keys, owner class and row policy; every P0 route has role, idempotency, precondition, success code and problem types; one name per concept across DDL and contract; generated mock server serves the frontend client.

**Evidence:** Reviewed migration set, contract snapshot, classification check output and mock-server run.

## FND-014 — Run a walking skeleton through CI

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-004,FND-005,FND-006,WEB-001

**Scope:** One web page, one stub-authenticated session and one RLS-protected read, built and run end to end in CI on the local environment, with a real-browser test harness driving it. PLT-005 deploys the same skeleton as soon as a cell exists.

**Acceptance:** CI fails if the page cannot read its own tenant's row or can read another tenant's; the browser harness runs headless in CI and is reused by later browser suites; the same artifact digest is what PLT-005 deploys.

**Evidence:** CI run with browser trace and cross-tenant negative result.
