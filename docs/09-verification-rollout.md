# Verification, implementation sequence and launch gates

Status: proposed acceptance plan, 2026-11-11. No checks in this file are claimed to have passed against application code: the application does not exist yet. Documentation consistency checks are separate from product verification.

## 1. Build sequence

| Stage | Deliverable | Exit evidence |
|---|---|---|
| 0 — Provider and operating-model proofs | Identity conformance, infrastructure bake-off, payout-provider/legal model, contract schemas, threat model | Signed decisions for residency, identity revocation, provider capabilities, who owes/pays creators, and operational costs |
| 1 — Secure foundation | Monorepo skeleton, CI/IaC, separate environments, Go authn/authz, RLS, audit, API contracts, basic observability | Tenant-negative tests, session/CSRF browser tests, secret scans, backup restore, reviewed IAM grants |
| 2 — Content launch | Profiles, programs, invitations, versioned terms, samples, media, review, rights, messaging, manual payment evidence | Creator and brand complete approved content-to-payment journey with disputes and a returned payment demonstrated (provider refunds are stage 3) |
| 3 — Self-service operations | Subscriptions, double-entry ledger (D40), statements, read-only commerce/ad integrations and gated fixed-fee provider payments | Billing conformance, approved payment operating model, unknown-result recovery, balanced reconciliation and dual control |
| 4 — Performance and ad automation | Versioned performance calculations and optional provider-approved ad activation | Deterministic attribution fixtures, COD/returns and partial-funded corrections, sandbox + controlled live validation and spending guardrails |
| 5 — Enterprise and scale | Enforced SSO/SCIM, agency delegation, scalable analytics, optional Python, operational tuning | Enterprise offboarding, reauthentication, load/chaos, incident and recovery exercises |

Enforced enterprise SSO is required before onboarding a customer whose contract requires it; it is not acceptable to sell the requirement during stage 2 and implement it in stage 5. The same rule applies to any provider/security gate.

## 2. Security acceptance matrix

| Test ID | Attack/failure | Expected result | Proposed owner |
|---|---|---|---|
| SEC-01 | Brand A guesses Brand B's program, export or attachment ID | No content, counts or timing-dependent existence leakage; denied and safe audit | Backend/security |
| SEC-02 | Creator reads a different creator's earnings or program data | Denied regardless of role label, UUID possession or shared brand | Backend/security |
| SEC-03 | Agency access revoked while export/worker job pending | Job reauthorizes before read/delivery; no cached access grant replay | Backend/platform |
| SEC-04 | Same pooled DB connection serves alternating tenants | No leaked rows/context; missing scope fails closed | Backend/database |
| SEC-05 | Sibling website and Vercel preview issue credentialed mutation | Exact Origin/CSRF rejection; no permissive CORS reflection | Web/security |
| SEC-06 | Login CSRF, code replay, redirect manipulation or identity-link collision | One-time bound transaction fails; no account takeover | Identity |
| SEC-07 | User removed by SCIM or IdP session revoked | Documented revocation/freshness bounds hold, including provider outage | Identity/operations |
| SEC-08 | Support agent attempts payout or beneficiary change via impersonation | Denied; break-glass does not silently elevate finance authority | Security/finance |
| SEC-09 | Uploaded polyglot, malformed decoder input or enormous decompression | Quarantine stays private; task bounded/isolated; no secrets/network access | Media/security |
| SEC-10 | Presigned URL reused to overwrite uploaded media | Approved version unchanged; altered version cannot inherit approval | Media/backend |
| SEC-11 | Integration callback supplies wrong workspace or stolen OAuth state | Denied, token not attached to attacker tenant | Integrations |
| SEC-12 | Token/key/PII intentionally inserted into logs and frontend build fixture | Redaction/build scans block leak; no secrets in client bundles | Platform/web |
| SEC-13 | Webhook spoofed, replayed or signed over a modified body | Reject invalid signature; dedupe valid replay; no financial double effect | Integrations/finance |
| SEC-14 | External image/webhook URL targets metadata/private IP via redirect/DNS rebinding | Fetcher rejects prohibited destinations on each hop/resolution | Security/integrations |
| SEC-15 | Ownership transfer or finance privilege races with revocation | Ordered transactional check prevents unauthorized commit | Identity/backend |

| SEC-16 | Creator session switches into finance after role promotion | Stronger policy and fresh MFA required; rotating cookie does not reset auth time | Identity/security |
| SEC-17 | Brand A SSO session requests Brand B using a different connection | Exact enterprise-connection and current-policy evidence required | Identity/security |
| SEC-18 | Compromised decoder requests another job's objects | Broker and base-role permissions deny cross-job access | Media/platform |
| SEC-19 | Erased account restored while recovery ledger unavailable or hold exists | Serving remains fenced; verified tombstones/holds applied before reopen | Privacy/platform |

