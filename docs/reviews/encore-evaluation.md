# Encore framework evaluation

Checked 11 November 2026 against the Encore repository (github.com/encoredev/encore, release v1.58.8) and the official documentation at encore.dev/docs. Nothing was run; findings come from documentation and source. Items marked "unverified" need the spike in section 4 before being relied on.

## 1. Verdict

**Do not adopt Encore for this design. Stay with plain Go as specified.**

Encore.go is actively maintained and MPL-2.0 licensed, so it is a legitimate option in general. It conflicts with invariants this design treats as release gates:

- **Encore Cloud (managed, deploying into our AWS)** gives each service a blanket read/write/execute role on its whole database and re-applies those grants on every deploy. It runs migrations from Encore's control plane, which keeps a standing role with `CREATEROLE` in production Postgres. By default it stores secrets and request-payload traces in Encore's US infrastructure.
- **Encore.go self-hosted** removes those problems, and with them most of the benefit. We would still write the Terraform, migrations, scheduler and outbox, while taking on a forked Go toolchain, a fixed error format and a mandatory `encore build` step.

## 2. Fit against our requirements

| Requirement (source) | Encore Cloud | Self-hosted Encore.go |
|---|---|---|
| Forced RLS, non-owner runtime role, transaction-local tenant context (03, 04) | Works | Works |
| Different database roles and grants per process: API, worker, finance, staff, migration (03 section 6, FND-003) | **Not supported.** One Encore-created role per service with blanket grants, re-applied each deploy | Works: each task injects its own credentials. Password auth only |
| Migration authority time-limited and unavailable to runtime (03, 07) | **Conflicts.** Third-party control plane holds standing admin | Works: we run migrations ourselves |
| Local tests with production-shaped roles (FND-004, REL-002) | **Not possible** under `encore test`: local role has cluster-wide read/write | Same limitation |
| Transactional outbox with our envelope and leased dispatcher (D10) | Own code. Encore's outbox package is v0.1.1, last updated August 2025, with a fixed four-column table | Same |
| Per-consumer inbox dedupe in the same transaction | Works | Works |
| Queues | SNS to SQS, at-least-once, retry policy, dead-letter queue per subscription. No delayed publish, no visibility heartbeat, concurrency defaults to 1 | Same; dead-letter queue is our own Terraform |
| Recurring scheduler with unique slot key and catch-up (06) | Cron is triggered by Encore's control plane. Catch-up and overlap are undocumented | **Cron is not triggered at all.** Own scheduler needed |
| Per-process least-privilege IAM | Per service, generated. Process grouping is all-in-one or one per service | Our own Terraform |
| Contract-first OpenAPI (D22) | **Inverts** to code-first; OpenAPI generation is marked experimental | Same |
| Problem-details errors and status 412 (04, 12) | **Not supported** on typed endpoints: fixed `{code, message, details}` and status map | Same |
| Presigned multipart upload with size bounds and exact-version grants (D21) | Not supported by the storage API; use the AWS SDK directly | Same |
| Atomic token-bucket rate limit, fail-closed per class (D09) | Not expressible in the cache API; use a Redis client directly | Same |
| OpenTelemetry tracing (07) | **No documented OpenTelemetry export for Go.** Own trace format | Same |
| Log redaction | Log fields are not redacted; only trace payloads via field tags | Same |
| Data residency (11) | Application data stays in our region. Secrets, trace payloads and database admin capability go to a US processor | Stays with us |
| Tenant fairness, durable workflows | None. Encore's docs point to Temporal | None |

Also relevant:
- Go is not Encore's lead SDK. TypeScript is the default, and some documentation exists only for it.
- Encore Cloud list pricing is $49 per member per month, $99 per AWS environment, and $2.50 per resource per environment. That is roughly $400 to $500 a month for three people and two environments, before AWS (estimate).
- Leaving Encore later means rewriting routing, error mapping, resource wiring, the test harness and CI.

## 3. What Encore would have given us, and the cheaper way to get it

| Encore benefit | Plain-Go equivalent already in the plan |
|---|---|
| One-command local environment | FND-005: Docker Compose with Postgres, Valkey and LocalStack |
| Generated TypeScript client | FND-002: generate from the checked-in OpenAPI contract |
| Generated infrastructure and IAM | PLT-001 to PLT-006: reviewed Terraform, which D29 requires anyway for permission diffs |
| Tracing dashboard | FND-009 and PLT-019: OpenTelemetry to a managed backend |

The honest cost of staying with plain Go is one to two weeks of boilerplate that Encore would hide: routing glue, the SQS consumer loop and Terraform.

## 4. Spike, only if the decision is reopened

One to two days, one app with `api`, `worker` and `finance` services, one database, one topic, one bucket. Pass or fail:

1. Forced RLS under Encore's driver: alternating tenants on one pooled connection never leak; missing context returns no rows.
2. Self-hosted role separation: the `api` image is denied `INSERT` on the ledger and `EXECUTE` on the posting function; the migration role is in neither image.
3. Encore Cloud role separation: a `REVOKE` plus a role-targeted policy survives two consecutive deploys.
4. Own outbox table with our envelope: kill between publish and mark; the duplicate is deduped by the inbox insert.
5. A handler running past the acknowledgement deadline: is it redelivered while still running?
6. Return 412 with a problem-details body from a typed endpoint.
7. Cookie auth, exact-origin CORS and CSRF middleware from a hosted frontend origin, including raw endpoints.
8. `go build ./...` without the Encore CLI; record the pinned Go version.

## 5. Not verified

- Whether the Mumbai region is selectable in Encore Cloud.
- Whether custom revokes or policies survive Encore Cloud's per-deploy re-grant (the provisioner is closed source).
- Cron overlap and catch-up behaviour.
- Request size limits and timeouts in the Go runtime.
- Whether the cache client works against Valkey.
- Encore's current data-processing terms and audit status.
