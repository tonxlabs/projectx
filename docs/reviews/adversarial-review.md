# Adversarial design review record

Date: 2026-11-11. Scope: documentation and proposed architecture, including the later India/Europe commercial and regional extension. This is a record of agent design critiques, not a penetration test, provider approval or evidence of deployed controls.

## Review method and participants

The primary author proposed the architecture and reconciled the specifications. Initial parallel agents `identity_security`, `finance_product` and `platform_ops` developed their domains and challenged boundaries in the other designs. After an interruption, independent agents `final_security_review`, `final_finance_review` and `final_platform_review` inspected the saved files and found additional issues. The latter agents also reviewed the India/Europe extension and API diagrams. The primary author independently reviewed their proposals and numerical examples.

Each consequential choice has a [decision ID](../decisions/README.md). Domain authors' own objections are retained, but are distinguished from cross-review. “Addressed” means the text now specifies a response; it does not mean the control exists. Findings that depend on a provider, legal conclusion, performance result or deployed isolation remain release gates.

## Initial architecture review

| Decisions | Critic | Failure case | Design response and residual evidence |
|---|---|---|---|
| D01–D03 | Platform, identity, finance | Types and module interfaces do not prevent runtime input attacks, secret leaks or privileged SQL | Strict DTO/runtime validation, public-only Vercel rendering, explicit DB grants, non-owner RLS and isolated finance/media executables; implementation tests pending |
| D04–D07 | Identity, platform, primary author | Email linking, stale provider sessions, sibling CSRF, pooled tenant context and overbroad staff access | Issuer/subject identities, provider conformance, exact Origin/CSRF, per-request current permissions, transaction-local context, scoped staff plane; provider capability unproven |
| D08–D10 | Platform, identity, finance | Cached visibility survives revocation; limiter failure exposes spend; duplicate queues repeat effects | No public-profile CDN cache at launch, live authz, class-specific failure policy, outbox/inbox and durable business keys; load/fault tests pending |
| D11–D14 | Finance, primary author, platform | Gateway mistaken for custody approval; balanced ledger mistaken for cash; modelled metrics paid twice; timeout mistaken for failure | Separate operating models, obligations/settled funds, contractual attribution, immutable intent/attempt and reconciliation; underwriting and conformance gated |
| D15–D16 | Platform, finance, primary author | Outdated Vercel limits justify unnecessary AWS; Multi-AZ mistaken for DR; restore replays paid transfers | Current Go/Daemons support acknowledged, platform bake-off, explicit recovery targets and finance fence; actual cost and restore evidence pending |
| D17–D18 | Identity, primary author and independent security | Regional database mistaken for residency; broad retention and scanner-only assurance | Processor inventory, scoped lifecycle, ASVS mapping and deployed independent assessment gate; legal schedule and actual tests pending |
| D19–D20 | Finance, platform, primary author | MVP scope defers owed money or security; compromised CI signs malicious builds | Pilot preserves obligations/rights/disputes, isolated build/deploy roles and provenance policy; delivery controls still to implement |
| D21–D23 | All three domain reviewers | Reused upload URL changes approved bytes; signed cursor preserves revoked grant; Python output leaks data or becomes authority | Immutable versions, job capabilities, current page authz, validated advisory outputs; hostile-file and exfiltration tests pending |

## Independent final-round findings and disposition

