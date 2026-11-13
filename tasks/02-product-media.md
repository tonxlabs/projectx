# Campaign, creator and media vertical slices

Status: implementation backlog; all cards start not started. Design: [product](../docs/01-product-requirements.md), [data/media](../docs/04-data-api-media.md), D06/D19/D21/D22. Sizes estimate focused engineering effort after dependencies; external procurement and review lead time are additional. Split a card further if implementation exceeds two engineering days. P0 is the first production release baseline; P1 is gated self-service/payment expansion; P2 is optional enterprise/performance/agent scale.

## PRD-001 — Implement private creator onboarding

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: IAM-006,FND-012

**Scope:** Minimal private profile, self-declared locale/niche/availability and adults-only review status; no broad KYC copying.

**Acceptance:** Another creator cannot read private fields; suspicious eligibility is restricted with review path; profile edits versioned.

**Evidence:** Profile DTO and authorization tests.

## PRD-002 — Implement brand onboarding and cell binding

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: IAM-006,FND-012

**Scope:** Company/billing metadata, representative and fixed home-region policy; gated commissioning state.

**Acceptance:** Caller cannot change home cell or verify own business; incomplete required setup blocks commissioning with actionable fields.

**Evidence:** State transition and wrong-cell tests.

## PRD-003 — Publish opt-in discovery projections

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-001,IAM-006

**Scope:** Separate public DTO, publication preview and indexed basic language/niche filters; no profile CDN cache.

**Acceptance:** Unpublish blocks new rows/counts immediately; stale search IDs reauthorized; precise addresses/tax fields never serialized.

**Evidence:** Visibility race, query plan and DTO snapshot.

## PRD-004 — Create versioned brief drafts

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-002,FND-012,FND-013

**Scope:** Deliverables, milestones, deadlines, fees, revision limits, claims evidence and rights terms schema with validation. Kill-fee amount is a required field and may be zero.

**Acceptance:** Invalid/past ambiguous deadlines flagged; stored rich text cannot execute; draft updates require current version.

**Evidence:** Brief contract fixtures and XSS test.

## PRD-005 — Publish briefs and accept immutable agreements

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-004,IAM-008,IAM-011

**Scope:** Validate required terms, private creator invite and explicit acceptance with immutable terms/hash and signer evidence. Offer decline, withdrawal and scheduled expiry; fee, kill fee, deadline and rights snapshotted per offer (D38).

**Acceptance:** Later brief edit cannot rewrite accepted terms; duplicate accept creates one assignment; capacity check atomic. Expired or withdrawn offer cannot be accepted; acceptance with a stale brief version returns 412.

**Evidence:** Acceptance/capacity race and evidence digest test.

## PRD-006 — Implement assignment and revision transitions

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-005,FND-008

**Scope:** Milestone checklist, due dates, versioned revision request/reason and allowed transitions. Review state lives on each deliverable and assignment state is derived; mutually accepted deadline amendment creating agreement version n+1; brand cancellation records the kill-fee obligation (D38).

**Acceptance:** Unauthorized/self approval denied; duplicate event cannot increment revisions twice; cancellation preserves accepted obligations. Three deliverables can be in three different review states; an amendment cannot change fee, deliverables or rights; a second open amendment is refused.

**Evidence:** Assignment transition table and retry fixtures.

## PRD-007 — Reserve and complete resumable private uploads

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-006, FND-012, FND-005, FND-008

**Scope:** Exact-key short-lived grants, multipart part/size/count quotas and session completion with actual object metadata. Developed against the local object-store substitute; deployed storage, limits and caps are proven in REL-003 and REL-006.

**Acceptance:** Claimed size cannot bypass actual limit; completion pins input version; aborted/incomplete multiparts cleanup tracked.

**Evidence:** Upload interrupted/resumed, oversize and overwrite test.

## PRD-008 — Build job-scoped media capability broker

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-007, FND-008

**Scope:** Authenticate assigned processing job and vend short-lived exact-version input and staging-output permissions.

**Acceptance:** Base decoder role cannot read buckets broadly; job cannot obtain another job capability; expiry/changed job ownership denied.

**Evidence:** SEC-18 effective IAM negative calls.

## PRD-009 — Implement bounded media validation worker

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-008, FND-011

**Scope:** One approved media format pipeline first: decoder limits, metadata stripping and private staging output; no public serving. Includes the malware scan step, a transcoded review rendition and a thumbnail.

