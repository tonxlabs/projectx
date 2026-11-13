# Platform, event delivery and performance tasks

Status: **NOT STARTED** for every task. These are implementation slices, not evidence of completion. Design: [events/workflows/scaling](../docs/13-events-workflows-scaling.md), [reliability](../docs/06-performance-reliability.md), [operations](../docs/07-deployment-operations.md). S means up to one engineering day; M means up to two, assuming dependencies and reviewed reusable modules exist. Cloud/provider waiting time is excluded. Split any slice that exceeds this estimate before starting; do not compress review/testing to fit. P0 gates the first production release; P1 gates payment/self-service expansion; P2 is conditional enterprise/performance/agent scale. Dependencies are concrete task IDs in the shared backlog.

## PLT-001 — Define IaC state and effective-permission contracts

- Status: Not started
- Gate: P0
- Owner: Platform engineer and security reviewer
- Size: S
- Depends on: FND-001, REG-001, PLT-017
- Scope: Commit state/module inventory, per-cell output descriptor schemas and apply-role action/resource matrix from D29; no resources deployed in this slice.
- Acceptance: Each state has one accountable owner and explicit allowed readers/writers. A fixture giving application deploy `iam:PassRole` on finance, cross-cell state read or bootstrap trust modification fails policy review/checks. No dependency cycle exists between state outputs.
- Evidence: Reviewed IaC boundary manifest, negative policy fixtures and acyclic dependency report.

## PLT-002 — Bootstrap one nonproduction state backend and federated apply identity

- Status: Not started
- Gate: P0
- Owner: Platform engineer
- Size: M
- Depends on: PLT-001, FND-006
- Scope: Wire the reviewed encrypted/versioned/locked state backend and GitHub OIDC apply role for one nonproduction cell; production remains a separate gated promotion.
- Acceptance: Correct protected workflow can plan/apply an inert test resource. Wrong repository/ref/environment/audience is denied; an untrusted PR cannot read state or assume the role. Concurrent apply demonstrates locking. Plan artifacts expire under the configured short retention and do not become public.
- Evidence: Sanitized successful/denied assumption traces, lock contention test and state/artifact access policy output.

## PLT-003 — Instantiate private network boundaries for one cell

- Status: Not started
- Gate: P0
- Owner: Platform engineer
- Size: M
- Depends on: PLT-002, PLT-017
- Scope: Instantiate reviewed VPC/subnet/security-group/ingress and controlled egress modules; publish only versioned network descriptors.
- Acceptance: Only approved ingress reaches the test API; database/cache test listeners cannot be reached publicly. Untrusted decoder test cannot reach application database, credential metadata or unapproved destinations and has no ambient cloud credentials; its exact-job storage capability works. The separate trusted queue supervisor/orchestrator retains only its documented workload credential path, never shared with decoder execution. No route silently targets the other regional cell.
- Evidence: Network path tests, reviewed IaC plan and descriptor schema validation; no production customer data.

## PLT-004 — Wire durable-data protection settings

- Status: Not started
- Gate: P0
- Owner: Platform engineer and data owner
- Size: M
- Depends on: PLT-003, FND-003
- Scope: Apply approved modules for private PostgreSQL/storage protection, KMS references, deletion protection and backup/lifecycle settings in the test cell. Schema design and full recovery drill are separate prerequisites/tasks.
- Acceptance: Runtime role cannot alter backup retention, delete keys or destroy the database. A destructive plan fails the normal pipeline. Configuration distinguishes 30-day PITR and maximum 35-day snapshot copies; copied snapshots preserve original-age expiry metadata. Held test objects are excluded from ordinary lifecycle cleanup.
- Evidence: Configuration snapshot, denied calls and destructive-plan rejection report; lifecycle test fixtures.

## PLT-005 — Deploy one API and isolated worker smoke image

