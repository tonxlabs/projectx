# Data model, API contracts and media lifecycle

Status: proposed. Date: 2026-11-11. Decisions D03, D06, D10, D21–D23. This document defines contracts to implement; it is not a dump of Trybe's private API. All production integrations must use sanctioned provider APIs and granted scopes.

## 1. Ownership model

An organization is a contracting workspace. A brand workspace owns programs. Agency users access a brand only through a revocable delegation with explicit scopes and expiry; agency membership is not transitive access to every client. A creator is a principal in its home cell, with per-cell records (D35, [regional design](11-europe-data-security.md)), private identity and an explicitly published discovery projection. Membership in one program does not reveal another program or brand's data.

| Entity group | Key records | Invariants |
|---|---|---|
| Identity | principal, external_identity, session, auth_event | Unique provider issuer + subject; never merge accounts by email alone |
| Tenancy | workspace, membership, invitation, agency_grant | Unique active membership; invitation expiry and hashed single-use token; grant cannot exceed delegator's authority |
| Creator | creator_profile, portfolio_item, discovery_projection | Private PII separate from opt-in projection; portfolio can be unpublished |
| Programs | program, brief_version, offer, agreement, assignment, deliverable, amendment | An accepted offer freezes terms in an immutable agreement version; a change requires a new agreement version |
| Content | submission, asset_version, upload_session, review, review_comment | Approval binds exact immutable version and checksum; resubmission does not overwrite approved asset |
| Rights | license, consent_evidence, ad_permission | Territory, channels, duration, edit rights, exclusivity and payment conditions explicit |
| Fulfilment | sample_request, address_grant, shipment, shipment_event | Address disclosed only to authorized fulfilment recipient; proof of delivery is not proof of content acceptance |
| Collaboration | thread, participant, message, attachment, notification, delivery_attempt | Membership checked for read/write and attachments; blocked users cannot add themselves |
| Integrations | provider_connection, encrypted_credential_ref, webhook_inbox, ad_intent, ad_link | Unique connection ownership; callback state bound to actor/workspace; no tokens returned to browser |
| Measurement | order, order_line, refund, click_event, conversion_event, attribution_result, metric_snapshot | Namespaced provider IDs; immutable raw provenance; late events create revisions |
| Finance, P0 | obligation, financial_event, payment_report, payment_report_allocation, verification_decision, external_invoice | Append-only events with unique business keys; allocations bounded by report amount and unpaid obligation; no update or delete grants |
| Finance, P1 | subscription, entitlement, ledger_account, journal, journal_line, funding_lot, allocation, payout_intent, payout_attempt, reconciliation_case | Balanced journals, currency consistency, no mutation of posted lines |
| Operations | audit_event, support_grant, dispute, abuse_report, block, publishing_evidence, moderation_case, export_job, deletion_job, legal_hold, scheduled_action | Minimal evidence, restricted access and explicit retention policy |

Every tenant-owned table contains `workspace_id`; `(workspace_id, id)` is a unique key and child foreign keys include workspace ID. Use UUID identifiers, never security by unguessable IDs. Creator-owned tables use `creator_id` with explicit application/program relationships for brand reads. Shared assets have an access-grant record; no wildcard public bucket access.

Names in this document and in [money](05-money-attribution.md) are the single vocabulary: one name per concept. `allocation`, `reconciliation_case` and `webhook_inbox` replace the earlier `payment_allocation`, `reconciliation_item` and `webhook_receipt`.

### P0 entity model

```mermaid
erDiagram
  workspace ||--o{ program : owns
  program ||--o{ brief_version : "has versions"
  brief_version ||--o{ offer : "offered as"
  offer ||--o| assignment : "accepted creates"
  offer ||--o{ agreement : "versions 1..n"
  assignment ||--|{ deliverable : requires
  deliverable ||--o{ submission : receives
  submission ||--|{ asset_version : contains
  asset_version ||--o| review : "decided by"
  asset_version ||--o| license : "accepted grants"
  agreement ||--o{ license : "rights terms"
  deliverable ||--o{ obligation : "accepted earns"
  agreement ||--o{ obligation : "terms source"
  payment_report ||--|{ payment_report_allocation : covers
  obligation ||--o{ payment_report_allocation : "settled by"
  payment_report ||--o{ verification_decision : "decided by"
```