**Acceptance:** Malformed/bomb/timeout stays unavailable; no general internet or DB access; filenames cannot become shell commands. Scan failure or timeout leaves the version `failed` and private; review never serves the master.

**Evidence:** Hostile corpus, resource/network capture and parser version inventory.

## PRD-010 — Promote exact processed versions immutably

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-009,FND-007

**Scope:** Orchestrator verifies pinned staging output, job association and type/checksum, then promotes immutable decoder-inaccessible destination.

**Acceptance:** Post-validation staging overwrite cannot alter approved bytes; wrong output key rejected; duplicate promotion no extra asset.

**Evidence:** TOCTOU race and output-ownership tests.

## PRD-011 — Review exact asset versions

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-010,PRD-006,IAM-011

**Scope:** Timestamped comments, approve/reject reason and version-bound review history.

**Acceptance:** New upload cannot inherit review; reviewer approval alone does not activate all rights or mark cash paid. Acceptance, license activation and `record_fixed_fee_earning` commit in one transaction or not at all (D37).

**Evidence:** Version swap, reviewer relation and state tests.

## PRD-012 — Enforce license lifecycle and media grants

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-011,IAM-011

**Scope:** Record territory/channel/duration/payment conditions and independently gate preview/master download/ad rights. License becomes active at acceptance of the exact version (D37); a video review refreshes its grant before the five-minute expiry; a scheduled license-expiry notice goes to both parties.

**Acceptance:** Grant expires at earliest access/right/max deadline; expired rights block new grant; review-only role cannot obtain master.

**Evidence:** Time-travel, role-downgrade and signed-capability tests.

## PRD-013 — Provide licensed library and agreement evidence

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-012

**Scope:** Authorized listing/search with asset lineage, rights status and downloadable own agreement evidence.

**Acceptance:** Counts/links cannot expose other program; expired rights visible as restricted evidence without playable master; no permanent public export.

**Evidence:** Library contract and access-revocation browser tests.

## PRD-014 — Handle samples and temporary address grants

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-005,IAM-006

**Scope:** Need-based creator address, assigned fulfilment grant and manual tracking/damage/return events.

**Acceptance:** Unassigned reviewer denied address; grant/retention expiry enforced; shipment delivery does not approve content/payment.

**Evidence:** Address access matrix and sample state fixtures.

## PRD-015 — Implement assignment-scoped collaboration

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-006,PRD-010

**Scope:** Threads/comments with sanitized content, participant authorization and scanned attachment references.

**Acceptance:** Guessed thread/attachment denied; removed participant cannot post/read; message limits block flooding.

**Evidence:** Cross-participant and stored-XSS tests.

## PRD-016 — Record creator-channel publishing evidence

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-011

**Scope:** Manual post URL/platform ID, approved caption/disclosure/version and live-duration evidence for contracted publishing.

**Acceptance:** Takedown/unverifiable post creates exception, not invented metrics or auto-forfeiture; arbitrary URL is not fetched by API.

**Evidence:** Publishing/takedown fixtures and SSRF-denial test.

## PRD-017 — Implement disputes, report and block

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: PRD-015,IAM-010

**Scope:** Minimal case with scoped evidence, safe reason, hold request, appeal state and participant block controls.

**Acceptance:** Support cannot edit posted money; blocked actor cannot message target; legal hold is scoped to needed evidence.

**Evidence:** Abuse/dispute journey and role-negative tests.

## PRD-018 — Implement explicit agency delegation

- Status: Not started
- Gate: P2
- Owner: Product engineering
- Size: M
- Depends on: PRD-002,IAM-011

**Scope:** Per-brand scoped agency grant and expiry with intersection of agency role and client delegation.

**Acceptance:** No inherited all-client permission; expiry removes lists/counts/download rights; plan allowance never grants client access.

**Evidence:** Two-client policy and grant-revocation suite.

## PRD-019 — Save permitted discovery searches and shortlists

- Status: Not started
- Gate: P1
- Owner: Product engineering
- Size: M
- Depends on: PRD-003,IAM-011

**Scope:** Persist actor/workspace-bound filters and shortlisted public creator references with current-visibility refresh.

**Acceptance:** Withdrawn creator removed from result/count; client filters cannot introduce PII or arbitrary SQL; stale saved cursor cannot revive access.

**Evidence:** Saved-search/visibility and malformed-filter fixtures.
