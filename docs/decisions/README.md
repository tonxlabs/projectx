# Architecture decision register

Date: 2026-11-11. Status: proposed for implementation; reviewed design is not a deployed control. Every consequential decision in this documentation belongs to an ID below. Related implementation details inherit its threat model and must be re-reviewed when changed. The independent agent review record is [here](../reviews/adversarial-review.md).

**Decision process:** state the proposal and alternatives → ask a reviewer to argue against it → document attacks and failure cases → revise → name tests and remaining conditions. Reviewers were explicitly asked to challenge rather than endorse. Their critiques are retained even where the original choice remained. Identity, platform and finance reviewers cross-review each other's boundaries before final handoff.

## D01 — TypeScript frontend with Next.js on Vercel

**Choice:** strict TypeScript React/Next.js; public rendering may be server-side, private application data loads from Go in the browser. Alternative: Vite SPA and independent static hosting, or a Next.js BFF.

**Adversarial critique (platform + identity):** TS types vanish at runtime; Next.js introduces server/client secret leaks and framework patch burden. SSR and BFF could create a second session authority. **Resolution:** runtime input validation, DTOs, no Vercel DB/payment credentials, explicit client/server module boundary and separate staff app. Reopen if personalized SSR becomes a requirement. **Evidence required:** secret-leak build scan, cache isolation tests, CORS/CSRF browser tests, supported dependency lifecycle.

## D02 — Go modular monolith, isolated executables

**Choice:** one domain codebase with separate API, integration, media and financial processes; alternatives are Node/TS core, Python core or microservices.

**Critique (platform + finance):** shared code can become shared privilege; interfaces do not protect a ledger from compromised API credentials. Multiple processes cost more to operate. **Resolution:** narrow module APIs, separate runtime IAM/DB grants, finance posting functions, persisted approved intents, extraction only after measured need. **Evidence:** architecture dependency checks, forbidden SQL grant tests, money invariant tests and process-compromise exercise.

## D03 — PostgreSQL, pgx/sqlc and explicit migrations

**Choice:** relational transactions and explicit SQL, with one authoritative operational database initially. Alternative: ORM, document store or separately sharded services.

**Critique (platform + security + finance):** handwritten SQL/migrations are burdensome; generated types do not enforce tenancy; RLS owner bypass and pooled context leaks are common. **Resolution:** composite tenant FKs, transaction wrappers, no owner/runtime overlap, schema-specific RLS and reviewed expand/contract migrations. **Evidence:** two-tenant negative tests, connection-reuse tests, restoration and migration rollback rehearsal.

## D04 — Managed authentication and enterprise identity

**Choice:** managed hosted IdP, WorkOS AuthKit provisional, behind an application identity adapter. Alternatives: Auth0, Cognito, self-hosted Keycloak, custom passwords.

**Critique (identity):** provider lock-in, residency, SSO enforcement and account linking may violate assumptions; feature names do not prove safe semantics. **Resolution:** conformance tests for issuer/subject, PKCE, account recovery, session status, MFA/SSO context, SCIM and event delivery; cost/residency/export review before contracting. Do not build custom password storage. **Gate:** no production login until provider behavior is proven against [identity design](../03-identity-access.md).

## D05 — Go-owned opaque sessions and direct browser API

**Choice:** API-host-only Secure HttpOnly cookie, server-side session record, no bearer tokens in browser storage. Alternative: BFF sessions, browser JWTs.

**Critique (identity + platform):** sibling-domain CSRF, previews crossing sites, stale IdP sessions, third-party cookie behavior and cross-origin errors. **Resolution:** same registrable production domain, exact origin lists, CSRF tokens, strict redirect allowlist, provider status/freshness validation and local revocation. Vercel previews never access production. **Evidence:** browser matrix and revocation drills; provider outage behavior verified. See the identity doc for normative TTLs.

## D06 — RBAC plus resource relationships, RLS defense

**Choice:** Go policy functions combine capability, tenant membership, creator/program relationship, delegation, state and consent. Alternative: RBAC alone or external policy service at launch.

**Critique (identity + finance):** a brand-admin role is not permission to view all creators' financial data; caller tenant IDs and cached memberships are unsafe. **Resolution:** authoritative context, deny-by-default, explicit agency grants, current checks at sensitive commit, filtered projections, scoped worker context. RLS is not a sandbox against arbitrary SQL. **Evidence:** exhaustive actor/action/resource matrix and property tests for cross-tenant leakage.