Owner class decides the row policy. **Brand** rows are visible only inside the workspace. **Shared** rows belong to one brand workspace and one creator; they carry both `workspace_id` and a non-null `creator_id`, and the *party policy* admits a row when `workspace_id` equals the authorized workspace or `creator_id` equals the verified actor's creator. **Creator** rows are visible only to that creator. Every table below has `id uuid` as primary key, `(workspace_id, id)` unique, `version bigint` for preconditions, and forced RLS.

| Table | Unique keys beyond `(workspace_id, id)` | Owner class | Row policy and write rule |
|---|---|---|---|
| `program` | none | Brand | Workspace policy |
| `brief_version` | `(program_id, version)` | Brand | Workspace policy; a creator reads it only through an `offer` row naming them; immutable once published |
| `offer` | `(brief_version_id, creator_id)` where state is `invited` or `accepted` | Shared | Party policy; fee, kill fee, deadline and rights terms are snapshotted on the row |
| `agreement` | `(offer_id, version)`; `terms_hash` | Shared | Party policy; insert only; no update or delete grant to any runtime role |
| `assignment` | `(offer_id)` | Shared | Party policy; exactly one per accepted offer |
| `deliverable` | `(assignment_id, ordinal)` | Shared | Party policy; holds the review state |
| `amendment` | one `proposed` row per assignment | Shared | Party policy |
| `submission` | `(deliverable_id, sequence)` | Shared | Party policy; creator inserts |
| `asset_version` | `(submission_id, version)`; `(storage_key, storage_version)` | Shared | Party policy; the brand side reads it only from `ready_for_review` onward |
| `review` | `(asset_version_id)` for the final decision | Shared | Party policy; brand-side insert only; the reviewer cannot be the uploader |
| `license` | `(agreement_id, asset_version_id)` | Shared | Party policy; created only by the accept command |
| `obligation` | `(agreement_id, deliverable_id, kind)` with kind `fee` or `kill_fee` | Shared | Party policy; insert only through `record_fixed_fee_earning`; amount never updated |
| `payment_report` | `(workspace_id, creator_id, normalized_reference)` | Shared | Party policy; brand-side insert; see [direct-payment evidence](05-money-attribution.md) |
| `payment_report_allocation` | `(payment_report_id, obligation_id)` | Shared | Party policy; sum checks under row locks |
| `verification_decision` | `(payment_report_id, sequence)` | Shared | Party policy for reads; insert by the payee creator or by staff under a case grant |
| `financial_event` | `(business_event_type, business_event_id, revision)` | Shared | Party policy for reads; insert only through closed commands; no update or delete grant |
| `abuse_report`, `block` | `(reporter_id, subject_id)` for an active block | Creator or Brand (the reporter) | Reporter policy; staff read under a case grant; the subject never reads it |
| `publishing_evidence` | `(deliverable_id, sequence)` | Shared | Party policy; creator inserts |

FND-013 turns this sheet into reviewed DDL and the OpenAPI schemas before any product card starts.

## 2. Database enforcement and transactions

Postgres RLS supplements explicit SQL predicates and application authorization. Runtime roles are non-owner, not superuser, cannot `BYPASSRLS`, `TRUNCATE`, migrate or create policies. Enable and force RLS where appropriate. Migration ownership is isolated. A bare tenant custom setting is not proof of identity: only a trusted, authenticated request unit-of-work may establish it. RLS reduces accidental query leaks; SQL execution under a compromised trusted role remains a threat requiring least privileges and query safety.

Conceptual request transaction (not executable policy code):

```text
authenticate via narrow session-token-hash lookup -> derive verified actor
BEGIN
SET LOCAL app.actor_id = verified actor
read/lock actor-owned membership or program relation for candidate workspace
check actor + candidate workspace + action + resource relationship + state
SET LOCAL app.workspace_id = now-authorized workspace
execute named sqlc query with explicit workspace predicate
write state change + audit + outbox event atomically
COMMIT
```

