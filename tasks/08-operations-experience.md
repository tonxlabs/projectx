# Operations and product experience tasks

Design: [dashboards and evidence navigation](../docs/15-product-operations-dashboards.md). These are implementation slices, not completed work. `S` is at most one engineer-day and `M` at most two engineer-days after prerequisites are available; they are planning estimates, excluding external approvals. Split a task if discovery exceeds that bound. Dependencies below are concrete domain, authorization, infrastructure and frontend task IDs. P0 is the first production release; P1 self-service/provider-approved automation; P2 enterprise/performance/advisory agents unless contracted requirements promote it.

## OPS-001 — Add persistent workspace and role context

- Status: Not started
- Gate: P0
- Owner: Frontend
- Size: S
- Depends on: IAM-006, WEB-001
- Scope: Shared app header and workspace-switch cancellation/cache-clear hook using the existing session context endpoint.
- Acceptance: Every private detail/confirmation shows current workspace and role; delayed responses from the prior workspace are discarded.
- Negative tests: Rapid A→B switches with delayed A response never render A data under B; unauthorized workspace selection fails safely.
- Evidence: Browser test trace and screenshots for two tenants and one creator context; merge requires tenant-isolation review.

## OPS-002 — Define actionable inbox response contract

- Status: Not started
- Gate: P0
- Owner: Backend/product
- Size: S
- Depends on: IAM-006, PRD-006, FIN-003
- Scope: Versioned DTO and one scoped inbox query for existing review-due and revision-due domain states; no new workflow authority.
- Acceptance: Items have subject/version, safe blocker, due timezone, current action and evidence reference; superseded tasks disappear.
- Negative tests: A completed review cannot remain actionable; inaccessible assignments do not contribute items/counts.
- Evidence: Contract fixtures and real-role query tests; product approves terminology.

## OPS-003 — Build brand review dashboard slice

- Status: Not started
- Gate: P0
- Owner: Frontend
- Size: M
- Depends on: OPS-001, OPS-002, PRD-011
- Scope: Review queue, blocking reason and current-authority command link using existing review endpoints; defer charts.
- Acceptance: Reviewer opens exact version, records permitted decision, sees committed result; stale conflict preserves unsent comment.
- Negative tests: Downgraded reviewer cannot decide from an old tab; approval does not activate rights or release payment automatically.
- Evidence: Browser review/revision/conflict trace, accessibility keyboard check; security/product gate.

## OPS-004 — Build creator obligation and next-action slice

- Status: Not started
- Gate: P0
- Owner: Frontend/finance
- Size: M
- Depends on: OPS-001, OPS-002, FIN-003
- Scope: Own due work and fixed-fee obligation detail using existing financial read contracts; show reported versus verified direct payment.
- Acceptance: Owed, held, reported and verified values have currency, as-of time and authorized evidence links; missing payout setup never hides debt.
- Negative tests: Another creator's ID denied; screenshot-only report cannot show verified paid; no cross-currency total.
- Evidence: Hand-calculated fixed-fee fixtures and UI snapshots; finance definition sign-off.

## OPS-005 — Add agency client selection safeguards

- Status: Not started
- Gate: P2
- Owner: Frontend/backend
- Size: S
- Depends on: OPS-001, PRD-018
- Scope: Client selector from existing explicit agency grants; one active client view only, no cross-cell aggregation.
- Acceptance: Active client persists on each route/confirmation; removed grant disappears on refresh and is denied immediately at command access.
- Negative tests: Agency membership without client grant exposes no client detail/count; late old-client response is discarded.
- Evidence: Two-client grant-revocation browser trace; enterprise gate before sale.

## OPS-006 — Implement initial metric definitions and fixtures

