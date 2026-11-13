# Onboarding and first useful outcome

Status: consolidated proposed design, 2026-11-11. Onboarding was already distributed across [product requirements](01-product-requirements.md), [identity](03-identity-access.md), [privacy](08-security-privacy.md), [regional policy](11-europe-data-security.md) and the [implementation backlog](../tasks/README.md). This document connects those requirements into complete journeys. It adds no implementation, adopted name, provider approval or new task to the existing backlog.

## 1. Identity, eligibility and readiness are different

| Check | What it establishes | What it does not establish |
|---|---|---|
| Hosted authentication and verified email | Control of the authenticated identity under the selected IdP policy | Brand representation, ownership of a portfolio, workspace membership or payment readiness |
| Workspace invitation/accepted membership | Explicit role in one workspace, subject to current policy | Access to another brand, creator's private finances or staff administration |
| Brand verification | The exact reviewed company/domain/representative claim, with source, date and outcome | Guaranteed solvency, safe future conduct, regulated payment permission or automatic finance authority |
| Creator profile/portfolio review | The exact declared or reviewed creative-work claim | Verified audience metrics, identity documents or permission to reuse likeness for any purpose |
| Provider beneficiary onboarding, when required | Provider-specific verified recipient/status for an approved payment flow | Platform custody approval, current funding, contractual entitlement or successful settlement |
| Program agreement acceptance | Exact parties, deliverables, fees, deadlines and rights version accepted | Automatic commercial license activation, paid status or unrestricted brand membership |

Use precise labels such as “email verified,” “domain ownership checked on [date]” or “payment setup pending.” Never collapse them into one trust badge. B07 in [additional requirements](16-requirements-brainstorm.md) records this policy clarification. Authentication, application authorization and subscription entitlements remain separate Go checks.

## 2. Shared entry and regional selection

1. The entry flow identifies the requested journey: create a brand workspace, prepare a creator profile, accept an invitation or use a previously authorized workspace. It does not infer privileges from the chosen button.
2. Show applicable launch-country eligibility and explain the intended data region and contractual currency before committing workspace or program setup. Brand country, creator residence, audience country, data region and payout destination are separate fields. Do not infer them from IP or email suffix. Country/region choices must be among server-approved configurations.
3. Authenticate through the owning cell's browser-bound hosted-login flow. The API validates the callback and creates its host-only session. Existing users sign in to their existing verified identity; email similarity never silently merges accounts or links another provider.
4. Resolve current local memberships and onboarding progress. A person can be a creator and a brand member, but each action uses the selected workspace/relationship. An invitation is single-use, recipient-bound, expiring and rechecks the inviter's authority before membership is committed.
5. If the requested country/corridor or region is unavailable, show the restriction and an approved contact route. Do not silently choose India, enable cross-cell collaboration or collect unnecessary profile/payment data in anticipation of a future launch. No new waitlist is implied by this design.

Regional sessions, callback origins and private data stay within [D24/D25](11-europe-data-security.md). Selecting another cell requires its approved login/selection flow, not credential forwarding. Cross-region creator participation remains disabled until its separate gate passes. An enterprise customer whose contract requires SSO must have tested connection enforcement before onboarding; a later-phase label is not permission to defer that commitment.

## 3. Brand journey

```mermaid
flowchart TD
    B[Eligible brand entry and cell] --> L[Hosted login and verified identity]
    L --> W[Create workspace or accept exact invitation]
    W --> C[Minimal company and representative details]
    C --> P[Country, currency, operating model and notices]
    P --> V{Required brand checks satisfied?}
    V -->|No| R[Pending review or reasoned restricted state]
    V -->|Yes| D[Prepare first fixed-fee brief]
    D --> T[Review exact deliverables, fee, deadlines and rights]
    T --> G[Publish only after commissioning guards]
    G --> A[Invite and agree with an eligible creator]
    A --> X[Assignment with visible next actions]
```

Collect the company display/legal/billing details actually required by the approved operating model, authorized representative claim, website/category and initial team role. Tax identifiers are collected only when justified for invoicing/obligations and use restricted fields. A creator or brand cannot upload broad identity documents into an ordinary profile form. Verification pending, failed and expired are explicit states; show a safe explanation and review/appeal route without exposing fraud rules.

Allow draft preparation where permitted while required checks are pending; a completed form cannot bypass commissioning guards. The first brief asks for objective deliverables, format, quantity, sample rules, deadlines/timezone, revision rounds, fixed fee, expenses, cancellation terms, claims evidence and exact rights. Show the contract currency and approved payment model. The direct-payment launch mode explains that the brand owes and pays the creator under its approved arrangement, while the platform's own service invoice is separate. No wallet, escrow or guaranteed recovery is implied.

