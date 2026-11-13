# Regional policy, privacy and lifecycle

Status: implementation backlog; all cards start not started. Design: [regional architecture](../docs/11-europe-data-security.md), [privacy](../docs/08-security-privacy.md), D17/D24/D25/D27. Sizes estimate focused engineering effort after dependencies; external procurement and review lead time are additional. Split a card further if implementation exceeds two engineering days. P0 is the first production release baseline; P1 is gated self-service/payment expansion; P2 is optional enterprise/performance/agent scale.

## REG-001 — Approve country and processor data policies

- Status: Not started
- Gate: P0
- Owner: Privacy/backend/security
- Size: M
- Depends on: FIN-001

**Scope:** Per-purpose data inventory, processing roles, allowed primary/recovery/support regions, retention, notices and transfer/country gates.

**Acceptance:** India and selected European cohort reviewed separately; IdP/Vercel/support/telemetry included; unknown processor or corridor remains disabled. DPIA screening outcome recorded; the adviser answers from FIN-001 are reflected in the creator data inventory (for example tax identifiers).

**Evidence:** Qualified legal/privacy disposition and processor/region register.

## REG-002 — Enforce canonical cell ownership

- Status: Not started
- Gate: P0
- Owner: Privacy/backend/security
- Size: M
- Depends on: REG-001,FND-004,PRD-002

**Scope:** Persist home_region/data_policy_version; region-qualified hostnames, a cell self-check and sign-up restricted to India residents (D35). The locator and two-cell simulation are REG-012.

**Acceptance:** Caller header cannot select DB; wrong-cell object returns generic error; a row whose `home_region` differs from the cell is refused by the self-check; a non-India resident cannot complete sign-up.

**Evidence:** Two-cell simulation, session rejection and enumeration tests.

## REG-003 — Record purpose-specific notices and preferences

- Status: Not started
- Gate: P0
- Owner: Privacy/backend/security
- Size: M
- Depends on: REG-001,IAM-006

**Scope:** Version/language/purpose acceptance and separate discovery/marketing choices; optional tracking off by default.

**Acceptance:** No preselected optional consent; unapproved script/event never dispatched; service agreement does not grant model-training consent.

**Evidence:** Browser network/consent withdrawal capture.

## REG-004 — Implement authenticated privacy-request intake

- Status: Not started
- Gate: P0
- Owner: Privacy/backend/security
- Size: M
- Depends on: REG-001,IAM-006,FND-007

**Scope:** Separate access/correction/erasure/restriction/objection/portability states, verified subject references and jurisdiction deadlines.

**Acceptance:** No email-only global subject lookup; request cannot disclose another cell membership; extension/escalation due dates explicit.

**Evidence:** Subject mismatch and deadline fixtures.

## REG-005 — Produce redacted short-lived subject exports

- Status: Not started
- Gate: P0
- Owner: Privacy/backend/security
- Size: M
- Depends on: REG-004,IAM-011

**Scope:** Authorized per-cell export with subject fields, redaction, private temporary file and direct verified-subject delivery.

**Acceptance:** Other participants private data excluded; worker and download reauthorize; no global coordinator raw-content grant; expired export denied. Spreadsheet exports neutralise cells beginning with `=`, `+`, `-` or `@`.

**Evidence:** Mixed-subject export and revocation-during-job tests.

## REG-006 — Persist restriction, erasure and scoped-hold state

- Status: Not started
- Gate: P0
- Owner: Privacy/backend/security
- Size: M
- Depends on: REG-003, REG-004, FND-008

**Scope:** Implement resumable privacy state, immediate suppression of optional processing, scoped hold/release reasons and deletion intent; storage work is REG-011.

**Acceptance:** Restriction blocks future optional jobs, not only UI; held records cannot be deleted; denied or pending downstream work cannot report completion.

**Evidence:** State/hold expiry and worker-suppression fixtures.

## REG-007 — Persist independent recovery suppression records

- Status: Not started
- Gate: P0
- Owner: Privacy/backend/security
- Size: M
- Depends on: REG-006, REG-011, FND-008, PLT-004

**Scope:** Monotonic deletion/revocation/hold record, independently protected receipt/watermark, retention spanning affected backups.

**Acceptance:** Completion not acknowledged before durable receipt; local deny stays active during outage; missing current record fences restored serving and finance.

**Evidence:** Delete/restore fault sequence with missing and stale watermarks.

## REG-008 — Configure retention and backup-copy expiry

- Status: Not started
- Gate: P0
- Owner: Privacy/backend/security
- Size: M
- Depends on: REG-001, REG-007, PLT-004, PLT-021

**Scope:** Enforce approved per-class triggers,30-day PITR/maximum35-day snapshot policy and copied-snapshot age preservation. Outbox and inbox partitions follow the retention table of document 06.

**Acceptance:** All versions/copies expire under policy; copy cannot extend age; legal hold exceptions inventoried; expired export/temp files deleted.

**Evidence:** Lifecycle dry run, backup inventory and age tests.

## REG-009 — Enable a separately gated European cell

- Status: Not started
- Gate: P1
- Owner: Privacy/backend/security
- Size: M
- Depends on: REG-002,REG-007,REG-008,REG-012

**Scope:** Coordinate activation evidence for the selected EU country using separately executed task-ID-by-EU-cell records for infrastructure, IdP, provider, legal and restore work. This M estimate covers the activation review only; repeated implementation/tests and external reviews have separate effort and must be complete before activation. No automatic transfer or redesign is implied.

**Acceptance:** Independent IAM/data/secrets/recovery proven; country provider support and operator roster recorded; unavailable region does not fail over to India.

**Evidence:** EU activation checklist and cell-isolation exercise.

## REG-010 — Design explicit cross-region participation migration

- Status: Not started
- Gate: P2
- Owner: Privacy/backend/security
- Size: M
- Depends on: REG-009,PRD-005,FIN-012

**Scope:** Implement only approved minimal participant projection, verified destination acceptance, recipient deletion linkage and single obligation owner.

**Acceptance:** Source projection cannot grant money or membership; disallowed fields/transfer blocked; partial failure cannot produce duplicate obligation; relocation stays disabled.

**Evidence:** Cross-cell disclosure/acceptance/deletion failure suite and transfer approval.

## REG-011 — Delete all derived objects and track processor receipts

- Status: Not started
- Gate: P0
- Owner: Privacy/backend/platform
- Size: M
- Depends on: REG-006, PRD-010, PLT-004

**Scope:** One approved store adapter at a time: enumerate object versions, delete markers, multiparts, derivatives and search references; record idempotent receipts. Add separately sized adapter tasks when more processors are selected. The P0 processor list is named here and includes the identity provider and the email provider; erasure deletes the user at each.

**Acceptance:** Current-key delete alone cannot complete; held evidence remains private; partial/retried cleanup resumes; unconfirmed processor deletion stays pending with escalation; global completion also requires REG-007 recovery receipt.

**Evidence:** Before/after store inventory, partial failure and processor receipt tests.

## REG-012 — Add the workspace locator and two-cell simulation

- Status: Not started
- Gate: P1
- Owner: Backend/privacy
- Size: M
- Depends on: REG-002

**Scope:** Minimal authenticated workspace locator and a simulated second cell, ahead of the European cell.

**Acceptance:** Caller header cannot select a database; wrong-cell object returns a generic error; no credentials or body forwarded on redirect; locator outage cannot relocate a tenant.

**Evidence:** Two-cell routing and locator-outage fixtures.
