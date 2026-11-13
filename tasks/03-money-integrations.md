# Money correctness and provider integrations

Status: implementation backlog; all cards start not started. Design: [money](../docs/05-money-attribution.md), [commercial](../docs/10-business-model-india-europe.md), D11–D14/D26/D27. Sizes estimate focused engineering effort after dependencies; external procurement and review lead time are additional. Split a card further if implementation exceeds two engineering days. P0 is the first production release baseline; P1 is gated self-service/payment expansion; P2 is optional enterprise/performance/agent scale.

## FIN-001 — Approve the launch operating-model matrix

- Status: Not started
- Gate: P0
- Owner: Finance/backend
- Size: M
- Depends on: none

**Scope:** Document who owes/pays whom, direct-payment evidence, service invoice seller, allowed countries/entities/currencies and qualified tax/legal review. Record accountable cohort decisions for B01–B05 in the [policy brainstorm](../docs/16-requirements-brainstorm.md); its recommended options are not automatically approved terms. Put three questions to a qualified adviser and record the answers: whether the platform is an e-commerce operator for tax deduction and GST although it never touches the money, and how brand-deducted tax on creator fees is treated; whether EU DAC7 platform reporting applies; whether P1 prefunding held at a provider is permitted.

**Acceptance:** No wallet/escrow/cross-border assumption; provider/contract unknowns named and affected rails disabled; every launch cohort has accountable disposition. The launch fund-flow decision can be signed on its own; each B01–B05 disposition blocks only the cards that consume it. Click-acceptance, the D38 kill-fee rule and D36 verification rule have a counsel disposition.

**Evidence:** Reviewed fund-flow diagram and signed capability/legal issue matrix.

## FIN-002 — Implement exact money and append-only financial events

- Status: Not started
- Gate: P0
- Owner: Finance/backend
- Size: M
- Depends on: FND-003,FND-012,FIN-001

**Scope:** Integer-string money type; append-only `financial_event` and `obligation` tables with unique business keys; closed commands such as `record_fixed_fee_earning` that derive amounts from the immutable agreement. No books, journals or posting function at P0 (D40; see FIN-020).

**Acceptance:** API cannot insert a financial event except through a closed command; no runtime role can update or delete an event or change an obligation amount; wrong source state, overflow/mixed currency and repeated event denied.

**Evidence:** Property tests, SQL privilege proof and accounting review.

## FIN-003 — Record fixed-fee obligations and verified direct settlements

- Status: Not started
- Gate: P0
- Owner: Finance/backend
- Size: M
- Depends on: FIN-002,FND-013,PRD-005,PRD-011,PLT-021

**Scope:** `payment_report`, `payment_report_allocation` and `verification_decision` as in document 05 section 3a: creator acknowledgement verifies, staff verification is the fallback (D36), scheduled escalation of unanswered reports, payer-asserted deductions and the returned-payment event.

**Acceptance:** Screenshot/client claim cannot settle alone; original payment reference dedupes across evidence uploads; earned unfunded amount remains owed; direct payment never creates platform cash. One bank reference covering three obligations is one report with three allocations and cannot be reported twice; allocations cannot exceed the report amount or the unpaid obligation under concurrency; ₹90 paid plus ₹10 deducted settles a ₹100 obligation; a verified report cannot be edited; a returned payment makes the obligation owed again; overpayment settles nothing.

**Evidence:** Hand-calculated accrual, partial/disputed evidence and reversal fixtures.

## FIN-004 — Record externally issued service invoices and credit notes

- Status: Not started
- Gate: P0
- Owner: Finance/backend
- Size: M
- Depends on: FIN-001,FIN-002,PRD-002

**Scope:** Store the `external_invoice` record for invoices issued from the accountant's invoicing system: external number, amounts, issue date, document copy and hash, linked credit notes. The application generates no legal invoice number at P0.

