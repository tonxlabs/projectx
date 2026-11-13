# Billing, obligations, payouts, attribution, and integrations

Status: proposed design, not implemented. Reviewed 2026-11-11. Decisions: **D11** operating model, **D12** ledger, **D13** attribution, **D14** integrations. These controls are requirements for implementation and vendor validation, not claims of regulatory approval. See [Product requirements](01-product-requirements.md) for lifecycle and launch gates.

**Phase map.** P0 is: section 1 launch operating mode, the P0 paragraphs of section 2, section 3a (direct-payment evidence) and the invoice record in section 4. Everything about books, journals, funding lots, payouts, refunds, provider webhooks, reconciliation and subscriptions is P1. Sections 5 and 6 are P1 and P2. Where a paragraph covers both, P0 behaviour is stated explicitly.

## 1. D11: choose the legal and commercial model before the payment rail

At launch the platform sells software/workflow services and supports fixed-fee brand–creator engagements. The brand is the disclosed party owing the creator unless an approved agreement explicitly establishes a different model. Platform subscription/service invoices are separate from creator compensation. Ad spend is paid by the brand to its ad platform and is never platform revenue or creator funding.

**Launch operating mode:** brands pay creators directly using their own approved banking/payment arrangements. The application records contractual obligations, payment evidence, acknowledgements and reconciliation exceptions. It does not collect pooled creator funds or promise settlement based on an uploaded screenshot. A manual payment is `reported` until the approved evidence/reconciliation policy confirms it. Creators can dispute a reported payment. The platform receives only its own disclosed service charges through its own merchant arrangement.