## D07 — Separate workload and operator IAM

**Choice:** short-lived cloud roles for each workload, distinct execution/task roles, separate environments and staff access plane. Alternative: shared service-account keys.

**Critique (identity + platform):** role proliferation obscures effective privilege; CI compromise can deploy code that uses powerful task roles. **Resolution:** reviewed IaC, permission boundaries where appropriate, resource/action conditions, protected deploy environments, two-person changes to payout authority. **Evidence:** effective-permission review and negative SDK calls from each role.

## D08 — Disposable cache, authoritative database

**Choice:** Valkey for bounded cache/rate counters; Postgres for sessions/memberships/financial truth unless identity doc explicitly defines a durable session arrangement. Alternative: no distributed cache initially, or cache as primary session database.

**Critique (platform + identity):** tenant-key collisions, stale grants and cache poisoning can leak data; fail-open fallback can overload the database. **Resolution:** no authorization decisions from stale cached memberships, explicit actor/tenant/version key dimensions, bounded TTLs, private responses no-store, low-cost degraded reads with ceilings. **Evidence:** purge/loss tests and permission-revocation races.

## D09 — Layered distributed rate limits and quotas

**Choice:** WAF/IP protections plus principal/tenant/operation budgets, cost-aware concurrency and provider quotas. Alternative: IP-only or one global requests-per-second setting.

**Critique (platform):** NAT penalizes shared users, per-process limits multiply during autoscale, Redis failure can expose expensive writes. **Resolution:** layered fairness, canonical identity keys, distinct expensive/financial routes, explicit fail-closed/degraded behavior and hard maximum replica-derived budgets. **Evidence:** attack bursts, cache outage, tenant starvation and retry-storm load tests.

## D10 — Outbox/inbox and at-least-once queues

**Choice:** persist fact/state/outbox atomically; duplicate-safe consumers; bounded retries and DLQs. Alternative: in-process fire-and-forget or distributed two-phase commits.

**Critique (platform + finance):** duplicated/out-of-order messages and acknowledgments lost after side effects can duplicate payouts. **Resolution:** stable business invariant keys, expected versions, durable external intents and reconciliation for UNKNOWN outcomes. Replay is an authorized operation, not blanket re-execution. **Evidence:** kill workers at each transaction/provider boundary.

## D11 — Separate SaaS billing from creator money movement

**Choice:** fixed-fee launch can use direct brand-to-creator payments; automated marketplace disbursement requires an approved provider operating model. Alternative: pooled platform wallet, informal escrow or immediate commission-only launch.

**Critique (finance):** gateway access does not authorize custody; creator obligations can exist before brand payment; tax and consumer responsibilities depend on contracts. **Resolution:** do not market an unapproved wallet/escrow; gate commissioning on funding/evidence appropriate to chosen model; explicit legal/provider/tax review. **Evidence:** operating-model approval and end-to-end settlement reconciliation before automated disbursement.

## D12 — Immutable double-entry operational ledger

**Choice:** append-only balanced postings with business keys, corrections through reversals and distinct receivables/liabilities/settled amounts. Alternative: mutable balance columns.

**Critique (finance):** balanced books can still represent unfunded or duplicate obligations; a provider timeout is not a failed payout. **Resolution:** eligible/available-to-pay checks, locked approved intents, immutable beneficiary snapshot, provider idempotency and reconciliation. Ledger is an operational subledger; statutory treatment is separately approved. **Evidence:** balanced journal, race, partial-refund, provider-unknown and restore reconciliation tests.

## D13 — Versioned contractual attribution separate from metrics

**Choice:** one agreed payable basis per program/earning component; server-side order reconciliation and provider aggregates labelled separately. Alternative: sum Meta sales and commerce sales, or change attribution retrospectively.

**Critique (finance):** modelled ad results, COD, refunds and delayed corrections make provisional revenue unreliable for payment. **Resolution:** frozen window/rate/caps/exclusions, deduplicated order facts, effective policy dates, explicit finalization and post-settlement adjustment procedure. **Evidence:** deterministic replay fixtures and statement-level provenance.

## D14 — Official integration adapters with capability gates

**Choice:** Meta, commerce, logistics and payout integrations behind typed adapters preserving provider differences. Alternative: reverse-engineered private APIs or a lowest-common-denominator abstraction.