- Status: Not started
- Gate: P0
- Owner: Platform engineer
- Size: M
- Depends on: PLT-004, FND-006, FND-011
- Scope: Wire immutable image digests, health/graceful-stop configuration, ordinary task/execution roles and separate restricted-runtime deployment identities using the reviewed modules.
- Acceptance: API and dummy media worker start across the configured availability-zone layout. Worker cannot retrieve finance/identity secrets or write approved-media destinations. Ordinary deploy role cannot pass/modify finance roles. SIGTERM stops intake and leaves incomplete work unacknowledged. Untrusted image provenance fails promotion. The image deployed is the FND-014 walking skeleton, reached through the real ingress.
- Evidence: Smoke deployment, IAM denial tests, termination trace and rejected artifact record.

## PLT-006 — Provision work queues with bounded redrive policies

- Status: Not started
- Gate: P0
- Owner: Platform engineer
- Size: S
- Depends on: PLT-005
- Scope: Instantiate media, notification, batch and finance queue/DLQ modules with explicit encryption, retention, visibility, receive budget, allowed producer/consumer and alarm descriptors. No SNS required.
- Acceptance: Unauthorized cell/role send, receive and redrive fail. Poison fixture reaches its processing DLQ after the configured bounded attempts; no normal worker can read another class's queue. Retention is explicit and agrees with the source repair policy.
- Evidence: Queue configuration diff, denied SDK calls and poison-message trace/alarm receipt.

## PLT-007 — Implement the transactional outbox dispatcher

- Status: Not started
- Gate: P0
- Owner: Go backend engineer
- Size: M
- Depends on: PLT-006, FND-008
- Scope: Implement lease-based bounded dispatch for one reference domain event and per-destination delivery rows; use canonical versioned envelope and original event IDs.
- Acceptance: Crash after send/before published marking produces a duplicate carrying the same ID. Crash before source transaction commit produces no event. One failed destination does not mark other required delivery complete or lose its retry intent. Lease expiration permits recovery without unbounded busy polling.
- Evidence: Database/queue integration test with injected crash points and committed-delivery reconciliation output.

## PLT-008 — Implement the consumer inbox transaction wrapper

- Status: Not started
- Gate: P0
- Owner: Go backend engineer
- Size: M
- Depends on: PLT-007, FND-004, FND-008
- Scope: Integrate the FND-008 database wrapper with real queue receive/visibility/acknowledgement handling, preserving `(consumer,event_id)` uniqueness, current tenant/cell context, aggregate-version guards and explicit permanent/retryable classification.
- Acceptance: Deliver one event concurrently 100 times; one local business effect commits. Kill before/after commit and verify retry does not lose/repeat the effect. Wrong-cell/tenant envelope and stale forbidden transition fail. A second consumer can process the same event independently. The attempt count is kept in the job row; the SQS receive count is only a backstop; a job longer than the task stop window resumes from its checkpoint.
- Evidence: Concurrent real-DB tests, row counts/invariant assertions and malformed envelope fixtures.

## PLT-009 — Exercise external-effect ambiguity with a fake provider

- Status: Not started
- Gate: P1
- Owner: Backend engineer and finance reviewer
- Size: M
- Depends on: PLT-008, FND-012
- Scope: Implement the shared intent/attempt adapter test harness for a single fake external operation; domain financial state/ledger remains owned by finance tasks.
- Acceptance: Provider accepts then drops connection: attempt becomes UNKNOWN, reserve persists and retry uses original immutable key under the fake contract. Cancellation cannot report that accepted work was undone. Only a proven no-disbursement terminal failure allows a newly approved attempt. Multiple retry layers cannot exceed one shared attempt budget.
- Evidence: Deterministic provider fault fixtures, call-count assertions and approval/key lineage report.

## PLT-010 — Implement limiter outage and overload policies