Before publishing or accepting an engagement, Go validates current representative/member authority, required verification, current terms version, capacity and the applicable funding/operating-model conditions. Invite reviewers or finance staff only through scoped roles; the owner cannot use onboarding to bypass independent approvals. Empty discovery results show honest next steps such as adjusting approved filters or using staff-curated coordination; they do not fabricate active creator supply.

**First useful outcome:** a valid brief and accepted creator agreement producing an actionable assignment. Count a draft or published brief as an earlier milestone, not proof that supply matched or work was delivered. The next dashboard step is sample coordination or the first submission/review, with owed amounts tracked under the accepted agreement.

## 4. Creator journey

```mermaid
flowchart TD
    C[Eligible adult creator entry or invitation] --> L[Hosted login and verified identity]
    L --> P[Minimal private profile and declared skills]
    P --> O[Optional discovery preview and publication choice]
    O --> I[Review permitted brief or exact invitation]
    I --> T[Read fee, deadlines, revisions, samples and rights]
    T --> G{Required agreement prerequisites satisfied?}
    G -->|No| S[Explain pending requirement or safe support route]
    G -->|Yes| A[Accept immutable terms]
    A --> U[Assignment checklist and private upload]
    U --> Q[Processing then ready for review]
    Q --> N[Review status, obligations and next action]
```

Start with display name, declared languages, broad location, content formats/niches, portfolio references and availability relevant to launch. Do not infer sensitive traits from names/images or require exact address to browse an invitation. V1 is adults-only under the established product policy; suspicious eligibility cases use restricted review with minimum evidence. Disclosure/marketing choices are separate, not preselected, and do not become a condition for collecting an already owed fee.

A private profile is useful without public discovery publication. Show a preview of the exact fields that would become discoverable; publishing or withdrawing discovery is its own action. Do not expose contact details, shipping address, brand-specific rates/messages or financial records through that projection. Profile completeness is guidance, not a substitute for agreement eligibility.

Before acceptance, display the contracting party, deliverables, fixed compensation/currency, due date, revision limit, sample/return policy, cancellation terms and licensed uses. Material legal/financial wording uses reviewed translations; a generated translation does not become the contractual authority. Preserve the accepted version and provide accessible agreement evidence. If another party changes the offer, require the current version rather than replaying old acceptance.

Payment readiness is specific to the operating model. The direct brand-to-creator launch mode must not require a nonexistent platform payout account or premature provider KYC simply to create a profile. Collect or route only the recipient information needed by the approved direct-payment arrangement, with the agreed privacy controls. If provider-managed payouts are later enabled, use approved provider-hosted onboarding and its actual status. Missing verification/funding cannot erase an already earned obligation; the UI distinguishes profile access, agreement eligibility, owed amount, payout readiness and verified settlement.

Collect shipping address only when an accepted sample workflow needs it, granting access to the designated fulfilment recipient. Upload through the resumable private session, then show upload, processing, review and accepted states separately. A failed network or scanner is not creator rejection. Commercial usage rights and financial eligibility are not activated merely by file upload.

**First useful outcome:** an accepted agreement followed by a valid submission ready for review. Review acceptance and payment are later outcomes requiring other parties/evidence; do not call the creator inactive merely because a brand delays its decision. Payment evidence submitted by a brand remains reported until the approved reconciliation process verifies it.

## 5. Agency and staff onboarding

Agency capability remains separately gated. An agency operator authenticates as a person, joins the agency under its policy, then receives an explicit grant for each brand client. Verify grant scope, expiry, delegator authority and applicable enterprise SSO at access. Display the active client persistently. Switching clients clears private queries, selections and pending forms; late responses from the old context are discarded. No automatic client union or cross-cell aggregation is created by onboarding.

Staff onboarding uses the separate workforce identity application, staff origin/API, phishing-resistant MFA and narrowly assigned role. A staff member does not self-select support/finance/security privileges in the customer signup form. Support additionally needs an active case grant; a finance operator does not inherit independent approval authority through a staff badge. Breakglass remains an incident-linked, time-bounded process, not an onboarding shortcut. Test workforce offboarding and grant expiry before staff access is enabled.

## 6. Resumable setup, failure and abuse behavior

Onboarding progress is derived from committed Go domain state and current policy. A client-supplied percentage, “verified” flag or remembered checkbox grants no permission. Persist only necessary setup drafts with version checks; idempotent create/accept commands prevent duplicate workspaces/assignments on retry. Reopening the UI reloads current membership, region, policy and actual provider status. A provider redirect saying success is not a verified backend result.

