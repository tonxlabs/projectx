# Product requirements and delivery plan

Status: proposed design, not implemented. Reviewed 2026-11-11. Decision: **D19**. Financial behavior is specified in [Money and attribution](05-money-attribution.md); security and infrastructure documents define implementation controls. This is an original platform for India and selected European markets informed by public product evidence, not a claim to have reconstructed Trybe's private APIs.

The intended markets are India and selected European countries. [Commercial model](10-business-model-india-europe.md) defines buyer cohorts and pricing experiments; [regional design](11-europe-data-security.md) defines country, cell and transfer gates. INR/EUR presentation does not imply cross-border payout support. Cross-region creator participation is disabled until explicitly approved; local cohorts can launch independently.

## 1. Product thesis and boundaries

Help Indian and European brands commission creator content, acquire explicit usage rights, run measurable campaigns, and pay creators reliably. The initial wedge is a managed workflow for a small number of D2C brands and vetted creators: clear briefs, predictable fixed fees, fast approvals, and reusable licensed content. Performance compensation is a later, separately accepted contract feature. Marketplace liquidity, attribution coverage, provider eligibility, and demand remain unproven hypotheses to measure with paying customers after launch; the owner decided on 2026-11-11 to build the product directly without a prior validation pilot.

Use INR for the India offer and EUR for approved euro-area offers; other countries/currencies require their own commercial/provider configuration. Support country-aware addresses and phone numbers, an English interface initially, and Unicode/localized briefs and creator discovery. Design message templates and UI strings for localization with human-reviewed contractual text. Store timestamps in UTC and display deadlines in the program's explicit IANA timezone, handling European daylight-saving transitions; a deadline is an instant, never an ambiguous date string. Currency, billing country, language and data region are separate explicit fields, not inferred from timezone.

Initial scope excludes lending, a platform wallet, self-described escrow, guaranteed sales, automated claims of influencer authenticity, minors, cross-border payouts, autonomous ad spending, and financial decisions made by AI. An adults-only launch is a product restriction subject to appropriate onboarding and privacy review, not an assertion that checkbox consent alone verifies age.

## 2. Personas and ownership

| Persona | Primary jobs | Critical restrictions |
| --- | --- | --- |
| Brand owner | Establish workspace, invite team, approve budgets, choose subscription, sign contracts | Membership does not authorize every finance action; ownership changes audited |
| Brand marketer/reviewer | Create briefs, shortlist creators, communicate, approve creative, review analytics | Content approval cannot release money or silently broaden usage rights |
| Brand finance | Review invoices and obligations, approve payments, reconcile settlements | Cannot approve its own sensitive disbursement request or alter creative evidence |
| Creator | Maintain portfolio, accept terms, fulfil assignments, manage licensed assets, inspect earnings and disputes | Access only own assignments and explicitly shared brand materials; bank details isolated |
| Agency operator | Manage several clients under separately granted scopes | Agency membership alone gives no access to all client brands; client context always visible |
| Staff support/moderator | Investigate reports, assist workflows, review content abuse | Case-scoped access with reason; no default finance write or unrestricted impersonation |
| Staff finance/security | Resolve reconciliation exceptions, approve controlled corrections, investigate incidents | Separate roles, step-up authentication, dual control, immutable audit |

A creator has a global account and a profile with field-level public/discoverable/private visibility. Contracts, private messages, brand-specific rates, shipping details, earnings, and provider identifiers belong to their explicit relationships; appearing in discovery does not grant access to them. A user can be both creator and brand member. Invitations specify the workspace and role; accepting one never links unrelated brands. Shared creator/assignment access must be represented by explicit grants compatible with tenant isolation, rather than disabling row policies.

## 3. Complete product capability map

Priority meanings: **P0** is required for the first production release; **P1** is required before self-service expansion or automated payouts; **P2** is gated enterprise/performance expansion. A capability listed at a later phase is not promised in the MVP.