- Status: Not started
- Gate: P0
- Owner: Backend/platform engineer
- Size: M
- Depends on: PLT-005, IAM-005, IAM-006
- Scope: Implement configured route-class atomic token buckets and bounded local degraded-read allowance; use trusted ingress IP parsing and keyed destination identifiers. Also the launch fairness controls of D41: per-tenant active and pending job caps per class checked atomically at admission, and a global concurrency cap per class.
- Acceptance: Redis outage returns retryable failure for sensitive mutations/OTP/upload initiation; cheap reads remain bounded by replica ceiling and still require current authz. Forged forwarded-IP headers cannot reset limits. Oversized bodies are rejected before expensive work. Explicit 429 and overload503 are separately counted. Parallel enqueue attempts cannot exceed a tenant cap; over the cap returns 429; no 202 without a durable accepted intent.
- Evidence: Deployed-ingress integration/failure test, finite token-consumption trace and redacted telemetry sample.

## PLT-011 — Add durable job admission and tenant fairness

- Status: Not started
- Gate: P1
- Owner: Backend/platform engineer
- Size: M
- Depends on: PLT-008, PLT-010, FND-012
- Scope: Reserve accepted-job capacity atomically and implement bounded tenant/class dispatch for one expensive job type. Add cancellation/deadline handling and dependency concurrency ceilings. Deferred by D41: build only if REL-006 or production shows the PLT-010 caps are insufficient, starting with SQS fair queues.
- Acceptance: Parallel enqueue attempts cannot exceed tenant active/pending limits. A noisy tenant cannot prevent quiet-tenant jobs meeting the declared class start target at tested load. Downstream outage reduces dispatch; it does not increase worker count beyond dependency budget. No 202 is returned without durable accepted intent.
- Evidence: Skewed-tenant load fixture, admission race test and provider/DB concurrent-call maxima.

## PLT-012 — Establish reproducible capacity and unit-cost baseline

- Status: Not started
- Gate: P0
- Owner: Performance/platform engineer
- Size: M
- Depends on: PLT-010, FND-009
- Scope: Add a versioned synthetic workload and one benchmark run against the nonproduction cell, including DB pool budget/rollout surge and offered-versus-completed traffic. Record per-asset byte/CPU counters and regional cost inputs.
- Acceptance: Run 100 sustained requests/second plus a documented 500-request/second burst with realistic mix/skew and report p95, errors, admitted/rejected work and maximum connections. Exceed the tested envelope and demonstrate bounded shedding rather than unbounded connection/goroutine growth. A single noisy media workload cannot starve reconciliation-class test work. Failed targets produce a bottleneck ticket, not a success claim.
- Evidence: Reproducible workload/config revision, raw summarized benchmark results, pool budget calculation and cost-per-completed-effect worksheet with quoted/assumed fields distinguished.

## PLT-013 — Prove cache isolation and bounded fallback

- Status: Not started
- Gate: P0
- Owner: Backend engineer and security reviewer
- Size: M
- Depends on: PLT-010, PLT-012, IAM-011, PRD-003
- Scope: Implement only one measured cache use case and test live authorization/publication gating; if no query benefits, record no-cache result and retain headers/tests.
- Acceptance: Revoke role/unpublish creator then repeat cached query: inaccessible rows, counts and prior DTO cannot appear. Private responses remain no-store through actual ingress. Cache outage obeys database fallback budget and returns bounded503 when exhausted. Cross-workspace key collision fixture cannot disclose data.
- Evidence: Cache cold/warm comparison, browser/header test, revocation fixtures and outage load result; reason if cache intentionally omitted.

## PLT-014 — Test durable replay after lost queue state

- Status: Not started
- Gate: P0
- Owner: Platform/backend engineer and finance reviewer
- Size: M
- Depends on: PLT-008, REG-007, REG-008, FND-010
- Scope: Add one controlled recovery scenario that rebuilds queued reference work from durable source state, using the pre-existing restore/recovery fence contract. This is not the entire regional DR implementation.
- Acceptance: Delete the disposable test queue, recreate it and rebuild only pending work with original IDs. Completed, cancelled, expired-consent and erased-subject jobs cannot repeat. Missing recovery watermark keeps serving/irreversible effects fenced. An email send whose outcome is unknown is not re-sent blindly on replay. Operator selection/rate/reason is audited.
- Evidence: Replay dry-run, before/after source/inbox invariants, recovery denial trace and operator audit record.

