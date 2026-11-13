# Product operations, dashboards and evidence navigation

Status: proposed design, 11 November 2026. Decisions **D32** (operational UX and metric semantics) and **D33** (evidence navigation). Implementation slices are in [operations experience tasks](../tasks/08-operations-experience.md). This document extends [product requirements](01-product-requirements.md), [authorization](03-identity-access.md), [money](05-money-attribution.md) and [regional boundaries](11-europe-data-security.md); it does not change their authorities or release gates.

## 1. D32: make the next safe action obvious

The default home screen answers: what needs my attention, why it is blocked, when it is due, and what evidence supports it. Charts are secondary. Each item includes current workspace/client, role, assignment/program, state, due instant with timezone, safe blocker category, responsible actor, last refresh and an authorized evidence link. A visible action is a suggestion, never a permission grant. Go rechecks current state, grant, entitlement and security requirements when executing it.

Use one shared task presentation for review requested, revision due, delivery problem, rights expiring, invoice due, disputed payment and disconnected integration. The domain owns the actual state. Task completion links to a committed domain event; checking a box cannot approve content or mark a payout successful. Deduplicate tasks by `(workspace, subject, required_action, domain_version)` and supersede old versions. Deadlines come from accepted terms; reminders cannot silently alter them. An SLA timer is an operational target and must be labelled separately from a contractual payment deadline.

If a projection is stale or incomplete, show its timestamp and uncertainty. A failed refresh must not display zero as a successful result. Do not use green status for an integration merely because its last callback was received: track last complete synchronization, known gaps and unresolved errors. Acknowledge an operator's attempted action only after its authoritative result; for accepted background work show queued/processing/unknown and a durable job link. Preserve inputs after retryable failures without automatically issuing a new financial instruction. Financial commands derive amount, recipient and authority from the validated persisted domain intent; client tiles, graph edges and cached totals never supply authoritative values.

## 2. Dashboard views and boundaries

| Surface | Primary cards and actions | Explicit exclusions |
|---|---|---|
| Brand marketer | Reviews due; assignments blocked; sample exceptions; accepted assets and rights expiry; brief capacity; operational funnel | No raw beneficiary/KYC details, no payout release from content approval, no other brands' benchmarks without an approved aggregate product |
| Brand finance | Own invoices; owed/eligible/held obligations; funding shortfall; reported/verified direct payments; reconciliation cases | No generic balance combining service revenue and creator money; no submit action without current finance permission |
| Creator | Invitations and terms; upload/revision due; shipping requests; rights/usage overview; own owed/eligible/processing/paid amounts; disputes | No other creators' rates, hidden brand budgets, private team discussions or inferred bank confirmation |
| Agency | Explicit client selector; client-scoped work queue; own assigned deadlines | No automatic cross-client data union; agency membership is not client access; client summary and export require each live grant |
| Support staff | Assigned cases, allowed redacted evidence, response deadlines, escalation | No customer impersonation, general SQL, bank changes, payout/refund approval or permanent grants |
| Finance operations | Scoped reconciliation/UNKNOWN queue; hold review; provider/funding exceptions; independently approved correction workflow | No retry-all, direct queue redrive, unlogged adjustments or self-approval |
| Security/operations | Service health, queue age, error budgets, security cases, protected pause state | Customer content or financial totals are not monitoring labels; infrastructure health alone cannot establish settlement correctness |

Show a persistent client/workspace label on every detail and confirmation surface. Workspace change cancels in-flight requests, clears private client caches and resets selections; late responses from the old context are discarded. Destructive or monetary confirmation repeats recipient, amount/currency and client. Agency cross-client convenience is a later bounded view: authorize each included client and avoid showing a count for inaccessible clients. Cross-region customer aggregation remains disabled unless separately approved under the regional design; global service health uses minimized non-customer aggregates.