**Critique (finance + platform):** providers differ in signatures, scopes, retries, reversals and permissions; a generic adapter can pretend unsupported guarantees. **Resolution:** capability matrix, review/app approval gates, encrypted credentials, raw-body signed webhook inbox, periodic reconciliation and manual fallback. **Evidence:** provider sandbox conformance and approved scopes, then controlled production validation.

## D15 — Vercel UI plus AWS data/worker plane

**Choice:** conditional preference for Vercel frontends plus AWS private backend/data services. Alternative: all-Vercel backend/queues/daemons or simpler managed container PaaS.

**Critique (platform):** earlier assumptions about Vercel lacking Go/continuous workloads were outdated. Two clouds increase egress, operational overhead and failure boundaries. **Resolution:** explicitly acknowledge current features; choose on isolation, IAM, residency, reliability and measured cost. Run a bounded bake-off before infrastructure purchase; keep Go OCI images portable. **Gate:** region, private networking, worker lifecycle and cost verification. [Deployment](../07-deployment-operations.md) is authoritative.

## D16 — Explicit SLOs and recoverability

**Choice:** documented latency/availability goals, bounded error budgets, database backups and scheduled restore drills. Alternative: multi-region active-active from day one or backup-only confidence.

**Critique (platform + finance):** Multi-AZ is not disaster recovery; restoring yesterday's database can replay today's successful payments. **Resolution:** finance execution fence after restore, provider reconciliation watermark, audited replay and tested RPO/RTO. Proposed SLOs are engineering targets. **Evidence:** timed full restore, provider reconciliation and failover test.

## D17 — Data minimization and lifecycle governance

**Choice:** classified data, purpose-limited access, configurable retention/deletion, legal holds and processor register. Alternative: indefinite raw events/videos and global analytics replicas.

**Critique (identity):** India hosting is not complete residency; DPDP rollout has phased effective dates; deletion can conflict with payment evidence retention. **Resolution:** launch-date legal applicability review, data-flow inventory and documented exceptions, no invented compliance certification. **Evidence:** deletion across primary/derived stores and backup-restoration re-deletion test.

## D18 — Threat-model-driven security baseline

**Choice:** ASVS L2 target with stronger finance/admin controls, independent review before launch. Alternative: generic checklist or reliance on managed providers alone.

**Critique (identity + other reviewers):** architecture documents are not controls; staff impersonation, recovery and integration permissions create bypass routes. **Resolution:** threat→control→test→owner mapping, time-limited support access, adversarial browser/API tests and external penetration testing gate. **Evidence:** signed results and remediated critical/high findings.

## D19 — Staged product release

**Choice:** content operations/fixed-fee launch first, self-service billing and provider-approved fixed-fee settlements next, performance accounting and optional automated ads/enterprise after their gates. Alternative: launch all creator/brand/ad/payout features together.

**Critique (finance):** scope reduction cannot defer obligations such as audit, disputes, rights or correct payments. **Resolution:** security and financial invariants exist from launch; manual operations use the same persisted state and evidence. **Evidence:** three complete representative campaign journeys and repeatable reconciled payments, plus product demand validation.

## D20 — Reproducible delivery and supply-chain controls

**Choice:** pinned lockfiles, signed/provenance-tracked builds, vulnerability/secret scans, IaC review, workload-identity deploys and protected environments. Alternative: long-lived keys and console-only deployments.

**Critique (platform):** scanning is noisy and compromised CI can bypass tests; automatic dependency bumps can break contracts. **Resolution:** least-privilege CI, untrusted PR isolation, severity/exploitability triage, patch SLAs, staged releases and rollback evidence. **Evidence:** intentionally leaked test secret blocked, unsigned image rejected, migration permissions inaccessible to runtime.

## D21 — Quarantined immutable media with short-lived grants

**Choice:** direct private uploads, isolated processing, validated immutable asset versions and explicit rights. Alternative: proxy all uploads through Vercel, public storage or in-process transcoding.

**Critique (all three reviewers):** presigned URLs are reusable bearer capabilities; overwrite races, decoder exploits, file copying and expired external ads remain possible. **Resolution:** pin S3 input version, promote immutable output, isolate job credentials/network/resources, separate preview/download/ad rights and disclose bounded revocation. **Evidence:** malicious media corpus, overwrite race, revoked participant access and license expiry/ad-stop tests.

## D22 — Contract-first REST API and generated clients

**Choice:** OpenAPI, runtime validation, stable pagination, versioning and idempotent commands. Alternative: hand-maintained frontend types or GraphQL-first.

