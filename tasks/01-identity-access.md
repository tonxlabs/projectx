# Identity, tenancy and privileged access

Status: implementation backlog; all cards start not started. Design: [identity](../docs/03-identity-access.md), [security](../docs/08-security-privacy.md), D04–D07. Sizes estimate focused engineering effort after dependencies; external procurement and review lead time are additional. Split a card further if implementation exceeds two engineering days. P0 is the first production release baseline; P1 is gated self-service/payment expansion; P2 is optional enterprise/performance/agent scale.

## IAM-001 — Prove managed IdP lifecycle behavior

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: FND-001

**Scope:** Run a disposable provider configuration through PKCE, supported session-validation/revocation, MFA/recovery and export checks; record cost/data-location result.

**Acceptance:** Actual revocation observation and refresh rotation measured; a provider that cannot meet the D39 bound (revalidation within 60 minutes, five minutes for the later SSO tier) is rejected or the decision reopened; no undocumented introspection assumed. Four capabilities are each proven or recorded as missing: forced reauthentication on request, the factor used is reported, authentication time is trustworthy, and the provider does not link identities by email.

**Evidence:** Provider conformance report with redacted requests and open capability gaps.

## IAM-002 — Implement browser-bound login and linking

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: FND-004,FND-005,FND-007

**Scope:** Go hosted-login start/callback with single-use transaction, PKCE and allowlisted redirects; separate explicit identity-link proof. Built against the stub provider of FND-005 behind the provider adapter required by D04; the real provider binds through the same adapter once IAM-001 passes.

**Acceptance:** Wrong nonce/issuer, replay, login CSRF and encoded open redirect fail; email collision never auto-merges accounts.

**Evidence:** Browser callback attack suite.

## IAM-003 — Create opaque cell-scoped sessions

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-002

**Scope:** Hashed server session, host-only cookie, action-class idle/absolute tiers (ordinary, sensitive, staff) with a persistent cookie bounded by the absolute limit and active-session list/revoke endpoint.

**Acceptance:** No browser token storage; cookie cannot authenticate another cell/admin API; expiry/role-promotion recomputation and genuine auth epoch behavior verified. A person who is both creator and brand owner gets the sensitive tier only for sensitive commands; the refresh token is envelope-encrypted per document 08, the worker role cannot decrypt it and a ciphertext moved to another row fails.

**Evidence:** Cookie capture and session policy fixtures.

## IAM-004 — Serialize refresh and enforce revocation freshness

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-003

**Scope:** Provider validation adapter, rotation locking, event ingestion and local revocation; recovery/disable invalidates relevant sessions.

**Acceptance:** Concurrent refresh does not lose rotated token; under D39 an IdP outage leaves ordinary requests working on the local session while sensitive and staff commands fail closed; the refresh lease allows one refresher and no provider call runs inside a transaction; stale signed token alone grants nothing.

**Evidence:** Provider outage/rotation/replay tests.

## IAM-005 — Enforce CORS, Origin and CSRF boundaries

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-003,FND-002

**Scope:** Exact production/staging origin rules, synchronizer token and route-specific browser/webhook/machine auth separation.

**Acceptance:** Malicious sibling, wildcard preview, missing Origin and simple-form mutation fail; registered same-site UI works on three browser engines.

**Evidence:** Browser network tests from separate hostile origins.

## IAM-006 — Implement the role and relationship policy matrix

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: FND-004,IAM-003

**Scope:** Go policies for workspace role, creator participation, assignment, agency grant and safe DTO field access.

**Acceptance:** Cross-tenant object/list/count/export denies; creator role cannot expose other creator earnings; frontend role flags have no authority.

**Evidence:** Table-driven actor/action/resource matrix with real DB queries.

## IAM-007 — Implement invitations and membership lifecycle

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-005,IAM-006,FND-012,OPS-017

**Scope:** Recipient-bound expiring hashed invitation, accept/decline/revoke and membership removal.

**Acceptance:** Reinvite invalidates old token; expired/revoked inviter cannot grant; concurrent acceptance creates one membership; removal invalidates active access.

**Evidence:** Invitation race and recipient-mismatch tests.

## IAM-008 — Bind privileged step-up to immutable commands

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-004,IAM-006,FND-012

**Scope:** Single-use step-up proof tied to session/action/resource/payload digest and required MFA assurance.

