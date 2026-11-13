# Performance, caching, rate limits, and asynchronous reliability

Status: proposed design, 11 November 2026. These are implementation requirements and testable targets, not claims that infrastructure or controls already exist. Decision IDs D08–D10 are adversarially reviewed below; deployment and recovery are in [deployment and operations](07-deployment-operations.md).

## Capacity assumptions and authority

The following baseline applies **per active regional cell**, not as shared capacity for India and Europe. The India candidate uses one writable AWS region in Mumbai, two API tasks across availability zones, independently deployed worker pools, and one PostgreSQL primary with a synchronous managed standby. An EU cell is separately gated and sized under [regional data design](11-europe-data-security.md); it has independent permissions, data, limits, queues, recovery records and capacity budgets. There is no cross-cell failover, shared session authority or global financial balance.

Budget for 100 sustained API requests/second, bursts of 500 requests/second, 50 concurrent media jobs waiting, and a separate 10× campaign launch stress scenario. These are synthetic sizing inputs pending production measurements, not demand forecasts. Benchmark representative tenant sizes, mobile networks in each enabled market, slow providers, and noisy neighbors before purchasing capacity or promising SLAs. Provision each additional cell only after its demand, budget and operator gates pass; do not assume the fixed infrastructure floor is free when regional traffic is low.

PostgreSQL owns campaign state, permissions, sessions, subscription entitlements, financial records, job intent, and durable deduplication. Cache entries, queue delivery state, search indexes, analytics projections, and provider callbacks cannot independently establish these facts. A synchronous API success means the authoritative transaction committed; an asynchronous `202` means the job intent committed, not that the external action completed.

## D08: caching without extending access

Decision: use managed Redis/Valkey for disposable read acceleration and request limits. Avoid caching until a measured query requires it. Use separate cache and limiter deployments or enforce resource isolation so cache eviction cannot erase security counters. PostgreSQL is the authority; losing Redis must never lose a payment, permission change, or accepted job.

| Data | Placement and starting TTL | Key and invalidation contract |
| --- | --- | --- |
| Public marketing pages | Vercel CDN; 5 minutes, stale while revalidate 5 minutes | Locale, published revision, path. No cookies, private records, or personalized fragments. Explicit purge for removal requests. |
| Public opted-in creator profile | No CDN/browser cache at launch; optional server-side projection cache 60 seconds | Public profile ID, publication revision, language. Every read first checks live publication state at origin; visibility withdrawal blocks new reads. Never include contact/payment data. |
| Tenant campaign summaries | Server cache; 15 seconds if justified | Environment, schema version, tenant ID, object ID, object revision, filter hash, permission-dependent view. Authorize live before accessing the cached representation. |
| Search results | Cache IDs and public/redacted fields; 30 seconds | Tenant, permission view, normalized filter hash, sort, cursor, index generation. Re-authorize every returned object and paginate after filtering without leaking inaccessible counts. |
| Sessions, membership, revocation, entitlements | Authoritative PostgreSQL read; no authorization decision cache at launch | No positive authorization decision may survive revocation through a stale cache. If authority is unavailable, protected requests fail closed. |
| Balances, payout eligibility, approval rights | No shared response cache | Read authoritative rows inside the operation's transaction and locking protocol. |
| Signed media capabilities | Do not cache/share capability responses | Mint only after current authorization; URL lifetime is bounded, not instantaneous revocation. |

Private API responses use `Cache-Control: private, no-store`, including errors and exports containing personal data. Browser persisted stores, service workers, and CDN rules must not override this. Clear client query state on logout and tenant switch. Vercel renders the public shell and public pages; private screens fetch from the Go API after authentication. Public server rendering must not forward authentication cookies or embed private JSON in HTML.

Use cache-aside with bounded TTL jitter, short per-key refresh leases, and maximum object sizes. A cache miss must have a per-endpoint concurrency cap to avoid a thundering herd against PostgreSQL. Refresh locks are performance hints; never use them for money or authorization exclusion. Publish invalidation through the transactional outbox. TTL bounds missed invalidation, but TTL alone is unacceptable for visibility withdrawal: gate every read against live publication/access state. Cache failures may bypass to the database only while the database budget has headroom; otherwise return a retryable `503`.