**Pre-context lookups.** Four lookups must run before a tenant context exists. This list is closed. Each is a fixed-shape `SECURITY DEFINER` function with a fixed `search_path`, schema-qualified objects, no dynamic SQL and `EXECUTE` granted to one runtime role. No table gets a permissive policy to serve them.

| Function | Input | Returns | Callable by |
|---|---|---|---|
| `session_by_hash` | Session-token hash | One session row's actor, expiry, revocation and policy fields | API role |
| `invitation_by_token_hash` | Invitation-token hash | Workspace, intended email, role, expiry, state | API role |
| `connection_for_webhook` | Provider and provider account identifier | Connection ID and workspace | API role (webhook route) |
| `outbox_claim_batch` | Batch size, lease duration | Leased outbox rows across tenants, identifiers only | Dispatcher role |

Adding a fifth needs a decision-register entry. FND-004 tests that each function returns nothing for a wrong input and that the underlying tables deny direct reads to the calling role.

The auth/session bootstrap repository exposes only the exact hashed-session lookup and required expiry/suspension state. Actor-owned membership/program-grant lookup policies are independent of selected workspace and restrict rows to the verified actor; a candidate workspace ID remains untrusted until this check succeeds. Setting actor context alone must not reveal all workspace records. Any minimal privileged bootstrap function has fixed trusted search_path and narrow EXECUTE grants, with no caller-defined SQL or predicates. Test missing actor and foreign candidate workspace.

Transaction-local context must reset on every pooled connection return; rollback on all failures. Queries outside the wrapper are forbidden in protected repositories. Integration tests alternate tenants on the same connection and exercise missing/malformed context. Row policies differ for brand-owned, creator-owned and shared records; do not reuse `workspace_id = current_setting(...)` as a complete creator access policy.

State transitions use `version` compare-and-swap or row locking. For monetary approval and spend authorization, serialize the relevant balance/budget/obligation rows and use unique constraints. A race between membership revocation and a sensitive mutation must be ordered by shared membership/version locking or a serialized grant check in the committing transaction. A request started earlier is not sufficient authority at commit.

Use normal transactional isolation for ordinary records and explicit locks for scarce resources; use serializable transactions only where invariants need them, with bounded whole-transaction retries. Never place a provider API call inside a database lock-held transaction. Read replicas/aggregates may serve analytics with lag indicators; balances, rights, membership and payout eligibility read the primary.

### Example constraints to implement

- `UNIQUE(provider, merchant_connection_id, provider_event_id)` on webhook receipts.
- `UNIQUE(actor_id, operation, idempotency_key)` plus immutable request hash. The scope is the actor, not the workspace, because workspace creation and creator commands have no workspace and NULLs do not collide in a PostgreSQL unique key. The workspace, when there is one, is part of the hashed request.
- `UNIQUE(allocation_id)` on payout intents (P1); an allocation is an explicitly approved tranche of an obligation, with total allocations bounded by its unpaid amount under locking. Separate immutable attempts have unique provider keys and at most one unresolved or successful attempt per allocation. Another actor cannot create a second intent for that allocation. Only authoritative final failure guaranteeing no disbursement permits a separately approved new attempt; a verified bank return is a new financial event/allocation, not a blind retry. See [the payout protocol](05-money-attribution.md).
- `UNIQUE(book_id, business_event_type, business_event_id, revision)` on journal batches.
- Submission approval requires existing validated asset version and accepted program terms.
- A private journal posting function, callable only behind closed business-event commands, checks line count, integer overflow, currency and sum of debits equals credits in a single transaction; application roles cannot bypass this function to edit posted data. Any SECURITY DEFINER function uses a fixed trusted search_path, schema-qualified objects, minimal EXECUTE grants and no caller-controlled dynamic SQL; its owner has only necessary privileges. Browser API credentials cannot submit arbitrary journal lines, choose accounts or reserve/settle payouts. Closed event-specific commands derive amounts/accounts from validated persisted domain intent, check allowed source state and business keys, and write the journal in the same transaction. The isolated finance worker receives only its required commands; balanced arithmetic alone is not authority.