- Status: Not started
- Gate: P0
- Owner: Backend/product/finance
- Size: S
- Depends on: FND-009, PRD-006, FIN-003
- Scope: Versioned definitions for review backlog, accepted assets and fixed-fee payment timeliness only; explicit numerator/denominator/time basis.
- Acceptance: Hand-calculated cohorts including cancelled-before-due, overdue unpaid and zero denominator match results.
- Negative tests: Missing data is not zero; hidden assignments never affect counts; distinct asset versions are not duplicate uploads.
- Evidence: Committed fixtures and definition review; other metrics require separate slices.

## OPS-007 — Add bounded dashboard projections and freshness

- Status: Not started
- Gate: P0
- Owner: Backend/platform
- Size: M
- Depends on: OPS-006, FND-008, PLT-008
- Scope: Idempotent projection for the three initial metrics, aggregate-version gap detection and reconciliation hook using existing outbox infrastructure.
- Acceptance: Duplicate events have one effect; gaps show incomplete status; existing source reconciliation repairs a missing version.
- Negative tests: Reordered/missing event cannot report false complete/green; role downgrade changes summary counts; protected actions ignore stale projection authority; background browser tabs stop polling.
- Evidence: Failure-injection integration tests, query plan and measured bounded workload; performance/security gate.

## OPS-008 — Create evidence relationship projection

- Status: Not started
- Gate: P0
- Owner: Backend
- Size: M
- Depends on: PRD-005, PRD-011, PRD-012, FIN-003, IAM-006
- Scope: Same-cell links for accepted terms→assignment→asset version→review→license and obligation using existing IDs; no new state authority.
- Acceptance: Each edge has type and provenance; duplicate source events do not duplicate edges; deleted/suppressed evidence follows retention policy.
- Negative tests: Review of version3 cannot point to version4; graph relation never grants a license or accrues money.
- Evidence: Immutable-version and duplicate-event fixtures; domain owners approve edge meanings.

## OPS-009 — Add authorized evidence explanation view

- Status: Not started
- Gate: P0
- Owner: Backend/frontend/security
- Size: M
- Depends on: OPS-008, OPS-001, IAM-011
- Scope: One explanation endpoint/card with allowlisted edges, depth3, page25 and current-policy traversal; no general graph query language.
- Acceptance: Authorized user can trace one asset to terms/rights; unavailable edges and totals reveal no forbidden relationships.
- Negative tests: Cursor replay after grant removal, hidden degree/count, cross-case staff expansion, cross-tenant and cross-cell references fail safely; source erasure suppresses retained PII links.
- Evidence: Policy matrix, query budget trace and browser explanation flow; security sign-off.

## OPS-010 — Add resumable upload status experience

- Status: Not started
- Gate: P0
- Owner: Frontend
- Size: M
- Depends on: OPS-001, PRD-007, PRD-010
- Scope: Bind existing upload-session protocol to progress, resumable error, cancel and processing-state UI; no media backend implementation in this task.
- Acceptance: Reconnect resumes exact authorized session; changed file creates new version; scanning is visibly distinct from upload completion.
- Negative tests: Expired access cannot mint new parts; browser completion cannot expose unpromoted master; retry cannot overwrite accepted version.
- Evidence: Interrupted mobile-network browser trace and revoked-session fixture; media/security gate.

## OPS-011 — Persist notification preferences and digest rules

- Status: Not started
- Gate: P0
- Owner: Backend/product
- Size: S
- Depends on: REG-003, IAM-006, FND-003
- Scope: In-app/email categories, transactional versus marketing choice, locale, quiet hours/timezone and grouping configuration.
- Acceptance: Preference update is scoped/audited; quiet hours calculate across midnight and DST boundaries without changing domain deadlines.
- Negative tests: Marketing opt-out is not reversed by a transactional update; another person's preferences cannot be changed.
- Evidence: Timezone/preference fixtures and UI contract; privacy/product review.

## OPS-012 — Deliver one authorized reminder category