**Critique (platform + finance):** generated types omit business rules; actor-scoped dedupe fails when two finance users issue the same business operation. **Resolution:** invariant constraints as well as request keys, authorization before cached response replay, contract compatibility tests. **Evidence:** malformed payload, over-posting, stale versions, cursor tampering and cross-actor duplicate commands.

## D23 — Optional advisory Python/AI workloads

**Choice:** Go owns truth; Python introduced only for justified offline analysis/transcription/ML with minimized exports. Alternative: Python microservices everywhere or AI-authorized moderation/payment decisions.

**Critique (all reviewers):** offline jobs can still leak personal data, poison rankings or turn captions into injected instructions. **Resolution:** isolated read-limited jobs, expiring datasets, validated versioned output, explainability and human appeals; no payment/auth authority or implicit model-training consent. **Evidence:** data-exfiltration and poisoned-output tests; approved purpose and retention before adding each model/provider.

## D24 — One authoritative regional cell per workspace

**Choice:** India and separately gated European data planes, each owning sessions, database, media, queues, keys and recovery; no active-active writes or initial cross-region creator participation. Alternatives: one global database or immediate replication everywhere.

**Critique (independent platform + primary):** two cells duplicate fixed costs, drift and on-call burden; global identity/routing/support can still transfer data; cross-region projections can accidentally become money or permission authority. **Resolution:** conditional country launch, minimal locator, exact-cell sessions and provider connection routing, one program/obligation owner, no implicit India failover, approved explicit projection/transfer flow before enabling cross-region work. **Evidence:** per-cell IAM and routing tests, recovery/deletion drills, identity processor review and funded operating capacity. [Regional specification](../11-europe-data-security.md).

## D25 — Purpose-specific European privacy and transfer governance

**Choice:** classify actual controller/processor roles per purpose; maintain processor/transfer and country policy registers, consent/suppression, rights and incident workflows. EU/EEA, UK and Switzerland have separately assessed launch gates. Alternative: claim compliance from EU hosting or a generic privacy notice.

**Critique (independent platform + primary):** a global rights coordinator can become a new subject lookup and disclosure service; consent alone does not legitimize every transfer; IdP/support/backups escape simplistic residency claims. **Resolution:** verified cell-issued subject references, status-only coordinator, per-cell export authority, explicit access countries and transfer mechanisms, purpose-specific retention and tracking. **Evidence:** counsel-approved applicability/roles, processor contracts, actual network/data-flow inventory, consent-withdrawal and request/deletion tests; no compliance claim from documents alone.

## D26 — Brand SaaS with optional bounded service

**Choice:** creator participation free; brand subscriptions after the fixed-fee first production release, optional managed campaigns with hours caps and approved change orders. Proposed INR/EUR prices are independent willingness-to-pay experiments. A sourcing fee is a later alternative experiment, not an unexplained mandatory third charge. Alternatives: pure take-rate marketplace, agency-only, directory subscription or pay-per-video.

**Critique (primary + independent platform/security):** occasional usage churns, services hide labour costs, small-ticket take rates cannot pay support, dual-region costs can destroy apparent margin. **Resolution:** recurring-brand buyer cohort, simple all-in quotes, software/service margin separation, capped work and regional low-utilization stress cases. **Evidence:** paid cohorts, actual creator payment timeliness, support hours, repeat briefs and measured contribution; projections are not market validation. [Commercial design](../10-business-model-india-europe.md).

## D27 — Country cohorts and approved commercial corridors

**Choice:** target India plus a selected European-country cohort with local creator supply and country-specific commercial gates; Ireland is a candidate, not an established selection. Alternative: simultaneous pan-European launch or assuming low-cost Indian creators fit every audience.

**Critique (primary + independent platform/security):** language, buyer demand, creator density, country law and provider coverage differ; direct payment still carries contracts/tax/FX/transfer questions. **Resolution:** evidence-based country selection, separate billing/brand/creator/audience/data fields, approved operating entities and corridors, no automatic INR/EUR pooling, rights/advertising localization. **Evidence:** paid design partners, local supply, provider underwriting, finance/legal review and permitted data flow before enabling each market.

## D28 — Queues first, conditional fanout and workflow engines

**Choice:** durable PostgreSQL outbox/inbox and isolated SQS work queues at launch. Add SNS-to-queue fanout only for independent consumers needing the same committed fact; EventBridge for an approved infrastructure/partner route. Step Functions Standard or Temporal is a later measured alternative to the Go persisted state machine, not a mandatory extra layer.

