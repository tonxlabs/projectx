# Optional agents and safety implementation tasks

Design: [agent runtime](../docs/14-agent-runtime-design.md), decisions D30/D31. All tasks are **P2 optional capabilities**. Core production release does not depend on model uptime or completion of this track. S means up to one engineer-day, M up to two, after prerequisites exist; estimates exclude vendor negotiations and independent assessment scheduling. Split a task if evidence cannot fit its scope. No task is marked implemented.

## AGT-001 — Define closed agent and tool contracts

- Status: Not started
- Gate: P2
- Owner: Backend/security
- Size: S
- Depends on: FND-001,FND-002,REL-001
- Scope: Add versioned schemas and registry for the five assistant types, named read tools and prohibited command families; define manifest and purpose fields.
- Acceptance: Unknown agent/tool/schema fields reject; registry exposes no money, identity, rights, external messaging, ad, shell or generic HTTP tool. All five templates declare input/output classification and allowed actions.
- Evidence: Reviewed registry diff, schema-negative test output and D30 threat mapping.

## AGT-002 — Prove one regional model-provider contract

- Status: Not started
- Gate: P2
- Owner: Platform/privacy
- Size: M
- Depends on: AGT-001,REG-001,FND-010
- Scope: Implement a conformance checklist and sandbox probe for one provider configuration; document processing/storage/support regions, retention, training use, deletion, pricing ceilings and outage behavior. External contract acceptance remains an explicit dependency.
- Acceptance: Configuration cannot enable without approved purpose/region/version and maximum usage bounds. Missing approval or attempted cross-region fallback denies. No production content used in probe.
- Evidence: Sanitized sandbox transcript, vendor-document links, procurement decision record and feature-flag denial test.

## AGT-003 — Persist runs and versioned steps

- Status: Not started
- Gate: P2
- Owner: Backend
- Size: M
- Depends on: AGT-001,FND-004,FND-007,FND-008,PLT-006,PLT-007,PLT-008
- Scope: Add agent run/step/attempt tables, RLS classification, outbox enqueue and lease/version transitions using existing infrastructure.
- Acceptance: Duplicate create key yields one run; foreign tenant/cell read denies; stale worker cannot advance a changed run version. Crash before/after enqueue recovers one durable intent.
- Evidence: Migration review, real-role isolation test and worker crash fixture output.

## AGT-004 — Reserve bounded model spend atomically

- Status: Not started
- Gate: P2
- Owner: Backend/finance operations
- Size: M
- Depends on: AGT-002,AGT-003,PLT-011
- Scope: Add per-run/call/workspace/day budget reservations, rate versions, actual usage and unresolved-usage state separate from creator money.
- Acceptance: Concurrent reservations never exceed configured cap; per-call sub-reservations consume one run envelope without double counting or double release; timeout retains unresolved cost; unknown rates deny; duplicate usage callbacks cannot double debit or refund. No creator-funds account is accessible.
- Evidence: Concurrent reservation/property tests and reconciled sample provider-usage report.

## AGT-005 — Implement the bounded provider adapter

- Status: Not started
- Gate: P2
- Owner: Backend
- Size: M
- Depends on: AGT-002,AGT-003,AGT-004,FND-011
- Scope: Add one allowlisted provider adapter with fixed endpoint, configured model, maximum tokens, timeout, structured-output parsing and persisted call IDs.
- Acceptance: Malformed/oversized output fails safely; provider timeout marks uncertain usage without an automatic new business action; redirects/unapproved endpoints and secret-bearing diagnostics reject.
- Evidence: Adapter conformance suite and redacted failure traces.

## AGT-006 — Enforce per-call tool capabilities

- Status: Not started
- Gate: P2
- Owner: Backend/security
- Size: M
- Depends on: AGT-001,AGT-003,IAM-004,IAM-006,IAM-011
- Scope: Add gateway capability issuance/validation bound to run, actor, cell, tenant, action, resources/versions, digest, disclosure scope, expiry and cancellation epoch; implement two bounded read tools first.
- Acceptance: Swapping any binding, expired capability, revoked membership, unknown tool or excessive result size denies. Capability secrets never appear in model payloads/logs. Gateway cannot call privileged domain commands.
- Evidence: Table-driven tampering suite, IAM/DB denial evidence and inspected provider payload.

## AGT-007 — Scope retrieval and deletion to current rights

- Status: Not started
- Gate: P2
- Owner: Backend/privacy
- Size: M
- Depends on: AGT-006, REG-006, REG-011
- Scope: Implement selected-source retrieval and a small versioned help corpus using existing authorization/deletion hooks; no vector database or persistent personal memory in this task.
- Acceptance: Revoked/deleted/wrong-cell sources are excluded including counts/citations; queued runs stop using withdrawn sources. Revocation/deletion after generation denies subsequent affected artifact reads/exports and invalidates pending proposals. Artifact/source lineage identifies affected outputs. No email-based cross-cell subject lookup.
- Evidence: Source-withdrawal race, cross-tenant corpus and deletion-propagation fixtures.

## AGT-008 — Render private agent artifacts safely

- Status: Not started
- Gate: P2
- Owner: Frontend/backend
- Size: M
- Depends on: AGT-003,AGT-006,IAM-005
- Scope: Implement run-status/proposal display with bounded polling using private no-store APIs, escaped structured content and source references. Streaming is deferred to its own authorization design.
- Acceptance: Tenant switch clears prior state; another user's artifact denies; stored HTML/remote image payload cannot execute/fetch; every poll/read checks current source rights including revocation after generation. Copy/export uses approved product path and rejects a now-withdrawn source.
- Evidence: Browser tests with malicious output, cache headers and logout/role-change traces.