Adversarial challenge: adding a tenant ID to a key does not prove authorization, and an old administrator response can disclose fields to a newly downgraded member. Resolution: authorize before lookup, cache only a response class the current permission set can receive, and prohibit permission-bearing response caches initially. A shared cache also makes poisoning and memory exhaustion a cross-tenant failure. Restrict writes to backend identities, use TLS and network isolation, validate cached payload versions, impose per-tenant memory/key quotas, and avoid raw user-controlled key names.

Alternative: no Redis and indexed PostgreSQL reads is preferable for a small initial launch; add Redis only after load evidence. An in-process cache is cheaper but inconsistent across instances and deployments. Residual risk: an already delivered browser response or signed URL cannot be recalled; sensitive documents need an authenticated streaming endpoint if immediate revocation is mandatory.

## D09: layered limits and budgets

Decision: combine edge abuse controls with an atomic distributed token bucket per route class. Business quotas are durable PostgreSQL constraints; they are not implemented as expiring Redis counters. Evaluate all applicable scopes: environment/global, tenant, principal, credential/client, route, and trusted source IP. A principal can belong to multiple tenants; user-wide limits prevent tenant hopping. Avoid relying on IP alone because Indian carrier NAT can group unrelated users.

The following are **starting defaults**, adjustable through versioned configuration after load and abuse tests. The API returns `429` and a bounded `Retry-After`; use a generic response for account-recovery endpoints so counters do not expose account existence.

| Route class | Initial limits | On distributed limiter failure |
| --- | --- | --- |
| Public catalog/search | 60/minute/IP, burst 20; 5 concurrent expensive searches/tenant | Bounded per-instance emergency allowance, global ingress cap, reduced query complexity; `503` once budget is exhausted. |
| Authenticated reads | 300/minute/user and 3,000/minute/tenant; burst 30/user | Same bounded degradation; current session and authorization still require authority. |
| Campaign mutations | 60/minute/user, 600/minute/tenant; burst 10/user | Fail closed with `503`, never silently disable limits. |
| OTP/send/recovery | 5/15 minutes/destination, 20/hour/IP, 3/minute/device heuristic; provider spend cap | Fail closed. Destination keys are keyed hashes; do not disclose which scope triggered. Progressive friction, not permanent account lockout. |
| Login verification | 10/15 minutes/account+IP and independent IP budget | Fail closed; recovery and support paths must not bypass verification. |
| Upload initiation | 20/hour/user; 2 active uploads/user; 5 GiB/day/tenant launch cap | Fail closed for new URLs; already issued capabilities remain bounded by expiry and storage policy. |
| Export/report/AI request | 5/hour/user, 20/hour/tenant; 1 active export/tenant | Fail closed; durable job quota prevents queued work from defeating request limits. |
| Payout beneficiary changes and release actions | 5/hour/user and 20/hour/tenant, plus step-up and dual approval where required | Fail closed; availability cannot override money controls. |
| Provider webhooks | Separate provider-specific ingress and worker budgets, measured from contract | Validate signature, size, replay and event uniqueness first; retain durable accepted intent. Do not use a shared consumer-IP limit that blocks a provider fleet. |

Authenticate and validate body size cheaply before expensive work. Deny giant JSON, excessive filter cardinality, regex-like expensive searches, unbounded page sizes, multipart part explosions, and repeated equivalent exports. Define trusted proxies explicitly; ignore arbitrary browser `X-Forwarded-For` values and derive IP only from the verified ingress chain. An atomic Redis script applies token refill and debit together; a negative result from any scope denies the request. Exact cross-scope refund is unnecessary, but failure must never grant a token twice.

Webhooks receive `2xx` only after durable inbox commit. If inbox persistence is unavailable, return a retryable failure and reconcile against the provider later. Limit unauthenticated invalid webhook traffic at the edge without starving valid callbacks. Internal retries consume their own dependency budgets rather than reusing customer request quotas. Readiness, liveness, and observability endpoints are private or tightly scoped so they cannot bypass limits as public expensive routes.

Adversarial challenge: globally failing open enables denial of wallet; globally failing closed turns Redis into an unnecessary outage dependency. Resolution: class-specific degradation, isolated counters, per-instance ceilings multiplied by a hard maximum replica count, durable spend caps, and a tested kill switch for nonessential work. Residual risk: attacker-controlled destination hashes and rotating IPs still cost memory; apply key TTLs, cardinality caps, anomaly detection, and provider-level billing alerts. Do not log raw phone numbers or authentication secrets to diagnose limits.