## 3. Public API conventions (D22)

REST JSON under `/v1`, OpenAPI source checked into `contracts/`, generated TS types/client and Go request/response bindings. Runtime validation still occurs server-side. Generator support for chosen OpenAPI constructs is a proof-of-concept gate. Prefer a small explicit contract over schema features that generators silently omit.

- UUIDs are strings. Money is `{currency: "INR", amount_minor: "125000"}`; integer strings avoid JS precision loss. Percentage policies use integer basis points or a documented decimal representation with one rounding policy.
- UTC RFC3339 timestamps; identifiers and enum values remain locale-independent.
- List endpoints use opaque signed cursor bound to workspace, actor/grant scope, filters and sort; page size default 25, maximum 100. Recheck current authorization on every page: a valid signature cannot preserve a revoked grant. Sort is deterministic with ID tie-breaker. These are initial limits, adjusted through D09 review.
- `If-Match` carrying the resource version is required for edits and approvals. A missing header returns `428`. A stale version returns `412`. `409` is reserved for business-state and idempotency conflicts. The version never travels in the request body.
- Errors use RFC 9457-style problem details: stable type/code, safe human message, request ID and field errors. No stack traces, provider bodies or existence leaks. Unauthorized object lookups normally return the same 404 shape as missing objects.
- 401 means invalid/expired authentication; 403 means authenticated but forbidden when existence disclosure is safe; 429 includes Retry-After; 202 means accepted job, not completed or paid.
- Additive backward-compatible changes within `/v1`; breaking contracts require version/deprecation plan. Unknown JSON fields on security-critical command bodies are rejected to prevent accidental mass assignment.
- No general-purpose query language, arbitrary SQL filters, remote URL proxy or arbitrary callback URL field at launch.

### Routing rule

Every brand-side route is under `/v1/workspaces/{wid}/…`, so the tenant is known from the path before any protected row is read. Every creator-side route is under `/v1/creators/me/…`, where the tenant context is the actor and the party policy applies. There are no bare resource routes such as `/v1/submissions`. Staff routes are under `/staff/v1/…` on the separate admin API host and always name a case. `GET /v1/session` returns the CSRF token; there is no `/v1/csrf` route.

### P0 route table

All mutations need the session cookie, an allowed `Origin`, `X-CSRF-Token` and JSON. "Idem" means an `Idempotency-Key` header is required. "If-Match" means the resource version is required. Roles are those of [identity section 5](03-identity-access.md). `W` stands for `/v1/workspaces/{wid}` and `C` for `/v1/creators/me`.

