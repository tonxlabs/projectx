# Repeated design and production-task reviews

Date: 2026-11-11. Scope: the second design pass requested by the user, new eventing/agent/operations designs and the implementation backlog. This follows the [earlier adversarial review](../../docs/reviews/adversarial-review.md). All application/cloud tasks remain not started.

## Round 1 — Challenge architecture and product additions

Parallel domain authors: `final_platform_review` (events, infrastructure and scaling), `final_security_review` (agents and security), `final_finance_review` (operations/product and financial boundaries). Each sent choices for an independent critic before finalizing. The primary author reviewed all three against existing contracts.

| Finding / challenged assumption | Reviewer | Disposition in design |
|---|---|---|
| One queue delivers every event to all consumers | Platform, security | Work distribution distinguished from fanout; required destination records, optional SNS-to-separate-SQS and delivery/processing DLQs |
| Filter or routing drift is visible in worker DLQ | Security | Synthetic required-subscriber canaries, source/version reconciliation and retained route inventory |
| Workflow engine makes uncertain external effects safe | Finance, security | Existing approved intent/attempt/finality protocol remains authoritative; engine retries cannot create new money keys |
| Separate Terraform state implies separate privilege | Security | Actual OIDC/state/KMS/PassRole/trust-policy controls and denied-call tests; restricted execution roles separate |
| Agents inherit indefinite access from a queued run | Platform, primary | Current session/freshness and source permissions at disclosure/tool/output/commit; no generic service mandate |
| Model output approved once can be reused or broadened | Platform, finance | Immutable target/digest/expiry, current execution checks, one-use intent, recipient policy and invalidation |
| Parallel calls and timeout usage can overspend | Platform, finance | Nested call reservations inside run envelope, unresolved usage retained, hard budgets and cancellation fencing |
| Graph/explanation or dashboard can authorize an action | Security, finance | Bounded relational read projection; per-node/edge/count rules and ordinary typed command authorization |
| Global dashboards and model retrieval can preserve erased records | Security | Cell-scoped projections, source lineage/suppression and no raw cross-cell lake or global case search |

D28–D33 retain alternatives and evidence in the [decision register](../../docs/decisions/README.md). SNS, EventBridge, workflow engines, dedicated search/analytics stores and agents are conditional choices; complexity alone is not a product differentiator.

## Round 2 — Re-review core trust boundaries and task granularity

| Finding | Correction | Verification task |
|---|---|---|
| RLS conceptual flow read membership before authorized context existed | Narrow session-hash repository; verified actor context; actor-owned membership/program lookup; then authorized workspace context | FND-004, IAM-006, REL-002 |
| A low-level function could accept arbitrary balanced journal lines | Closed event-specific financial commands derive accounts/amounts from validated domain intent; private posting function and no general API finance grants | FIN-002 and real-role SQL tests |
| Last-owner invariant could prevent suspending a compromised sole owner | Security suspension takes precedence; freeze discretionary work and use audited recovery; debt remains recorded | IAM-012 |
| Screenshot/manual claim could be treated as settlement | Explicit reported/review/verified-partial/verified-settled/disputed states; approved verifier and original-payment-reference dedupe | FIN-003, WEB-008 |
| Issuing an invoice was confused with collecting the platform fee | Independent own-invoice collection evidence and partial/outstanding states | FIN-019 |
| Several two-day cards bundled unrelated implementation | Split SSO/SCIM, commerce/ad adapters, order normalization/earnings calculation and privacy state/storage cleanup | IAM-013/015, FIN-014/017/018/015, REG-006/011 |
| Limiter/fairness and replay safety were left until expansion | Moved launch protections into P0 and wired actual upload/load/restore dependencies | PLT-010 through PLT-014, PRD-007, REL-005/006 |
| Infrastructure/alerts/frontend work was only implicit | Added explicit hosting, Vercel delivery, alarms, promotion and ten frontend delivery slices | PLT-017 through PLT-020, WEB track |
| One assessment task implied all discovered remediation fits two days | Coordination/triage estimate only; separately sized remediation and retests keep activation closed | REL-009 |

