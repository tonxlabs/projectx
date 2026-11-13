# Production implementation backlog

Status: **all tasks not started**. Prepared and reviewed 2026-11-11. This folder turns [the design](../docs/README.md) into bounded implementation work and evidence gates; it does not represent a running product or tested security controls.

There are **159 task cards** in ten tracks: 110 P0, 21 P1 and 28 P2. Each card names scope, prerequisites, owner role, size, acceptance and evidence. The [machine index](task-index.json) is derived from the Markdown cards. Use [coverage](coverage.md) to find a feature and [release gates](release-gates.md) to establish what must be proven before enabling it. [Review rounds](reviews/production-plan-review.md) record actual adversarial findings and corrections.

## Tracks

| Track | Scope |
|---|---|
| [00 — Foundation](00-foundation.md) | Toolchain, OpenAPI, SQL roles, RLS transaction wrapper, audit, outbox, telemetry and command invariants |
| [01 — Identity and access](01-identity-access.md) | IdP proof, sessions, CSRF, invitations, privileged operations, staff, SSO and SCIM |
| [02 — Product and media](02-product-media.md) | Profiles, briefs, agreements, uploads, isolated processing, rights, samples, messages and disputes |
| [03 — Money and integrations](03-money-integrations.md) | Direct-payment evidence, append-only financial events, external invoices, billing, provider payments, reconciliation and attribution |
| [04 — Region and privacy](04-region-privacy.md) | Country/processor policy, cell boundaries, purpose controls, requests, deletion, holds and recovery suppression |
| [05 — Security and release](05-security-release.md) | ASVS mapping, attack suites, restore/load/browser tests, independent assessment and rollout evidence |
| [06 — Platform and performance](06-platform-events-performance.md) | IaC states, networking, queues, scheduler, tenant caps, limits, hosting, observability and deployment |
| [07 — Optional agents](07-agents-safety.md) | Tool capabilities, authorized retrieval, cost limits, approvals, cancellation, evaluations and canary |
| [08 — Operations experience](08-operations-experience.md) | Role dashboards, actionable inbox, evidence explanations, notifications, support and finance controls |
| [09 — Frontend delivery](09-frontend-delivery.md) | TypeScript primitives and onboarding, briefs, review, privacy, payment evidence and CSP/data boundaries |

The owner decided on 2026-11-11 to build the application directly, without the concierge validation experiment that the [business viability analysis](../docs/18-business-viability-go-no-go.md) originally recommended. That document now records the accepted risk and the post-launch review criteria. The P0 gate below applies when admitting customers to the software product.

## Milestones and order

- **P0 — First production release (fixed-fee launch):** secure content operations, direct brand-to-creator payments verified under the approved evidence policy, simple platform invoices, privacy/support and production operations. Complete all applicable P0 cards and the release evidence for the selected cell. Core security, limits, fairness and recovery are included here.
- **P1 — Selected self-service capabilities:** subscriptions, approved provider money movement, read-only integrations and/or the separately approved European cell. These are separate activations, not one all-or-nothing milestone. India payment automation does not require an EU cell.
- **P2 — Optional expansion:** enterprise SSO/SCIM, agency delegation, performance compensation, ad writes, cross-region collaboration, agents and optional infrastructure experiments. A contract requiring SSO promotes that feature's evidence before that customer is onboarded; the label does not permit deferring a promised control.

Suggested working waves follow the actual dependency graph:

1. Start FND-001 and FIN-001. Resolve toolchain/module boundaries and the actual launch operating model. FND-013 writes the P0 schema and API contract before any product card, and FND-014 runs a walking skeleton through CI. Product, identity and media cards up to PRD-013 are built against the local environment and a stub identity provider, so 48 P0 cards do not wait on the identity, finance, region or hosting decisions. Then FND-002/FND-003/IAM-001/REG-001 establish contracts, data ownership, IdP feasibility and market/processor policy.
2. Build testable local foundations, authentication and authorization while resolving PLT-017 hosting feasibility. Provision nonproduction resources only after the relevant policy and hosting decisions.
3. Deliver one complete private campaign journey: brief acceptance → private upload → version-specific review → rights → recorded owed amount → verified direct settlement. Frontend and operations slices depend on working domain contracts.
4. Complete privacy/recovery, abuse limits, observability, browser/load/negative tests and the independent assessment in the deployed staging environment. Repair findings through separately scoped cards; evidence cannot be waived by finishing a coordination task.
5. PLT-020 promotes reviewed artifacts/configuration to the intended production cell. Perform environment-specific smoke/permission checks, then REL-010 admits initial real-customer traffic under the release gate. Promotion alone is not approval for live customer processing.
6. Enable only the P1/P2 capability whose provider, regional, operational and security evidence passes. SNS/workflow experiments may conclude “defer”; rejection of unnecessary machinery is a valid outcome.

The [index](task-index.json) supplies a topological order. It is a dependency aid, not a calendar estimate. `S` means up to one and `M` up to two focused engineer-days **after** prerequisites exist; procurement, legal/vendor reviews, external assessment lead time and discovered remediation are additional. These estimates are intentionally provisional. Split any oversized card before implementation and preserve its acceptance tests. Do not compress verification to satisfy a size label.

## Execution and completion rules

Assign a person to the owner role before starting; no owner is implied by this plan. Use the [execution record template](execution-record-template.md) for each `task ID × cell/environment × release/capability`. Shared code may be implemented once, but region-specific IAM, provider, consent, recovery and network evidence must be repeated in each target environment. A passed India test cannot automatically close EU deployment evidence.

Each feature PR links its task and decision IDs. Define schemas, allowed transitions, authz, idempotency, audit, retention, failure behavior and telemetry alongside the change. Untrusted input fixtures must exercise denied behavior, not merely mirror implementation. Re-run affected tests when code, IaC, provider configuration, schema or privilege changes.

“Done” requires accepted evidence and an independent reviewer for affected security/money/region boundaries. A `Blocked` task records the missing external capability and accountable owner; no time-based assumption converts it into approval. Discovered defects become bounded remediation cards with severity, reproduction, owner and retest. No unresolved exploitable critical/high issue affecting data, funds or privilege passes the affected release gate. Role labels in a plan are not signatures.

Avoid modifying the derived index by hand. After task edits run:

```sh
python3 tasks/scripts/check_plan.py --self-test --write-index
```

The checker verifies required fields, unique IDs, existing dependencies, an acyclic graph, no lower phase depending on a higher phase, UTF-8/Markdown fences and local file links. Its self-tests exercise missing-dependency, cycle and phase-inversion failures. It does **not** execute product tests, validate cloud privileges, assess laws or certify production security. Mermaid diagrams and external sources require their own review; local link validation does not verify external URLs.