| Method and path | Role | Idem | If-Match | Success | Problem types beyond the common set |
|---|---|---|---|---|---|
| `GET /v1/session` | Any session | no | no | 200 | none |
| `POST /v1/workspaces` | Any authenticated principal | yes | no | 201 | `country_not_supported` |
| `POST W/invitations` | Brand owner, Brand admin | yes | no | 201 | `role_not_grantable` |
| `POST /v1/invitations/accept` | Invited principal | yes | no | 200 | `invitation_invalid` |
| `GET, PUT C` | Creator | no | PUT | 200 | none |
| `POST W/programs` | Brand admin, Campaign manager | yes | no | 201 | `quota_exceeded` |
| `PUT W/programs/{pid}/brief` | Brand admin, Campaign manager | no | yes | 200 | none |
| `POST W/programs/{pid}/publish`, `/pause`, `/resume`, `/close` | As in the Program transition table | yes | yes | 200 | `invalid_state`, `terms_incomplete` |
| `POST W/programs/{pid}/offers` | Campaign manager | yes | no | 201 | `capacity_exceeded`, `creator_unavailable` |
| `POST W/offers/{oid}/withdraw` | Campaign manager | yes | yes | 200 | `invalid_state` |
| `GET C/offers`, `GET C/offers/{oid}` | Creator named on the offer | no | no | 200 | none |
| `POST C/offers/{oid}/accept` | Creator named on the offer | yes | yes | 201, agreement and assignment | `offer_expired`, `capacity_exceeded` |
| `POST C/offers/{oid}/decline` | Creator named on the offer | yes | no | 200 | `invalid_state` |
| `GET W/assignments`, `GET C/assignments` and `/{aid}` | Party to the assignment | no | no | 200 | none |
| `GET W/agreements/{gid}`, `GET C/agreements/{gid}` | Party to the agreement | no | no | 200, terms, hash and acceptance evidence | none |
| `POST W/assignments/{aid}/amendments`, `POST C/assignments/{aid}/amendments` | Campaign manager, Creator | yes | yes | 201 | `amendment_open`, `invalid_state` |
| `POST W/amendments/{mid}/accept` or `/decline`, same under `C` | The other party | yes | yes | 200 | `invalid_state` |
| `POST W/assignments/{aid}/cancel`, `POST C/assignments/{aid}/cancel` | Brand admin, Creator | yes | yes | 200 | `invalid_state` |
| `POST C/deliverables/{did}/uploads` | Creator on the assignment | yes | no | 201, upload session | `quota_exceeded`, `invalid_state` |
| `POST C/uploads/{uid}/complete` | Uploader | yes | no | 202, operation reference | `upload_mismatch` |
| `POST C/deliverables/{did}/submissions` | Creator on the assignment | yes | yes | 201 | `asset_not_ready`, `invalid_state` |
| `POST W/asset-versions/{vid}/review` | Reviewer | yes | yes | 200 | `version_not_reviewable`, `revision_limit_reached` |
| `POST W/asset-versions/{vid}/access`, same under `C` | Party with a current right | no | no | 200, short-lived grant | `license_inactive` |
| `GET W/licenses`, `GET C/licenses` | Party | no | no | 200 | none |
| `GET W/obligations`, `GET C/obligations` | Finance operator, Brand owner; Creator | no | no | 200 | none |
| `POST W/payment-reports` | Finance operator, Brand owner | yes | no | 201 | `duplicate_reference`, `allocation_exceeds_amount` |
| `POST W/payment-reports/{rid}/withdraw` | Finance operator, Brand owner | yes | yes | 200 | `invalid_state` |
| `POST C/payment-reports/{rid}/acknowledge` or `/dispute` | Payee creator | yes | yes | 200 | `invalid_state` |
| `POST W/reports`, `POST C/reports`; `POST W/blocks`, `POST C/blocks` | Any member; Creator | yes | no | 201 | none |
| `GET /v1/operations/{id}` | Actor who started it | no | no | 200 | none |
| `POST /staff/v1/cases/{cid}/brand-verifications`, `/creator-eligibility` | Support with a case grant | yes | no | 201 | `case_grant_invalid` |
| `POST /staff/v1/cases/{cid}/payment-reports/{rid}/verify` or `/reject` | Support with a case grant, reason required | yes | yes | 200 | `case_grant_invalid`, `invalid_state` |
| `POST /staff/v1/cases/{cid}/workspaces/{wid}/suspend` or `/resume` | Security operator with a case grant | yes | yes | 200 | `case_grant_invalid` |

Privacy routes (`/v1/exports`, `/v1/deletion-requests`), notifications and the support case view follow the same rule and are specified with their cards.

### Problem-type catalogue

Every error is an RFC 9457 problem with a stable `type` suffix. The common set applies to every route.

| Type | Status | Meaning |
|---|---|---|
| `unauthenticated` | 401 | No valid session |
| `forbidden` | 403 | Authenticated, not allowed, and existence is safe to disclose |
| `step_up_required` | 403 | A fresh bound step-up proof is needed |
| `not_found` | 404 | Missing, or exists in another tenant |
| `invalid_state` | 409 | The command is not allowed from the current state |
| `idempotency_key_reused` | 409 | Same key, different request hash |
| `precondition_failed` | 412 | `If-Match` version is stale |
| `validation_failed` | 422 | Field errors listed; no stored private values echoed |
| `precondition_required` | 428 | `If-Match` or `Idempotency-Key` missing |
| `rate_limited` | 429 | With `Retry-After` |
| `overloaded` | 503 | Bounded overload or dependency outage, with `Retry-After` |

