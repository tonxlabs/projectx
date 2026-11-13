# Deployment, operations, disaster recovery, and delivery security

Status: proposed design, reviewed 11 November 2026. No cloud resources are provisioned by these documents. D15, D16 and D20 record choices, attacks, alternatives and release evidence. This plan assumes named engineering/on-call owners exist before launch; it does not imply a small founding team already provides 24-hour coverage.

## D15: Vercel frontend with an isolated Go data plane

Deploy public Next.js pages and customer/staff application assets to separate Vercel projects. The India deployment candidate runs Go API and independently permissioned workers on AWS ECS Fargate in Mumbai, with private PostgreSQL, managed Valkey, SQS and private object storage. An EU regional cell uses the same reviewed topology only after its approved region, operator, provider and budget gates pass; see [regional data design](11-europe-data-security.md). All data services, credentials, queues, limits, backups and recovery records remain independently scoped per cell. Staff and customer API surfaces have distinct session audiences, routes and IAM permissions. Public internet traffic reaches only the approved load balancers/edge entry points. The API is stateless except for bounded in-flight work; durable intent stays in its owning cell's PostgreSQL.

The diagram and capacity/recovery targets below describe one cell. Repeating the topology does not create active-active ownership, cross-region failover or a pooled financial ledger. Deployments and migrations can share reviewed artifacts but require cell-specific configuration and evidence; the operations budget includes each cell's minimum high-availability footprint. India is not an implicit EU recovery location.

```mermaid
flowchart TB
    B[Browser] --> VE[Vercel edge: public HTML and app assets]
    B --> WA[API WAF and TLS load balancer]
    WA --> A1[Go API tasks: AZ A]
    WA --> A2[Go API tasks: AZ B]
    A1 --> PG[(Private PostgreSQL Multi-AZ)]
    A2 --> PG
    A1 --> R[(Private cache and limits)]
    A2 --> R
    PG --> O[Outbox dispatcher]
    O --> Q[SQS with restricted policies]
    Q --> GW[General workers]
    Q --> FW[Finance workers]
    Q --> MW[Isolated media tasks]
    B --> S3[Private quarantine through scoped upload grants]
    S3 --> MW
    MW --> V[Private validated assets]
    V --> CDN[Controlled media CDN]
    CDN --> B
    GW --> E[Controlled egress]
    FW --> E
    E --> P[Approved external providers]
```

Vercel receives no production database, payment, storage administration, session or IdP-management secrets. Public SSR uses deliberately public DTOs; protected content is fetched browser-to-Go. Browser requests use an exact production origin allowlist, credentials and CSRF as specified in [identity](03-identity-access.md). Configure security headers at the actual serving layer and inspect deployed responses. Caching, WAF and CORS configurations are versioned infrastructure, not dashboard-only assumptions.

### Current Vercel evidence and the real tradeoff

Vercel's current backend overview explicitly includes Go services. Its 15 October 2026 release introduced continuous container-based Daemons in public beta. Therefore, “Vercel cannot run Go or background workers” is not a valid argument for AWS. Current product capabilities, regional availability, plan entitlements, private connectivity and limits must be verified in a procurement spike. [Vercel backends](https://vercel.com/backends), [Daemons release](https://vercel.com/changelog/vercel-daemons-is-now-in-public-beta).

| Candidate | Strongest case | Adversarial concern and required proof |
| --- | --- | --- |
| Vercel for frontend and backend/worker services | One deployment platform and less AWS networking work; direct match to frontend workflow | New worker capabilities have beta/maturity and plan constraints. Prove Go image support, Mumbai placement, shutdown/recovery, database connectivity/identity, egress controls, workload credentials, spend caps and restore semantics. Do not assume capabilities are absent. |
| Vercel + managed container PaaS for Go | Simpler service/worker operation than self-assembled AWS; sensible launch option | Confirm private data services, required Indian region, task isolation, limited runtime credentials, provider access, backups/restore and cost. A platform abstraction does not solve application deduplication or tenant boundaries. |
| Vercel + ECS/RDS/SQS/S3 | Explicit workload IAM, private network controls, mature managed primitives, separate dangerous workloads | Two vendors/control planes; ALB/NAT/database/Redis fixed costs and substantial operational ownership. Misconfigured IAM/VPC can be less safe than a well-run PaaS. Selected provisionally because these controls fit the security boundaries, contingent on team capacity. |
| Single cloud frontend and Go | Fewer vendors, coordinated incident ownership | More frontend deployment work and reduced Vercel workflow convenience. Keep static frontend/artifact portability to preserve this option. |