Use stable actionable statuses: not started, draft, pending verification, action required, ready for the next permitted step, restricted and closed. These are presentations of the underlying domain states, not a new authority table. A person may finish profile setup while an assignment is blocked; explain the specific blocker rather than showing an ambiguous global completion percentage.

| Failure or abuse case | Required behavior |
|---|---|
| Expired invite or wrong verified recipient | Generic safe failure, no membership leakage; authorized inviter can issue a fresh invitation |
| Duplicate create/accept after timeout | Recover the existing authorized operation; do not create a new workspace or financial obligation |
| Verification pending/rejected | Preserve permitted draft work, show safe reason/next step and review route; never promise acceptance |
| Country/region/provider unsupported | Stop the affected commitment; no silent corridor, currency or data-region fallback |
| Session expires during setup/upload | Reauthenticate through the owning cell, then recheck current rights before resuming; do not extend credentials silently |
| Block/report or suspicious counterpart | Existing report/block/case controls apply; necessary contract notices follow the unresolved B02 policy before activation |
| Compromised sole brand owner | Suspend access, freeze new discretionary work and use audited ownership recovery; preserve existing obligations |
| Closure with unpaid obligations | Revoke ordinary sessions and use the approved verified restricted case route; B01 must be resolved before that behavior is offered |

Forms use clear required/optional labels, keyboard focus, programmatic errors and screen-reader status. Preserve safe unsaved input after retryable failure, without persistent browser storage of private records. Use compact mobile layouts, low-bandwidth portfolio previews and resumable uploads. Display explicit timezone and locale-correct currency while keeping exact canonical values in API payloads. Optional marketing and agent processing remain off unless their respective policy and release gates permit them.

## 7. Activation metrics and verification

Define metrics before interpreting completion. Server-side event facts use names such as `workspace_created`, `required_brand_checks_satisfied`, `brief_published`, `agreement_accepted` and `submission_ready_for_review`, each tied to the actual committed domain event. No UI click alone emits a successful verification/acceptance fact. Deduplicate by entity and domain event/version. Store necessary correlation IDs only in restricted event records; never put email, phone, address, brief text, banking fields or unbounded user/workspace IDs in metric labels.

Brand time-to-first-agreement is elapsed time from workspace creation to its first valid accepted creator agreement; separately report incomplete workspaces and pending-review subsets. Creator time-to-first-review-ready-submission is measured from first accepted agreement, with invited-to-acceptance measured separately. Use cohorts, numerator/denominator, declared time basis and censored/incomplete counts from [metric design](15-product-operations-dashboards.md). Do not combine dormant invites, blocked eligibility and brand review delays into one unexplained drop-off number. No conversion target or time-to-value performance is claimed until measured.

Verify the complete journeys against real browser/session/configuration boundaries: existing user accepts an invite; wrong recipient fails; role is revoked mid-setup; malicious client edits progress/region; duplicate acceptance follows timeout; creator stays private; profile works without optional KYC; public fields match preview; pending provider status is preserved; failed upload resumes without new approval; brand and creator see only their respective payment evidence. Include mobile, keyboard/screen-reader and three-browser tests. These are required future tests, not completed results.

## 8. Existing implementation ownership

| Journey/control | Existing task IDs |
|---|---|
| Entry, session, invite, recovery and SSO when required | `IAM-001`–`IAM-008`, `IAM-012/013/015`, `WEB-002` |
| Minimal creator/brand setup, country/cell and publication | `PRD-001/002/003`, `REG-001/002/003`, `WEB-003` |
| First brief/agreement/assignment | `PRD-004/005/006`, `WEB-004`, `OPS-002/003` |
| Submission, processing, review and rights | `PRD-007`–`PRD-013`, `OPS-010`, `WEB-005` |
| Samples, collaboration, payment evidence and support | `PRD-014/015/017`, `FIN-003/004/019`, `OPS-004/013`, `WEB-006/008` |
| Agency and workforce boundaries | `PRD-018`, `OPS-001/005`, `IAM-009/010/011` |
| Privacy/account closure and source retention | `REG-004`–`REG-008`, `REG-011`, `WEB-007`; unresolved B01–B03 policy evidence |
| Metrics, safe telemetry, accessibility and release | `FND-009/012`, `OPS-006/007/016`, `WEB-001/009`, `REL-002/007/010` |

Product owns labels and first-outcome definitions; identity/security owns access and verification boundaries; finance owns the payment model; privacy owns collection/purpose and country rules; operations owns pending cases and escalation. The [release gates](../tasks/release-gates.md) decide whether each country/capability can be offered. This consolidation does not promote agency, enterprise or automated payments into the fixed-fee launch.
