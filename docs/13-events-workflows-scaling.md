# Events, workflow orchestration and measured scaling

Status: proposed design, 2026-11-11. D28 covers messaging/workflows; D29 covers infrastructure boundaries and scaling. No service described here has been provisioned or benchmarked. This extends [reliability](06-performance-reliability.md), [operations](07-deployment-operations.md), [data contracts](04-data-api-media.md) and [regional cells](11-europe-data-security.md). Their authorization, financial, privacy and recovery invariants remain mandatory.

## 1. D28: choose services for a demonstrated job

Launch with PostgreSQL domain state, transactional outbox/inbox, SQS standard work queues and separately permissioned Go consumers. A command asks one owner to do work; an event describes a committed fact and may have several independent consumers. Two workers polling one queue compete for messages: that is workload distribution, not delivery to both consumers. Introduce fanout only when independent recipients each need the same fact.

| Mechanism | Platform use | Adoption status and tradeoff |
|---|---|---|
| PostgreSQL outbox + SQS standard | Media processing, notifications, imports, reconciliation and reports with different execution permissions/budgets | Launch baseline. Durable source intent survives lost queue delivery; duplicate-safe consumers still required. |
| SNS standard topic → dedicated SQS per subscriber | One content-approved event independently updates notification, discovery projection and analytics | Optional. Useful when independently owned consumers need durable separate delivery/backlogs. Do not add SNS before a simple work queue. |
| SQS FIFO / SNS FIFO | A measured requirement for ordered delivery within a business aggregate | Deferred. Ordering is not a financial lock; a blocked group can stall later work. Group by actual aggregate, never one global group. Database version checks remain authoritative. |
| EventBridge bus/rules | AWS infrastructure events or approved partner integration routing | Optional infrastructure/integration boundary. Do not put every internal event on a second bus by default. Rule routing is not authorization. |
| Step Functions Standard | A bounded AWS media pipeline needing inspectable multi-step waits, retries and task coordination | Candidate only when the existing persisted state machine becomes costly to maintain. Keep media bytes/PII outside execution state. |
| Step Functions Express | Short, high-volume idempotent transformations | Deferred; no long approval workflow or unguarded payment execution. |
| Temporal with Go workers | Many long-lived human interactions, cancellation/signals and workflow-version evolution across services | Alternative to Step Functions, not an additional launch dependency. Evaluate managed service region/privacy/cost and deterministic-history testing before selection. |

AWS distinguishes queues, publish/subscribe and rule-based event routing in its [messaging decision guide](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/sns-or-sqs-or-eventbridge.html). This design deliberately makes a weaker end-to-end claim than any isolated transport feature: **external effects require business idempotency and reconciliation**. An engine cannot prove that a timed-out payment or email was not accepted by another service.

### Concrete launch and optional fanout

```mermaid
flowchart LR
  API["Go command"] --> DB[("Cell PostgreSQL: state, audit, outbox")]
  DB --> D["Bounded dispatcher"]
  D --> Q["SQS work-class queue"]
  Q --> W["Scoped Go consumer"]
  W --> I[("Same-transaction inbox and local effect")]
  D -. optional domain fanout .-> T["Cell SNS topic"]
  T --> N["Notification SQS"]
  T --> P["Projection SQS"]
  T --> A["Analytics SQS"]
```

For a direct queue, the outbox records the immutable destination class. If one source fact needs several direct queues before SNS adoption, record one delivery row per required destination, unique on `(event_id, destination, routing_version)`. Do not mark a whole fact published after only one of three sends. An SNS route records publication acknowledgement separately from downstream completion; topic acceptance does not mean every consumer completed. Keep the required subscriber inventory and routing version with the event contract.

Outbox retention and source-of-truth reconstruction must cover the approved repair window. Never delete a source event because queue depth is zero or a topic accepted it. Consumers record durable inbox state with local effects atomically. The canonical envelope in [04](04-data-api-media.md) gains an explicit server-established cell/environment context in transport configuration; payload workspace IDs do not authorize access. Add schema version and content classification to the contract registry, not arbitrary customer fields to IAM policy.

## 2. Delivery failure, ordering and replay