Before committing, run the same small API, webhook inbox, interrupted worker, media sandbox and database restore drill on the shortlisted platforms. Compare p95 latency from India, minimum monthly fixed cost, build/deployment complexity, per-workload privileges, blast radius, provider certifications/contracts, and failure recovery. Record evidence and a named operator. If no one can own AWS networking and restore exercises, choose the simpler managed deployment that passes the mandatory controls. Reopen D15 rather than pretending AWS complexity is free.

## Environments and network boundaries

Use separate AWS accounts for production and nonproduction, separate Vercel projects/teams or enforce equivalent organization boundaries, separate IdP applications, provider sandbox/production accounts, KMS keys, secrets, databases, storage, queues, DNS zones and telemetry sinks. Infrastructure IDs are not shared configuration values across environments. Restrict who can promote and who can alter production trust policies.

Preview deployments contain synthetic data only. They cannot call production APIs, issue production cookies, retrieve production secrets, send real notifications, or process real payments. Production CORS never allows wildcard `*.vercel.app`. If authenticated previews are required, use explicitly registered preview origins and a nonproduction identity/API environment; expire registrations with previews. Do not expose generic credentialed proxy endpoints to make previews convenient. Restrict indexed access to previews/staging and ensure screenshots/test traces do not contain real customer records.

The public load balancer terminates TLS with managed certificates; API tasks and state services use private subnets. Security groups permit only named caller groups and required ports. PostgreSQL and Valkey have no public listener. TLS certificate validation is enabled for database/cache/provider clients. Prefer private service endpoints for AWS services where justified by cost and security. Public access blocking, bucket policies, encryption, lifecycle and log protections are explicit IaC settings.

Egress control is a separate design, not a claim that a private subnet prevents SSRF. Media decoding tasks receive only per-job input/output capabilities and no general egress, metadata/credential access beyond their narrowly scoped task identity, application DB access, or finance secrets. Their base role must not have bucket-wide read permission that defeats per-job isolation. Use a trusted orchestrator to supply exact-object, short-lived access; validate output metadata before promotion. API/provider workers use approved destinations through controlled egress, validate DNS/IP and redirects, block private/link-local/metadata ranges for any allowed user-influenced fetch, and revalidate after redirects. Prefer provider IDs to arbitrary URLs. A firewall domain allowlist alone is not DNS-rebinding protection.

### Runtime inventory (normative)

This table is the one description of what runs. Identity, performance and architecture documents refer to it. P0 launch topology:

| Binary | ECS service | Task role may | Database role | Consumes | Produces | Egress |
|---|---|---|---|---|---|---|
| `api` | `api`, 2 tasks across zones | Sign uploads to the quarantine prefix; read its secrets | `app_api` | none | Outbox rows only; no queue send | Identity provider |
| `staff-api` | `staff-api`, 1 to 2 tasks, admin host | Read its secrets | `app_staff` (case-grant policies) | none | Outbox rows only | Workforce identity provider |
| `worker` | `worker`, 2 tasks: outbox dispatcher, scheduler, general consumers | Send to `general` and `media`; receive from `general` | `app_worker` | `general` | `general`, `media` | Email provider |
| `media-orchestrator` | `media-orchestrator`, 1 to 2 tasks | Receive from `media`; issue per-job capabilities; promote to the approved prefix; run decoder tasks | `app_media` (asset and job tables only) | `media` | Outbox rows only | none |
| `media-decoder` | One-off task per job | Only the per-job capability | none | none | Staging output for its job | none |
| `migrate` | One-off task per release | Read the DDL secret | `app_migrate` (owner) | none | none | none |

Queues: `general` and `media`, each with a dead-letter queue. Database roles: `app_api`, `app_staff`, `app_worker`, `app_media`, `app_migrate`; none of the runtime roles owns objects or has `BYPASSRLS`. One cache for rate limits only. Three Terraform states. P1 adds `finance-worker` with role `app_finance` and a `finance` queue when provider money movement is enabled.

Separate task roles for each row above; separate execution roles for image pulling/log delivery. AWS distinguishes application task credentials from task execution credentials, and Fargate task isolation does not make containers within a single task independent security boundaries. Do not run an untrusted media decoder as a sidecar next to the API. [AWS task IAM roles](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html)