The primary author resolved placeholder dependencies and checked domain prerequisites against the card text. No expected provider approval, legal conclusion, benchmark or security assessment is marked complete by this review.

## Round 3 — Integrated launch ordering and independent capabilities

Security, platform and finance reviewers separately inspected the final cards and release gates after round-2 corrections.

- **Security:** production promotion precedes real-customer admission; agent UI does not add authority; bootstrap, closed financial commands and sole-owner suspension are consistent. Corrected REL-009 wording so the activation gate stays **closed** until remediation/retest is complete.
- **Platform:** actual production permission/header/configuration checks are required after staging evidence; India automation does not require EU rollout. REG-009 now covers activation-evidence coordination only; the repeated EU-cell implementation and testing have separate effort and records.
- **Finance:** read-only commerce and advertising incorrectly depended on payment-provider procurement through FIN-006. FIN-014/017 now depend on shared durable-ingress foundations and their own provider verification, preserving independent capability rollout. Reviewers confirmed the patch.

The three reviewers reported no remaining blocking design/task-ordering issue within this reviewed scope after these corrections. This is a scoped design conclusion, not a claim of zero defects or production readiness.

## Mechanical plan verification

Run [the checker](../scripts/check_plan.py) with:

```sh
python3 tasks/scripts/check_plan.py --self-test --write-index
```

The recorded backlog has 150 unique cards: 105 P0, 17 P1 and 28 P2, all not started. Required fields, concrete dependency IDs, phase ordering and an acyclic task graph pass. Checker self-tests detect a missing dependency, a cycle and a lower phase incorrectly requiring a higher one. Local file links and Markdown fences are checked across docs/tasks. The derived [index](../task-index.json) includes source locations and a dependency order grouped by phase.

Not verified by these checks: executable OpenAPI, rendered Mermaid diagrams, actual IAM/network behavior, browser controls, provider finality, legal applicability, performance/cost targets, model quality, penetration testing or live deployment. Those require task evidence in the intended environment.

## Maintaining review quality

Changes to task scope, dependencies, security authority, money state, regional transfers, agent tools or public product promises reopen the affected review. Keep small fixes in their owning card; create bounded discovered-work cards for larger findings. Preserve source versions and assumptions with evidence. Do not add speculative features to P0 merely to make the backlog appear comprehensive.

The subsequent [requirements brainstorm](../../docs/16-requirements-brainstorm.md) separates policy clarifications and experiments from this implementation baseline. A recommendation there is not a silently accepted contract or new launch feature; resolve its relevant owner decision before executing the affected existing card.

## Additional user-requested discovery and onboarding reviews

The linked brainstorming skill informed document16's option comparison; no external skill installer or CLI was run. Independent security/platform review kept five unresolved operating policies explicit and prevented optional ratings/synthetic-identity features from becoming hidden P0 requirements. The translation clarification preserves ordinary authorized brief translation while deferring synthetic voice/likeness transformations. FIN-001 now requires accountable cohort decisions for B01–B05; it does not silently adopt the recommendations.

Document17's public-name screening received primary-author and security review. Briefello is a conditional creative recommendation; failed website fetches and absent search hits are not domain or trademark clearance, and the project was not renamed.

Document18's commercial scenarios received primary-author and independent platform arithmetic review. Delivery labour, founder opportunity cost, infrastructure, acquisition cost, creator principal, earned revenue and cash remain distinct. The eight-week review cannot label an immature 60-day repeat cohort successful or churned. Manual concierge validation and the software P0 gate are explicitly separate.

Document19 consolidates previously distributed onboarding controls. Independent finance/platform review confirmed cell/session boundaries, precise verification labels, direct-payment setup without premature provider KYC, exact accepted terms, reported versus verified payment, and committed first-value metrics. Its two journey diagrams add no new feature commitment. These additions preserve the 150-card backlog and do not claim that any customer journey has been executed.