| Area | Requirements | Priority and acceptance |
| --- | --- | --- |
| Authentication and teams | Managed login, email verification, session/device controls, MFA for sensitive roles, invites, role changes, removal; SSO/domain claiming/SCIM when enterprise demand justifies them | P0 core; P2 SSO/SCIM. Removal blocks new authorized API access and download grants under the documented revocation contract; issued bearer URLs remain bounded by expiry; domain claim never captures existing accounts automatically |
| Brand onboarding | Company and billing profile, authorized representative, website/category, tax configuration, payment operating-model disclosure, team roles, provider verification when applicable | P0. Verification evidence has reviewer, expiry and outcome; failed verification blocks commissioning where required |
| Creator onboarding | Portfolio, languages, locations, niches, formats, availability, indicative rates, eligibility, contact preferences; provider-hosted beneficiary/KYC collection if used | P0. Public preview shows exactly discoverable data; full identity documents are not copied into general profile storage |
| Discovery | Search/filter by language, niche, region, content format, availability and declared rate; shortlist, saved searches, curated lists | P0 curated search; P1 richer search. Queries enforce visibility and tenant grants; labels distinguish self-declared and verified metrics |
| Marketplace trust | Report/block, profile moderation, verification provenance, conflict and fraud review, reasoned appeal | P0 manual; P1 tooling. Reported users cannot spam blocked parties; staff decision records reasons and appeal status |
| Programs and briefs | Goal, deliverables, formats, SKU, quantity, deadlines, revision rounds, content restrictions, claims evidence, sample policy, compensation, capacity, usage rights | P0. Publish validates required terms; edits after acceptance create new versions and cannot rewrite accepted obligations |
| Invitations/applications | Private invite, public or restricted application, shortlist, negotiation, acceptance, decline, withdrawal, waitlist, expiry | P0 private; P1 public. Capacity and budget reservation atomic; duplicate acceptance cannot create duplicate assignment |
| Contracts | Immutable accepted terms with signer authority, identity, version/hash, timestamp, evidence of consent; downloadable agreement; amendment/re-consent and termination rules | P0 click acceptance subject to counsel review; P1 e-sign adapter when required. A draft or checkbox is not represented as a legally validated signature standard |
| Samples and logistics | Sample request, address collection at need, shipment reference, tracking, receipt/damage/loss, replacements, return rules | P0 manual carrier reference; P1 carrier adapter. Address access expires after operational need; shipment state does not imply payment or approval |
| Content production | Assignment checklist, milestones, drafts, upload resume, validation/quarantine, previews, captions, disclosure fields, review comments, revision requests, due-date reminders | P0. Files remain inaccessible until safe processing; failed scan does not destroy submission evidence |
| Approval and licenses | Review exact asset version, accept/reject with reason, accepted deliverable hash, rights grant, channel/territory/dates/exclusivity/modification restrictions, renewal request | P0. Approval, rights activation, and payable eligibility are distinct states; expired rights block new downloads/ad launches |
| Content library | Search licensed assets, version history, original/derivative lineage, approved exports, license evidence and expiry alerts | P0 basic; P1 advanced. Download checks active license and current role; object URL possession is not permanent authority |
| Creator publishing | Optional creator-channel deliverable with approved version/caption/disclosure, schedule, live URL/platform ID, verification, agreed minimum live period and takedown rules | P0 manual evidence at launch if contracted; P1 permitted platform verification. Publishing is distinct from brand ad use; deleted/private posts and unverifiable metrics become explicit exceptions, never fabricated proof |
| Collaboration | Assignment-scoped messages, comments, attachments, mention notifications, support cases, dispute conversation | P0. No user enumeration or cross-tenant message access; attachments pass media safety checks |
| Notifications | In-app and transactional email with preferences, digest, opt-out where applicable, locale templates, retry/delivery audit | P0 email/in-app; P1 opt-in WhatsApp/SMS. Transactional vs marketing consent separate; delivery failure never rolls back money |
| Advertising | Brand-owned ad account connection, external ad/asset mapping, rights eligibility checks, read-only metrics; optional explicit-budget launch workflow later | P1 read-only; P2 writes. Brand ad spend stays with brand/platform provider; no unattended spend changes |
| Attribution | Source/provenance, freshness, explicit reporting model, unique tracking links/codes; accepted rules for performance commissions | P1 measurement; P2 contractual performance. Estimates and payable balances are never labeled interchangeably |
| Creator earnings | Fixed fee milestones, pending/eligible/on-hold/paid/reversed views, deductions with explanation, statement, payout method changes, support | P0 manual external payment evidence; P1 provider-managed disbursements. Every adjustment traces to a contract and immutable financial event |
| Billing | Service subscription, invoice/customer details, service fees, renewals, dunning, cancellation, grace policy, tax evidence and credit notes | P0 simple invoices; P1 subscriptions. Checkout success redirect grants nothing until verified authoritative payment state |
| Finance operations | Funding visibility, liability and reserve controls, dual approval, payout processing, reconciliation exceptions, refunds, chargebacks, corrections and audit exports | P0 manual operations and obligation records; P1 automated rail. Approval cannot bypass insufficient settled funding |
| Analytics | Program funnel, content cycle time, creator response, approved assets, licenses, spend/observed sales, returns, costs and profit views with definitions | P0 operational; P1 commercial. Stale/partial data visibly labeled, filters exportable, totals reconcile to definitions |
| Privacy | Data inventory and consent evidence, access/export/correction/deletion requests, provider disconnect, retention and legal holds | P0. Deletion propagates to search/cache/objects/derived exports; retained financial evidence is minimized and explained |
| Administration | Case management, feature flags, tenant suspension, quotas, abuse limits, provider health, audit search, reconciliation queue, incident controls | P0 controlled runbooks; P1 admin interface. Suspend new work without hiding existing creator obligations or evidence |
| Enterprise | Client agencies, SSO/SCIM, procurement controls, approval policies, negotiated contracts, branded exports, custom data residency assessment | P2. No enterprise capability may weaken per-brand isolation or audit |

