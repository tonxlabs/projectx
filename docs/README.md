# Creator marketing platform: product and architecture design

Reviewed 11 November 2026. Target: brands and creators in India and selected European countries. This folder contains the proposed end-to-end product, business model, implementation architecture and release requirements. It does not contain a deployed application, executable infrastructure or completed security certification.

Start with the [viability analysis and build decision](18-business-viability-go-no-go.md), then the [business model](10-business-model-india-europe.md), [product requirements](01-product-requirements.md) and [architecture](02-system-architecture.md). Then read the domain specifications before implementation.

## Recommended direction

Sell recurring creator-content operations to brands: agreed briefs and compensation, content review, usable rights, payment visibility and reporting. Build and launch the software product directly (owner decision 2026-11-11; no prior concierge or validation pilot) with fixed-fee engagements and simple service invoices, then brand subscriptions and optional scoped managed services; creators join free. INR/EUR prices and margins are explicit experiments in the commercial document. Validate one European-country cohort rather than treating Europe as one market.

Use strict TypeScript/React/Next.js on Vercel and Go for authoritative APIs and workers. Prefer a modular codebase with separate runtime privileges, PostgreSQL, private media storage, transactional outbox/queues and managed identity. Python is optional later for isolated advisory analysis. Vercel plus AWS is a conditional deployment preference; the hosting bake-off must compare current Vercel Go/worker capabilities and simpler managed alternatives on security, cost and operational capacity.

Keep one authoritative regional cell per workspace/program/obligation. India and EU deployment, payment corridors, processor contracts and cross-region collaboration have explicit gates. Separate creator earnings from platform revenue, application authorization from billing entitlements, and public marketing pages from private customer data.

## Document map

| Document | Contents |
|---|---|
| [01 — Product requirements](01-product-requirements.md) | Personas, feature inventory, workflows, states, rights, mobile/accessibility, India adaptations and release phases |
| [02 — System architecture](02-system-architecture.md) | Stack tradeoffs, trust boundaries, modules, process isolation, repository layout and end-to-end flows |
| [03 — Identity and access](03-identity-access.md) | Authentication, sessions, MFA/recovery, SSO/SCIM, invitations, RBAC/relationships, RLS, IAM and staff access |
| [04 — Data, API and media](04-data-api-media.md) | Entity model, constraints, contracts, errors, idempotency, event envelope, upload/version/rights lifecycle |
| [05 — Money and attribution](05-money-attribution.md) | Billing, entitlements, obligations, ledger examples, payouts/refunds, reconciliation, taxes, COD/returns and integrations |
| [06 — Performance and reliability](06-performance-reliability.md) | Caching, rate limits, cost quotas, async retries, fairness, database budgets and proposed SLOs |
| [07 — Deployment and operations](07-deployment-operations.md) | Vercel/AWS alternatives, environments, networking, IaC/CI, supply chain, recovery, monitoring and cost worksheet |
| [08 — Security and privacy](08-security-privacy.md) | Threat model, API/browser/files/SSRF, encryption, data lifecycle, India legal gates, abuse and incident response |
| [09 — Verification and rollout](09-verification-rollout.md) | Build sequence, security attack matrix, financial correctness, load/browser tests and release gates |
| [10 — India/Europe business model](10-business-model-india-europe.md) | Buyer focus, competitor evidence, price hypotheses, unit economics, adverse cases, acquisition and regional launch criteria |
| [11 — European data/security design](11-europe-data-security.md) | Regional cells, EU/EEA vs UK/Swiss scope, roles/transfers, consent, rights, support/backup boundaries and legal gates |
| [12 — API diagrams](12-api-design-diagrams.md) | API planes, login, request authorization, command/outbox, payout/webhook ambiguity and media promotion diagrams |
| [13 — Events, workflows and scaling](13-events-workflows-scaling.md) | SNS/SQS/EventBridge choices, workflow engines, IaC boundaries, fairness, measured scale and cost |
| [14 — Product agent runtime](14-agent-runtime-design.md) | Useful assistants, scoped tools, regional processing, budgets, exact approvals, evaluation and rollback |
| [15 — Product and operational dashboards](15-product-operations-dashboards.md) | Actionable role views, metric definitions, support/finance exceptions, notifications and evidence navigation |
| [16 — Requirements brainstorm](16-requirements-brainstorm.md) | Remaining account-exit, blocking, dispute, amendment and license policies; recommendations separated from approved terms |
| [17 — Name shortlist](17-name-shortlist.md) | Briefello and alternatives, public collision evidence and unresolved naming checks |
| [18 — Business viability and go/no-go](18-business-viability-go-no-go.md) | Direct-build decision and accepted risk, revenue scenarios, operating economics and post-launch continue/stop criteria |
| [19 — Onboarding and activation](19-onboarding-activation.md) | Brand/creator/agency/staff setup journeys, recoverable states, eligibility and first-value milestones |
| [Decision register](decisions/README.md) | D01–D41: choices, alternatives, adversarial critiques and required proof |
| [Adversarial review record](reviews/adversarial-review.md) | Actual parallel reviews, findings, design changes and residual verification work |
| [Production tasks](../tasks/README.md) | 159 bounded cards in ten tracks, dependency graph, evidence templates and capability gates |
| [Repeated production-plan reviews](../tasks/reviews/production-plan-review.md) | Three further review rounds covering design choices, task decomposition and integrated launch ordering |

## How to use the specification

“Must” and “required” define intended implementation/release contracts. “Proposed,” prices, quotas, SLOs and capacity numbers are planning assumptions until measured or approved. Vendor facts have nearby primary-source links and review dates; check them again when selecting a plan or shipping an integration. Public Trybe evidence informs the product category, not claims about its private implementation.

The topic owner document is normative: 03 for session/auth semantics, 05 for money, 06 for limits, 07 for deployment/recovery, 08 for base privacy/security and 11 for regional extensions. API diagrams summarize these contracts. Resolve contradictions through a reviewed decision revision rather than weakening a control in code. Product phases and engineering stages describe different levels of delivery detail; every stage remains subject to its feature's provider/security gates.

## Open decisions and evidence owners

| Gate | Proposed owner | Evidence needed |
|---|---|---|
| Initial Indian and European cohorts | Founder/product | Paid design partners, creator availability, repeat use and measured service cost |
| Contracting entities and payment corridors | Finance/legal | Approved fund flow, provider underwriting, taxes/invoices/FX and dispute responsibility, including direct-payment arrangements |
| IdP selection | Backend/security | Actual session revocation/freshness, enterprise connection binding, recovery, SCIM, residency, export and total cost tests |
| Hosting/regions | Platform/security | Bake-off, allowed processing/recovery locations, per-workload isolation, restore evidence, quoted per-cell cost and operator capacity |
| Privacy and legal scope | Privacy/legal | Country-specific applicability, roles, notices, processor/transfer register, consent, retention, incident and rights deadlines |
| Application correctness | Engineering/finance | Real-role tenant tests, money concurrency/reconciliation, media attack corpus, browser boundaries and schema conformance |
| Public launch | Engineering/security/operations | Independent deployed assessment, remediated critical/high findings, recovery/incident drills and named on-call owners |

Design review is complete enough to start the gated implementation work. Runtime tests, provider acceptance, legal conclusions, purchased infrastructure and security certification are not implied. All new material choices must retain an independent adversarial reviewer, a recorded response and release evidence under the decision process.