**Critique (security + finance + primary):** multiple consumers of one queue compete rather than fan out; topic acknowledgement hides failed delivery; filter drift silently loses a recipient; workflow retries can duplicate external effects and histories can retain private data. **Resolution:** destination delivery records, required-subscriber inventory, separate delivery/processing DLQs, canaries, current-state replay, reference-only histories and stable external attempt keys. **Evidence:** missing-subscription/filter, denied queue policy, lost queue, out-of-order delivery and accept-then-timeout tests; compare actual cost/repair burden before adoption. [Detailed design](../13-events-workflows-scaling.md), PLT-006 through PLT-016.

## D29 — Privilege-based infrastructure states and measured scaling

**Choice:** small IaC state/apply boundaries by lifecycle and privilege, reused per cell; bounded pools, quotas, fairness, load shedding and query tuning before extra databases/services. Alternative: one omnipotent deploy identity or a service/stack per feature.

**Critique (security + primary + platform):** separate state files do not constrain PassRole or trust edits; remote-state reads leak secrets; autoscaling can exhaust DB/provider budgets; two cells duplicate cost. **Resolution:** actual role/action/resource boundaries, minimal versioned output descriptors, independent restricted execution deployment, measured capacity/egress costs and explicit adoption triggers. **Evidence:** cross-state/role/cell denial, controlled load/noisy-neighbor, limiter loss, restore and actual deployment smoke tests. No graph/vector database, Kafka, Kubernetes or sharding without a separate demonstrated need. [Scaling and stacks](../13-events-workflows-scaling.md).

## D30 — Bounded product agents behind Go authority

**Choice:** provider-neutral cell-local Go orchestration with typed read tools, run-scoped context, current-session authority, per-call capabilities and output-disclosure policy. P2a suggestions first; ordinary product functions without a model. Alternatives: broad autonomous API agent, framework-owned permissions or a generic browser/SQL/tool endpoint.

**Critique (platform + finance + primary):** injected content can redirect tools, authorized source data can leak into a broader artifact, expired sessions can become indefinite background authority, and retries can overspend. **Resolution:** closed registry, current authz/rights at retrieval/tool/output/commit, recipient checks, no recursive agents or financial/identity/rights/message/ad tools, bounded durable run/call reservations and no unapproved regional fallback. **Evidence:** tenant/source/recipient attacks, revoked saved-artifact access, prompt-injection corpus, parallel spend/cancel and provider outage tests. [Agent design](../14-agent-runtime-design.md).

## D31 — Exact agent approvals and versioned evaluations

**Choice:** P2b permits only specifically approved internal draft/task operations via existing Go commands, using immutable expiring proposals and single-use human proof. Version the model/prompt/tools/retrieval/policy and evaluations together; gate releases separately from average model quality.

**Critique (platform + finance + primary):** vague approval hides changed payload, cached retrieval preserves revoked rights, rollback revives a pending old action, and usage timeout refunds hide billed cost. **Resolution:** target/digest/source-version binding, fresh execution policy, proposal invalidation, same business idempotency, unresolved usage retained and canary rollback fencing. **Evidence:** changed/expired/duplicate approval, source withdrawal after generation, stale worker cancellation, malformed output and independent security assessment for expanded authority. Task quality cannot offset a failed authorization test. AGT-012 through AGT-016 remain separate from core launch.

## D32 — Actionable role dashboards with explicit metric semantics

**Choice:** role-specific next-action inbox and exception drilldowns backed by authorized domain state, defined denominators/currency/freshness, adaptive polling and controlled operational commands. Alternatives: global aggregate dashboard, raw event dump or unrestricted staff repair tools.

**Critique (security + platform + primary):** a stale tile becomes unauthorized authority, broad staff queries leak cases, and a blended metric disguises money/provider failure. **Resolution:** current policy before detail/action, typed versioned commands, separate financial states/books, bounded projections, scoped support and notification suppression. **Evidence:** stale target/version, wrong client/case, lost projection watermark, quiet-hours/DST, replay/UNKNOWN and mobile accessibility tests. [Operations design](../15-product-operations-dashboards.md), OPS track.

## D33 — Authorized evidence navigation from brief to payment

**Choice:** an explainable relational provenance projection connecting brief/acceptance, asset/review, license, earning and payment evidence. It powers “what is blocking this?” and source-backed suggestions; no graph database required initially.