## 4. Core workflow and domain transitions

```mermaid
flowchart LR
  B[Verified brand and brief] --> O[Offer and accepted terms]
  O --> R[Capacity and funding check]
  R --> A[Assignment]
  A --> S[Sample if required]
  S --> U[Versioned submission]
  A --> U
  U --> Q[Review and revisions]
  Q --> C[Accepted deliverable]
  C --> L[Rights activation and content library]
  C --> E[Contractual obligation]
  E --> F[Payment eligibility and funding gate]
  F --> P[Approved payment and reconciliation]
  L --> M[Ads and measured results]
  M --> X[Optional policy-based commission calculation]
  X --> E
```

The transition tables below are normative for P0. A command not listed for a state is rejected with `409 invalid_state`. Every transition writes its audit record and outbox event in the same transaction. Role names are those of [identity section 5](03-identity-access.md).

**Program**

| From | To | Command | Role | Guard | Event |
|---|---|---|---|---|---|
| `draft` | `published` | publish | Brand admin, Campaign manager | Required terms valid, including fee, kill fee and rights; freezes a brief version | `program.published` |
| `published` | `paused` | pause | Brand admin, Campaign manager | None; stops new offers only | `program.paused` |
| `paused` | `published` | resume | Brand admin, Campaign manager | Brief version still valid | `program.resumed` |
| `published`, `paused` | `closed` | close | Brand admin | Existing assignments continue | `program.closed` |
| `closed` | `archived` | archive | Brand admin | No assignment in a non-terminal state | `program.archived` |

**Offer** (private invitation at P0; `applied` and `negotiating` are P1)

| From | To | Command | Role | Guard | Event |
|---|---|---|---|---|---|
| none | `invited` | create offer | Campaign manager | Program `published`; capacity available; creator not blocked; one open offer per creator and brief version | `offer.created` |
| `invited` | `accepted` | accept | Creator (payee) | Offer not expired; brief version unchanged (`If-Match`); capacity re-checked under lock; creates agreement v1, assignment and deliverables in the same transaction | `offer.accepted` |
| `invited` | `declined` | decline | Creator | None | `offer.declined` |
| `invited` | `withdrawn` | withdraw | Campaign manager | None | `offer.withdrawn` |
| `invited` | `expired` | expire | Scheduler | `expires_at` passed | `offer.expired` |

**Deliverable** (review state lives here; one assignment has one or more deliverables)