Route-specific types (`capacity_exceeded`, `offer_expired`, `duplicate_reference`, `amendment_open`, `revision_limit_reached`, `asset_not_ready`, `version_not_reviewable`, `license_inactive`, `case_grant_invalid`, `quota_exceeded`, `terms_incomplete`, `creator_unavailable`, `role_not_grantable`, `invitation_invalid`, `upload_mismatch`, `country_not_supported`) return 409, except `allocation_exceeds_amount`, `terms_incomplete` and `upload_mismatch`, which return 422.

### Later-phase route families

These are a design inventory for P1 and P2, not launch scope.

| Routes (illustrative) | Phase | Authorized actor | Command guarantees |
|---|---|---|---|
| `W/agency-grants` | P2 | Brand owner | Grant cannot exceed the delegator's authority |
| `/v1/discovery/creators`, `C/portfolio` | P0 curated, P1 richer | Scoped brand user, Creator | Public/private DTO separation, opt-in discoverability, bounded search |
| `W/sample-requests`, `W/shipments` | P0, with PRD-014 | Assigned creator, Campaign manager | Address access scoped and audited |
| `W/threads/{id}/messages`, `/v1/notifications` | P0, with PRD-015 and OPS-012 | Explicit participant | Attachment checks, spam controls, pagination |
| `W/connections/{provider}/start`, `/callbacks/{provider}` | P1 | Brand admin | State/PKCE, connection ownership, approved scopes |
| `W/ad-intents`, `/approve` | P2 | Brand admin and budget approver | License and spend guard, idempotency, ambiguous provider result handling |
| `W/analytics`, `C/earnings`, `C/statements` | P1 | Scoped brand, Creator | Actor-scoped aggregates; provisional vs settled labels |
| `W/billing/checkout`, `W/subscriptions` | P1 | Finance operator | Server-derived price and plan, verified provider outcome |
| `W/payout-intents`, `/approve` | P1 | Finance operator, Finance approver | Step-up, dual control, invariant dedupe; async completion |
| `/webhooks/{provider}` | P1 | Verified provider signature | Raw-body signature, durable inbox before acknowledgment |

A final OpenAPI specification must enumerate schemas and security for every implemented route; the P0 table above is what FND-013 writes into `contracts/` first, so frontend cards can run against generated mocks. API keys for customer automation are phase two: hashed/token-prefix storage, narrow scopes, expiry, per-key quotas, rotation, owner attribution and revocation. No customer API key may approve payouts or bypass step-up in the first version.

## 4. Idempotency and events

For replayable POST commands, validate authz first, hash canonical request body and relevant path, then reserve the idempotency record transactionally under `(actor_id, operation, idempotency_key)`. Same key and same hash returns the existing result only after current authorization; changed hash returns 409. In-progress requests return a stable operation reference. Default response retention 24 hours is a proposed operational setting; permanent business invariant keys outlive response retention for payments, approvals and launches.

Event envelope: `event_id`, `event_type`, `schema_version`, `occurred_at`, `workspace_id`, `aggregate_id`, `aggregate_version`, `correlation_id`, `causation_id`, `payload_reference`. Queue bodies contain identifiers and minimal fields, not tokens or bank details. Consumers resolve records using their allowed service context and record inbox completion atomically with local effects. An outbox delivered twice is normal. Dead-letter replay retains original event and business keys.

Separate commands (request an effect) from facts (a state already changed). A forged event alone must never authorize a payout: the finance worker verifies the persisted approved intent, funding and current hold state. Approval revocation and pause flags are checked again before provider execution.

## 5. Media security and workflow (D21)