**Critique (security + platform + finance):** edge existence/counts expose private counterparties, provenance keeps erased PII forever, graph-derived state bypasses financial authority, and product novelty is confused with infrastructure novelty. **Resolution:** bounded same-cell traversal with per-node/edge visibility, safe absence semantics, retention/deletion lineage, current domain-command checks and no payment authority from projections. **Evidence:** cross-program/case edge and count denial, stale graph action, deletion/hold and source lineage tests. Value is an explicit product hypothesis to measure through fewer unresolved exceptions and shorter coordination time; no claim of unique invention. OPS-008/009 and [operations design](../15-product-operations-dashboards.md).

## D34 — Build the application directly, without a validation pilot

**Choice (owner decision, 2026-11-11):** build and launch the software product directly. There is no concierge or paid-validation pilot before the build, and "pilot" is no longer a release phase. P0 is the first production release: fixed-fee engagements, direct brand-to-creator payments verified by evidence, and simple service invoices. Alternative, originally recommended in [document 18](../18-business-viability-go-no-go.md) and not adopted: an eight-week paid-validation experiment before any platform build.

**Critique (business + plan review):** engineering cost is committed before willingness-to-pay or repeat-purchase evidence exists; the launch cohort, pricing and service cost are still assumptions. **Resolution:** the risk is accepted by the owner. P0 scope, security and money invariants and release gates are unchanged. The continue/narrow/stop criteria in document 18 section 6 apply at a dated post-launch review, and expansion beyond P0 still requires paying customers and repeat briefs. **Evidence:** a recorded review date and spend stop set before the build starts; post-launch cohort results against the document 18 criteria.

## D35 — One launch cell in Mumbai, India residents only

**Choice (review default, 2026-11-12):** the first production release runs one cell in Mumbai. Only India-resident brands and creators are admitted. No EU-resident personal data is accepted until the European cell passes REG-009. Records are per cell: a creator is a principal in its home cell, not a global principal. Hostnames are region-qualified from day one (`api.in.…`) so that a second cell is additive. Alternative: build the workspace locator and two-cell simulation in P0.

**Critique (plan review):** a locator, cross-cell routing and a simulated second cell are machinery with no P0 user; but dropping the cell boundary entirely makes a later split a data migration. **Resolution:** keep `home_region` and `data_policy_version` columns, region-qualified hosts and a cell self-check in P0 (REG-002). Move the locator and two-cell simulation to P1 (REG-012). Sign-up asks country of residence and refuses unsupported countries. **Evidence:** REG-002 self-check; sign-up denial fixture for a non-India resident.

## D36 — Creator acknowledgement verifies a direct payment

**Choice (review default, 2026-11-12):** a brand's payment report becomes `verified` when the payee creator acknowledges receipt. Staff verification against independent evidence is the documented fallback when the creator does not respond or disputes. A screenshot or the brand's own assertion never verifies. Alternative: staff verify every payment.

**Critique (finance + security):** a creator colluding with a brand can acknowledge a payment that never happened; staff verification of every payment does not scale and gives staff a money-state write path. **Resolution:** the acknowledgement only settles an obligation owed to that same creator, so collusion harms no third party and creates no platform cash. The staff path is case-scoped, audited and needs a reason. **Evidence:** FIN-003 fixtures for acknowledge, dispute, staff fallback and reference reuse.

## D37 — A content license activates when the exact version is accepted

**Choice (review default, 2026-11-12):** the license for an asset version becomes `active` in the same transaction as the brand's acceptance of that exact version. Non-payment is handled by the obligation and dispute process, not by withholding the license. Alternative: activate only after verified payment.

**Critique (product + creator advocate):** the creator loses leverage if the brand uses content and pays late. **Resolution:** the obligation is recorded in the same transaction and is visible to both parties; a dispute can suspend new media grants for the disputed license. Agreements that need payment-conditioned rights are out of scope for P0. **Evidence:** PRD-011/PRD-012 atomicity test: acceptance, license activation and obligation commit together or not at all.

## D38 — Launch amendment and cancellation rules

**Choice (review default, 2026-11-12):** fee and terms are snapshotted per creator offer at acceptance. The only amendment at launch is a deadline change that both parties accept, which creates agreement version n+1; the fee, deliverables and rights cannot be amended. Cancellation by the brand after acceptance owes the fixed kill fee written in the accepted terms. An offer can be declined, withdrawn or expire. Alternative: free-form renegotiation of any term.

