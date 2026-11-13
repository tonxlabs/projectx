# Frontend delivery slices

Status: implementation backlog; all cards not started. Designs: [product](../docs/01-product-requirements.md), [system](../docs/02-system-architecture.md), [operations UX](../docs/15-product-operations-dashboards.md). These cards bind tested domain APIs into TypeScript screens; OPS cards own dashboards and PRD/FIN cards own server invariants. Each M estimate is at most two focused engineering days after working primitives/APIs; split further if implementation reveals larger work.

## WEB-001 — Create accessible application primitives

- Status: Not started
- Gate: P0
- Owner: Frontend/product
- Size: M
- Depends on: FND-001,FND-002

**Scope:** Implement shared field/button/dialog/status primitives, design tokens, query-client defaults and typed error rendering; private app remains client rendered.

**Acceptance:** Keyboard/focus/errors work without color-only cues; API problem fields safely escaped; no private persistent browser cache.

**Evidence:** Component accessibility fixtures and error/loading/empty state review.

## WEB-002 — Wire session-aware navigation and authentication UX

- Status: Not started
- Gate: P0
- Owner: Frontend/product
- Size: M
- Depends on: WEB-001,IAM-003,IAM-005,OPS-001

**Scope:** Login/logout, session expiry, region/workspace selection and role-safe navigation using authoritative API context.

**Acceptance:** Logout/workspace switch clear private queries; preview cannot connect to production; next-action return path allowlisted; hidden links never treated as authorization.

**Evidence:** Three-engine session/logout and workspace-switch journey.

## WEB-003 — Build minimal creator and brand setup forms

- Status: Not started
- Gate: P0
- Owner: Frontend/product
- Size: M
- Depends on: WEB-002,PRD-001,PRD-002,REG-003

**Scope:** Typed localized profile/company forms, public-preview opt-in and eligibility/purpose explanations; no broad KYC upload.

**Acceptance:** Unsaved/failed form state clear; public preview matchesDTO; private fields excluded; rejected setup presents precise allowed next step.

**Evidence:** Creator/brand onboarding and consent journey snapshots.

## WEB-004 — Build brief editing and accepted-terms presentation

- Status: Not started
- Gate: P0
- Owner: Frontend/product
- Size: M
- Depends on: WEB-002,PRD-004,PRD-005

**Scope:** Brief wizard with version conflict handling, scope/fees/rights summary and exact agreement acceptance view.

**Acceptance:** Stale edit cannot silently overwrite; accepted terms immutable; currency/deadline/timezone visible; no preselected acceptance.

**Evidence:** Stale brief and agreement-acceptance browser tests.

## WEB-005 — Build version-specific content review controls

- Status: Not started
- Gate: P0
- Owner: Frontend/product
- Size: M
- Depends on: WEB-002,PRD-011,PRD-012,OPS-010

**Scope:** Version selector, safe preview, timestamp comments, revision reason and separate license/download state UI.

**Acceptance:** Review action binds displayed version; expired rights disables new grant; uploading new version cannot change active approval target.

**Evidence:** Two-version review/rights-expiry browser tests.

## WEB-006 — Build assignment conversation and sample forms

- Status: Not started
- Gate: P0
- Owner: Frontend/product
- Size: M
- Depends on: WEB-002,PRD-014,PRD-015

**Scope:** One assignment detail with scanned attachments and need-based address/tracking forms; participant-safe controls.

**Acceptance:** Address absent for reviewers; unsafe attachment unavailable; retry does not duplicate message; keyboard focus and error summary preserved.

**Evidence:** Unauthorized-field and interrupted-submit journeys.

## WEB-007 — Build subject privacy and account controls

- Status: Not started
- Gate: P0
- Owner: Frontend/product
- Size: M
- Depends on: WEB-002,REG-004,REG-005,REG-006,IAM-012

**Scope:** Session management, privacy-request status, correction/restriction choices and reauthorized export/deletion UX.

**Acceptance:** Deletion accurately describes scoped retention/backup treatment; no permanent public export; separate privacy action does not imply license cancellation.

**Evidence:** Export/erasure/hold and recovery browser journeys.

## WEB-008 — Build direct-payment evidence and invoice views

- Status: Not started
- Gate: P0
- Owner: Frontend/product
- Size: M
- Depends on: WEB-002,FIN-003,FIN-004,FIN-019

**Scope:** Display own obligation and service-invoice evidence upload/status without claiming submission means verified payment.

**Acceptance:** Reported/partial/disputed/verified states distinct; verifier-only controls protected server-side; never render other creator bank or invoice data.

**Evidence:** Duplicate evidence, partial settlement and role-negative UI tests.

## WEB-009 — Verify private frontend data and CSP boundaries

- Status: Not started
- Gate: P0
- Owner: Frontend/product
- Size: M
- Depends on: WEB-001,PLT-018

**Scope:** Inspect production-mode built assets, RSC/public SSR and network for secret/private payload leaks; enforce reviewed CSP and no session replay.

**Acceptance:** No DB/IdP-management/payment secret in build; public HTML has no customer JSON; stored HTML cannot execute and signed media URL never leaks to telemetry.

**Evidence:** Build scan, deployed header capture and XSS regression.

## WEB-010 — Publish truthful localized product and pricing pages

- Status: Not started
- Gate: P1
- Owner: Frontend/product
- Size: M
- Depends on: WEB-001,REG-001,FIN-013

**Scope:** Public marketing/country eligibility, plan allowances and all-in fee explanation matching actually enabled capabilities.

**Acceptance:** No unsupported escrow/GDPR/performance promises; creators fee treatment/country limits visible; optionaltracking obeys consent; quote differs by approved offer not guessedFX.

**Evidence:** Content/legal/product review and public-cache tracking tests.
