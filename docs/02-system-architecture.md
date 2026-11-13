# System architecture and technology selection

Status: proposed design, not implemented or penetration-tested. Reviewed 2026-11-11. Decision IDs refer to [the decision register](decisions/README.md). Normative security requirements are release gates; capacity figures are planning assumptions.

## 1. Scope and assumptions

A multi-tenant creator marketing platform for India and selected European markets, supporting brands, agencies, creators and internal operations. Two campaign types are first-class: content delivered for brand-owned advertising, and content published by a creator. Programs can combine fixed fees and performance incentives, but phase-one money movement is deliberately narrower than the final architecture. See [product](01-product-requirements.md) and [money](05-money-attribution.md).

Planning envelope for a small launch: 100 paying brand workspaces, 10,000 registered creators, 1,000 concurrent sessions, 100 API requests/second sustained and 500 burst, 10,000 new media files/month. These are engineering test targets, not a demand forecast. Review measured p95/p99 and costs after launch; do not buy infrastructure for millions of users prematurely.

The India cell proposes an AWS primary in Mumbai; a European cell is separately gated under [regional architecture](11-europe-data-security.md), with one authority per workspace/program/obligation and no automatic replication or cross-region participation. The baseline topology and capacity below apply per enabled cell, not one shared global database. Vercel hosts the public site and application UI. Regional hosting does not establish Indian data residency: identity, edge delivery, support, telemetry and external providers all need a data-flow review. Choose regional services only after confirming feature availability, contractual terms and cost.

## 2. Chosen stack (D01–D03, D15, D23)

| Layer | Proposed selection | Reason and boundary |
|---|---|---|
| Web | TypeScript strict mode, React, Next.js App Router, Vercel | Public pages can render server-side; authenticated application is client-rendered and fetches the Go API. No business-authority server actions. |
| UI/data | Accessible component primitives, Tailwind CSS, TanStack Query, schema-validated forms | Design tokens, keyboard support, explicit loading/error/empty states. Client validation is UX only. |
| Core API | Go supported stable release, `net/http` + small routing middleware such as chi | Bounded concurrency, explicit cancellation, small runtime. All authz, business transitions and money invariants live here. |
| Database | Managed PostgreSQL, `pgx`, `sqlc`, reviewed SQL migrations | Transactional constraints and readable SQL; generated code does not replace permission checks. |
| Compute | ECS Fargate API service and separate worker services | Independent scaling and credentials for API, money, integrations and untrusted media. Managed container infrastructure; no Kubernetes at launch. |
| Queue | SQS + transactional Postgres outbox/inbox | Durable asynchronous work, duplicate-safe consumers. No claim of exactly-once delivery. |
| Cache/limits | Managed Redis-compatible Valkey in private network | Disposable derived data, atomic rate-limit counters. Never authoritative for money or memberships. |
| Media | Private S3 quarantine and published-asset buckets; controlled CDN | Direct uploads avoid routing large video bodies through frontend/API compute. Exact-version access grants. |
| Identity | Managed IdP, WorkOS AuthKit provisional | Hosted auth/SSO lifecycle; local memberships and sessions remain application-owned. Provider conformance is required. |
| Payments | Provider adapter; Razorpay capabilities evaluated for India | Provider approval and operating model determine the integration. No assumption a payment gateway automatically permits marketplace custody. |
| Observability | OpenTelemetry, structured redacted logs, managed metrics/traces and alerting | Correlate HTTP → outbox → worker → provider without logging personal content or credentials. |
| Infrastructure | Terraform; GitHub Actions with workload identity | Reproducible environments, reviewable permission diffs, short-lived deploy credentials. |
| Python | Optional later isolated batch jobs | Transcription evaluation, offline analytics and ML experiments only. No authz, balances, entitlements or settlement authority. |

Pin exact supported versions and lockfiles at implementation, scan them continuously, and record lifecycle/EOL dates. A version number in this design is not a future upgrade policy. OpenAPI 3.1 is the intended contract family; test the chosen Go/TS generators against the exact schema version before pinning.

### Alternatives and adversarial conclusion

An all-TypeScript backend reduces language/context switching and is a valid option for a TS-only team; Go is selected because the user prefers it and the API/worker workload fits it. Go does not prevent authorization bugs, SQL injection, SSRF or unsafe subprocess calls. Python is excellent for data libraries but adding it to transactional services increases deployment and incident scope without a demonstrated need. Initially ship two languages, not three.