**Critique (product + finance):** real campaigns change scope; a fixed kill fee can be unfair in either direction. **Resolution:** a scope change at launch is cancel-and-reoffer, which keeps every obligation traceable to one immutable agreement version. The kill fee amount is a required brief field, may be zero, and is shown before acceptance. Subject to counsel review under FIN-001. **Evidence:** PRD-005/PRD-006 transition fixtures for decline, expiry, deadline amendment and cancellation with kill-fee obligation.

## D39 — Session freshness against the identity provider at P0

**Choice (review default, 2026-11-12):** at P0 the local PostgreSQL session is the authority for every request. The provider session is revalidated at natural token expiry or every 60 minutes, whichever is sooner. If the provider is unreachable, ordinary requests continue on the local session until its own limits; privileged commands (step-up, membership and role changes, payment verification, staff actions) fail closed. The five-minute fail-closed bound returns when enterprise SSO ships (IAM-013). This revises the freshness clause of D05. Alternative: five-minute fail-closed revalidation for all requests.

**Critique (security + reliability):** up to 60 minutes of stale access after a provider-side revocation; against that, a five-minute bound turns any provider incident into a full outage for a product with no enterprise directory customers. **Resolution:** local revocation (logout, disable, recovery, staff action, signed provider events) remains immediate. The 60-minute bound covers only revocations visible solely at the provider. Refresh uses a per-session lease so no provider call runs inside a lock-held transaction. **Evidence:** IAM-004 outage fixture: ordinary read succeeds, privileged command denied, lease prevents concurrent refresh.

## D40 — Append-only financial events at P0; double-entry ledger at P1

**Choice (review default, 2026-11-12):** P0 keeps the exact-money type, an append-only `financial_event` table with a unique business key, table constraints and no update/delete grants. Books, journal lines, the posting function and the external-effect payout harness move to P1 as prerequisites of provider money movement (FIN-020, PLT-009 before FIN-007). This revises the scope of D12 for P0. Alternative: build the double-entry subledger in P0.

**Critique (finance):** the direct-payment memorandum journal always debits one account and credits its mirror, so "balanced" detects nothing; an event log without a ledger makes later statements harder. **Resolution:** obligation balances at P0 are derived from events and allocation constraints, which are checked by the database. P1 backfills the ledger from the event log before any provider money moves. **Evidence:** FIN-002 privilege and constraint tests; FIN-020 backfill reconciliation against P0 events.

## D41 — Database-serialized scheduler and per-tenant caps

**Choice (review default, 2026-11-12):** time-triggered work uses a `scheduled_action` table drained by any number of workers with `FOR UPDATE SKIP LOCKED`. Tenant fairness at launch is per-tenant active and pending job caps plus a global concurrency cap, applied at admission. Weighted round robin is not built; SQS fair queues are the escalation named in document 13. No workflow engine. Alternative: a single scheduler owner per environment and weighted per-tenant dispatch.

**Critique (platform):** a rolling deploy always runs old and new tasks together, so "one owner" is false on every deploy; a consumer on an SQS standard queue cannot choose whose message it receives, so weighted dispatch needs a second queue in the database. **Resolution:** the database is the only serialization point; caps bound the damage one tenant can do without building a dispatcher. **Evidence:** PLT-021 concurrent-drain and catch-up tests; PLT-010 admission race test; REL-006 skewed-tenant load result.

## Open owner inputs

These cannot be defaulted and are still needed:

| Input | Blocks |
|---|---|
| Team: who holds which role, and whether there is a named AWS operator | Owner labels on every card; the hosting choice (PLT-017); on-call; two-person controls |
| Hosting: AWS if an operator is named, otherwise one managed container platform | PLT-001 onward |
| Product name and domain | PLT-018 and IAM-005, because the hostname scheme fixes cookie host and identity-provider callbacks |
| Post-launch review date and spend stop (D34) | Document 18 section 6 |
| Adviser answers on India tax deduction and GST operator status, EU DAC7 reporting, and prefunding hold rules | FIN-001, REG-001 |

## Change control

Each material change appends an ADR revision: reason, alternatives, affected threat/tests, named independent critic, response, residual risk, accountable owner and release gate. Failed provider capability tests reopen the decision; do not silently weaken guarantees to match a vendor. Cost and scale targets may be revised without implying previously measured production performance.