## AGT-009 — Pilot brief drafting and localization

- Status: Not started
- Gate: P2
- Owner: Product/frontend/backend
- Size: M
- Depends on: AGT-005,AGT-007,AGT-008,PRD-004
- Scope: Implement one structured brief-draft template plus one selected language pair, with frozen source version, missing-information fields and manual edit/save path.
- Acceptance: Output cannot publish or alter accepted terms; missing claims appear as questions rather than invented facts. Human evaluator scores a declared synthetic sample against a prewritten accuracy/usefulness rubric.
- Evidence: Versioned sample set, bilingual reviewer results, correction-rate report and no-write test.

## AGT-010 — Add bounded shortlist and review suggestions

- Status: Not started
- Gate: P2
- Owner: Product/backend
- Size: M
- Depends on: AGT-005,AGT-007,AGT-008,PRD-003,PRD-011,PRD-012
- Scope: Add read-only shortlist from current public projections and content-checklist output from already authorized transcripts; reuse existing discovery/media APIs, add no new ingestion pipeline.
- Acceptance: Every shortlist claim maps to permitted source fields; expired or withdrawn processing permission denies, while review never requires or activates commercial usage rights; malicious biography/transcript cannot invoke another tool family. Output cannot invite, approve content or activate a license.
- Evidence: Groundedness fixtures, source-rights negative tests and product rubric results.

## AGT-011 — Add scoped operations and support drafts

- Status: Not started
- Gate: P2
- Owner: Product/backend/security
- Size: M
- Depends on: AGT-005,AGT-007,AGT-008,IAM-010,PRD-006
- Scope: Add assigned-milestone checklist and case-scoped support response draft using existing redacted read models; no outbound communication integration.
- Acceptance: Unrelated case/tenant/finance fields never enter model context; recipient scope cannot be widened; no send/refund/impersonation action exists. Citations to inaccessible case records are omitted without existence leakage.
- Evidence: Case-grant matrix, output-scope tests and reviewed synthetic support examples.

## AGT-012 — Store exact expiring human approvals

- Status: Not started
- Gate: P2
- Owner: Backend/frontend/security
- Size: M
- Depends on: AGT-006,AGT-008,IAM-008,FND-012
- Scope: P2b only: implement immutable proposal canonicalization/digest, exact diff/target UI, expiry and browser approval record for internal task creation or draft save.
- Acceptance: Edited payload/source/target version invalidates approval; CSRF, stale authentication, self-asserted model approval and expired proposal deny. User sees all execution parameters before approval.
- Evidence: Digest/tamper test suite, browser approval recording and independent UI/security review.

## AGT-013 — Execute approved commands through Go authority

- Status: Not started
- Gate: P2
- Owner: Backend/security
- Size: M
- Depends on: AGT-012,FND-012
- Scope: Consume approval atomically with a unique domain intent; implement only one low-risk internal task-create command through the existing authorized service.
- Acceptance: Recheck current role/session/rights/version at commit; two workers/replayed approvals create at most one task. Broader output-reader scope denies. No financial, rights, identity or external-send credentials/functions available.
- Evidence: Concurrent execution, revocation-race and role-denial tests with actual runtime grants.

## AGT-014 — Fence cancellation and recover interrupted runs

- Status: Not started
- Gate: P2
- Owner: Backend/platform
- Size: M
- Depends on: AGT-003,AGT-004,AGT-005,AGT-006
- Scope: Add cancellation epoch, deadline/turn/tool caps, bounded recovery and unresolved provider-usage reconciliation. Apply the fence to proposal approval/execution if P2b is enabled.
- Acceptance: Stale workers cannot issue new calls/commit commands after cancellation; in-flight provider cost remains visible; process termination resumes without duplicate command or refunded unknown usage; no recursive child run.
- Evidence: Kill-worker scenarios, budget reconciliation and user-visible cancellation states.

## AGT-015 — Build versioned adversarial and quality evaluations

- Status: Not started
- Gate: P2
- Owner: Security/product
- Size: M
- Depends on: AGT-006,AGT-007,AGT-008,AGT-014
- Scope: Implement repeatable synthetic tests for injection, capability swap, output exfiltration, stale rights, poisoned retrieval, cost loops, cancellation and malformed output; add predeclared task/language quality rubric. Include AGT-012/013 cases before P2b.
- Acceptance: Zero forbidden effects/disclosures in deterministic enforcement cases; report task quality with sample size, latency and cost, not a universal safety claim. A deliberately weakened tool policy fails the release gate.
- Evidence: Versioned fixtures, model/tool/prompt manifest, machine-readable results and independent critic disposition.

## AGT-016 — Release a reversible opt-in agent canary

- Status: Not started
- Gate: P2
- Owner: Platform/product/privacy
- Size: M
- Depends on: AGT-002,AGT-009,AGT-014,AGT-015,REL-010,REL-012
- Scope: Enable one P2a template for synthetic/staff-approved then explicitly opted-in pilot workspaces, with budgets, kill switch, retained evidence and version rollback. P2b requires AGT-012/013 and separate acceptance.
- Acceptance: Disable/rollback fences new runs and invalidates incompatible proposals; model outage leaves manual product usable; alerts have a responding owner; no production enablement without provider/privacy approval and scoped security results.
- Evidence: Canary checklist, stop/rollback drill, redacted cost/quality dashboard and signed release disposition. External production assessment remains a launch prerequisite rather than an assumed result.
