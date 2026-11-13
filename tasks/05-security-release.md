# Security verification, recovery and release evidence

Status: implementation backlog; all cards start not started. Design: [verification](../docs/09-verification-rollout.md), [security](../docs/08-security-privacy.md), D16/D18/D19/D20. Sizes estimate focused engineering effort after dependencies; external procurement and review lead time are additional. Split a card further if implementation exceeds two engineering days. P0 is the first production release baseline; P1 is gated self-service/payment expansion; P2 is optional enterprise/performance/agent scale.

## REL-001 — Map security requirements to implementation evidence

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: FND-001,REG-001

**Scope:** Import pinned ASVS requirements, classify applicability and assign control owners/tests; document high-risk threats and expiry for exceptions.

**Acceptance:** Every applicable control has owner/evidence slot; critical trust boundaries covered; no invented certification checkbox.

**Evidence:** Versioned control matrix and threat review.

## REL-002 — Run real-role tenancy and browser attack suite

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: IAM-001, IAM-005, IAM-006, IAM-011, IAM-016, PRD-015, WEB-002, WEB-009, PLT-013

**Scope:** Exercise deployed DB roles and browser ingress: IDOR, counts/exports, CSRF, origin, XSS and privilege/revocation races. P0 subset only: customer and staff planes, the real identity provider and the deployed roles. Agency revocation, SCIM and integration callbacks are tested with their own P1/P2 gates.

**Acceptance:** Hostile fixtures denied without sensitive leakage; private cache headers inspected; critical/high findings fixed and retested.

**Evidence:** SEC-01–08/11/15/16 results and remediation records.

## REL-003 — Verify hostile media and workload isolation

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: PRD-010, PRD-012, PLT-004, PLT-005, PLT-006, PLT-008

**Scope:** Run decoder corpus, capability theft, input/output overwrite and rights-expiry tests with real deployed role policies.

**Acceptance:** No cross-job/DB/financial access; output TOCTOU denied; quarantined bytes not publicly served.

**Evidence:** SEC-09/10/18 and effective IAM evidence.

## REL-004 — Exercise money invariants before launch

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: FIN-003, FIN-004, FIN-019, PRD-017

**Scope:** Run direct-payment obligation, disputes, fixed-fee cancellation and financial-event audit replay.

**Acceptance:** Hand-calculated statements agree; cannot erase earned debt; concurrent evidence/retries do not double settle.

**Evidence:** Finance-reviewed launch correctness report.

## REL-005 — Rehearse restore with deletion and finance fencing

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: REG-007, REG-008, FIN-003, PLT-004, PLT-014, PLT-023

**Scope:** Restore a controlled environment from older backup, reapply suppression/security state and reconcile outstanding obligations before reopen.

**Acceptance:** Deleted portfolio and revoked session not resurrected; unverifiable recovery record blocks serving; timed RPO/RTO evidence recorded.

**Evidence:** SEC-19 restore timeline and reconciliation watermark.

## REL-006 — Run representative mixed-workload load test

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: FND-011, PRD-013, FIN-003, PLT-010, PLT-012

**Scope:** Test approved capacity, tenant skew, slow providers, Redis/DB/queue saturation and dependency concurrency budgets.

**Acceptance:** Measured p95/p99 and error budget reported against06; one noisy tenant cannot monopolize; costly routes do not fail open; cost recorded.

**Evidence:** Repeatable load profile, resource traces and bottleneck disposition.

## REL-007 — Verify accessibility, locale and mobile journeys

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: WEB-003, WEB-004, WEB-005, WEB-006, WEB-007, WEB-008, OPS-016

**Scope:** Real browser keyboard/screen-reader and throttled mobile flows with INR/EUR/timezones, resume and error recovery.

**Acceptance:** Critical journeys complete without mouse; DST deadlines unambiguous; failed network retry cannot duplicate accepted command.

**Evidence:** Three-engine journey evidence and accessibility issue retest.

## REL-008 — Exercise on-call, secrets and incident response

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: IAM-010, FND-009, REG-001, PLT-019, PLT-005, PLT-022

**Scope:** Route controlled alerts, rotate one representative secret, rehearse takeover/leak/decoder incident and jurisdiction notifications.

**Acceptance:** Named primary/backup respond; compromised credential actually stops; emergency pauses do not stop necessary reconciliation; awareness timestamp retained. Runbooks exist and were followed in the rehearsal for restore, secret rotation, queue replay, session revocation and workspace suspension; a published vulnerability-reporting contact is monitored.

**Evidence:** Alert receipts, rotation test and tabletop remediation owners.

## REL-009 — Commission independent deployed security assessment

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: REL-001,REL-002,REL-003,REL-005

**Scope:** Prepare scope, deploy stable assessment target, commission qualified assessment across app/API/staff/tenancy/media and active money mode, and triage findings into separately sized remediation cards. External assessment/remediation elapsed effort is not covered by this two-day coordination estimate.

**Acceptance:** No unresolved exploitable critical/high affecting confidentiality/funds/privilege; lower risk exceptions have owner/expiry and compensating control.

**Evidence:** Independent report, individually owned remediation cards and retest evidence; task stays incomplete and the activation gate stays closed until fixes/retests complete, regardless of coordination estimate.

## REL-010 — Approve and observe the initial production release

- Status: Not started
- Gate: P0
- Owner: Security/platform/quality
- Size: M
- Depends on: REL-004, REL-006, REL-007, REL-008, REL-009, PLT-020

**Scope:** Create per-cell/capability evidence bundle, canary tenants, rollback/kill-switch owners and support communication plan.

**Acceptance:** Any missing mandatory evidence blocks gate; canary observed before expansion; disabled later features not sold as delivered.

**Evidence:** Accountable release sign-off, canary metrics and rollback drill.

## REL-011 — Prove automated payment safety before enabling it

- Status: Not started
- Gate: P1
- Owner: Security/platform/quality
- Size: M
- Depends on: REL-010,FIN-012,FIN-013,REG-002

**Scope:** Re-run security and recovery for provider money authority, interrupted attempts and finality; EU release additionally requires REG-009; an approved India-only capability does not depend on EU launch.

**Acceptance:** UNKNOWN never causes new transfer; fees/taxes/partial corrections reconcile; provider underwriting and controlled-live evidence present per corridor.

**Evidence:** Money launch evidence bundle with region scope and dual approval.

## REL-012 — Gate enterprise, agents and performance independently

- Status: Not started
- Gate: P2
- Owner: Security/platform/quality
- Size: M
- Depends on: REL-010

**Scope:** Define separate activation records referencing implemented domain tests; no blanket P2 switch or assumed promotion from the first release.

**Acceptance:** SSO/SCIM, performance, ad writes, agents and cross-region each require their own evidence; one failed feature does not enable fallback bypass.

**Evidence:** Per-capability register with owner, canary, rollback and unresolved gates.