**Acceptance:** Changed beneficiary/payload invalidates proof; rotation does not satisfy fresh authentication; creator-session promotion cannot inherit weak TTL.

**Evidence:** SEC-16 fixtures and proof-replay tests.

## IAM-009 — Separate workforce administration authentication

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-001,IAM-004,IAM-005,IAM-006

**Scope:** Staff IdP application/audience, separate API/session, phishing-resistant MFA and security-operator role. Runs as the separate `staff-api` process under the `app_staff` database role.

**Acceptance:** Customer cookie denied by admin API; staff role alone cannot release funds; workforce disable terminates access.

**Evidence:** Admin/customer isolation and MFA/recovery test.

## IAM-010 — Implement case-scoped support and breakglass

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-008,IAM-009,FND-007

**Scope:** Time-bounded redacted support grants, reason/case record, independent breakglass approval and auto-expiry.

**Acceptance:** No unrestricted impersonation; expired grants deny attachment/export; breakglass cannot bypass money dual control.

**Evidence:** Case-grant expiry and forbidden finance calls.

## IAM-011 — Serialize revocation with sensitive mutations

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-006,IAM-008,FND-008

**Scope:** Membership/grant version locking and worker authority checks; distinguish discretionary user actions from persisted service settlement mandates.

**Acceptance:** Revocation race cannot commit unauthorized rights/payment approval; employee removal does not erase debt; queued export rechecks access.

**Evidence:** Concurrent revocation/mutation and delayed-job fixtures.

## IAM-012 — Protect owner transfer and account recovery

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-007,IAM-008

**Scope:** Protect ordinary last-owner removal, explicit accepted transfer and recovery side effects/notifications. A compromised sole owner can still be security-suspended; freeze discretionary workspace work and use audited ownership recovery.

**Acceptance:** Two concurrent removals cannot leave ownerless tenant; recovery revokes old sessions; support cannot lower privileged MFA; sole-owner suspension is never blocked merely to retain an owner.

**Evidence:** Ownership concurrency and provider recovery rehearsal.

## IAM-013 — Enforce enterprise SSO connection policy

- Status: Not started
- Gate: P2
- Owner: Backend/security
- Size: M
- Depends on: IAM-004,IAM-007,IAM-008,IAM-011

**Scope:** Implement exact enterprise connection/organization/policy evidence and safe enforcement/reconfiguration path.

**Acceptance:** Brand A SSO does not unlock B; replacing connection invalidates old evidence; social login cannot bypass SSO-only workspace.

**Evidence:** Provider conformance and SEC-17 fixtures.

## IAM-014 — Add narrowly scoped customer automation credentials

- Status: Not started
- Gate: P2
- Owner: Backend/security
- Size: M
- Depends on: IAM-006,IAM-011

**Scope:** Separate machine routes, hashed keys, scopes, expiry, rotation and per-key quotas; no payout approval scope.

**Acceptance:** Key cannot satisfy browser step-up or cross tenant; revocation applies before next action; logs contain prefix only.

**Evidence:** Credential matrix and rotation/revocation tests.

## IAM-015 — Reconcile enterprise directory lifecycle

- Status: Not started
- Gate: P2
- Owner: Backend/security
- Size: M
- Depends on: IAM-013

**Scope:** Bind one supported SCIM/directory connection, allowlisted group roles, event versions and periodic reconciliation.

**Acceptance:** Directory-owned membership cannot reactivate through JIT/invite; reordered events cannot undo removal; directory deletion does not globally delete principal.

**Evidence:** Directory removal/reorder and reconciliation tests.

## IAM-016 — Build staff commands and a minimal queue screen

- Status: Not started
- Gate: P0
- Owner: Backend/security
- Size: M
- Depends on: IAM-009,IAM-010,FND-012

**Scope:** The closed staff commands of the P0 route table: brand verification, creator eligibility, payment-report verify and reject, workspace suspend and resume; one queue screen listing open cases and pending items. Row access only through a live case grant.

**Acceptance:** Without a live case grant the staff role reads no tenant rows; a grant for one workspace exposes no other; every command needs a reason and writes audit; suspension stops new work and hides no existing obligation or evidence; no command can be performed through a database console grant.

**Evidence:** Case-grant negative tests with the real `app_staff` role and command audit samples.