| From | To | Command | Role | Guard | Event |
|---|---|---|---|---|---|
| `pending` | `submitted` | submit | Creator | Asset version `ready_for_review`; assignment `in_progress` | `deliverable.submitted` |
| `submitted` | `changes_requested` | request changes | Reviewer | Bound to the exact asset version; revision rounds remaining; reason required | `deliverable.changes_requested` |
| `changes_requested` | `submitted` | submit | Creator | New asset version `ready_for_review` | `deliverable.submitted` |
| `submitted` | `accepted` | accept | Reviewer | Bound to the exact asset version and checksum; not the uploader; in the same transaction activates the license (D37) and records the obligation | `deliverable.accepted` |
| `pending`, `submitted`, `changes_requested` | `cancelled` | assignment cancel | see Assignment | see Assignment | `deliverable.cancelled` |

**Assignment** (state is derived from deliverables except for the explicit branches)

| State | Rule |
|---|---|
| `awaiting_prerequisites` | Created at acceptance when the brief requires a sample; otherwise skipped |
| `in_progress` | Prerequisites met and at least one deliverable is not `accepted` |
| `completed` | Every deliverable is `accepted` |
| `cancelled` | Explicit command by Brand admin or Creator before completion. Accepted deliverables keep their obligations and licenses. Brand cancellation records the kill-fee obligation from the accepted terms (D38) |
| `disputed` | Explicit flag set by either party; does not change deliverable states; holds only the disputed amount |

**Amendment** (D38: deadline change only)

| From | To | Command | Role | Guard | Event |
|---|---|---|---|---|---|
| none | `proposed` | propose deadline change | Campaign manager or Creator | Assignment `in_progress` or `awaiting_prerequisites`; no other open amendment | `amendment.proposed` |
| `proposed` | `accepted` | accept | The other party | Creates agreement version n+1 with only the deadline changed | `agreement.amended` |
| `proposed` | `declined`, `withdrawn`, `expired` | decline, withdraw, expire | Other party, proposer, scheduler | None | `amendment.closed` |

**Asset version**

| From | To | Command | Role | Guard | Event |
|---|---|---|---|---|---|
| none | `uploading` | reserve upload | Creator | Quota reserved; deliverable not terminal | `asset.upload_reserved` |
| `uploading` | `quarantined` | complete upload | Creator | Actual size and checksum read from storage; object version pinned | `asset.quarantined` |
| `uploading` | `failed` | expire or abort | Scheduler, Creator | Upload session idle past its limit | `asset.failed` |
| `quarantined` | `processing` | start job | Media orchestrator | Job capability issued | none |
| `processing` | `ready_for_review` | promote | Media orchestrator | Scan clean; output verified and copied to an immutable key | `asset.ready` |
| `processing`, `quarantined` | `failed` | fail | Media orchestrator | Scan failure, decoder error or timeout; bytes stay private | `asset.failed` |
| `ready_for_review` | `accepted`, `rejected` | review | Reviewer | Follows the deliverable decision for this exact version | `asset.reviewed` |

A replacement is always a new version. `failed` is terminal for that version.

**License**

| From | To | Command | Role | Guard | Event |
|---|---|---|---|---|---|
| none | `active` | deliverable accept | Reviewer | Created from the agreement's rights terms for the accepted asset version (D37) | `license.activated` |
| `active` | `expired` | expire | Scheduler | End date in the license timezone passed | `license.expired` |
| `active` | `suspended` | dispute hold | Staff (case grant) | Open dispute on this license; blocks new media grants only | `license.suspended` |
| `suspended` | `active` | release | Staff (case grant) | Dispute resolved in the brand's favour or settled | `license.resumed` |
| `active`, `suspended` | `terminated` | terminate | Staff (case grant) | Recorded dispute outcome or mutual agreement | `license.terminated` |

Rights may survive assignment completion, and cancelling an assignment does not end a license already granted.

**Sample** and **Dispute** keep their earlier lifecycles: sample `requested → approved → shipped → received` with `lost/damaged/returned` branches; dispute `opened → evidence_collection → decision_pending → resolved → appeal → closed`. A sample problem can pause a deadline only through an accepted amendment.

The accepted agreement defines objective acceptance criteria, allowed revision rounds, deadlines, nonresponse/escalation rules, cancellation/kill fee, expenses, sample ownership, payment due date, late payment handling, taxes, and rights. Do not invent automatic acceptance after a deadline without explicit agreement and legal review. Staff can record a dispute outcome with evidence; they cannot silently overwrite a creator's accepted terms.