## D10: durable jobs and external effects

Decision: transactional PostgreSQL outbox plus SQS standard queues; at-least-once processing with explicit idempotency. A managed queue reduces operational burden but does not provide exactly-once business effects. SQS documents that duplicates can occur and consumers must be idempotent. [AWS delivery semantics](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html)

```mermaid
sequenceDiagram
    participant API as Go API
    participant DB as PostgreSQL
    participant O as Outbox dispatcher
    participant Q as SQS
    participant W as Worker
    API->>DB: Transaction: business change + outbox event
    DB-->>API: Commit
    O->>DB: Lease due outbox rows
    O->>Q: Publish event ID + versioned envelope
    O->>DB: Mark published after acknowledgement
    Q->>W: Deliver, possibly more than once
    W->>DB: Validate tenant, state, and deduplication
    W->>DB: Transaction: domain effect + inbox completion
    W->>Q: Acknowledge after commit
```

Outbox rows use the canonical contract in [data and APIs](04-data-api-media.md): `event_id`, `workspace_id`, `aggregate_id`, `aggregate_version`, `event_type`, `schema_version`, `occurred_at`, `correlation_id`, `causation_id` and `payload_reference`; the outbox additionally records dispatch state. Never place tokens, bank details, full contracts, or unbounded media in queue messages. Dispatch leases expire; publishing followed by a crash before marking published intentionally produces a duplicate. Batch with `FOR UPDATE SKIP LOCKED`; renew leases only while work is healthy. Queue expiry is not the source of job truth.

**Retention (ordering is a correctness rule).** If an inbox row is pruned while a copy of its message can still be delivered, the effect repeats. So inbox retention must exceed every place a message can wait.

| Store | Retention | Reason |
|---|---|---|
| SQS queue | 4 days | Message lifetime |
| Dead-letter queue | 14 days | Time to diagnose and replay |
| Outbox rows, after publish | 35 days | At least the point-in-time-restore window (30 days), so a restored database can re-derive what was published |
| Inbox rows | 60 days | Must exceed outbox 35 + queue 4 + dead-letter 14 = 53 days |
| Idempotency responses | 24 hours | Business keys on the domain rows are permanent |

Both tables are range-partitioned by month on creation time and pruned by dropping whole partitions, never by `DELETE`. A dead-letter replay older than the inbox window is refused and handled as a manual case.

Each consumer has a durable unique `(consumer_name, event_id)` inbox key. For database-only effects, acquire the inbox entry, validate current aggregate version and allowed transition, perform the effect, and mark complete in the **same transaction**. Recording `processed` before the effect commits loses work; recording it afterward in another transaction repeats work. Out-of-order events either become harmless no-ops based on version, wait for a prerequisite, or rebuild a projection from current state. Never use delivery order as an authorization or ledger invariant.

External effects need a different protocol: reserve a durable intent with a unique business key, record attempt and provider idempotency key, call the provider outside the database transaction, and record the result. On timeout, mark `outcome_unknown`; query provider state or reconcile before a new attempt. Retransmission of the same immutable external attempt uses the same provider key within its documented retry/retention contract. A payout intent survives across attempts: only authoritative terminal failure guaranteeing no disbursement permits a newly approved attempt and new key, as specified in [money and attribution](05-money-attribution.md); unknown outcomes never permit this. No provider idempotency support means manual resolution or an explicitly safe operation, not blind retries. Payout and subscription processing follow the financial design's state machine; queue acknowledgements cannot establish that money moved.

Job classes at launch. The processes, roles and queues that run them are listed once, in the [runtime inventory](07-deployment-operations.md):

| Class | Queue/pool | Concurrency and priority |
| --- | --- | --- |
| Payment events, reconciliation (P1) | Dedicated financial queue and role | Small fixed concurrency, durable per-account constraints, no competition with media. |
| Notifications | Separate queue | Per-provider token budget, per-tenant pending cap, unsubscribe and current access rechecked at send. |
| Media scan/transcode | Isolated workers and queue | CPU/memory/time/file caps; no finance credentials or general outbound network. |
| Reports, imports, analytics | Low-priority pool | One active heavy job/tenant initially, chunked progress, cancellable. |
| Outbox/invalidation | Small dedicated dispatcher | Alert on oldest unpublished age; cannot be starved by user jobs. |