- Status: Not started
- Gate: P0
- Owner: Backend
- Size: M
- Depends on: OPS-002, OPS-011, OPS-017, PLT-008, PLT-021, PRD-006
- Scope: Review-due in-app/email reminder with durable dedupe, digest grouping and pre-send audience check using the OPS-017 email adapter and a PLT-021 scheduled action.
- Acceptance: Repeated job delivery emits one logical reminder; resolved work suppresses pending notice; email links to authorized detail only.
- Negative tests: Revoked recipient gets no delayed private email; queue/provider retry cannot duplicate a logical send beyond documented provider uncertainty.
- Evidence: Sandbox delivery logs with redaction and provider-unknown test; no production sending until consent/provider gate.

## OPS-013 — Build constrained support case view

- Status: Not started
- Gate: P0
- Owner: Frontend/security
- Size: M
- Depends on: OPS-001, OPS-009, IAM-010, PRD-017
- Scope: Existing case-grant detail, redacted evidence timeline, expiry indicator and escalation request; no customer impersonation.
- Acceptance: Grant expiry removes detail; case reason/actor appear in audit; escalation asks the appropriate authority.
- Negative tests: Support cannot change beneficiary, grant itself access or approve payment; staff-only notes never reach creator export.
- Evidence: Real-role staff tests and expiry trace; security gate.

## OPS-014 — Build financial exception detail and approval UI

- Status: Not started
- Gate: P1
- Owner: Frontend/finance
- Size: M
- Depends on: OPS-001, FIN-009, FIN-012
- Scope: One existing reconciliation-case detail and propose/approve command UI with amount/currency/beneficiary digest; backend financial protocol is prerequisite.
- Acceptance: UNKNOWN offers lookup/escalation only; changed proposal invalidates approval; step-up/independence errors remain explicit.
- Negative tests: No retry-all or broker access; same-human requester/approver rejected; old tab cannot release changed/held payout; modifying graph/tile amount or recipient cannot alter the persisted intent.
- Evidence: Sandbox accepted-but-response-lost flow and dual-control trace; provider/finance/security launch gate.

## OPS-015 — Add plan usage and restricted-mode explanation

- Status: Not started
- Gate: P1
- Owner: Frontend/product
- Size: S
- Depends on: OPS-001, FIN-013
- Scope: Existing billing/entitlement DTO presentation with period, effective dates, allowances and permitted existing-obligation routes.
- Acceptance: Pending checkout is not active entitlement; quota exhaustion explains blocked new work while statements/disputes stay accessible.
- Negative tests: Stale UI quota cannot authorize backend overrun; downgrade cannot delete evidence or silently incur paid overage.
- Evidence: Billing state fixtures and restriction browser trace; billing/product gate.

## OPS-016 — Verify localized accessible operational journeys

- Status: Not started
- Gate: P0
- Owner: Frontend/QA
- Size: M
- Depends on: OPS-003, OPS-004, OPS-009, OPS-010, OPS-012
- Scope: Manual keyboard/screen-reader and narrow-network checks for review, creator obligation and upload journeys; localization harness for one alternate locale, not production legal translation.
- Acceptance: Errors/focus/status understandable without color; exact money and timezone display survives locale change; evidence links retain scope.
- Negative tests: Long regional-language strings, zero/large amounts, missing data and failed upload do not hide action/status or leak private state.
- Evidence: Accessibility checklist, reproducible browser recordings and tracked defects; all critical journey defects fixed before launch.

## OPS-017 — Add the email adapter and four transactional templates

- Status: Not started
- Gate: P0
- Owner: Product engineering
- Size: M
- Depends on: FND-008, FND-010
- Scope: One provider adapter behind an interface with a local stub; templates for invitation, review decision, payment report received and payment verified; send through the outbox with a logical-send key. Production sending stays gated until REG-001 approves the processor.
- Acceptance: One logical send per key despite retries; the recipient's current access is re-checked at send; links lead only to authorized pages and carry no token that grants access by itself; bounce and complaint events are recorded.
- Evidence: Stub and sandbox delivery logs with redaction, duplicate-delivery and revoked-recipient tests.