ASVS mapping and evidence go in the security document; select explicit requirement IDs during implementation using the adopted standard version. Do not claim compliance based on these examples alone.

## 3. Financial correctness suite

Use deterministic table fixtures, property tests and concurrent tests. Required cases:

- Duplicate webhook and out-of-order refund/paid event; final economic result identical after replay.
- Multiple actors submit the same payout, or one retries after timeout; exactly one business obligation is fulfilled, even though transport requests may repeat.
- Provider accepts payout then request times out; intent becomes UNKNOWN and reconciles without new transfer key.
- Partial refunds, full returns, COD non-delivery, RTO, late cancellation, fixed-fee approval and ad spend cap exhaustion.
- Currency mismatch, huge integer overflow, zero/negative amount misuse, rounding across many small order lines and cap boundary concurrency.
- Brand funding unsettled/reversed; no unfunded new payout; obligations and holds remain visible instead of disappearing.
- Beneficiary changes after approval; existing intent retains immutable destination or is cancelled/reapproved according to policy, never silently retargeted.
- Double-entry totals balance per currency/book; settled provider transactions and statements reconcile; accounting adjustment cannot erase audit.
- Restore database to an earlier point after provider completed transfers; finance fence holds until provider references are reconstructed and reconciled.
- Subscription cancellation, past-due invoice and duplicate checkout callback do not grant duplicate entitlement or erase existing creator liabilities.

Property: recomputing an earning from the same policy version and normalized facts yields identical amount and provenance. Property: journal state is derivable from immutable entries; a mutable summary is never the sole balance source.

## 4. Reliability and performance suite

Load test realistic mixed roles, tenant skew, signed URL issuance, discovery searches and video metadata traffic. Video bytes go directly to storage. Include one abusive tenant, slow provider calls, connection-pool saturation, cold starts, Redis loss, queue backlog, duplicate events and database failover. Test p95 and p99 separately; average latency is insufficient.

The performance doc owns numeric targets and overload/failure policies. Test maximum autoscaled replicas against DB connection limits; request queues must be bounded. Validate no retry loop multiplies provider load. Use controlled budgets so tests cannot launch real ads or money transfers inadvertently.

## 5. Browser, accessibility and product verification

Playwright browser tests cover Chromium, WebKit and Firefox login/session behavior on real staging subdomains. Test mobile keyboard, screen reader labels, focus order, colour contrast, date/currency display, Indian languages and slow/flaky networks. Run Vitest for complex UI state; generated API contracts get schema compatibility tests. Go tests include race detector, fuzzing of parsers/callbacks and integration tests against real PostgreSQL/Valkey instances, not only mocks.

Manual journeys: creator joining two brands with different terms; agency managing two clients with different grants; brand requesting revisions and declining content; sample delivery failure; creator requesting a payout dispute; staff resolving a case without financial impersonation; user exporting/deleting data while records have legal holds.

## 6. Production launch checklist

- Named owners for identity, infrastructure, finance, support and security; an escalation rota exists.
- Critical/high exploitable findings resolved; any residual risk has an owner, expiry and compensating control.
- IdP, payment and ad-provider contracts/scopes validated; production credentials isolated from previews and staging.
- Ledger and settlement model reviewed with finance/legal specialists; consumer-facing fees, rights and payout timing accurately describe actual behavior.
- Recovery drill meets accepted RPO/RTO; finance replay fencing proven; audit/log retention and deletion processes exercised.
- Alert runbooks cover credentials, cross-tenant exposure, duplicate payment risk, webhook lag, payout UNKNOWN and media abuse.
- Cost budgets and provider-spend caps configured; kill switches for payouts, ad activation and integration imports tested independently.
- Limited canary tenants first; money automation separately enabled only after reconciliation evidence. Rollback disables new risky effects without corrupting existing obligations.

## 7. Definition of done for every feature

Permission matrix, state transitions, idempotency behavior, failure/retry semantics, audit fields, data retention, rate-limit class, cache policy, event schemas, UX errors and operational metrics are part of the feature—not follow-up work. A feature PR links its decision ID and adversarial test. New external data transfer or new finance authority reopens the relevant design review.

## Executable backlog and evidence records

Use the [production task folder](../tasks/README.md) for bounded work, dependencies and acceptance evidence. Later agent and regional capabilities have independent [activation gates](../tasks/release-gates.md); core product release does not depend on model availability. Re-run affected assessments when privileged boundaries change after launch.