Queue partitioning isolates resource contention, not tenant authorization. Workers revalidate the referenced tenant/object relationship using a least-privilege service role. A user-triggered export is authorized both on creation and download; permission withdrawal prevents delivery even if processing already completed.

## Retry, scheduling, and replay protocol

Use bounded exponential backoff with full jitter; starting policy is 1, 2, 4, 8, 16, 32 seconds up to 5 minutes, maximum 8 application attempts or the job deadline. Respect provider `Retry-After` within a global deadline. Classify permanent invalid input/permission failures as nonretryable; circuit-break unhealthy dependencies. Never retry non-idempotent external writes solely because a TCP request timed out. Retries at HTTP client, worker, and queue layers must share one attempt budget to avoid multiplicative storms.

The attempt count lives in the job's database row and is incremented in the transaction that starts an attempt. SQS `ApproximateReceiveCount` counts receives, not attempts: a visibility timeout or a deploy raises it without any work being tried. Use it only as a backstop, with the redrive limit set well above the application limit (start at 20). Fargate gives a stopping task at most 120 seconds, so any job that can run longer checkpoints its progress in its row and resumes from the checkpoint.

Start SQS visibility above the measured normal job runtime; heartbeat while processing and bound the total job duration. If a worker loses its lease, stop or finish only through the idempotent protocol. SQS visibility does not guarantee exclusion and is bounded by the service; split very long work into resumable chunks. [AWS visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)

After the configured delivery limit, send to a DLQ and preserve the original event ID, schema version, attempts, redacted error, tenant and trace metadata. Alert on any financial DLQ entry and on nonfinancial oldest age/volume thresholds. Replay is a controlled operation: diagnose, repair or deploy a compatible handler, select IDs, dry-run current state, limit rate, and audit the operator. Replays keep original business idempotency keys. Financial unknown-outcome events require reconciliation before replay; a bulk “retry all” button is prohibited. DLQ is not a permanent archive or a replacement for source-of-truth recovery.

**Scheduler (D41).** Any number of worker tasks may run the scheduler loop; the database serializes them. There is no leader and no "single owner", because a rolling deploy always runs old and new tasks together.

- `scheduled_action(id, kind, workspace_id, subject_id, due_at, state, attempts, payload_ref)` with `UNIQUE(kind, subject_id, due_at)`. Domain commands insert one-off actions (offer expiry, upload-session expiry, review reminder, payment-report escalation, license expiry, grant expiry) in their own transaction.
- Drain: `SELECT … WHERE state = 'due' AND due_at <= now() ORDER BY due_at FOR UPDATE SKIP LOCKED LIMIT n`, perform or enqueue through the outbox, mark done, commit. Two drainers never take the same row.
- Recurring work (retention sweeps, reconciliation polls): a `schedule` row holds `next_slot`. A drainer locks the row, inserts the slot's action with `ON CONFLICT DO NOTHING`, advances `next_slot`, commits.
- Catch-up after downtime: slots older than the schedule's `catch_up_window` (default 24 hours for sweeps, 0 for reminders) are skipped and counted, not replayed.
- Each action re-checks current state before acting: an expired offer that was already accepted is a no-op.
- SQS delay is at most 15 minutes and is used only for short retries, never as the scheduler.

This is why no workflow engine is needed at launch. PLT-021 builds it.

Recurring tasks have a durable unique `(schedule_id, scheduled_for_utc)` key. A scheduler records intent and advances its watermark transactionally, with an explicit catch-up window after downtime. Database uniqueness is authoritative; advisory locks merely reduce duplicate attempts. Tenant-local campaign deadlines retain timezone plus resolved UTC timestamp and reject ambiguous DST inputs when relevant. No production cron in previews. Retain cancellation tombstones so retries cannot resurrect deleted work.

On `SIGTERM`, mark the task unready, stop accepting requests/jobs, drain HTTP within the configured deployment grace period, heartbeat active jobs while they can safely complete, and release unfinished leases/checkpoints. Do not acknowledge incomplete work. A forced termination must be equivalent to the duplicate-delivery test. Configure Go request body/header/read/write/idle timeouts, database statement deadlines, HTTP transport pools, and cancellation propagation; no unbounded goroutines or background work tied only to a request process.

## Database and dependency capacity budgets