| Finding | Reviewer | Correction made | Required proof |
|---|---|---|---|
| Funding checks incorrectly preceded recognition of existing debt | Finance | [02](../02-system-architecture.md) now records obligation before disbursement funding; direct-payment memorandum separate | Earned/unfunded journey and statements |
| Payout uniqueness did not describe installments and safe final-failure retries | Finance | [04](../04-data-api-media.md)/[05](../05-money-attribution.md) use stable allocation intent plus immutable guarded attempts | Cross-actor concurrency, partial allocation, UNKNOWN and terminal-failure fixtures |
| Commission reversal invented refund liability for an unfunded brand | Independent finance | [05](../05-money-attribution.md) separates funded refund credit from unfunded receivable reversal and preserves UNKNOWN reservation | Partial-funded correction and reversal-during-UNKNOWN tests |
| Creator session could carry weaker lifetime into finance | Independent security | [03](../03-identity-access.md) recomputes policy and requires genuine fresh privileged authentication; rotation is not authentication | SEC-16 |
| Generic SSO evidence could satisfy another brand | Independent security | [03](../03-identity-access.md) binds exact enterprise connection/organization and policy version | SEC-17 and connection-change regression |
| Media worker had nominal job scope but potentially broad task credentials | Identity, independent security/platform | [03](../03-identity-access.md)/[04](../04-data-api-media.md) define broker capabilities and base-role denial | SEC-18 and effective IAM negative calls |
| Decoder output could change after validation | Independent security/platform | [04](../04-data-api-media.md)/[08](../08-security-privacy.md)/[12](../12-api-design-diagrams.md) pin staging output and promote to immutable decoder-inaccessible destination | Output overwrite after validation cannot change approved delivery |
| Grant could outlive rights | Identity | [04](../04-data-api-media.md)/[08](../08-security-privacy.md) bound expiry by earliest access/right deadline; product wording limits immediate revocation to new grants | Rights expiry and issued-capability tests |
| 30-day PITR conflicted with 35-day backup privacy limit | Independent security/platform | [07](../07-deployment-operations.md)/[08](../08-security-privacy.md) distinguish 30-day PITR from maximum 35-day snapshots, no copy age reset | Inventory and expiry evidence across copies |
| Delete current object only; restore resurrects erased access | Independent security/platform | [08](../08-security-privacy.md) enumerates versions/multiparts/holds and requires independent recovery receipt before durable completion; restore fenced when uncertain | SEC-19 with missing recovery record and scoped hold |
| Product phases conflicted with decision/build order | Independent finance | D19 and [09](../09-verification-rollout.md) align fixed-fee operations before performance/ad expansion | Feature gate review |

## India and Europe extension

| Decisions | Independent challenge | Adopted response |
|---|---|---|
| D24 regional cells | Platform: duplicate minimum HA costs, global metadata/SSO, webhook routing, cross-cell ledger and unsafe India failover | Conditional cells with one authority each; exact-cell sessions, connection-bound webhooks, no automatic replication/failover; cost/operator gates |
| D25 regional privacy | Primary/platform: a rights coordinator becomes a global identity/data index; regional database hides support/IdP transfers | Cell-issued verified references and status-only coordinator, direct cell export authorization, processor/access-country inventory and transfer approval |
| D26 revenue model | Primary/platform: subscription + service + percentage triple charges; low-ticket percentage cannot fund support | One clear pilot offer, optional bounded service, sourcing fee alternative experiment, explicit low-ticket and regional cost stress cases |
| D27 country rollout | Primary/platform/security: Ireland may lack density; Europe is not one language/law; direct payment does not remove cross-border obligations | Evidence-based country choice, local creator cohorts, no universal corridor, separate direct/managed payment and country/privacy gates |

Independent finance/platform reviews checked the commercial arithmetic. Proposed fees, costs, CAC and renewal thresholds remain hypotheses. Official links support public vendor/legal facts, not our ability to achieve margins or compliance. The European design and API diagrams received separate security/platform reviews; production regional tests remain outstanding.

## Verification status and change control

Completed for these artifacts: cross-domain design review, correction of the findings above, documented source attribution, numerical example review and final local Markdown/link consistency checks. Not completed: executable OpenAPI generation, browser/API tests, IAM simulation, benchmark, provider sandbox/underwriting, legal opinion, penetration test or live deployment.

Before implementing a new decision or materially changing one, record proposal, alternatives, independent critic, attack/failure scenario, response, residual risk, owner and release proof. A failed vendor test reopens the choice; it does not justify silently weakening the contract. The [verification plan](../09-verification-rollout.md) and [regional launch gates](../11-europe-data-security.md) define the next evidence to collect.

## Subsequent production-plan review

The user requested additional review, scalable eventing, product agents and small production tasks. Three further rounds found and corrected authorization-bootstrap, closed financial-command, manual-payment-evidence and release-dependency gaps. See the [production-plan review record](../../tasks/reviews/production-plan-review.md), [implementation backlog](../../tasks/README.md) and D28–D33. These later records extend rather than replace this original design review.