## PLT-015 — Evaluate optional SNS fanout with two consumers

- Status: Not started
- Gate: P2
- Owner: Platform/backend engineer and security reviewer
- Size: M
- Depends on: PLT-008, PLT-014
- Scope: Only after independent-consumer need is recorded, compare one domain event delivered through SNS to two isolated SQS subscribers against current direct destination rows. Include delivery-DLQ and processing-DLQ distinctions.
- Acceptance: Both consumers receive their required fact despite one worker outage; filter mismatch and denied queue policy are separately detected by synthetic/checkpoint evidence. Wrong-cell subscription/publish fails. Replay uses original IDs. Report fanout/retry cost and a keep/reject decision; no production SNS rollout implied.
- Evidence: Candidate IaC/test branch, failure matrix, current regional cost calculation and reviewed D28 disposition.

## PLT-016 — Select or defer a workflow engine from one representative flow

- Status: Not started
- Gate: P2
- Owner: Platform/backend engineer and security reviewer
- Size: M
- Depends on: PLT-009, PLT-014
- Scope: If the D28 complexity trigger occurs, implement a bounded sandbox comparison of the current persisted Go flow against one shortlisted engine; document why Step Functions or Temporal is the candidate. Do not migrate live workflows in this slice.
- Acceptance: Demonstrate wait, cancellation, crash after fake-provider acceptance and definition-version change. No private content/secrets appear in execution history; unprivileged history access denied. Cancellation leaves in-flight UNKNOWN explicit and no retry duplicates effect. Compare completed/timeout-heavy costs, regional availability/privacy and operator burden; defer is valid.
- Evidence: Reproducible sandbox flow, sanitized histories, denied access/fault traces and independent decision review. Any adoption requires new small implementation tasks and release gates.

## PLT-017 — Resolve hosting feasibility before fixed infrastructure spend

- Status: Not started
- Gate: P0
- Owner: Platform lead and security reviewer
- Size: M
- Depends on: FND-005, REG-001
- Scope: Compare the current Vercel backend/worker option and the proposed AWS topology using a minimal synthetic Go API/interrupted-worker fixture, vendor capability evidence and actual regional cost worksheets. Limit the sandbox and record untested controls explicitly. If the owner names an AWS operator, this reduces to a priced worksheet for the already selected AWS topology; otherwise compare one managed container platform. Beta worker runtimes are excluded for money and personal data.
- Acceptance: Decision names required cell region, private data access, workload identities, worker stop/retry behavior, on-call owner and maximum approved test spend. Unsupported capability is recorded as failed/unproven, not assumed. No private content or production secret enters either candidate. Chosen hosting may be conditional on subsequent isolation/restore tests; alternative selection reopens affected IaC cards before implementation. The worksheet has quoted prices and includes staging, WAF, NAT, private endpoints and audit services; it is reconciled with the cost assumptions in documents 10 and 18.
- Evidence: Bounded smoke results, dated primary-source/plan evidence, current cost inputs, reviewer disposition and operator acknowledgement. Full restore proof remains PLT-014/REL-005.

## PLT-018 — Configure frontend delivery and exact origin boundaries

- Status: Not started
- Gate: P0
- Owner: Frontend/platform engineer and security reviewer
- Size: M
- Depends on: FND-006, IAM-001, IAM-005, PLT-017
- Scope: Configure distinct customer/staff Vercel projects, stable staging domains, TLS, versioned serving-layer headers/CSP and environment allowlists; use synthetic configuration before production promotion.
- Acceptance: Browser smoke verifies exact credentialed API origin and intended staff audience. Preview cannot reach production identity/API; no wildcard credentialed origin or production cookie copying. Build output/environment inspection finds no DB/payment/IdP-management secret; public SSR contains only public DTOs. Actual served headers enforce the tested CSP/no-store boundary without breaking login. Untrusted attachments are served from a separate origin. Vercel membership uses SSO with MFA, production promotion happens only from the protected workflow, and deployment, domain, environment and membership changes alert.
- Evidence: Project/domain configuration export, bundle scan, real-browser CORS/CSRF/preview test and response-header capture.