Enable WAF managed protections in staged mode, then enforce tested policies; monitor false positives on uploads, CORS preflights, OAuth callbacks and provider webhooks. Rate limits and spend caps from [performance](06-performance-reliability.md) still apply behind the WAF. Restrict load balancer bypass, trust only actual ingress IP headers, and load-test edge rejection paths. DDoS defenses reduce risk but are not unlimited availability or cost guarantees.

## Infrastructure and secrets

Launch infrastructure and the card that provisions each piece: network and data protection (PLT-003, PLT-004), compute and queues (PLT-005, PLT-006), the rate-limit cache, WAF and synthetic end-to-end probe (PLT-022), database failover exercise and backup copy to a second India region (PLT-023), alarms (PLT-019), frontend delivery (PLT-018). Runbooks are an acceptance item of REL-008. Anything not on this list is not provisioned at launch.

**The frontend host is in the threat model.** Whoever controls the Vercel account can serve script that rides every signed-in session, including staff sessions on the admin app. Controls: SSO with MFA for every Vercel member; production promotion only from the protected CI workflow, never from the dashboard or a personal token; the admin app in a separate project with a smaller member list; alerts on production deployments, domain changes, environment-variable changes and new members; a quarterly member review. The content security policy limits what injected script can reach but does not remove this risk.

Terraform defines accounts/roles, networking, DNS, certificates, storage, queues/DLQs, compute, database/cache, dashboards, budgets, alarms and backup policies. Remote state is encrypted, access-limited, versioned and locked; it can contain sensitive values even when CLI output redacts them. Do not put actual application secrets in committed variables, plans, outputs or CI artifacts. Reference managed secret records; constrain plan artifact access and expiry. Pin provider/module versions, review permission/resource deletion diffs, and detect drift without automatically applying destructive corrections.

Enable database deletion protection and explicit backup retention. Production teardown requires a separately controlled workflow, verified recovery point and two accountable reviewers. This is an implementation control, not a request for user confirmation to create these docs. Treat KMS key deletion, backup-policy changes, public bucket policies and root/IAM changes as high-impact configuration requiring independent review. Keep separate recovery access and test it; access denied to attackers is not enough if responders are also locked out.

Runtime secrets live in managed secret storage with task-scoped retrieval, audit, owner, rotation schedule and tested revocation. Prefer short-lived workload credentials. Rotate provider credentials with overlap only where supported; verify that revoked keys actually fail. Never put private data in `NEXT_PUBLIC_*`, browser environment variables, logs, signed-URL telemetry or build output. Session hashes and token-encryption keys are handled under the identity design. A secret leak response includes invalidating dependent tokens/sessions, not just changing a CI variable.

## D20: reproducible and constrained delivery

Decision: protected GitHub workflows build once, test, attest and promote immutable artifacts. Use GitHub OIDC for AWS deployment instead of persistent AWS access keys. Scope IAM trust to the intended audience and the actual repository/environment subject emitted by the organization's current GitHub configuration; validate its claims rather than copying a wildcard example. GitHub documents subject formats and protected-environment considerations. [GitHub OIDC with AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)

1. Pull requests run without production secrets or privileged runners. Avoid a privileged `pull_request_target` workflow executing untrusted checkout. Fork builds cannot use production deployment identity. Pin third-party actions by immutable commit SHA and review update provenance.
2. Verify formatting, TypeScript strict types/lint, Go compilation/vet, meaningful unit/integration tests, generated OpenAPI drift, SQL migrations, tenant/authz negative tests and security-sensitive concurrency tests. Run Go race/fuzz checks on appropriate packages, `govulncheck`, dependency/secret/IaC/image scans. Findings have owner, severity and expiry; critical exploitable issues block promotion.
3. Build minimal non-root Go and media images with pinned base digests; read-only root filesystem, no privilege escalation and minimal Linux capabilities. Generate SBOM and build provenance. Scan the final image including media libraries, not only source manifests. Sign artifacts and verify signer, build workflow and source revision before deployment; a signature without a trusted identity policy is not sufficient.
4. Test the exact image digest in staging. Deploy migration code through a separate short-lived DDL role; runtime roles cannot migrate. Promote the same tested image, not an unreviewed rebuild with floating dependencies. Vercel frontend artifacts receive the same branch/source controls and exposed-secret scanning.
5. Production deployment uses a protected environment, required review for security/money/IAM changes, limited OIDC roles and audited release metadata. CI permissions are read-only by default; grant deployment and signing capabilities only to the job needing them. Vendor tokens with no federated equivalent are narrow, rotated and inaccessible to pull-request jobs.
6. Record release Git SHA, image digest, migration version, config version, SBOM/provenance, test evidence, approver and rollback plan. Alert on out-of-band production changes. Keep the previous good release deployable and exercise rollback.