Onboarding is progressive but explicit. A creator may prepare a profile while beneficiary onboarding is incomplete; the UI separates account access, eligibility to accept a particular agreement and payout readiness. Missing KYC/funding cannot erase an already owed amount. A brand setup checklist identifies required billing/contract/role steps without pretending that provider review has completed. No paid feature is advertised as available before its phase gate passes.

## 3. Metric dictionary and display contract

Every metric has `metric_id`, semantic version, owner, authorized scope, source records, time basis, numerator/denominator, excluded states, currency/book, completeness, calculation time and source watermark. Use half-open reporting intervals `[start, end)` and display selected timezone. Dashboard filters must reproduce exports. Distinguish unavailable, zero and not applicable; a zero denominator displays not applicable, never 0% success.

| Metric | Definition and source | Freshness/privacy rule |
|---|---|---|
| Review backlog | Current submitted asset versions assigned to the viewer's review mandate and awaiting a decision | Current source check at action; no counting drafts or invisible assignments |
| On-time submissions | First qualifying submission by contractual due instant divided by assignments with a submission due in the selected cohort; show numerator and denominator | Exclude contractually cancelled-before-due work; late/not-yet-submitted due work remains denominator; amendments use accepted version |
| Approval cycle time | Elapsed time from first review-ready submission to first acceptance per assignment; median/p95 only for completed observations | Show sample size and unresolved count separately; never imply open assignments are fast because excluded |
| Accepted asset count | Distinct accepted immutable asset versions in scope, with replacement/supersession status | Not number of uploads, files, formats or rights-active assets; count authorization applies |
| Usable licensed assets | Accepted versions with active applicable license and requester download/use grant for chosen channel/territory/time | Evaluate current rights before any grant; stale projection cannot authorize delivery |
| Creator amount owed | Outstanding contractual liability/control amount in the chosen book/currency, including authorized adjustments and completed settlement | Show gross obligation, withholding, net payout and already settled amounts separately; never infer from a marketing estimate |
| Eligible / available to disburse | Distinct authoritative financial concepts from the money design, with reasoned holds and reserved amounts | A dashboard snapshot is informational; transaction locks and funding checks determine execution |
| Direct payment reported / verified | Evidence-submitted amount versus amount confirmed under the approved manual reconciliation policy | A screenshot is not verified payment; show verifier/evidence status only to authorized parties |
| Payout processing / UNKNOWN | Amount and age of unresolved external attempts, counted once by allocation/attempt lineage | No paid badge until required provider/bank finality; do not combine transit with spendable funds |
| Creator payment timeliness | Eligible obligations paid by their contractual due date divided by obligations due in the cohort | Preserve overdue unpaid obligations in denominator; show disputed/blocked subsets without hiding them |
| Platform revenue | Recognized service revenue in the relevant legal-entity/currency book under approved policy | Not GMV, brand ad spend, creator compensation or funds held by a provider |
| Observed net sales | Source-qualified collected merchandise amounts minus policy-qualified refunds, from commerce facts | Separate COD estimates, collection evidence, taxes/shipping rules and incomplete periods; do not add ad-attributed sales |
| Provider-attributed ROAS | Provider-reported attributed revenue divided by provider ad spend for the exact provider/settings/window | Label model/source/window and revisions; not contractual creator earnings or causal lift |
| Operational completion | Milestone-specific counts: invited, accepted, submitted, approved, licensed, financially settled | Use explicit cohort and distinct assignment keys; do not combine incompatible stages into one unexplained progress percentage |

Initial projection target: ordinary workflow summaries calculated within 60 seconds of committed events; finance queue summaries within 30 seconds; external analytics use actual provider completion time, not a promised universal interval. These are engineering targets to load-test. Display source freshness even within target. Projection versions/checkpoints alone do not prove completeness: detect missing aggregate versions, reconcile against authoritative records and mark gaps. Core financial detail/command checks use the authoritative database regardless of dashboard lag. Never aggregate INR, EUR and GBP into a scalar total; show per-currency/book amounts unless an explicitly labelled reporting-only FX view has been separately approved.