## PLT-019 — Provision observable service alarms and routing

- Status: Not started
- Gate: P0
- Owner: Platform engineer and on-call owner
- Size: M
- Depends on: PLT-006, PLT-012, FND-009
- Scope: Instantiate reviewed metrics/dashboards and alert routes for API error budget, DB/pool/backup, limiter, queue/DLQ/outbox and spend; wire named responders and runbook links. Business dashboard UI remains OPS work.
- Acceptance: Controlled outbox lag, queue poison, stale backup and auth-dependency fault each produce the intended alert with owner/runbook and receive a test acknowledgement. Telemetry carries no token/raw payload/signed URL or high-cardinality subject labels. Alert-delivery failure is itself visible; a silent dashboard is not accepted as monitoring.
- Evidence: IaC plan, sanitized dashboard export, fault-to-alert receipts and named escalation coverage. Live paging exercise belongs REL-008.

## PLT-020 — Promote reviewed artifacts and configuration to one production cell

- Status: Not started
- Gate: P0
- Owner: Platform lead and independent release reviewer
- Size: M
- Depends on: PLT-017, PLT-018, PLT-019, REL-002, REL-003, REL-005, REL-006, REL-008, REL-009
- Scope: Instantiate/promote the already tested cell topology, exact immutable app/worker artifacts and separately managed secret references under approved production OIDC roles. Run synthetic smoke with real-money/optional features disabled; this does not authorize public launch.
- Acceptance: Production has distinct state/IdP/provider/keys/data from staging, exact supported origins and no test credentials. Runtime receives only its required secrets; Vercel builds receive no API-side secrets. Protection prevents unreviewed destructive apply or finance-role changes. Smoke proves correct cell/session/media path and clean rollback of compatible artifact; failures stop promotion. Disabled provider rails cannot submit funds.
- Evidence: Reviewed plan/apply and artifact manifest, environment/secret-access negative checks, synthetic smoke and rollback record. REL-010 owns launch opening after all evidence passes; repeat independently for any additional approved cell.

## PLT-021 — Implement the database-serialized scheduler

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: FND-008, FND-012
- Scope: `scheduled_action` and `schedule` tables with the drain and slot-materialization loops of document 06 (D41), running inside the worker binary. First actions: offer expiry and upload-session expiry.
- Acceptance: Ten concurrent drainers execute each action once. Old and new releases running together produce the same keys. A slot older than its catch-up window is skipped and counted. An action whose subject already changed state is a no-op. A cancelled action is not resurrected by retry.
- Evidence: Concurrent-drain test, downtime catch-up fixture and rolling-deploy overlap run.

## PLT-022 — Provision the rate-limit cache, WAF and synthetic probe

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: PLT-005
- Scope: Private cache for limits only; WAF managed rules in count mode then enforced; one synthetic probe exercising frontend, login, API and database end to end.
- Acceptance: Cache has no public listener and holds no session or authorization state. WAF does not block uploads, CORS preflights, OAuth callbacks or webhooks in the tested set. Load balancer cannot be reached around the WAF. Probe failure pages the on-call route.
- Evidence: Configuration export, false-positive test log, bypass denial and a probe-failure alert receipt.

## PLT-023 — Exercise database failover and second-region backup copy

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: PLT-004
- Scope: Force one Multi-AZ failover under synthetic load; copy backups to a second India region under the retention policy.
- Acceptance: Clients reconnect within the stated target and no acknowledged write is lost. The copy stays inside India, keeps the original age for expiry and is not readable by runtime roles.
- Evidence: Timed failover trace, write-audit comparison and copy inventory with expiry metadata.
