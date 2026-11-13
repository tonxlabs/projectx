# Design-to-delivery coverage

This matrix supports human review; it does not prove that all possible defects are covered. Each row maps a product or control boundary to concrete task families and verification. The canonical task descriptions and acceptance evidence remain in their linked track.

| Requirement / boundary | Implementation task IDs | Acceptance/release evidence |
|---|---|---|
| TS/Go structure, runtime schemas, contract precision | FND-001/002/005/006/011/013/014, WEB-001 | Contract conformance, CI and resource-bound fixtures |
| SQL ownership, tenant policies, safe authorization bootstrap | FND-003/004, IAM-006/011 | Real-role negative tests, REL-002 |
| Login, sessions, revocation, CSRF and recovery | IAM-001 through IAM-005, IAM-008/012, WEB-002 | Browser/provider conformance and REL-002 |
| Invitations, scoped staff, staff commands, owner transfer | IAM-007 through IAM-012, IAM-016 | Expired case, compromised sole-owner and role-race cases |
| Enterprise SSO/SCIM, agency and automation keys | IAM-013/014/015, PRD-018, OPS-005 | Exact connection, deprovisioning and two-client isolation; feature-specific REL-012 |
| Brand/creator onboarding and discovery | PRD-001/002/003/019, WEB-003, REG-003 | Private DTO and publication-withdrawal tests |
| Briefs, agreements, assignments and revisions | PRD-004/005/006, WEB-004 | Frozen accepted terms, capacity/version concurrency |
| Upload, hostile media, immutable approval and rights | PRD-007 through PRD-013, OPS-010, WEB-005 | SEC-09/10/18, REL-003 and rights-expiry tests |
| Samples, messages, publishing and disputes | PRD-014 through PRD-017, WEB-006, OPS-013 | Address scope, attachments, takedown and abuse journeys |
| Fixed fees, verified direct payments, platform invoice collection | FIN-001 through FIN-004, FIN-019, WEB-008, OPS-004 | Reported vs verified evidence, partial settlement; REL-004 |
| Provider payments, beneficiaries, dual control, UNKNOWN, refunds | FIN-005 through FIN-012, OPS-014 | Provider-specific conformance, concurrency/finality and REL-011 |
| Subscriptions, current entitlements and truthful pricing | FIN-013, OPS-015, WEB-010 | Verified renewal/dunning; preserve existing obligations |
| Commerce/ad metrics, attribution and optional ad writes | FIN-014/017/018/015/016 | Provenance, deterministic COD/refund corpus, caps and rights |
| Audit, idempotency, outbox, queues and replay | FND-007/008/012, PLT-006 through PLT-008, PLT-014; PLT-009 at P1 | Crash-boundary and lost-queue reconstruction tests |
| Rate limits, fair quotas, caches, cost and scale | FND-011, PLT-010 through PLT-013, REL-006 | Noisy-neighbor/Redis-loss, measured p95/p99/cost |
| SNS/EventBridge/workflow adoption decisions | PLT-015/016, D28 | Comparative failure/privacy/cost proof; may explicitly defer |
| Infra states, workload IAM, frontend delivery and supply chain | PLT-001 through PLT-005, PLT-017/018/020, FND-006, WEB-009 | Cross-role/cell denials, signed artifact/config and real ingress verification |
| Operational dashboards and next-action inbox | OPS-001 through OPS-007, OPS-013/014/015, PLT-019 | Authorized current actions, metric definitions/freshness, routed alerts |
| Brief-to-payment evidence navigation | OPS-008/009 | Per-node/edge/count policy and erasure suppression; projection cannot authorize command |
| Notification preferences, reminders and UX reliability | OPS-011/012/016, WEB-001 through WEB-009 | Permission/consent recheck, quiet hours/DST, failure and accessibility |
| Regional data policies and country activation | REG-001/002/009/010, FIN-001/005 | Per-cell, provider, corridor and transfer evidence; no implicit India failover |
| Privacy requests, suppression, holds and all-copy deletion | REG-003 through REG-008, REG-011, WEB-007 | Subject binding, scoped holds, processor receipts and REL-005 |
| Agent gateway, retrieval, cost, approval and cancellation | AGT-001 through AGT-014 | Capability/recipient/source revocation, budget/race fixtures |
| Agent quality, canary and rollback | AGT-015/016, REL-012 | Versioned adversarial + quality results; P2a/P2b separately gated |
| Independent security and operational readiness | REL-001 through REL-012 | Versioned evidence, remediation/retest, restore/incident/load and canary |

Account exit, necessary notices after blocking, dispute authority/appeal, amendments and license clocks require the B01–B05 decisions in the [requirements brainstorm](../docs/16-requirements-brainstorm.md). FIN-001 records the accountable cohort choices; affected existing tasks must use those approved policies rather than infer them. The brainstorm adds no automatic feature commitment.

Read the [track index](README.md) to locate each ID; [task-index.json](task-index.json) includes the exact file and line. Features may be deferred only through a scope decision that preserves existing contracts and baseline security, not by marking required tests complete without execution.
| Time-triggered work and launch tenant caps (D41) | PLT-021, PLT-010; PLT-011 deferred | Concurrent-drain, catch-up and admission-race tests, REL-006 |
| Transactional email | OPS-017, OPS-012 | Duplicate-delivery and revoked-recipient tests |
| Edge protection, failover and backup copy | PLT-022, PLT-023 | False-positive log, timed failover, copy inventory |
| P1 ledger and cell locator | FIN-020, REG-012 | Backfill reconciliation; two-cell routing fixtures |