Dashboard API queries use fixed DTOs, scoped indexed reads, keyset pagination and bounded date ranges. A summary is computed under current authorization or uses a correctly scoped projection plus fresh field/object visibility checks before response; authorizing only the drilldown is insufficient. Start with server-side summaries and refresh on focus/explicit action; pause periodic refresh for hidden tabs and back off on failures. A launch default of 60-second refresh is a UI policy, not real-time delivery. Private responses remain no-store. Future SSE needs a separate per-event authorization/revocation design; streaming is not an exception to membership checks. Metric jobs are at-least-once and idempotent; expensive historical exports use quotas and authorized asynchronous jobs. Use low-cardinality route/job/state monitoring labels, not user, creator or workspace IDs in time-series labels; restricted logs may contain required correlation IDs under retention policy.

## 4. Finance exception workspace

Each reconciliation case shows scope, amount/currency/book, mismatch classification, provider references, safe evidence, age, current hold, owner and permissible next steps. Filter UNKNOWN outcomes separately from terminal failure and bank return. UI options are domain commands: fetch provider status, attach permitted evidence, propose correction, request independent approval, or escalate. A refresh does not resubmit funds. Queue replay remains a separate protected operations procedure after diagnosis; the dashboard offers no direct broker controls.

A payout proposal displays immutable allocation, amount, beneficiary version, funding source and approval digest. A changed payload invalidates earlier approvals. Requester and approver identities must be independent under the organization's policy; same-human alternate accounts do not satisfy dual control. Step-up is bound to the action/payload. Staff cannot change the beneficiary while approving a payout. An outdated tab receives a conflict with an authorized current summary, not silent reconciliation of new instructions.

A hold records amount/scope, safe reason, evidence, reviewer and next review deadline. Explanations visible to creators avoid exposing fraud techniques or other parties' data. Releasing a hold is a new authorized audited command; it does not automatically submit a payout. Required obligations and complaint channels remain visible during subscription restrictions. Emergency payout pause stops new submission while inbox ingestion, reconciliation and creator status access continue. Partial refunds, unfunded reversals and UNKNOWN corrections follow the ledger design; an operator cannot type a dashboard balance to make a mismatch disappear.

## 5. Seamless workflow without weakening controls

**Uploads:** show upload session, validated size budget, resumable progress, retry/cancel and processing/review states separately. Refresh/reconnect resumes only a still-authorized session and exact upload identity. Re-selecting a changed local file creates a new version. Client completion is not scanner approval; UI cannot expose master content before promotion. If access expires during upload, preserve a safe explanation and support route without issuing fresh credentials. Mobile previews are bounded low-bandwidth derivatives.

**History:** render an ordered domain activity timeline with occurred/recorded times, actor category and accepted version. Human labels never replace underlying IDs/evidence. Redact staff-private investigation notes and unrelated party details. Retraction/correction adds a new event; it does not rewrite earlier acceptance. A notification receipt is not proof of contractual acceptance.

**Notifications:** in-app is the durable discovery surface; email is a delivery aid. Store event, audience, category, locale, digest preference, quiet hours/timezone and delivery state separately. Group low-urgency reminders by workspace/assignment and link to current authorized detail rather than including private briefs, bank details or permanent attachments. Recheck recipient membership and consent immediately before send. Cancel/suppress superseded reminders and deduplicate provider attempts. Security/recovery alerts follow their separately disclosed policy; quiet hours never change deadlines or suppress necessary in-app state. Transactional and marketing preferences are separate. Do not send emails or messages as part of documentation work.

**Billing and quotas:** display current plan, effective dates, invoice state, usage period and remaining resource allowances with clear definitions. A checkout redirect shows pending until verified. Upgrade/downgrade confirmations explain effects on new work and existing commitments. No automatic paid overage; service overages need a priced change order. New-work restrictions must preserve statements, disputes, required exports and existing payment obligations. Quota checks in the backend remain authoritative even if the UI counter is stale.