Adversarial challenge: a compromised dependency can pass tests and sign itself inside a compromised build. Resolution: pin inputs, protect workflow changes, isolate untrusted jobs, constrain egress/secrets, verify provenance against a trusted workflow, monitor upstream advisories and inspect final artifacts. Residual risk: a trusted maintainer or signing workflow compromise still has substantial authority; independent reviewers and rapid credential/release revocation are necessary. More scanners are not a substitute for understanding authorization and financial invariants.

### Schema and application rollout

Use expand–migrate–contract. Add nullable/backward-compatible schema, deploy code that tolerates old/new shape, backfill in bounded resumable batches, validate constraints, switch reads/writes, then remove old fields only after all old API/worker versions and queued messages are retired. Index creation and table rewrites receive a lock/time/storage impact review. Do not assume a migration is safe because it ran quickly on an empty test database.

**Migration mechanics.** A hosted CI runner cannot reach the private database, so migrations run as the one-off `migrate` ECS task inside the network, started by the deploy workflow before the new services roll out, under `app_migrate`. Rules, checked in CI:

- Every migration sets `lock_timeout` (start at 3 seconds) and `statement_timeout`; a migration that cannot get its lock fails and is retried, it does not queue behind traffic.
- Indexes on existing tables are built with `CREATE INDEX CONCURRENTLY`, outside a transaction; an invalid index left by a failed build is dropped before retry.
- New constraints are added `NOT VALID` and validated in a separate step.
- Backward compatibility: CI runs the previous release's test suite against the newly migrated schema. A failure means the migration is not an expand step and cannot ship ahead of the code.
- Every new table declares its owner class and row policy, or the classification check fails.

These are acceptance lines on FND-003.

Deploy API canaries or a small weighted cohort, watch error rate, auth failures, latency, DB waits and queue lag, then increase traffic. Worker schema compatibility must cover already queued event versions and concurrent old/new consumers. Old and new scheduler loops run together during a rollout; they must produce the same business keys, and the database serializes them (D41). Pool budgets include rollout surge. Canary finance code uses provider sandbox/replay fixtures first; do not conduct uncontrolled money experiments on live customers.

Rollback application/config independently where compatible. Never automatically execute destructive down migrations or reverse financial journals by deleting rows. If the new schema is not backward-compatible, use a forward repair or restore procedure with explicit fencing. After rollback, reconcile accepted intents and external outcomes; a successful process restart does not prove business correctness.

## D16: service objectives and recovery

The proposed availability/latency objectives are in [performance](06-performance-reliability.md). Monitor the complete user path, including Vercel, DNS, IdP freshness validation, API and primary database. Do not add component SLAs to claim a platform SLA. Page on rapid error-budget burn; use slower burn alerts for sustained degradation. The initial 99.5% monthly availability target allows about 3.6 hours of unavailability in a 30-day month, which is a planning budget, not permission to spend it.

| Failure scope | Initial recovery target, to prove in drills | Conditions and limits |
| --- | --- | --- |
| One API/worker task | RTO under 5 minutes; committed DB intent RPO zero by design | Load balancer health and task replacement; in-flight external outcomes require reconciliation. |
| Availability-zone/database-primary failure | RTO under 15 minutes; committed managed-DB data RPO zero target | Appropriate synchronous Multi-AZ configuration, client reconnect/retry and actual failover exercise. This is not an unconditional vendor guarantee. |
| Accidental data corruption/primary-region database restore | RTO under 4 hours; RPO under 5 minutes target | Continuous automated backups/PITR validated against actual latest restorable time; object versions and events reconciled. Target may not be met during backup impairment. |
| Full primary-region loss at launch | RTO under 24 hours; RPO under 24 hours target | Daily verified cross-region backup copy and infrastructure recovery in a legally approved region; no active-active database. External financial history may recover more than the snapshot, but that is not guaranteed. |
| Queue loss/expiration | RTO under 4 hours for rebuilding accepted work | Replay durable intents/outbox after current-state and external-outcome reconciliation; queue storage is not the only record. |

If the selected data-location policy does not permit a recovery region, document that regional RTO/RPO are uncommitted and obtain the business decision before launch; do not describe single-region Multi-AZ as disaster recovery. Better regional RPO (for example 15 minutes) requires more frequent validated backup/replication, cost and a separate failover design. Avoid premature global writes, which add conflict and money-consistency risk.