**Automated operating mode, gated:** a regulated payment/provider arrangement handles approved collection, linked accounts, beneficiary verification, allocation, transfer, refund and settlement. Razorpay is a candidate, not a selected or approved vendor. Route advertises linked-account split payments and transfers, but that capability does not establish that this business, contracts, settlement delays, tax treatment, or every requested workflow are eligible. Obtain written underwriting/product confirmation and validate supported countries, beneficiary types, fund flow, fees, dispute responsibilities and reversals. [Razorpay Route](https://razorpay.com/route/).

Do not label an internal balance a wallet or escrow. Do not build platform-held pooled funds, arbitrary customer-to-customer transfers, lending or cross-border payouts into the first release. Provider-controlled funds, platform merchant collections and brand bank balances are different legal/economic things. A finance/legal owner must sign a fund-flow diagram that identifies who contracts, invoices, owns/controls each balance, bears refunds/chargebacks and owes creators before enabling automated collection or disbursement.

Three separate values appear in the UI and API:

1. **Owed:** the enforceable obligation created by accepted contractual conditions. Lack of funding does not erase it.
2. **Eligible:** owed amount whose due date, verification, rights/milestone conditions and dispute rules permit payment. Content approval alone does not imply this state.
3. **Available to disburse:** eligible amount backed by attributable, provider-confirmed settled funds after reservations, fees and applicable holds. Captured-but-unsettled funds and receivables are excluded.

Funding policy before commissioning reduces risk but cannot eliminate chargebacks after work begins. Show a brand's funding shortfall, stop new commitments, preserve existing obligations, and route collection/dispute handling to an owner. Never finance one brand's creator payouts with another brand's allocations. Any platform-funded guarantee must be a separately approved commercial risk policy with its own capital, accounts and agreement; it is not a hidden fallback.

## 2. D12: operational ledger and accounting boundary

Expose closed business-event financial commands, never a general API accepting arbitrary balanced lines. Derive accounts, amounts, currency and obligation lineage from persisted validated domain intent; each command enforces its permitted source transition and unique business event. Keep the low-level posting function private to these constrained commands with narrow grants and fixed trusted search_path. Browser API roles cannot reserve/submit/settle payouts; finance credentials also receive only necessary event commands. A balanced fabricated posting remains forbidden, even from a compromised API process.

**P0 scope (D40):** the exact-money type, the append-only `financial_event` table with its unique business key, the `obligation` table and the direct-payment evidence tables of section 3a. Runtime roles have no update or delete grant on any of them. Books, accounts, journals, the posting function, funding lots and payout records below are the P1 design and are built by FIN-020 before any provider money moves; P1 backfills journals from the P0 event log.

PostgreSQL is the source of truth for immutable financial events, journals and reservations. Redis, dashboard aggregates, payment-provider UI, message delivery and AI predictions are not money authorities. Use a double-entry operational subledger, exportable for accounting, with a documented mapping to the actual legal entities' statutory books approved by an accountant. The illustrative provider-control accounts below describe operational allocation; they do not assert that the platform legally owns the provider's funds.

Each book identifies legal/operating model, owner, currency and chart version. Do not combine direct-payment memorandum records and provider-controlled cash records in the same balance. A brand's directly paid transaction must never increase the platform/provider cash account. Separate subscription/own-revenue bookkeeping from marketplace allocation even if the same provider offers both.

### Schema and invariants

| Record | Required fields and constraints |
| --- | --- |
| `financial_event` | ID, tenant/brand, obligation or invoice, immutable business key, source type/ID/revision, occurred/recorded timestamps, policy/contract version, evidence hash, actor/workload, correction relationship |
| `ledger_account` | Book, currency, tenant/beneficiary dimensions, account category, normal side, allowed postings, status; immutable identity |
| `journal` / `journal_line` | Event ID unique within book, positive integer minor-unit debits/credits, at least two lines, exactly balanced per book/currency; append-only; reversal references original |
| `obligation` | Contract/terms version, creditor/debtor, milestone, gross amount, tax treatment/version, due date, currency, eligibility reasons; no cascading delete of financial evidence |
| `funding_lot` / `allocation` | Provider account and transaction, confirmed settlement source, brand and program, amount reserved/consumed/released, risk hold; no cross-brand allocation |
| `payout_intent` / `payout_attempt` | Stable obligation allocation/tranche ID, beneficiary version, amount/currency, request hash, intent state and approval evidence; each external attempt has its own immutable provider key and references |
| `webhook_inbox` / `outbox` | Provider connection/delivery ID unique, authenticated raw-payload evidence reference, receipt time, processing state; stable event IDs and retry metadata |
| `reconciliation_case` | Scope/period/currency, mismatch type, provider references, evidence, owner, severity, hold impact, decision and correcting journal |

Use `int64` minor units in Go and PostgreSQL `bigint` with checked overflow; serialize amounts as decimal strings with currency in JSON so TypeScript cannot silently lose integer precision. Calculate rates using integer/rational or decimal arithmetic, never binary floats. Store rounding mode, line/order aggregation rule and residual treatment in the accepted policy. INR examples use paise; other currencies require their own minor-unit exponent. Currency conversion, if introduced, uses explicit FX rate/time/source and balanced entries in separate currency books with clearing accounts; never add unlike currencies.

All journal rows for an event commit atomically with the domain transition and outbox event. Enforce balance at the database transaction boundary through a controlled posting function and deferred validation; row-level checks alone cannot enforce a multirow sum. Grant application roles only required functions/reads; no routine `UPDATE`/`DELETE` on journal lines. Validate book/account/tenant relationships in SQL, including composite foreign keys where useful. Hash evidence and export immutable audit copies for tamper detection; a hash chain alone cannot stop a privileged database administrator. Privileged repair uses audited break-glass access, never ordinary application credentials.

Balances can be transactionally maintained projections for locking/performance, but must be reproducible from journals and checked on reconciliation. A balance cache failure must not permit spending. Every business event has a unique posting key, so at-least-once delivery and different users requesting the same payout cannot create a second journal. API actor-level idempotency is an additional layer, not this invariant.

### Illustrative chart of accounts

| Account | Category | Meaning in conditional provider-managed operational book |
| --- | --- | --- |
| 101 Provider settlement clearing | Asset/control | Confirmed collection awaiting settlement; unavailable for payout |
| 102 Settled provider-control balance | Asset/control | Verified operational funds at approved provider, segregated by brand/source lot |
| 103 Brand receivable | Asset | Unfunded amount due; explicitly unavailable for payout |
| 104 Creator recoverable | Asset | Only an enforceable recovery claim; never assumed collectible cash |
| 201 Brand unallocated funds | Liability/control | Amount attributable to brand awaiting earned allocation or refund |
| 202 Creator payable | Liability | Earned amount owed to creator |
| 203 Payout in transit | Liability/control | Amount reserved against a submitted/pending/unknown disbursement |
| 204 Brand refund payable | Liability | Approved amount refundable to brand |
| 205 Tax withholding payable | Liability | Applicable validated deduction to remit to authority |
| 401 Earned service revenue | Revenue | Platform service charge after its recognition condition is met |
| 501 Provider fee expense | Expense | Provider fee borne by platform under the selected contract |
| 502 Loss expense | Expense | Platform-borne loss/write-off under approved policy |

This chart is not a tax determination. A provider's gross/net settlement, fees, invoices and legal treatment may require additional receivable, tax or clearing accounts. Do not change journal meaning to make dashboard totals match.

### Balanced posting examples

Assumptions for this example only: approved provider-managed agency model; ₹110.00 brand funding, ₹100.00 creator fee, ₹10.00 platform fee; provider charges platform ₹1.00; no tax in the example. Each row below is a complete balanced journal in INR paise.

| Event | Debit | Credit | Consequence |
| --- | --- | --- | --- |
| Confirmed capture | 101 clearing 11,000 | 201 brand funds 11,000 | Capture is not settled cash or earned revenue |
| Confirmed net settlement and fee | 102 settled balance 10,900; 501 fee expense 100 | 101 clearing 11,000 | Only 10,900 is operationally settled |
| Contract milestone/service recognition | 201 brand funds 11,000 | 202 creator payable 10,000; 401 service revenue 1,000 | Creator amount is liability; gross funding is not revenue |
| Reserve approved creator payout | 202 creator payable 10,000 | 203 payout transit 10,000 | Preserve claim while preventing a second payout |
| Authoritative payout success | 203 payout transit 10,000 | 102 settled balance 10,000 | Cash/control balance falls only once; net platform margin is 900 |
| Alternative: authoritative terminal payout failure before success | 203 payout transit 10,000 | 202 creator payable 10,000 | Release reservation; settled cash never fell; not used after the success row |

Other cases:

| Case | Debit | Credit | Guard |
| --- | --- | --- | --- |
| Earned but unfunded creator fee | 103 brand receivable 10,000 | 202 creator payable 10,000 | Obligation exists; receivable cannot fund it; do not also post the funded-allocation journal for the same obligation |
| Later funding of that receivable, excluding separate fees | 101 clearing 10,000 | 103 brand receivable 10,000 | Settlement later moves 101 to 102; do not accrue creator fee again |
| Refund of unused, settled brand allocation | 201 brand funds 2,000 | 204 refund payable 2,000 | Then reserve/submit refund and, on confirmed completion, debit 204 and credit 102; amount must be available |
| Contract-valid funded commission reversal before payment | 202 creator payable 2,000 | 204 refund payable 2,000 | Reverse only funded source allocations; refund still requires available settled funds |
| Contract-valid unfunded commission reversal before payment | 202 creator payable 2,000 | 103 brand receivable 2,000 | Reverse the original unfunded accrual; never invent a refund payable to a brand that did not pay |
| Valid recoverable commission after payment | 104 creator recoverable 2,000 | 204 refund payable 2,000 | Only if contract and applicable rules permit recovery; refund still needs its own funding |
| Platform bears that post-payment loss | 502 loss expense 2,000 | 204 refund payable 2,000 | Alternative to recovery, not an additional credit for the same event |
| Verified return of previously successful payout | 102 settled balance 10,000 | 202 creator payable 10,000 | Link original payout and bank-return event; do not rerun failure-release journal |
| Valid withholding before reserving net payment | 202 creator payable 1,000 | 205 withholding payable 1,000 | Creator gross obligation already recorded; net payout 9,000; remit withholding separately with evidence |

For partially funded reversals, trace each portion to its original funding/accrual lineage and credit the appropriate receivable or refund liability without double counting. A contract-valid correction cannot debit more eligible payable than policy permits; earned fixed fees are not casually reversible. If a payout is in transit or UNKNOWN, preserve its reservation until authoritative resolution and record the disputed correction separately pending that result. Do not reverse transit or release cash based on an assumed failure.

For the direct-payment launch mode there is no journal at P0. An earning is one `financial_event` plus one `obligation` row; a verified settlement is one `financial_event` plus allocation rows (section 3a). The amount still owed on an obligation is its amount minus the sum of its verified allocations and verified deductions, and the database enforces that this never goes below zero. At P1 these events map to a distinct memorandum book, kept apart from provider-controlled cash. A directly paid transaction never increases a platform or provider cash account. Platform service invoices are separate records (section 4). Never post the provider-managed capture/settlement examples for direct payments.

**Recording the obligation.** Acceptance of a deliverable calls the closed command `record_fixed_fee_earning(deliverable_id)` synchronously, in the same transaction as the acceptance, the license activation and the audit record. It reads the fee from the immutable agreement version, never from the request. It is a `SECURITY DEFINER` function executable only by the API role; FND-003 grants it. Brand cancellation calls the same command with kind `kill_fee`. There is no outbox hop between acceptance and the obligation: either both exist or neither does.

### Atomic allocation and available funds

For each intended disbursement, compute the minimum of (a) eligible unpaid obligation and (b) settled funds specifically allocatable to it, after other active reservations, refundable/unallocated commitments, fee provisions and risk holds. Funds already allocated to the obligation must not be subtracted twice; identify source lots and allocations explicitly rather than relying on a global balance formula. A ₹100 obligation backed only by a ₹100 receivable has ₹0 available to pay.

Lock obligation, beneficiary version and funding-allocation rows in deterministic order; apply unique business keys and either serializable transactions with bounded retry or documented row-lock invariants. In one transaction validate current authorization/approvals, reserve funding, post the reservation, update intent and enqueue outbox. Concurrent requests from different actors or jobs must admit one intent for an explicit obligation allocation/tranche; installments have separately bounded allocations whose sum cannot exceed the obligation. Aggregate program/creator caps use the same atomic discipline. A provider outage leaves local reservations intact until final evidence resolves them.

## 3. Payout, refund and reconciliation state machines

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> AwaitingApproval
  AwaitingApproval --> Ready: independent approvals and eligibility
  Ready --> Reserved: atomic funding reservation
  Reserved --> Submitting: durable intent and stable key
  Submitting --> Processing: provider accepts
  Submitting --> Unknown: timeout or ambiguous response
  Unknown --> Processing: lookup resolves acceptance
  Unknown --> Succeeded: authoritative completion
  Unknown --> Failed: authoritative terminal rejection
  Processing --> Succeeded
  Processing --> Failed
  Failed --> AwaitingApproval: proven final failure and new controlled attempt
  Succeeded --> Returned: verified subsequent bank/provider return
  Draft --> Cancelled
  AwaitingApproval --> Cancelled
  Reserved --> Cancelled: proven never submitted
```

`Unknown` is a real operational state. An HTTP timeout, worker crash after provider call, ambiguous 5xx, or missing webhook is not proof of failure. Keep the reserve, reconcile by provider ID/idempotency key, and reuse the same request and supported provider key only under that provider's documented retry contract. Do not create a new intent/key merely to clear a stuck screen. If the provider cannot establish finality, quarantine the operation for manual provider investigation. The UI and on-call queue show uncertainty explicitly.

An intent is the stable business instruction for one obligation allocation. Its external attempts are separately immutable records. At most one attempt can be unresolved, and no new attempt is allowed after a confirmed success for that allocation. Only an authoritative terminal failure that guarantees no disbursement can release the reserve and permit a newly approved attempt with a new provider key; that attempt re-reserves funds and retains the same intent/obligation lineage. Never reuse a failed provider operation's key for a changed request. Bank return after success is a distinct verified business event that reopens an owed amount and can authorize a new allocation, not a retry of the successful operation. Providers without demonstrable terminal finality require manual investigation rather than automated retries.

For APIs without a proven durable idempotency/lookup contract, automated money movement remains disabled. Idempotency support is operation-specific, not a universal payment API feature; validate each payout, refund and transfer endpoint's retention, key syntax, replay response, key conflict and lookup behavior in the integration spike. [Razorpay's operation-specific idempotency guidance](https://razorpay.com/blog/payment-gateway-webhooks-india).

Refunds and transfers have their own intent/reservation/state machines and business keys. A successful transfer to a linked account may still precede bank settlement. Razorpay's transfer reference distinguishes transfer state and settlement state, so preserve both rather than mapping every `processed` transfer to creator `paid`. [Route transfer and settlement fields](https://razorpay.com/docs/api/payments/route/fetch-transfers-for-a-settlement/?preferred-country=IN).

Beneficiary changes create a new immutable version. Existing intents remain bound to the approved version; a change requires provider verification, step-up auth, notification to the old trusted channel, a risk-based cooling period and independent approval before newly routed payments. Finance requests and independent approvals cover amount, currency, beneficiary version, obligation and payload hash. Editing any bound field invalidates approvals. Before reservation and before provider submission, re-check suspension, current eligible state, holds, beneficiary status and still-valid approval/authority; fail closed if security state is unavailable. Pending discretionary approvals must still be valid, while an explicitly approved service mandate may settle previously agreed obligations after an employee leaves; mandate scope/revocation and fresh service authorization are recorded. Employee departure never extinguishes creator debt. Only the payout worker holds disbursement credentials. A staff support role cannot request or approve payments, and a requester cannot be its own independent approver.

Use dual control for every automated payout at first activation; future thresholds require a separate approved policy with limits and audit. Do not allow two accounts controlled by the same person to satisfy independence without the organization's identity policy. Human approvals do not replace provider checks or database constraints.

### Durable delivery and recovery

1. Apply edge/body-size limits, select a configured connection, validate raw-body signature before parsing trusted event fields, and persist authenticated receipt plus processing work durably before returning success. Header tenant IDs are not authority; resolve connection/provider resource to the registered tenant.
2. Deduplicate delivery IDs and business effects separately. A signature proves source/integrity, not novelty or authorization to act on any tenant. Reject unknown resources and quarantine inconsistent amount/currency/beneficiary values.
3. Process with at-least-once workers, bounded retries and dead-letter escalation. Transactionally write domain/ledger effects and outbox; acknowledge the queue after commit. Notification failure never reverses a journal.
4. Reordered events trigger guarded transitions or authoritative provider lookup. Never trust receipt order or the newest timestamp alone. Save original event time, receipt time and fetched snapshot evidence.
5. Reconcile independently: frequent poll for pending/unknown operations, daily transaction/settlement/bank-report reconciliation, and complete period-close reconciliation. Discover missing callbacks and disabled subscriptions. Alert on unknown age, unexplained delta and unprocessed authenticated receipts.
6. Repair by explicit reversing/adjusting events with evidence and approvals; replay is idempotent. Keep a financial event index/business key for the applicable retention period even after ordinary API response caches expire.

Razorpay documents duplicate and out-of-order delivery plus finite retries; the design therefore does not assume exactly-once webhooks or that they will eventually arrive forever. [Webhook best practices](https://razorpay.com/docs/webhooks/best-practices).

Reconcile per provider account, brand allocation, currency, gross amount, provider fee, tax, net amount, refund/reversal and settlement reference. The three comparison legs are internal ledger, provider transaction/settlement statements, and actual bank/provider balance evidence appropriate to the chosen operating model. Break categories include missing internal event, missing external event, duplicates, timing differences, amount/currency mismatch and unknown payout. Timing differences remain explicitly open; do not write balancing revenue to hide them. Daily close requires an owner, total debits/credits, opening/closing balances, outstanding reserves, unexplained difference and signed disposition. A critical mismatch blocks affected money movement, while unrelated tenants continue if isolation is proven.

## 3a. Direct-payment evidence (P0)

This is the only money feature in the first release. The platform never touches the money; it records what the brand says it paid, what the creator confirms, and what remains owed.

| Record | Fields and constraints |
|---|---|
| `payment_report` | Payer workspace, payee creator, amount and currency paid, payment date, method, `normalized_reference` (bank or UPI reference, upper-cased, separators removed), evidence file reference and hash, reporter, state, version. `UNIQUE(workspace_id, creator_id, normalized_reference)` |
| `payment_report_allocation` | Report, obligation, `amount_paid`, optional `deduction_amount`, `deduction_type` (for example tax deducted at source) and `deduction_certificate_ref`. `UNIQUE(payment_report_id, obligation_id)`. All obligations must belong to the report's payer and payee |
| `verification_decision` | Report, sequence, decision (`acknowledged`, `disputed`, `staff_verified`, `staff_rejected`), decider, reason, evidence reference; append-only |

Constraints, enforced under row locks on the report and its obligations in one transaction:

1. Sum of `amount_paid` over a report's allocations ≤ the report amount. An unallocated remainder is an overpayment and is shown as such; it settles nothing.
2. For each obligation, sum of `amount_paid + deduction_amount` over allocations of reports in state `verified` ≤ the obligation amount.
3. One bank reference is one report. A single transfer covering three obligations is one report with three allocations. The same reference cannot be reported twice by the same payer to the same payee, whatever file is uploaded.

Report states:

| From | To | Command | Who | Guard |
|---|---|---|---|---|
| none | `reported` | create report | Finance operator, Brand owner | Constraints 1 and 3 |
| `reported` | `verified` | acknowledge | Payee creator | Constraint 2; writes one `financial_event` per allocation |
| `reported` | `under_review` | dispute | Payee creator | Reason required |
| `reported` | `under_review` | escalate | Scheduler | No creator response within the policy window, default 7 days |
| `under_review` | `verified` | staff verify | Support with a case grant | Independent evidence recorded; constraint 2 |
| `under_review` | `rejected` | staff reject | Support with a case grant | Reason required |
| `reported`, `under_review` | `withdrawn` | withdraw | Reporter's workspace | None |

`verified`, `rejected` and `withdrawn` are terminal for the report. A report is never edited: a mistake is withdrawn and reported again.

**Coverage is derived, not stored.** An obligation is `unpaid`, `partly_paid` or `settled` according to constraint 2's sum. There is no `verified_partial` report state.

**Deductions.** When a brand deducts tax before paying, it reports ₹90 paid and ₹10 deducted with the type and, when available, the certificate reference. Once verified, the ₹100 obligation is `settled`, and the creator's statement shows ₹90 received and ₹10 deducted by the payer. The deduction is the payer's assertion; the platform does not compute, withhold or remit tax. Whether the platform has its own tax-collection duties is an adviser question under FIN-001.

**After verification.** A verified report is never deleted or reopened. If the payment later bounces or is returned, either party files a *return* against the report: a new `financial_event` of type `payment_returned`, verified by the same acknowledge-or-staff rule in the opposite direction, which reduces the verified sum so the obligation shows as owed again. This is the only reversal path at P0; provider refunds are P1. A later dispute creates a case and, if upheld, a return event.

Platform service invoices likewise distinguish outstanding, partially paid and verified paid using bank evidence (FIN-019).

## 4. Subscription billing, invoices, taxes and entitlements

Service subscriptions and creator liabilities share infrastructure but not accounting semantics. **P0:** the platform charges disclosed fixed service fees by simple invoice; there is no subscription and creator accounts are free. **P1 proposal:** a brand workspace subscription. Subscription and per-engagement service fees are alternatives for a given customer and do not stack ([business model](10-business-model-india-europe.md)). Prices, take rate and payment terms remain business experiments, not technical defaults. Provider charges, creator gross compensation, withholding and platform revenue appear as separate lines where applicable.

Subscription states: `trial → active → past_due → grace → restricted → cancelled`, with explicit scheduled-cancellation/effective dates and reactivation rules. Authoritative verified payment/invoice events drive these transitions; browser redirects and client-supplied provider receipts do not. Handle duplicates, renewal failures, retries, proration and credit notes through provider invoice IDs and versioned plan rules. Historical plan prices must remain reproducible. Do not silently modify a signed campaign fee when a workspace changes plan.

Persist an entitlement snapshot/version in PostgreSQL from billing state. Authorization evaluates current entitlement and resource access separately. Read current entitlements from PostgreSQL at launch; no positive authorization decision survives through a stale cache. Any future entitlement cache requires a reviewed invalidation/freshness contract; financial commands continue to require current source-of-truth checks. A successful charge does not grant workspace membership. An overdue subscription may restrict new programs/storage upgrades after disclosed grace, but must preserve payment of existing obligations, access to statements, dispute/support channels and required data export. Quotas must also be enforced on backend jobs and uploads, not merely hidden in UI.

**P0 invoices** are issued from the accountant's invoicing system, which owns the legal number series, seller entity and tax fields. The application stores an `external_invoice` record: external number, issue date, amounts, document hash, a stored copy for download and a payment status driven by FIN-019 evidence. It never generates a legal invoice number at P0. In-application invoice generation is P1 and follows the rest of this paragraph.

Invoices contain supplier/customer identity, applicable tax identifiers, legal invoice/credit-note numbering, supply/location information, currency, line descriptions, period, gross/net/tax/deduction breakdown, and original invoice links for corrections according to the approved jurisdiction policy. Store money and tax-rule version used, calculation inputs, issue/settlement timestamps and immutable PDF/hash. A credit note corrects an invoice; do not mutate an already issued financial document invisibly.

Tax configuration is owned by finance and qualified local advisers: seller/provider role, GST applicability, withholding obligations/rates, thresholds, documents/certificates, creator status and effective dates. No universal GST or TDS percentage is hard-coded in this design. Tax updates use effective-dated rules with simulation and independent approval; past entries change only through explicit corrections. Store the minimum tax identifiers necessary, encrypt them, mask routine displays and restrict exports. Legal retention takes precedence over ordinary profile deletion only for records and periods approved in the retention policy.

## 5. D13: measurement is separate from contractual attribution

Three read models must remain distinct:

- **Marketing analytics:** provider-reported spend, impressions, clicks and attributed conversions, with source, dimensions, timezone, reporting/attribution settings, request version and freshness. These may be incomplete or revised.
- **Observed commerce:** store order/payment/fulfilment/refund/return facts, including collection evidence for COD. Order placement alone is not collected revenue.
- **Contractual settlement:** deterministically calculated compensation under accepted terms, evidence and finalization/correction policy. Only this creates performance obligations.

Do not sum Meta-attributed sales and Shopify orders as distinct revenue. Do not assign every ad account conversion to an individual creator or divide total sales among creators without an agreed measurement basis. Cross-device, view-through and untracked purchases can remain unattributed. A dashboard should say `unknown/unattributed` instead of inventing matching evidence. Meta's official SDK exposes attribution-window and report-time parameters; record the actual request settings rather than relying on changing provider defaults. [Meta-owned Business SDK](https://github.com/meta/facebook-python-business-sdk/blob/main/facebook_business/adobjects/ad.py). The Meta documentation endpoint was rate-limited during this review; supported fields/scopes/windows and application approval remain an explicit integration spike, not verified implementation assumptions.

### Versioned payable policy

Fixed-fee launch compensation follows accepted deliverable/milestone rules only. Later performance agreements must snapshot all of the following before enrolment:

| Policy field | Required choice |
| --- | --- |
| Basis | One defined primary basis, e.g. validated net collected order-line sales; ad metrics may support a separately specified bonus, never accidental double payment |
| Attribution | Eligible touch/source, click/code precedence, lookback window, tie-breaker, consent restrictions, self-referral and fraudulent-event handling |
| Revenue definition | Eligible SKUs, taxes, shipping, discounts, cancelled lines, partial returns/refunds, chargebacks and COD collection treatment |
| Compensation | Fixed fee plus explicitly additive or exclusive bonus; rate, currency, rounding, creator/program/period cap, budget source |
| Timing | Business timezone, earning period, payment due date, return-window hold, finalization cutoff, allowable late correction/reopen process |
| Risk and disputes | Hold reasons/review deadline, evidence access, appeal, recovery/netting rules and who bears irrecoverable loss |
| Version | Terms/policy hash and accepted timestamp; changes apply prospectively with required consent |

Proposed first performance basis: deterministic, consent-compatible order-line attribution through signed platform link IDs or approved promo-code mapping, with a disclosed last-eligible-touch rule and frozen window. The exact duration is a contract choice to validate, not a guessed industry standard. Links use opaque random identifiers bound server-side to brand/program/creator; no arbitrary redirect destination, no PII in query strings, no trusting a client-supplied creator ID at conversion. Promo codes need ownership history, eligibility dates and conflict rules; a reused shared code is not reliable creator identity. Do not implement browser fingerprinting as a workaround for missing consent or attribution.

Store immutable raw source evidence under retention policy, normalized commerce event revisions, attribution assignments with provenance, and a compensation calculation record. Deduplicate on connection + source order/line + source revision/business event, in addition to webhook delivery ID. Integrate cumulative provider snapshots by computing new cumulative eligible entitlement minus previously recognized cumulative entitlement; never accrue the whole order on every update. Use source revision/canonical fetch safeguards so a stale event cannot restore an already refunded line.

Caps need a deterministic allocation rule. Proposed rule: reserve cap in committed event-processing order with a persisted sequence; delayed events are considered at processing time, not silently reordered by backdated occurrence. Reserve conservatively for pending qualified orders, release when cancelled/expired, finalize when eligible, and disclose this policy. If the business instead requires event-time priority, defer final allocation until a bounded watermark/finalization window and define late-arrival treatment. Both creator and program caps lock atomically; preserve a trace of cap remaining, allocation and denied excess. A cap can stop future performance accrual but cannot erase an already earned fixed fee.

### Concrete COD/returns example

Example contract: 10% bonus on collected merchandise net of discounts and refunds; excludes taxes/shipping; fixed fee is separately owed; one creator per order line; ₹500 bonus cap; agreed return window must elapse. These are example commercial rules, not recommended legal terms.

1. An attributed COD order contains ₹1,000 eligible merchandise. `order_created` produces an estimate of ₹100 and **no payable**.
2. Shipment delivery arrives without collection confirmation. Estimate remains pending; no payout based solely on delivery.
3. A trusted collection/remittance fact establishes ₹1,000 collected. A pending commission record reserves ₹100 of cap; payout eligibility waits for the agreed window/final checks.
4. A ₹200 merchandise refund arrives before eligibility. Cumulative entitlement becomes ₹80; release ₹20 cap reservation. Duplicate delivery of either event has zero additional effect.
5. Finalization creates an ₹80 obligation once, with provider funding gate separate. A delayed stale full-order snapshot cannot restore ₹100.
6. Another ₹100 valid refund after payout changes cumulative entitlement to ₹70. Record a ₹10 correction under the agreed recovery/loss rule, notify creator and preserve history; do not debit their bank or net future unrelated earnings without authority.

For COD, absence of reliable collection data blocks sales-based payable eligibility; the integration may support reporting only. RTO/cancelled orders produce no collected sales; fulfilment events must not masquerade as payment. Distinguish refund initiated, successful refund and chargeback outcome. Late events after close create adjustment periods or reviewed reopenings; they never overwrite closed statements. Disconnected integrations mark estimates stale and pause dependent accrual/finalization when evidence is insufficient, while fixed fees remain payable under their own contracts.

## 6. D14: integration contracts and security

Define capability-specific Go interfaces (`ReadOrders`, `ReadAdInsights`, `CreatePayout`, `LookupPayout`, `RequestRefund`, `FetchSettlements`) with explicit supported capabilities and error classes. Avoid a universal adapter that pretends every vendor offers identical reversals, funds holds, bank settlement or idempotency. Provider IDs are namespaced by environment, provider account and connection. Keep sandbox/live credentials and callback routes isolated; test events cannot post to live books.

| Integration | Initial boundary | Gate before expansion |
| --- | --- | --- |
| Payment provider | Own service collection; separate approved marketplace rail later | Written operating-model approval, supported beneficiary/settlement/refund flows, idempotency and recon proofs |
| Shopify | Read minimal order/payment/refund/fulfilment facts through supported GraphQL APIs and webhooks | Required scopes/protected-data approval, privacy hooks, COD collection source and versioned API upgrade plan |
| Meta | Read-only reporting and explicit asset/ad mapping | App review, exact scopes, rate budgets, schema/reporting semantics verified; write actions separately authorized |
| Logistics | Manual carrier/tracking evidence initially | Minimal shipping PII, vendor deletion and incident obligations, event mapping |
| Email/WhatsApp/SMS | Transactional messages with preferences and consent where required | Sender approval, opt-out behavior, delivery replay protection, limited template PII |

Shopify order/refund data is protected customer data; request only fields necessary to the use case, handle redaction/denial and complete applicable platform review. Customer name/email/phone/address are unnecessary for most creator compensation calculations. [Shopify protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data). Use supported GraphQL APIs for a new public integration; Shopify marks REST Admin API as legacy. [Shopify API migration notice](https://shopify.dev/docs/api/admin-rest/2026-07/resources/order).

For OAuth, bind single-use signed state to authenticated actor, workspace, provider, intended connection and callback; use PKCE where supported and verify exact redirect URI. Validate store/ad-account ownership through provider APIs and explicit workspace selection; authenticating a user does not prove they own every returned account. Encrypt refresh/access tokens with managed keys, narrow scopes, rotate/revoke, redact tokens from logs, and prevent them reaching browser analytics or exports. Tenant connection deletion revokes provider access where supported and cancels future jobs; pending money reconciliation may require separately retained operational records under approved policy.

Egress workers accept only validated provider hosts and known API paths; block loopback/private/link-local destinations and DNS-rebinding on any URL-fetch feature. Do not fetch arbitrary media, webhook or store URLs supplied in an order/message. Enforce per-provider-account quotas and fair scheduling so one tenant cannot exhaust shared quota. Honor documented retry signals, use jitter and bounded backoff, deadlines and circuit breakers, and separate read retries from side-effect retries. A 429 must not trigger unbounded fan-out or lost checkpoints.

Each sync stores provider API version, cursor/watermark, time range, requested dimensions/settings, source timezone, completion/failure state and last successful fetch. Pagination is resumable; overlapping backfills are idempotent. Run periodic reconciliation/backfills for webhook gaps. Schema changes are staged against recorded fixtures before upgrading; unsupported enum values go to quarantine/alerts, not silent zero values.

Shopify HTTPS deliveries require raw-body HMAC verification; deduplicate delivery IDs while preserving business-event correlation. Persist quickly and process asynchronously, with periodic reconciliation for missed deliveries. A common event can reach multiple subscriptions, so delivery identity alone does not guarantee business uniqueness. [Shopify webhook verification and delivery guidance](https://shopify.dev/docs/apps/build/webhooks/verify-deliveries).

## 7. Verification and operational acceptance

Financial invariants must be checked with meaningful transactional and integration tests, not only mocked happy paths:

- Journal batch is balanced per book/currency; malformed/unbalanced/cross-tenant account batches reject at the database boundary, with no partial rows or outbox messages.
- Multiple actors, duplicate webhooks, replayed queue work and repeated callbacks create one financial effect. Same key/different request returns a conflict; authorization is checked before any cached sensitive response is returned.
- Crash after provider success but before local commit leaves an unknown operation; recovery resolves the same external operation without a new payout. Test accepted-but-response-lost, terminal failure, delayed success and returned payment independently.
- Concurrent payouts/cap allocation cannot overspend settled source lots or exceed caps; a brand receivable, unsettled capture or another brand's cash cannot fund a payment.
- Changed beneficiary, removed approver, revoked session, suspended tenant or newly opened hold blocks affected pending submission; audit shows why.
- Partially funded commission reversals reduce the appropriate receivable or create/increase the appropriate refund liability; a reversal during UNKNOWN preserves the reservation and produces one reconciled adjustment after resolution.
- Provider fees, partial settlements, withholding, partial refunds, reversals, bank returns and multi-currency rejection reconcile with hand-calculated fixtures. Direct-payment evidence never changes provider cash.
- Return/COD/duplicate/out-of-order/refunded-order snapshots converge to the same cumulative eligible compensation, subject to the explicit persisted cap ordering policy.
- Webhook forgery, valid replay, oversized body, connection swapping and raw-body mutation tests fail safely. Durable inbox commit failure yields retryable delivery failure rather than successful acknowledgement.
- Subscription redirect spoofing, stale entitlement cache and plan downgrade cannot grant roles or suppress existing financial obligations.
- Restore a backup plus retained outbox/inbox/journal history and replay against a sandbox. Reconciliation detects every externally completed operation since recovery point before payout processing resumes.

Production gates: zero unexplained money delta at agreed close; observed sandbox and limited-live provider behavior; named finance and incident owners; payout pause switch; distinct provider credential access; required approvals and operating contracts; documented retention and tax configuration; dashboards for outstanding/unknown payouts, reconciliation age, held obligations, creator time-to-payment and stale integrations. The payout pause switch stops new submissions, not ingestion/reconciliation or creator visibility.

## 8. Adversarial decision record

| ID | Criticism | Resolution | Remaining condition |
| --- | --- | --- | --- |
| D11 | Payment API access is mistaken for permission to hold money or offer escrow | Direct-payment launch mode; explicitly gated provider-managed operating mode; separate service revenue and creator funds | Provider underwriting, legal/tax/accounting and contract sign-off |
| D12 | Double-entry can balance a fraudulent or unfunded payout | Source-lot funding, unique business events, restricted posting functions, fresh authz, independent approval and reconciled external evidence | Implement and test DB permissions; privileged operator controls remain necessary |
| D12 | Global balance and captured amounts overstate spendable funds | Segregated books/brand allocations; exclude receivables/unsettled captures; net provider fees and risk holds | Provider model determines exact controls and available-balance evidence |
| D12 | Retrying an unknown response pays twice | Durable intent and stable operation-specific key; unknown retains reservation; authoritative reconciliation | Endpoint idempotency/lookup behavior must be proven before enabling writes |
| D13 | Ad-attributed and store sales double-count revenue and overcredit creators | Distinct analytics/commerce/settlement read models; one accepted compensation basis with cumulative delta calculation | Evidence coverage, return/collection data and contract terms |
| D13 | Late events and mutable policy rewrite earned compensation | Immutable accepted version, explicit cap ordering, close/adjustment periods and human disputes | Qualified review of recovery/netting and bounded correction terms |
| D14 | Generic adapters hide transfer vs settlement, missing scopes and duplicate effects | Capability-specific interfaces, preserved provider states, durable inbox/outbox and independent reconciliation | API/app approvals and contract tests for each provider |

Decision owners: engineering owns invariants and recovery; finance owns chart, close and tax configuration; product owns disclosed terms; security owns credentials and authorization; operations owns exceptions. One owner cannot waive another discipline's launch blocker by editing a feature flag.