Microservices impose distributed transactions and versioned internal contracts before organizational boundaries justify them. A modular Go codebase is the default. However, a single codebase must not imply a single privileged process: payout and media executables have different IAM and database grants. Extract a module only when its measured scaling, security or ownership requirements justify it.

Vercel currently documents Go backends and newer continuous-worker capabilities. The AWS recommendation is based on private networking, mature workload isolation and controlled data placement, not a claim Vercel cannot host Go or workers. See the current-product verification and bake-off in [deployment](07-deployment-operations.md).

## 3. Trust boundaries

```mermaid
flowchart TD
  U[Browser: creator / brand / agency] --> V[Vercel: public website and application assets]
  U --> W[API WAF and load balancer]
  W --> API[Go API: session and authorization enforcement]
  U --> IDP[Managed identity provider]
  IDP --> API
  API --> DB[(PostgreSQL: source of truth)]
  API --> C[(Valkey: cache and rate limits)]
  API --> Q[Private S3 quarantine upload grants]
  U --> Q
  DB --> O[Outbox dispatcher]
  O --> SQS[SQS queues]
  SQS --> GEN[Go workflow and integration workers]
  SQS --> FIN[Go financial workers]
  SQS --> M[Isolated media workers]
  Q --> M
  M --> ASSET[Private validated assets]
  ASSET --> CDN[Controlled CDN delivery]
  CDN --> U
  GEN --> EXT[Meta / commerce / logistics / notifications]
  FIN --> PAY[Approved billing and payout providers]
  EXT --> WH[Verified webhook ingress]
  PAY --> WH
  WH --> DB
```

The diagram is conceptual: API returns upload grants, it does not proxy video bytes; the dispatcher reads committed outbox rows, not database change events blindly. Provider webhooks terminate at dedicated bounded Go routes behind the WAF. Worker outputs are validated before application state changes. Vercel has no production database, payout, storage-admin or identity-provider management credentials.

Example hostnames (not registered; region-qualified even with one cell, D35; the real name is an open owner input): `www.example.com` public, `app.in.example.com` creator/brand UI, `api.in.example.com` Go API, `admin.in.example.com` separate staff UI, `admin-api.in.example.com` staff API surface, `media.in.example.com` controlled assets. Staff cookie, session audience and IdP policy are distinct. An authenticated UI route loading is not authorization; every API operation verifies access again.

Browser→API uses explicit `credentials: include` and host-only secure cookies scoped to the API host. Exact-origin CORS, synchronizer CSRF tokens and Origin verification are mandatory. Production does not trust `*.vercel.app` or arbitrary sibling domains. Private pages have no authenticated SSR or embedded personal data, avoiding a second session trust boundary at Vercel. If personalized SSR becomes necessary, reopen D05 and design a BFF token exchange rather than forwarding browser cookies opportunistically.

## 4. Domain modules and process ownership

| Module | Responsibilities | Allowed cross-module actions |
|---|---|---|
| Identity/access | Local principals, sessions, workspace membership, agency delegation | Authorize calls; publish membership changes |
| Creator/discovery | Opt-in public profile, portfolio, language/niche filters, applications/invites | Read approved public projections; create program application |
| Programs | Brief versions, budgets, compensation terms, membership, milestones | Request finance reservation; publish agreement accepted |
| Content/rights | Upload sessions, immutable versions, review, licenses, revisions | Request media jobs; publish eligible approved version |
| Samples | Address disclosure, product variants, shipment/return status | Notify program participants; receive courier status |
| Collaboration | Threads, comments, attachments, reminders | Enforce participant relationships; use notification service |
| Integrations/ads | OAuth connection records, permissions, ad mapping, controlled launch | Consume licensed assets; import metrics, never directly edit balances |
| Measurement | Raw events, deduplication, attribution policies, aggregate reports | Propose payable calculation with provenance |
| Finance | Billing, entitlements, obligations, journals, payout intents, reconciliation | Only module allowed to post financial facts |
| Trust/operations | Moderation, disputes, support grants, audit, exports/deletion | Explicit audited commands; no unrestricted impersonation |