**Acceptance:** Client price/tax override rejected; replay does not duplicate invoice; deletion/export respects restricted financial retention.

**Evidence:** Invoice and correction fixtures reviewed by finance.

## FIN-005 — Conform the approved provider adapter

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-001,FND-010

**Scope:** Sandbox operation-by-operation capability tests for collection/transfer/refund/finality/idempotency/lookup and allowed corridors.

**Acceptance:** Unsupported operation stays disabled; timeout plus key retention/finality tested for each write; marketing payment claim never substitutes underwriting.

**Evidence:** Provider contract/approval and redacted sandbox evidence.

## FIN-006 — Receive signed provider events durably

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-005,FND-008,FND-011

**Scope:** Raw body bounded signature verification, configured connection/cell mapping and durable inbox acknowledgment.

**Acceptance:** Wrong merchant/cell/signature rejected; DB outage returns retryable failure; duplicate/out-of-order receipts cannot double post.

**Evidence:** Signed fixtures, acknowledgement crash and tenant-binding tests.

## FIN-007 — Implement settled funding lots and reservations

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-002,FIN-006,FIN-020,PLT-009

**Scope:** Separate receivable, unsettled/settled provider funds, liabilities, reserves and approved allocation tranches.

**Acceptance:** Only settled allocatable funds permit reservation; partial/concurrent allocations do not exceed obligation/source; currencies/entities never pool implicitly.

**Evidence:** Concurrent allocation and partial funding property tests.

## FIN-008 — Version verified beneficiaries

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-005,IAM-008,FIN-007

**Scope:** Provider-hosted beneficiary references with immutable versions, notifications, cooling policy and approval invalidation.

**Acceptance:** Changed beneficiary cannot retarget existing intent; raw KYC not copied to profile; verification failure blocks new routing.

**Evidence:** Beneficiary swap and stale approval fixtures.

## FIN-009 — Approve payout intents with dual control

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-007,FIN-008,IAM-011

**Scope:** Immutable allocation/digest approval, distinct approver identities, service mandate and persisted outbox intent.

**Acceptance:** Self approval denied; duplicate actors produce one intent/allocation; changed payload/hold invalidates execution authority.

**Evidence:** Cross-actor race and dual-control tests.

## FIN-010 — Execute and reconcile ambiguous payout attempts

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-009,FIN-006

**Scope:** Finance-only worker with persisted attempt key, bounded provider call and UNKNOWN lookup/reconciliation protocol.

**Acceptance:** Accept-then-timeout retains reservation and original key; only authoritative failure allows new approved attempt; bank return is distinct event.

**Evidence:** Crash at each provider boundary and terminal-finality fixtures.

## FIN-011 — Implement refunds and funded/unfunded corrections

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-010

**Scope:** Own refund intent/reservation plus original-funding lineage for commission corrections; no blind transit reversal.

**Acceptance:** Unfunded correction reduces receivable; funded correction creates proper refund liability; UNKNOWN keeps reservation; partial case balances.

**Evidence:** Hand-calculated funded/partial/unfunded and refund-UNKNOWN suite.

## FIN-012 — Reconcile provider and bank evidence

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-006,FIN-010,FIN-011

**Scope:** Scheduled reconciliation per entity/currency/account with discrepancy classification and immutable disposition.

**Acceptance:** Missing webhook recovered once; timing difference remains open; balancing revenue cannot hide unexplained delta; affected money can be fenced.

**Evidence:** Daily close sample with all three evidence legs and deliberate mismatch.

## FIN-013 — Implement subscriptions and durable entitlements

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-006,FIN-004,IAM-006

**Scope:** Server-derived checkout, verified invoice events, plan version/grace/cancel transitions and current DB entitlement.

**Acceptance:** Browser success cannot activate plan; stale cache cannot grant quota; past due preserves owed payments/statements/disputes/export.

**Evidence:** Duplicate renewals, dunning and cancellation fixture matrix.