RDS automated backups support recovery within the configured retention window; backup availability depends on service/instance conditions and must be monitored. This design proposes 30 days of PITR retention where supported/configured and daily independently protected snapshot copies with a maximum 35-day rolling lifetime, consistent with [privacy](08-security-privacy.md). Copying a snapshot must not reset its age or extend retention silently; apply expiry to every replica and reconcile expired-copy deletion. Quarterly review approves any scoped legal-hold exception and the privacy/financial schedule. Backups must include schema, object versions/manifests, encryption-key recovery dependencies, IaC and required configuration references. A snapshot without decryptable keys or usable identity recovery is not a restore. [RDS backup behavior](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html)

### Restore and financial fencing runbook

1. Incident commander records incident and approved recovery point. Pause payout/ad execution and other irreversible provider actions using a separately protected operational control. Revoke or deny the old workers' external credentials/network path so the old region cannot continue operating after cutover. DNS alone is not fencing.
2. Restore into an isolated environment with outbound side effects disabled. Restore database, required object versions and keys; validate migrations, checksums, journal balance and tenant constraints. Do not start normal workers merely because health checks pass.
3. Verify the recovery record receipt/watermark and completeness under the [privacy recovery protocol](08-security-privacy.md); if unavailable or stale, keep serving and finance fenced. Reapply deletion tombstones, revoked sessions/grants/credentials, legal holds and latest security configuration from an independently protected recovery record. Invalidate all restored sessions unless current revocation status can be established. Restoring yesterday's database must not restore yesterday's access rights or republish erased content.
4. Reconcile every financial/ad/provider operation from before the recovery point through the outage using provider exports/status APIs and durable business/provider idempotency keys. A successful external payment may be absent from the restored local database; reconstruct it before retrying any intent. Quarantine unresolvable cases for manual dual review.
5. Rebuild cache/search/report projections from authoritative state. Re-enqueue only genuinely pending work, preserving original event/business keys and skipping cancelled/expired grants. Start read paths, then bounded general processing, then explicitly approved irreversible processing after drift is explained.
6. Cut over with one active writer/scheduler/financial execution site; verify synthetic customer journeys, webhook routing, current authorization and reconciliation. Keep the previous site fenced. Record evidence and recovery-time/data-loss measurements, and update capacity/runbooks.

Monthly: automated isolated sample restore with integrity checks. Quarterly: full tabletop plus actual controlled failover/restore including key access, revoked-user case, deleted-creator case, missing webhook and ambiguous payment. Repeat after material database/provider changes. Access to backup data follows production-level restrictions; restore tests do not create an unprotected copy of customer records. Retained backups age out under the approved policy and must not become a hidden product archive.

Adversarial challenge: an aggressive RPO statement can conceal lost idempotency records and cause duplicate payouts. Resolution: independent provider reconciliation and irreversible-effect fencing are mandatory even when the restored ledger balances. Residual risk: providers may be unavailable during the same incident; keep affected operations paused and disclose delayed settlement rather than guessing.

## Observability, ownership and operating procedures

Use OpenTelemetry trace context across API, outbox and worker. Record request IDs, route templates, status/error classes, dependency timings, job class and schema version; identifiers belong in access-controlled logs when needed, not unbounded metric labels. Log structured allowlisted fields. Exclude session/token values, phone numbers, bank/tax data, private content, provider secrets, signed URLs and raw request/response bodies. Audit trails for permission, money and operational changes are separate from debug logs, append-oriented, access-controlled and retained under the approved schedule.

Dashboards: user journey success, latency distributions, 401/403/429/503 trends, provider-validation freshness failures, DB pool wait/locks/storage/replication and backup age, limiter availability, outbox age, queue oldest age/in-flight/DLQ, per-class fairness, provider timeout/unknown-outcome backlog, media rejection/scan age, reconciliation drift and infrastructure spend. Trace sampling must not discard the minimal durable audit evidence for a sensitive operation. Alerts name an owner, severity, runbook and expected response.