Use one queue/pool for each permission or materially different resource class, not one queue per tenant or tiny feature. Finance/reconciliation, notification, media and batch/report work remain isolated. Separate delivery and processing failure:

- An SNS **subscription delivery DLQ** receives events that could not reach its subscribed SQS queue, for example after a queue/KMS policy regression.
- A subscriber queue's **processing DLQ** receives messages its worker repeatedly failed to process. A healthy SNS subscription does not prove the worker is healthy.
- A missing filter match may never enter either DLQ. Version and test filters using positive and negative fixture events, publish a synthetic canary through every required subscription, and reconcile consumer checkpoints with expected business versions.

SNS attaches redrive policy to each subscription and documents same-account/region DLQ constraints. Queue and KMS policies must authorize only the intended publisher/source ARN and account, with separate runtime receive/delete rights. Use the [SNS DLQ documentation](https://docs.aws.amazon.com/sns/latest/dg/sns-dead-letter-queues.html) when generating policies; test a deliberately denied delivery. Subscription filters can take time to converge and cannot enforce immediate permission withdrawal. [SNS filter behavior](https://docs.aws.amazon.com/sns/latest/dg/sns-subscription-filter-policies.html).

Standard queues can duplicate or reorder messages. State handlers compare aggregate versions and reconstruct current truth; missing predecessor versions enter a bounded pending/reconciliation path rather than an infinite retry loop. FIFO is considered only when replay-safe version logic still cannot satisfy a documented ordering need. Broker deduplication windows do not replace permanent business keys for obligations. Each notification/report/ledger consumer has its own inbox identity, so processing by one does not suppress another.

Replay is a new audited operational request referencing original event/business IDs. It specifies cell, allowed consumer, bounded event range, schema compatibility, reason, expected effect and maximum rate. Dry-run current state and check deletion, consent, resource rights and funding/holds as applicable. Financial UNKNOWN states first reconcile the provider; never bulk replay external writes from a dashboard. A failed schema goes to a reason-coded repair queue without silently skipping a financial record.

EventBridge archives are optional and disabled initially. AWS documents indefinite default archive retention and replay ordering limitations. If enabled, explicitly set retention, store only approved minimized events, restrict archive/read/replay roles, and treat replay as another potential side-effect source. Archive replay cannot replace a ledger or restore a deleted subject's authority. [EventBridge archive/replay](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html).

No queue/topic/archive automatically bridges India and Europe. Approved cross-cell projections use the dedicated regional contract, recipient/purpose record and deletion linkage; cross-region collaboration remains disabled until that gate passes. Restore replay stays fenced until current recovery records and external outcomes are reconciled. Queue expiration is acceptable only because accepted work is recoverable from authoritative durable intent and its approved retained evidence.

## 3. Workflow orchestration without duplicate authority

The initial Go state machine persists allowed transitions, deadlines, approval versions, cancellation and next scheduled action in PostgreSQL. It does not sleep inside a web request or depend on a goroutine surviving deployment. Existing scheduler intent uniqueness and outbox delivery are sufficient for simple review reminders and a few media stages.

Adopt an engine only after a recorded experiment shows less implementation/incident burden for a real workflow. Evaluation trigger: at least three independently maintained workflows need durable multi-day waits, human signals/cancellation and migration of running instances, or two observed repair incidents in one review period result from orchestration rather than domain bugs. These are proposed review triggers, not automatic purchase rules. Compare a representative workflow in both alternatives; do not implement both engines in production.

AWS Standard workflows have a durable long-running execution model and transition-based billing; Express has a shorter execution window and execution/duration/memory billing. Explicit retries and external calls still need our guarded attempt protocol. [Step Functions workflow types](https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html). Temporal Activities run external work and must tolerate retry; workflow history does not eliminate provider ambiguity. [Temporal Activities](https://docs.temporal.io/activities).

Engine-independent contract:

1. Go creates a stable domain workflow ID and approved intent in the owning cell. Duplicate start requests cannot create a second obligation or asset promotion.
2. Engine state contains opaque references, schema/definition versions and safe status only. No tokens, bank details, full briefs, raw creator media or private prompts in histories, execution names, search attributes or logging. History access is privileged and processor/retention reviewed.
3. Each Activity/task resolves the reference through its allowed service identity and rechecks current guards. User approval is a versioned domain record with expiry; possession of a task callback token is not approval. Treat callback tokens as secrets and keep them out of customer-facing state.
4. External execution uses the existing immutable attempt and provider key. An engine Retry/Reset/Redrive never generates a fresh money instruction. Record UNKNOWN if acknowledgement is uncertain; no engine compensation pretends to undo a payment, sent message or delivered file.
5. Cancellation fences future tasks and marks in-flight effects for reconciliation. It cannot recall a provider request already sent. UI distinguishes requested cancellation, safely cancelled and pending external resolution.
6. Definition upgrades retain compatibility with running instances. Replay representative sanitized histories before release; route old instances to compatible workers or perform an explicit migration. An incompatible history must stop visibly rather than restart all business effects.
7. Recovery, regional placement, provider export and deletion handling are proven before transferring execution authority. The domain database remains the authority for permissions, rights, financial entries and obligations.

## 4. D29: infrastructure stacks follow privileges and lifecycle

A stack is an IaC state and apply boundary, not necessarily another runtime service. Start with reusable Terraform modules and a small number of independently permissioned states per environment/cell. Do not split state for every queue/table. Conversely, a single all-powerful apply role can defeat every runtime isolation boundary.

| State boundary | Owned resources | Apply identity and forbidden reach |
|---|---|---|
| Organization/bootstrap | State storage/locks, baseline audit, workload federation and account guardrails | Restricted platform/security identity; unavailable to application CI. Changes to role trust and permission boundaries independently reviewed. |
| Cell network | VPC/subnets, endpoints, ingress/egress and DNS descriptors | Cell network identity; cannot read application data, alter finance secrets or deploy arbitrary workload images. |
| Cell durable data/recovery | Database, private buckets/keys, backups and protected recovery records | Data identity with deletion protection; cannot release funds. Destructive replacement requires recovery evidence and distinct reviewed workflow. |
| Cell application/event runtime | API/general workers, ordinary queues/topics, task roles constrained by approved boundaries | Application deploy identity; cannot change protected finance role trust, pass privileged roles or read data-state secrets. |
| Cell restricted execution | Finance worker deployment and narrowly scoped provider-secret references; separately privileged media orchestrator capability broker | Separate scoped apply roles/modules for finance and media; no shared role simply because both are sensitive. Small task-specific states where independent approvals/IAM are required. |
| Cell observability/delivery configuration | Metrics, alarms, redacted log sinks, budget notifications and release configuration | Observability/config identity cannot mutate business rows, retrieve raw finance secrets or grant support access. |

State separation is insufficient without IAM enforcement: constrain state bucket paths, KMS actions, OIDC subject/audience, permitted resources, `iam:PassRole`, trust-policy edits and allowed artifact provenance. A deployment role able to change a task role or replace its executable remains highly privileged; record and test that effective capability. Bootstrap cannot be run by ordinary release CI. No per-cell apply can modify another cell's state or credentials.

Use versioned, allowlisted output descriptors (resource ARNs, endpoint identifiers and contract version) through a controlled configuration channel. Avoid giving a downstream pipeline full state-read access just to obtain one output. Terraform documents that access to `terraform_remote_state` snapshots can expose more than the declared outputs. State/plan artifacts may contain secrets and sensitive topology; restrict access, retention and logs. [Terraform state-data warning](https://developer.hashicorp.com/terraform/language/state/remote-state-data).

Deploy order: bootstrap → cell network → durable data/recovery → runtime/event resources → restricted execution → monitoring and smoke verification. Module dependencies remain explicit and acyclic; outputs change through compatible versions. First create new optional routing/consumer infrastructure, prove synthetic delivery, then activate a versioned route. Removing a consumer requires draining/cancelling its accepted work and approving retention, not deleting its queue first.

## 5. Performance budgets and scaling roadmap

Use [06](06-performance-reliability.md) as the numerical SLO/capacity authority. The initial 100 sustained/500 burst requests per second is a test envelope **per active cell**, not a production guarantee. Test a realistic mix of reads, accepted writes, rejected abuse, webhook bursts and uploads, with realistic tenant skew and provider delay. Report offered load, admitted load, useful completions, rejection reasons, latency percentiles, error rate and spend. A fast 503 is not successful throughput.

| Observed signal and proposed review trigger | First response | Escalation only after evidence |
|---|---|---|
| p95 read >300 ms or write >500 ms for 3 representative load windows | Inspect traces, plans, indexes, N+1s, locks and payloads | Add capacity only for the measured bottleneck; preserve overload caps |
| DB pool wait p95 >50 ms or >70% of tested connection budget for 15 minutes | Reduce concurrent expensive work, tune pool/query durations, verify deployment surge | Larger DB/pooling after a fresh test; never raise replica count until connection budget fits |
| Primary CPU/IO sustained >70% at representative peak after query tuning | Separate batch windows, cap reports, index/partition selectively | Read replica for stale-tolerant analytics; authorization/money remain primary |
| Report jobs exceed their declared deadline and consume >20% measured primary work during peak | Bounded incremental aggregation and scheduled exports | Cell-local analytical projection/warehouse after purpose, deletion and reconciliation gates |
| Indexed discovery repeatedly misses its latency budget at realistic corpus after query tuning | Limit filters/page sizes, fix ranking/index design | Dedicated search projection only after dual-read relevance/permission tests and backfill/deletion plan |
| Quiet tenants miss notification/media start targets during a noisy tenant load | Fix durable admission and fair dispatch; cap active work and dependency concurrency | Evaluate SQS fair queues, then carefully isolate an exceptional tenant workload if needed |
| Media CPU/egress cost per accepted asset exceeds its approved unit-cost envelope | Cap failed retries, avoid redundant transcodes, optimize approved derivatives and retention | Tiered processing/capacity/pricing after quality and rights review; do not delete required evidence |
| Table/index maintenance or restore time exceeds the approved window | Measure growth, vacuum/index behavior and retention cleanup | Partition by measured access/lifecycle; sharding requires separate transaction/tenancy migration ADR |

Thresholds above are proposed investigation triggers, not vendor limits or universal tuning rules. Sample windows must include meaningful request counts; low-volume percentile noise must not launch an infrastructure migration. Publish baselines and compare one controlled change at a time. No arbitrary user-count threshold mandates Kafka, Kubernetes, microservices, vector search or a graph database.

### Admission, fairness and backpressure

Persist quotas for accepted jobs, source bytes and required spend before issuing an asynchronous 202 or upload capability. Each class has bounded pending/active jobs, age deadline, estimated work cost and provider/DB concurrency. Reject new discretionary work with a retryable capacity response before committing an impossible promise. Already accepted financial intent, privacy suppression and recovery work retain protected capacity; new media/AI/report traffic cannot starve them.

Workers pull only while their dependency budget is available. Database or provider distress lowers dispatch before autoscaling; more consumers can worsen both. Apply weighted fair tenant dispatch at the durable scheduler and active-job reservations. Message count alone is not cost: one giant video can consume more than thousands of small notifications. Bound processing duration and split resumable work. Cancellation releases unused reservations only after safe terminal state; UNKNOWN external effects keep their reserved amount.

Current SQS fair queues use `MessageGroupId` on standard queues to improve noisy-neighbor dwell times. They do not enforce ordering or a tenant rate ceiling. Evaluate them with a same-cell server-derived opaque tenant group, preserving application quotas and measuring actual cost/behavior; do not claim they replace our scheduler or authorization. [SQS fair queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fair-queues.html).

Load-shedding order: reject malformed/abusive ingress; stop optional AI and new bulk exports; reduce nonessential refresh/projections; shed new expensive operations; preserve lightweight status, security revocation, durable webhook ingestion within validated budgets and finance reconciliation. Storage exhaustion still requires bounded ingestion and retryable failure; never acknowledge a webhook that could not be durably stored. Rate-limit/circuit-breaker failure modes remain those in06. Track denial and degraded-service SLIs so shedding cannot hide an outage.

### CDC, analytics and search

Prefer domain outbox facts for initial projections. CDC is not automatically a safe source: raw table changes can expose unrelated PII and require consistent snapshot/watermark semantics, schema-change handling and deletion propagation. If introduced, use least-privilege logical decoding/publications, explicit column/data-purpose review, encrypted cell-local destinations, durable offsets and a controlled resnapshot protocol. Monitor replication-slot WAL retention/storage pressure; an abandoned consumer must not fill the primary disk. PostgreSQL documents slot resource retention risks. [Logical decoding concepts](https://www.postgresql.org/docs/current/logicaldecoding-explanation.html).

Every projection has source version, completeness watermark, stale/unknown status and rebuild procedure. Gaps are detected against expected source versions, not inferred away by a recent timestamp. Search authorizes current objects/counts before delivery; a stale index cannot restore publication. Analytics never becomes payout truth. Rebuild from minimized authorized source data, suppress deleted/restricted subjects, and compare aggregate totals before cutover. No cross-cell live joins or global raw event lake.

## 6. Cost and operational proof

Compare total cost per completed business effect, not per API call alone. SQS uses request/usage dimensions; SNS adds publication/subscriber delivery and potentially filtering/data-transfer dimensions; EventBridge adds selected event-routing/archive/replay features. Multiply by actual fanout and retries, include payload sizing, encryption calls, private endpoints/NAT, observability and engineering/on-call time. Read the regional current [SQS](https://aws.amazon.com/sqs/pricing/), [SNS](https://aws.amazon.com/sns/pricing/) and [EventBridge](https://aws.amazon.com/eventbridge/pricing/) rate cards before a quote. No monthly price is asserted here.

For 1,000 source events with three required subscribers, budget for 3,000 initial downstream deliveries plus receive/delete/attempt overhead before retries; this is a workload example, not a bill. Batch where supported and safe, use long polling, and measure empty receives. One provider retry incident can dominate the quiet-day request total.

Step Functions costs follow the chosen execution type and retries; Temporal Cloud bills actions and history storage with plan/support dimensions. Worker compute and dependent services remain separate. Compare representative completed workflows, timeout-heavy cases and long-open human approvals using actual histories and privacy retention. [Step Functions pricing](https://aws.amazon.com/step-functions/pricing/), [Temporal pricing](https://temporal.io/pricing/).

Evidence before enabling optional infrastructure: reproducible workload, baseline vs candidate latency/cost/failure results, per-cell IAM negatives, deletion/recovery behavior, operator runbook, rollback plan and named owner. Preserve simple topology if added machinery does not solve a measured problem. Useful differentiation is a visible trustworthy path from brief through rights to payment and predictable creator service; adding a bus or workflow engine is not itself product novelty.

## 7. Adversarial disposition

| Critique | Response | Remaining evidence |
|---|---|---|
| Security reviewer: schema/filter drift drops one required fanout consumer without a processing DLQ | Required-subscriber inventory, routing version, synthetic fanout and source checkpoint reconciliation | Intentionally remove a matching filter/queue policy and demonstrate detection and safe repair |
| Security reviewer: workflow histories/callbacks become a new secret/PII store | References only, privileged history access, callback tokens outside customer state, explicit retention | Inspect actual provider execution history/logs and denied history reads |
| Security reviewer: cancellation and replay silently repeat accepted provider actions | Stable domain intent/attempt keys, UNKNOWN retention, provider reconciliation, no automatic new money key | Kill after provider accept and cancel concurrently; prove no duplicate external request |
| Security reviewer: separate Terraform states create false privilege isolation | Independent IAM/PassRole/trust constraints, protected bootstrap, minimum output descriptors and plan access | Forbidden cross-state read/apply/role-assumption calls fail with actual CI roles |
| Primary/platform challenge: added services cost more than the failure they solve | SQS launch baseline; SNS/EventBridge/workflow engine optional after bounded comparative spike | Candidate evidence and operator cost, with rejection a valid outcome |

Implementation work is decomposed in [platform tasks](../tasks/06-platform-events-performance.md). All tests above are requirements; none is represented as executed by writing this document.