## FIN-014 — Connect one read-only commerce provider

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: IAM-008, FND-008, FND-011, PLT-008

**Scope:** One approved commerce OAuth adapter with encrypted tokens, approved order fields, minimal scopes and disconnect. If webhooks are used, implement this provider's raw-body signature, connection ownership and durable acknowledgement on the shared inbox foundation; payment-provider procurement is not a prerequisite.

**Acceptance:** Cross-brand callback denied; tokens revoked on disconnect; buyer PII excluded unless approved purpose; connection alone does not grant tracking consent.

**Evidence:** OAuth/scopes review and disconnect/replay tests.

## FIN-015 — Compute deterministic contractual performance obligations

- Status: Not started
- Gate: P2
- Owner: Finance/backend
- Size: M
- Depends on: FIN-018,FIN-003

**Scope:** Freeze compensation/attribution policy and calculate incremental earning provenance with atomic program/creator caps.

**Acceptance:** Replaying identical facts yields identical amounts; concurrent cap cannot exceed agreement; no sum of commerce and modelled ad sales.

**Evidence:** Hand-calculated policy corpus and cap-concurrency test.

## FIN-016 — Gate explicit advertising writes

- Status: Not started
- Gate: P2
- Owner: Finance/backend
- Size: M
- Depends on: FIN-017,PRD-012,IAM-008,IAM-011

**Scope:** Persist exact licensed asset and budget proposal, independent approved command, spend/rights checks and supported provider stop handling.

**Acceptance:** No model-triggered autonomous spending; retry cannot duplicate ad; expired right stops new launch and exposes stop failure without promising recall.

**Evidence:** Provider sandbox, spending cap and rights-expiry exercise.

## FIN-017 — Connect one read-only advertising provider

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: IAM-008, FND-008, FND-011, PLT-008

**Scope:** Approved ad insights adapter and external asset/campaign mapping with typed metric provenance. Verify this provider's ownership/scopes and any signed callbacks against shared durable ingress; payment-provider procurement is not a prerequisite.

**Acceptance:** No write scope; modelled ad conversions stay separate from commerce/payable events; account ownership and reconnect verified.

**Evidence:** Scope/token and metric-source fixtures.

## FIN-018 — Normalize commerce revisions and return state

- Status: Not started
- Gate: P2
- Owner: Finance/backend
- Size: M
- Depends on: FIN-014

**Scope:** Order/line/refund revision facts, duplicate business keys, COD/RTO normalization and canonical stale-event safeguards.

**Acceptance:** Duplicate/full snapshots do not double count; delayed paid event cannot restore refunded line; missing facts explicitly unknown.

**Evidence:** Normalized fact golden corpus including partial refunds and COD.

## FIN-019 — Verify launch service-invoice collection evidence

- Status: Not started
- Gate: P0
- Owner: Finance/backend
- Size: M
- Depends on: FIN-004

**Scope:** Independent bank/direct-payment evidence for platform fees with outstanding/partial/verified-paid states, reference dedupe and audited correction.

**Acceptance:** Invoice issuance or browser claim cannot mark paid; duplicate evidence cannot increase collection; unresolved mismatch stays open.

**Evidence:** Own-fee collection and partial payment fixtures.

## FIN-020 — Build double-entry books and the private posting function

- Status: Not started
- Gate: P1
- Owner: Finance/backend
- Size: M
- Depends on: FIN-001,FIN-002,FIN-003

**Scope:** Books, accounts, journals and journal lines with the private posting function behind closed commands, as designed in document 05 section 2; backfill journals from the P0 financial-event log.

**Acceptance:** Arbitrary balanced-line submission denied to API; runtime cannot edit posted lines; overflow, mixed currency and repeated event denied; backfilled balances equal the balances derived from P0 events for every obligation.

**Evidence:** Property tests, SQL privilege proof, backfill reconciliation and accounting review.