| Scenario | First actions | Recovery condition |
| --- | --- | --- |
| IdP outage | Separate new-login failures from stale-provider-validation failures; communicate impact; do not extend freshness indefinitely | Provider validation and local revocation checks pass; follow [session policy](03-identity-access.md). |
| PostgreSQL saturation/failure | Shed expensive reads/jobs, cap retries, inspect pool/locks/storage; avoid autoscaling connection storm | Primary healthy, backlog bounded, invariant and reconciliation checks pass. |
| Redis/Valkey outage | Apply route-specific degradation; pause sensitive new operations, reduce read concurrency | Atomic limits and cache access healthy; no quota counters silently reset into unlimited access. |
| Provider timeout or missing webhook | Persist unknown outcome, stop blind repeats, query/reconcile provider | Original intent mapped to verified provider state or controlled manual resolution. |
| Queue/DLQ spike | Pause affected producer if needed; inspect schema/permanent failures; limit retries | Cause fixed, rate-limited audited replay succeeds, lag within objective. |
| Suspected account/key compromise | Revoke affected sessions/keys/grants, fence money/ad actions, preserve minimal forensic evidence | Scope reviewed, rotated credentials tested, access and affected financial events reconciled. |
| Cross-tenant disclosure | Disable affected endpoint/export, preserve evidence, invalidate relevant cached/signed access where possible, assess notification duties with privacy owner | Fix verified with negative access tests and scope of exposure established. |
| Malicious upload/parser compromise | Quarantine assets, stop vulnerable media pool, revoke job capabilities, preserve isolated evidence | Patched image and exploit regression pass; reprocess only validated jobs. |
| Broken deploy/migration | Stop rollout; rollback compatible artifact or forward repair; avoid destructive automatic down migration | Error rate and integrity stable, accepted work reconciled. |
| Cost spike | Freeze nonessential batch/AI/media growth, inspect traffic and tenant spend caps | Abuse/path corrected; preserve reconciliation, security logging and payment obligations. |

Assign engineering owner for service/DB and restore, security owner for IAM/vulnerability/incident response, finance operations owner for reconciliation and unknown outcomes, privacy owner for retention/deletion/notification review, and product owner for customer communications. One person may hold several roles at launch, but money release and approval remain independent where the policy requires dual control. An unstaffed alert is not an operational control.

Legal review determines applicable reporting deadlines and retained evidence before production; keep an approved incident contact/deadline register. Mumbai deployment does not guarantee data residency or regulatory compliance: Vercel edge, identity, support, messaging, telemetry, payment and recovery providers must be included in the data-flow inventory.

## Cost model and launch gates

Use a current provider quote/calculator with the actual region and contract; these documents intentionally do not invent monthly cloud prices. Build a spreadsheet with low/launch/10× inputs and owner-reviewed assumptions:

| Driver | Model input and control |
| --- | --- |
| Baseline infrastructure | API/worker task hours and memory/CPU; ALB; Multi-AZ DB/storage/IO/backups; cache/limiter isolation; NAT/endpoints; minimum standby capacity. |
| Media | Uploaded bytes, average retained original/derivative sizes, copies/versions, scan/transcode CPU, failed upload cleanup, CDN egress and download reuse. |
| Requests/async | API traffic, queue sends/receives/retries, outbox polling, provider and notification units; retries included rather than assumed zero. |
| SaaS vendors | Vercel seats/build/compute/traffic, IdP active users/SSO connections, observability retention, email/OTP, payment fees and support plan. |
| Security/recovery | Log storage, independent backups, cross-region transfers, restore exercises, scanner/tooling and engineering/on-call time. |

Set budget alerts at proposed 50/80/100% of the agreed monthly envelope and anomaly alerts on daily spend, outbound bytes, OTP sends and media CPU. These are configuration suggestions, not vendor default behavior. Notifications alone do not cap spend: bound uploads, concurrent jobs, queue backlog acceptance, autoscaling maximums, provider budgets and data retention. Avoid automatic shutdown of reconciliation, audit or owed-payment recovery when budgets are reached; pause new discretionary work and escalate. Measure cost per accepted campaign, active workspace, delivered asset and payout, not only total hosting cost.

Launch requires: platform bake-off decision and operator, region/processor review, no production preview access, IAM denial tests, OIDC/provenance verification, load/overload and worker interruption tests, backup restore with financial fencing, approved retention/deletion schedule, current provider integration approvals, monitored error budgets and named on-call coverage. Residual AWS/Vercel dual-platform complexity remains explicit; reevaluate after launch using measured costs and incident burden.

## IaC and implementation detail

[Stack and event design](13-events-workflows-scaling.md) specifies independent apply-role boundaries, minimum output descriptors and adoption gates. [Platform tasks](../tasks/06-platform-events-performance.md) and [capability release gates](../tasks/release-gates.md) distinguish staging verification, production promotion and admission of real customer traffic.