Connection pools require a global budget across normal operation, autoscaling, deployments, scheduled jobs, and operators. Example only: if the selected database is load-tested for a safe ceiling of 200 connections, reserve 40 for maintenance/recovery. Allocate API 60, workers 40, dispatcher/reconciliation 20, and deployment surge 40. The configured **maximum simultaneous** replicas times each pool maximum must fit this budget, including old and new tasks during rollout. Starting replicas may be below this ceiling. Recalculate against actual instance configuration before launch; `max_connections` is not a throughput target.

Queue requests for a connection for a bounded time, then return a retryable overload response. Measure wait time, transaction time, locks, slow queries, and replica lag. Avoid one connection per request. Use short transactions and indexed tenant-qualified predicates; keyset pagination for large lists; batch bounded reads instead of N+1 queries. Read replicas are optional for stale-tolerant analytics, never for revocation, balances, or approval checks. If adding transaction pooling, initialize tenant/RLS context with transaction-local settings on **every** transaction and test rollback/reset; session-scoped tenant state is prohibited.

Worker autoscaling follows oldest job age and dependency headroom, not queue depth alone. Cap task count, database connections, provider requests/second and media spend. A consumer on an SQS standard queue cannot choose whose message it receives, so fairness is applied at admission, not at dispatch (D41). At launch: a per-tenant cap on active and pending jobs per class, checked atomically when the job is accepted (over the cap returns `429`), plus a global concurrency cap per class and upload quotas. Track per-tenant oldest age. Small tenants must make progress during a large export; REL-006 measures this. If caps prove insufficient, the escalation is SQS fair queues as described in [events and scaling](13-events-workflows-scaling.md), not a database dispatcher. Weighted round robin is not built. Do not poll many empty queues aggressively; use long polling and bounded batches.

## Provisional objectives and acceptance tests

Launch service objectives are engineering targets, not a contractual SLA: 99.5% monthly successful availability for valid ordinary API requests, measured end to end (the chain of frontend host, identity provider, API and database, with no 24-hour staffed cover, does not support 99.9%; revisit once on-call cover exists); server-side p95 reads under 300 ms and writes under 500 ms excluding provider work; p95 interactive page usable under 3 seconds on a defined representative mobile test; 99% notification jobs started within 2 minutes and media jobs within 10 minutes at the published workload. Measure end-to-end synthetic availability across frontend, identity, API and database as well as individual components. Treat planned maintenance and customer-visible dependency failure as customer downtime. Separate intentional policy rejections from overload-induced failures; excluding `429` from an API SLI must not hide a separate saturation/denial SLI.

Accepted financial intent has a stronger invariant than latency: no untracked intent, duplicate release, or silently discarded unknown outcome. Page operators for reconciliation drift rather than defining correctness as a percentage allowance. Record oldest outbox, queue and unknown-outcome ages. The disaster recovery objectives and financial fencing procedure live in the operations document.

Before launch demonstrate:

1. Revocation, tenant switch and role downgrade never return a previous user's cached representation, including CDN/browser caches and mixed deployments.
2. Redis loss and full-cache eviction follow every route's failure policy; OTP/payment limits cannot disappear, and read degradation does not exhaust PostgreSQL.
3. Duplicate, delayed, reordered and expired messages; crashes before/after commit, provider call and acknowledgement; DLQ replay; all preserve domain invariants.
4. Tenfold bursts, one abusive tenant, large uploads and expensive filters stay inside connection, queue, CPU, memory and provider-spend budgets. Small tenants continue progressing.
5. Termination mid-job, database failover, clock skew, dependency timeout and schedule catch-up recover without lost intent or repeated financial effects.
6. Every cache entry and trace field is checked for private data and cross-tenant leakage. Performance tests use synthetic data and a defined load model.

Adversarial residual risks: all starting limits need production calibration; a single database remains a throughput and regional failure boundary; managed services reduce maintenance but do not remove application-level deduplication or operational ownership. Revisit the design when measured saturation, regional requirements, or workload isolation justify it, rather than introducing microservices or global writes preemptively.

## Scaling extension

[Events, workflow and scaling decisions](13-events-workflows-scaling.md) extend this baseline with conditional SNS fanout, explicit route delivery records, stack privilege boundaries, measured scaling triggers and protected capacity for financial/privacy work. They preserve the numeric targets and fail-closed policies here; optional fanout or agent workers do not weaken them.