## 5. Rights, safety, and India adaptations

Rights are a first-class record: licensor/licensee, accepted agreement, asset hash, allowed uses and derivative edits, paid-ad vs organic rights, handles/partnership-ad authorization if applicable, geography, channels, duration/timezone, exclusivity category and duration, sublicensing, music/third-party clearances, disclosure obligations, renewal cost, termination effect, and proof of agreement. A creator's social login is neither an IP license nor permission to run ads using their identity. External platform permissions and legal rights must both hold.

Programs distinguish content delivery for brand use from publishing on the creator's own channel. A publishing commitment defines account, platform, post format, approved caption/disclosure, publication window, minimum live duration, proof and permitted metrics access. Creator publishing never transfers account credentials to the brand. Any partnership-ad authorization is a separate granted permission. If a platform removes a post or a creator must remove unlawful material, preserve permitted evidence and route the contract-specific outcome to review rather than automatically treating every takedown as creator fraud.

When rights expire, deny new download grants and launches, stop issuing short-lived asset grants, alert owners, and queue supported external stop actions if previously authorized. Track external enforcement outcome and escalate failures; do not promise the platform can remove already downloaded copies or force-delete ads it cannot control. Content disputes preserve restricted evidence; public removal and destruction of evidence are different actions.

Support regional-language text and review, human translations for material contractual wording, INR minor-unit arithmetic, GST/TDS configuration and certificates subject to qualified review, lawful consent-based communication, and delivery/collection/return information for COD. Claims/disclosures require brand-supplied evidence and creator acknowledgement, with escalation for regulated products. Legal and advertising requirements are governed by the compliance document; do not hard-code guessed tax rates or treat a generated disclaimer as approval.

No authenticity score is a guarantee. Use explainable observations such as verified profile connection, content delivery history and suspicious duplicate events; avoid collecting sensitive inferred traits. Optional Python ranking/fraud analysis supplies advisory signals with provenance and human review. A low score alone never withholds earned payment or suspends an account.

## 6. Design and usability requirements

- Each screen shows the active brand/client and the user's current role. Money values show currency, gross/net definition, as-of time, and whether estimated, owed, eligible, processing, or paid.
- Creator mobile web is a first-class surface: resilient uploads, low-bandwidth previews, drafts, clear deadlines, visible upload progress, and resumable failures. Do not silently retry a financial action as a new operation.
- Use accessible keyboard interaction, semantic form labels, focus/error summaries, contrast, screen-reader status updates, captions/transcripts where needed, and reduced motion. Target WCAG 2.2 AA with a manual accessibility release check; this is a target, not certification.
- Render user content as untrusted text/sanitized limited markup. Links and attachments show origin and scanning status. Spreadsheet exports neutralize formula injection. Financial exports require scoped authorization and expire.
- Explain a hold with a safe reason category, amount, expected next review, and appeal channel. Fraud-sensitive details remain restricted, but no opaque indefinite hold is the default.
- Support staff see a case view; high-risk access requires a reason and audit. A support login cannot become the customer session or submit a payout as that customer.

## 7. Business validation and phased launch gates

| Phase | Delivered behavior | Required evidence before widening |
| --- | --- | --- |
| 0: operating-model decisions (no concierge validation phase; owner decision 2026-11-11) | Decide launch cohort, contracting entity, fund flow, identity provider and hosting; resolve launch policies B01–B05 | Signed operating-model decision; no unsupported automation promises |
| 1: first production release | Login/team isolation, private invites, versioned fixed-fee briefs, submissions/reviews, rights library, messages, obligations/direct-payment reconciliation, simple service invoices, support/privacy | Tenant-isolation tests pass; backup restore drill; audit coverage; no unresolved critical security findings; dispute and payment runbooks exercised; clear owners/on-call |
| 2: self-service operations | Broader discovery, provider-managed payments only after approval, automated reconciliation, subscriptions, read-only Meta/Shopify integrations and useful reports | Provider approval and sandbox/limited-live certification; unknown payout/refund/duplicate tests; complete financial reconciliation; scopes/app review; fraud/abuse quotas; support capacity |
| 3: performance and enterprise | Contractual performance bonuses, sophisticated returns/COD handling, enterprise IAM, optional explicit ad writes and regional-language UI | Replayed attribution test corpus agrees with hand-calculated obligations; bounded adjustment policy; caps and reserves validated; least-privilege scopes; SSO lifecycle tests; ad budget kill switch |