**Support and accessibility:** cases use limited, time-bound grants and redacted evidence views. Escalation creates a new privileged review request, not permission inheritance. Every critical journey supports keyboard use, programmatic labels, focus recovery, understandable validation, screen-reader status and reduced motion. Never encode holds/failure by color alone. UI strings and ICU-style plural/date/number formatting are localizable; money uses exact decimal strings plus currency and local formatting. Legal/financial labels require reviewed translations. Display both local due time and explicit timezone; do not parse ambiguous date text from a translated screen.

## 6. D33: an auditable evidence graph

Offer a coherent answer to “why can we use this asset?” and “why is this creator owed this amount?” through links among existing immutable facts:

```mermaid
flowchart LR
  T[Accepted brief and terms version] --> A[Assignment and milestone]
  A --> V[Exact submitted asset version]
  V --> R[Review decision]
  T --> L[License conditions]
  R --> L
  A --> O[Contractual obligation]
  R --> O
  O --> P[Allocation and approved intent]
  P --> S[Verified settlement evidence]
  L --> U[Authorized usage or ad record]
```

These edges express provenance, not automatic triggers: review may satisfy a contract milestone, while rights activation and payment eligibility retain their independent conditions. This is a relational projection over existing IDs and events, not a new graph database or financial authority. Each obligation has one owning cell; regional summaries cannot generate duplicate obligations. Cross-cell evidence traversal is disabled until separately designed and approved.

Expose an authorized explanation card with accepted terms version, exact asset/review, applicable rights and compensation calculation. The renderer traverses only allowlisted relation types; maximum initial depth 3, page size 25 and bounded query budget. Authorize every node, edge, count, status and export against current grants. Staff require both the role and an active case grant covering each traversed resource; no graph expansion into another case. Do not show a redacted node's existence, degree or label when the relationship itself is unauthorized; return the same safe unavailable behavior as direct lookup. Expand lazily using signed scope-bound cursors with current authorization each page. Test timing/size leakage and avoid returning inaccessible totals before filtering. Graph identifiers and metadata are minimized, with deletion/hold rules inherited from source records; immutable financial provenance is not permission to retain all linked PII forever. Scheduled graph exports reauthorize at production and download, obey the owning cell, and expire under export policy.

The useful differentiation is connected evidence plus actionable exceptions: an expired license, wrong asset version or unresolved payout has an explainable next step. No patentability, competitor absence or guaranteed performance is claimed. Advisory agents may summarize permitted evidence and suggest a next action with source links and uncertainty. They cannot create rights, change beneficiary, approve holds, post journals or release money. Retrieved text is untrusted input; model output must be schema-validated and escaped, and every suggested command returns to the ordinary authorized UI/API path. Graph export and AI context use the requester's permitted subset with expiry/deletion propagation.

## 7. Adversarial review and release evidence

Platform critique: a convenient graph can leak relationship existence or overload the primary; watermark freshness can conceal missing events; a UI replay button can bypass safe recovery. Resolution: bounded authorized traversal, version-gap reconciliation, current command authority and no broker controls. Security critique: summary counts, cross-case edges, delayed exports and retained graph identifiers can bypass detail-page controls or erasure. Resolution: current view-scoped summaries, every-edge case authorization, export reauthorization and inherited source retention. Parent critique: cached graph values must never determine payment amount/recipient; only persisted approved domain intents supply those values. These critiques and amendments belong in the global review ledger; no diagram or review constitutes runtime proof.

Before release, demonstrate multi-role tenant switching, projection lag/gaps, revoked graph edges/counts, stale approval conflicts, UNKNOWN payout handling, quota races, quiet-hour/timezone boundaries, authorized export redaction, resumable upload revocation and accessible end-to-end flows. Product owns terminology and workflow clarity; finance owns metric/accounting definitions; security owns access evidence; platform owns query budgets and freshness. D32/D33 reopen when adding a metric definition, global dashboard, cross-cell relation, new staff action or model-executed command.