1. API authorizes creator/program, reserves size/count quota and creates a random upload key. Initial proposed limits: video 500 MB, 5 minutes, agreed formats only; image 20 MB. Product policy can lower these. Oversized campaigns require explicit quota change.
2. Return short-lived signed upload instructions for that key and upload session. For multipart uploads authorize each part, bound part count and total claimed size, and abort idle sessions after a configured interval. Complete cannot trust client MIME, filename, checksum or duration.
3. Storage event/complete request triggers a HEAD/version lookup. Validate actual length/checksum and record immutable object version. A reusable presigned URL can overwrite a key before expiry: do not approve a mutable key. Validate/process a specific S3 version and promote to a new immutable destination key/version; later uploads do not alter that approved asset.
4. Quarantine has no public reads. Scanner and transcoder run as separate untrusted-workload tasks, non-root, read-only root filesystem, bounded scratch disk/CPU/memory/time, no general internet, no finance credentials and no application DB access. Media decoder itself can be exploited before antivirus finds anything. The base task role has no broad object-store permissions. A trusted orchestrator/credential broker vends short-lived capabilities restricted to the exact input version and staging-output keys for one job, with enforced resource/action constraints; a job ID in JSON is not isolation. Prove that the sandbox cannot obtain another job's capabilities or use task credentials to bypass them.
5. Validate by magic bytes and decoder, reject active formats and decompression bombs, strip location metadata, create safe thumbnails/transcodes, scan attachments and derivatives. Do not execute shell strings built from filenames. Patch FFmpeg/image libraries and fuzz the supported parsers.
6. Worker writes only private staging outputs and reports exact input/output versions, checksums and scan result. The orchestrator pins the actual output version, independently checks expected job association, object metadata, allowed type and checksums, then copies that exact version to a new immutable approved destination inaccessible to the decoder. Reviews and delivery bind the approved destination version. A still-valid staging write capability must not replace an approved asset after validation. It never trusts an arbitrary output key or worker-supplied approval. Compromised processing remains a residual risk requiring isolated validation and adversarial media tests. A scan failure or timeout remains unavailable; quarantine retention/incident evidence is explicit.
7. Reviews attach timestamps and comments to a version. Creator upload creates a new version; brand acceptance never silently moves to the newest version. License grant specifies asset, channels, territory, dates, edits, transfer and payment conditions.
8. Each view/download/ad activation request checks participant/rights state before issuing a grant. Signed delivery URL expiry is the earliest of now plus 5 minutes, rights expiry and access-grant expiry; do not issue a URL if any deadline has passed. URLs are exact-path/version scoped and never placed in logs/referrers/analytics. They are bearer capabilities and cannot prevent recipient copying. Emergency CDN/object revocation complements the bounded grant window; test actual cache/key behavior. A video review outlasts five minutes, so the player requests a new grant from `asset-versions/{vid}/access` before expiry and resumes by byte range; each refresh re-checks the current right. Review uses a transcoded review rendition and a thumbnail produced by the media worker, never the master.

Downloads and ad usage are separate permissions. A reviewer may see a watermarked preview while master download/ad activation remains gated. Rights expiry blocks new grants and launches, and queues external ad-stop actions; it cannot promise instantaneous removal from every provider or from files already downloaded. Show pending enforcement and escalate failures.

## 6. Search, reporting and optional AI (D23)

Start discovery with Postgres full-text/trigram indexes and approved filters (language, niche, location voluntarily supplied, availability, portfolio). Public discovery projections omit precise address, identity documents and payout data. Permission filters apply before ranking/pagination, including counts. Do not infer sensitive attributes from faces or names.

Reports use deduplicated facts and versioned aggregation jobs. Every performance number carries provider, currency, attribution window, timezone, freshness and provisional/final status. Imported advertising metrics and storefront sales are separate measures; do not add them as if they were disjoint sales.

Python jobs, if introduced, receive minimized pseudonymous exports with expiry and restricted object-store roles. Output goes to a staging dataset and is validated/versioned by Go before any display. Scores are advisory and explainable; human review/appeal applies to consequential fraud or eligibility decisions. No auto-posting, auto-paying or training on private creator content without an explicit approved purpose and rights. Third-party LLMs must not receive unrestricted briefs, private videos or customer data by default. Treat captions/transcripts as untrusted input, never executable instructions.

## References

Checked 2026-11-11: [Postgres RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), [OpenAPI specification](https://spec.openapis.org/oas/v3.1.1.html), [S3 presigned URL semantics](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html), [SQS duplicate delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html), [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html). Numeric limits in this document are proposed product policies, not vendor guarantees.