Time and budget are not estimated here because team size, vendor contracts and demand are unknown. A feature flag alone is insufficient: backend permissions, state guards, event schemas and UI disclosure must all enforce phase gates. Production money rails remain disabled until their launch checks are signed by accountable engineering, finance and operations owners.

Launch success dashboard: activated brands, first accepted brief, invitation acceptance, time to first accepted asset, revision count, cancellation/dispute rate, creator time-to-payment, repeat spend, gross margin after support/provider costs, and creator retention. Keep GMV, provider funds moved, creator earnings, platform revenue, and ad spend separate. Set numeric business targets after the initial production baseline; invented market-size precision cannot validate viability.

## 8. End-to-end acceptance scenarios

1. A creator accepts a published brief; simultaneous acceptance at the last capacity slot admits exactly one assignment. Terms edited afterward do not change the accepted fee or rights.
2. Brand reviewer approves asset version 3; version 4 remains unapproved. Approval records an obligation per agreement; payment still needs funding, payee readiness, fresh finance authorization and required independent approval. Download/ad use separately checks license activation.
3. Creator in brand A's program cannot read brand B's briefs, messages or negotiated rates by changing an ID; agency removal revokes access to the specific client. Creator can still access their own valid financial statements.
4. A sample is lost and deadline is amended; both parties see the accepted amendment and the old terms remain available. Cancellation follows the agreed kill-fee rule.
5. A creator changes bank details while a payment is pending; the payment stays bound to its approved beneficiary version, and the change triggers re-verification/cooldown and notification, never silent rerouting.
6. Brand subscription becomes overdue. New briefs can be restricted according to disclosed grace rules; existing owed fees, dispute channels, records and legally required exports remain accessible.
7. A rights term expires while an external connection is revoked. New platform downloads/launches stop; an unresolved external-ad stop task alerts operations and the brand, and no successful enforcement is falsely reported.
8. Account deletion removes discovery and ordinary operational PII after verification. Required financial/legal evidence is minimized and retained under policy; outstanding obligations and legal holds are routed to an owner.
9. Two finance users request payment for the same obligation and the provider times out. One reserved intent exists, status is unknown, and neither retry nor another user creates a second disbursement.
10. A COD order is created, delivered, partially refunded and reconciled late. Only policy-qualified collected net sales become eligible commissions; the creator sees adjustments and evidence, not unexplained rewritten history.

## 9. Adversarial decision record: D19

| Challenge | Resolution and tradeoff | Verification / unresolved gate |
| --- | --- | --- |
| Building every feature produces an expensive marketplace before demand exists | Full destination architecture, fixed-fee launch scope, gated roadmap; fewer initial automations | Accepted risk: the product is built before willingness-to-pay evidence (owner decision 2026-11-11). Paying customers and repeated briefs are required before expanding beyond P0; demand remains unproven |
| Fixed fee becomes debt even when brand funds disappear | Funding before commissioning where possible; contractual obligation remains distinct from eligibility and available funds; transparent collection/escalation | Unfunded earned-fee test; legal agreement on who owes whom |
| Approval conflates IP transfer, payout, and advertisement authority | Separate asset, license, obligation, beneficiary and ad permission states | Scenario 2 and rights-expiry tests |
| Discovery and agency convenience can expose creator private data across tenants | Explicit visibility/grants and client-specific memberships | Cross-tenant search/export/message test matrix |
| AI/fraud automation can deny creators earned compensation unfairly | Advisory signals, evidence, human decision, bounded holds and appeal | Audit every hold and score-assisted decision; monitor appeal outcomes |
| India localization is reduced to currency and phone numbers | Regional-language content, COD/returns, rights/disclosure process, provider and tax configuration | Local creator/brand usability sessions and qualified compliance review before launch |

Decision owner: product lead with engineering, security and finance sign-off. D19 is accepted as a proposed staged scope; legal/provider dependencies remain launch blockers, not resolved facts.