Each owns its schema/query package. No module writes another module's tables directly. Cross-module synchronous commands occur in one transaction when atomicity is required; asynchronous effects use an outbox. Finance database functions validate posting batches and invariant keys; restricting packages alone is insufficient security. An API compromise must not provide unrestricted ledger mutation or provider payout credentials.

Suggested implementation layout:

```text
apps/web/                 # Next.js public and customer UI
apps/admin/               # separate staff app and deployment
packages/ui/              # shared accessible primitives, no secrets
packages/api-client/      # generated TS contract client
services/core/cmd/api/
services/core/cmd/staff-api/        # admin host, own database role
services/core/cmd/worker/           # outbox dispatcher, scheduler, general consumers
services/core/cmd/media-orchestrator/
services/core/cmd/media-decoder/    # untrusted, per-job task
services/core/cmd/migrate/          # one-off task, DDL role
services/core/cmd/finance-worker/   # P1, with provider money movement
services/core/internal/{identity,programs,content,finance,...}/
services/core/db/{migrations,queries}/
services/media/           # isolated media-tool runtime
jobs/analytics/           # optional Python, introduced only with approved use case
contracts/               # OpenAPI, event schemas, generated fixtures
infra/                   # Terraform modules + environment roots
docs/                    # this design set
```

## 5. Primary end-to-end flows

1. **Join and activate:** hosted identity login → Go validates callback → local principal/session → email verification and explicit membership invitation → minimum profile → optional provider-hosted payout onboarding. Being authenticated does not grant a brand role or permission to browse private creators.
2. **Commission content:** funded/approved budget according to the operating model → draft brief → immutable published terms → creator application/invitation → acceptance → sample request → upload quarantine → safe derivatives → brand review. Approval references exact asset and terms versions.
3. **Activate advertising:** explicit valid license + creator/platform permissions + fresh authorized actor + budget approval → persisted ad intent → asynchronous provider call → poll/reconcile ambiguous result. Content approval alone cannot authorize spending.
4. **Settle compensation:** verified events → deterministic policy-version calculation → provisional earning → contractual earning/finalization event → recorded obligation and applicable balanced posting → disbursement eligibility/funding/reserve checks → approved payout allocation/intent → provider execution → webhook/poll reconciliation → statement. Record an amount owed even when funds are unavailable; funding gates disbursement, not recognition of an existing obligation. Direct-payment launch mode records use the separate memorandum book described in the financial design. Attribution is not cash settlement.
5. **Leave/revoke:** membership revoked → every new request denied → queued privileged operations reauthorized → grants expire or are revoked → integration token disconnected → mandatory audit/retention applied. Deleting a profile cannot erase legally retained financial records or payments already owed.

## 6. Non-functional requirements

- All protected objects require actor, action, resource and relationship authorization; default deny.
- Money uses integer minor units, currency and immutable policy provenance; decimal strings for API integers that exceed JavaScript safe range.
- No user content, auth tokens, bank details or signed URLs in logs or error trackers.
- All externally visible mutations are idempotent where retry can duplicate work; invariant keys cover retries by different actors.
- Every external call has connection/read/deadline limits and bounded retries. Queue retries never silently change a financial request key.
- Accessibility target: WCAG 2.2 AA; mobile layouts and slow-network uploads are functional requirements.
- UTC storage, explicit user timezone for display, integer currency display via locale; regional-language labels never translate immutable contract terms silently.
- No claim of production readiness until [verification gates](09-verification-rollout.md) pass with evidence.

## References

Checked 2026-11-11: [Next.js data security](https://nextjs.org/docs/app/guides/data-security), [Go security practices](https://go.dev/doc/security/best-practices), [sqlc](https://docs.sqlc.dev/en/latest/), [Postgres RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), [AWS task IAM](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html), [Vercel limits](https://vercel.com/docs/limits). Framework/provider claims require rechecking before implementation; architecture choices above are our recommendations.

## Extensions for implementation planning

[Events and scaling](13-events-workflows-scaling.md) define when SNS, workflow engines and additional data services earn their operational cost, and how IaC states follow privilege. [Product agents](14-agent-runtime-design.md) add a separate Go worker behind current authorization with optional advisory tools; Python remains purpose-limited and no model acquires financial authority. [Operational UX](15-product-operations-dashboards.md) defines role dashboards and authorized evidence navigation. Build these through the [gated task plan](../tasks/README.md).
