# Business model for India and selected European markets

Status: proposed commercial experiments, 11 November 2026. Decisions **D26** (revenue model) and **D27** (regional commercialization). Prices, costs, conversion rates and thresholds below are hypotheses to test, not quotations, forecasts or validated willingness to pay. Product scope follows [product requirements](01-product-requirements.md); money movement follows [the financial design](05-money-attribution.md), and regional processing follows [security/privacy](08-security-privacy.md) and [deployment](07-deployment-operations.md).

## 1. Recommendation and reason to exist

Build a paid creator-content operations product for brands that commission content repeatedly: brief → agreed price/rights → delivery/review → licensed asset → visible obligation/payment evidence. Launch the software product directly with fixed-scope packages invoiced simply, then sell software subscriptions with optional separately scoped services. Keep creator participation free. The defensible proposition to test is less coordination work, clear reusable rights and dependable payment administration for specific language/category cohorts. A generic influencer directory, a cheaper clone or an unsupported sales guarantee is insufficient differentiation.

The initial buyer is a D2C/e-commerce marketing lead with repeated monthly creative needs and an existing creator budget. Test brands commissioning roughly 10–40 deliverables monthly; that range defines a research cohort, not market demand. Begin with one low-complexity category such as home accessories or apparel. Regulated claims, minors, medical/financial promotion and celebrity deals add operational burden and remain outside the launch scope. Agencies are a second buyer after client isolation and a repeatable workflow work; enterprise procurement is not the initial acquisition strategy.

India and Europe are two customer opportunities, not one homogeneous market. A European brand may need European local-language creators, Indian creators for an Indian audience, or both. Brand billing country, workspace data region, creator residence, audience country, contracting entity and payout destination are separate fields. Do not assign creators or payment rails from an IP address or the invoice currency.

## 2. Public competitive evidence and commercial implications

These are vendor-published descriptions checked on the review date, not independent performance verification. Prices can change; the products and included services differ, so these are business-model anchors rather than directly comparable rate cards.

| Reference | Public evidence | Implication for our experiment |
|---|---|---|
| Qoruz, India | Free discovery tier plus Premium and Enterprise demo-led plans; the checked page does not publish numerical paid prices. [Official pricing](https://qoruz.com/pricing) | Charging merely for basic search competes with a free entry point; prove workflow value. |
| Kofluence, India | Markets connected discovery, campaign coordination, review, reporting and payments. [Official platform page](https://www.kofluence.com/influencer-marketing-platform/) | End-to-end functionality already exists. Narrow execution quality and creator experience must justify switching. |
| Modash | The displayed annual-billing option is $199/month equivalent for Essentials, $2,388 yearly, and $499/month equivalent for Performance, $5,988 yearly; usage limits differ. [Official pricing](https://www.modash.io/pricing) | Recurring brand SaaS is an established offered model; it does not prove our smaller inventory can command the same price. |
| Influee, UK-localized offer | Starter advertises £199/month, up to 10 creator collaborations, a 10% marketplace payment fee and separate creator compensation. [Official UK pricing](https://influee.co/gb/pricing/ugc-creation) | Subscription plus transaction fee exists, but all-in cost must be obvious. UK pricing is not an EU price. |
| Billo | Its October 2026 explanation advertises videos from $99 without a required subscription; the order price includes creator compensation and platform/transaction fees, with extras and shipping separate. [Official pricing explanation](https://billo.app/blog/how-billo-pricing-works/) | Pay-per-project competes for occasional buyers; a subscription needs recurring usage and time savings. |

None of these sources establishes our addressable market, conversion lift, safe provider model or margins. Do not copy vendors' wallet, escrow, worldwide payout or compliance wording without independent approval of our actual arrangement.

## 3. D26: choose a simple charging model

**Default:** brands pay a workspace subscription for workflow; creators retain their agreed compensation without a hidden platform deduction. Bringing an existing creator relationship does not incur a sourcing commission. Basic collaborator participation is free; plan limits apply to customer usage, not a creator's ability to read an agreement, payment statement or dispute.

Run monthly price tests first. The regional prices below are independently testable local offers, not currency conversions. Taxes, creator compensation, shipping, approved expenses, advertising spend and any explicitly agreed payment/FX costs are separate. Quotes must show the total before commitment.

| Offer | India test | EUR-market test | Bounded scope hypothesis |
|---|---:|---:|---|
| Creator | Free | Free | Own portfolio, applications, deliveries, rights and earnings; abuse/storage controls still apply |
| Core | ₹7,500/month | €149/month | One brand, 3 brand seats, 3 active campaigns, 10 new assignments/month, 20 GiB active media |
| Growth | ₹20,000/month | €399/month | One brand, 8 seats, 10 active campaigns, 40 new assignments/month, 100 GiB active media, reports/integrations only when released |
| Agency, later | ₹45,000/month | €899/month | Up to 5 isolated client workspaces, 15 operator seats, 100 assignments and 250 GiB pooled commercial allowance; permissions remain per client |
| Optional managed campaign | From ₹20,000 | From €950 | Written brief, shortlist coordination and review administration, capped at 10 operator hours; creator production is separately contracted and paid |

Assignment means one creator engagement under an accepted scope; new versions within agreed revisions do not silently consume extra assignments. Define storage, egress and archival allowances in the quote before accepting paid media. On quota exhaustion, block new discretionary work or offer a disclosed upgrade; preserve existing obligations, evidence and access required by contract/law. Retention schedules override commercial storage limits: required financial evidence cannot be deleted to force an upgrade. Reprice heavy egress and long-term licensed storage after measurement. MFA, tenant isolation, audit integrity, privacy requests and payment controls are available at every paid tier; security is not a premium omission. Sell SSO only after delivery and per-connection costs are understood.

At launch, quote a single fixed platform/service package with explicit deliverables and hours; do not stack a subscription, service fee and sourcing percentage on the same untested offer. Pause discretionary service work at the agreed cap and obtain an explicit priced change order before extra hours; no unapproved overage billing. Later customers choose software-only or software plus a clearly scoped service. No annual prepayment before showing repeat value and providing clear cancellation/export terms.

**Alternative experiment, not an extra mandatory charge:** for platform-sourced new relationships, compare a fixed sourcing/project fee against an 8% brand-side fee on agreed creator compensation. Define fee base, taxes, cancellation/refund treatment, renewal attribution and whether a subscription is included/credited. Do not charge the fee on BYO creators, ad spend, taxes or unrelated repeat work. Run this only under an approved contract and fund flow; collecting our fee does not authorize collecting creator principal. Direct-payment launch mode economics use no percentage fee.

The percentage model is weak on small tickets: an assumed ₹5,000 creator engagement yields ₹400 at 8%; 30 minutes of assumed ₹800/hour support already consumes ₹400 before infrastructure or payment costs. Similarly, 8% of a €150 engagement is €12, less than half an hour at an assumed €35/hour. Bundles, minimum scoped service charges or a subscription may work better than a universal take rate. Never compensate for poor unit economics by reducing promised creator pay.

## 4. Unit economics worksheet and adverse cases

Track platform revenue separately from creator compensation/GMV and advertising spend. Count founder delivery time at a replacement-cost assumption. The examples below model one Growth customer using direct brand-to-creator payments; the platform collects only its own fees. They exclude taxes and are not vendor quotes.

| Monthly input/output | India illustration | EUR-market illustration |
|---|---:|---:|
| Subscription revenue | ₹20,000 | €399 |
| Optional scoped service revenue | ₹20,000 | €950 |
| Total platform revenue | ₹40,000 | €1,349 |
| Direct service labour, 10 hours | ₹8,000 at ₹800/hour | €350 at €35/hour |
| Routine support, 1 hour | ₹800 | €35 |
| Regional infrastructure allocation | ₹1,200 | €55 |
| Identity/data/communications allocation | ₹800 | €40 |
| Own-fee collection cost assumption | 2.5% = ₹1,000 | 3% = €40.47 |
| Total illustrated delivery cost | ₹11,800 | €520.47 |
| Contribution before remaining overhead | ₹28,200, 70.5% | €828.53, approximately 61.4% |

These contribution figures exclude product engineering, general management, legal/procurement, sales CAC and corporate taxes. They are not profit. Infrastructure allocation assumes a placeholder regional monthly floor of ₹60,000 shared by 50 paying workspaces, or €1,100 shared by 20. Replace these with the actual regional HA, database, backup, WAF, egress, observability and vendor quotes from the deployment cost worksheet. Neither budget establishes that the designed stack can be purchased at that price. Allocate central shared costs transparently; do not count them twice or hide a second region's fixed costs.

Subscription-only contribution under the same assumptions is ₹16,700/month (83.5%) and €257.03/month (64.4%). Hypothetical acquisition costs of ₹45,000 and €900 imply simple recurring contribution payback of about 2.7 and 3.5 months respectively, **only if the customer stays and pays**. Do not include an unrepeatable onboarding margin in recurring payback or extrapolate lifetime value from a few early customers.

Stress tests change the conclusion: at only 10 Indian or 5 EUR-market subscribers, the same infrastructure floors allocate ₹6,000 or €220 each; subscription-only contribution falls to ₹11,900 and €92.03. Ten extra service hours cost another ₹8,000 or €350. Large video downloads, SSO connections, disputes, expensive identity checks and seasonal inactivity can consume the remainder. Early losses may be deliberate learning spend, but need a funded runway and stop date. Each region needs its own cohort P&L and on-call/operations owner; do not deploy a full commercial region merely to display a currency selector.

For automated marketplace payments, add actual collection/disbursement/FX fees on the **creator principal as well as platform fees**, risk reserves, reconciliation labour, failed-payout handling and any contractually allocated refund/chargeback losses. A nominal 8% fee is not an 8% contribution margin. Identify who bears each expense before quoting and keep available cash distinct from earned revenue.

## 5. D27: regional launch and creator supply

Validate Indian demand and one selected European-country cohort, with rollout pace constrained by staff, funded demand and compliance readiness. Ireland is an English-language EU candidate to investigate, not a chosen launch country or proof of sufficient creator density. Compare it with other candidates using paid design partners, category-specific creator availability, local operator support, procurement friction and actual acquisition cost. The UK is a separate country rollout, with its own commercial/legal/currency decisions. EU, EEA and Europe are not interchangeable labels.

Build supply around approved buyer briefs: invite a small opt-in creator cohort per language/category, verify portfolio ownership and availability, pay agreed fixed fees, and track response/delivery/revision quality. Do not scrape a huge directory and call it active supply. Recruit through opt-in partnerships and creator referrals; any referral incentive is disclosed and paid from a separate acquisition budget. Local audience fit and product shipping feasibility matter more than cheap cross-border production. Do not promise one country's creators will serve every European language.

First sales motions: founder-led product demonstrations to qualified brands, referrals from participating creators, and partnerships with a small number of e-commerce/creative agencies. Sell a bounded content workflow with baseline measurements. Capture the existing coordination hours, asset turnaround, rights-document completeness, overdue obligations and repeat briefs. Publish case studies only with customer/creator permission and separate observed workflow improvement from causally proven sales lift. No outbound messages have been sent as part of this design work.

## 6. Regional operational gates

The India payment model does not automatically extend to Europe. Stripe's current self-serve Connect cross-border documentation lists platforms and connected accounts in the US, UK, EEA, Canada and Switzerland; countries outside that set require another supported arrangement. This is not evidence that an Indian platform can use that route or that our business has approval. [Stripe Connect cross-border conditions](https://docs.stripe.com/connect/connect-cross-border-payouts). Razorpay Route's linked-account offering likewise requires an approved operating model and does not prove a European corridor. [Razorpay Route](https://razorpay.com/route/).

Each country/corridor launch needs a signed matrix: actual contracting/payment entity; brand and creator eligibility; provider account and approved flow; collections, refunds, disputes and payout finality; currency/FX policy; tax identifiers, invoice numbering and withholding responsibilities; retention; support hours; data transfers; disclosure/rights rules. SaaS export collection, creator marketplace funds and cross-border creator remuneration are separate questions. Direct brand-to-creator payment still requires approved country/corridor contracts and tax/FX review; direct payment is not an exemption from cross-border obligations. Use qualified advisers and provider underwriting; the architecture does not decide legal status by naming a transaction a service fee.

EU VAT treatment varies with supplier/customer location and business/consumer status, with exceptions; it is not a universal percentage or unconditional reverse charge. [EU cross-border VAT guidance](https://europa.eu/youreurope/business/finance-and-tax/vat/cross-border-vat/). The European Commission also provides influencer advertising/IP guidance and national resources; a single English disclosure template is insufficient evidence for every market. [Influencer Legal Hub](https://commission.europa.eu/topics/consumers/consumer-rights-and-complaints/influencer-legal-hub_en).

Use separate legal-entity/currency books and one owning region for each obligation. No automatic INR/EUR balance pooling, cross-brand netting or duplicate earnings from regional projections. Cross-region collaboration and remote operator access must pass the privacy/transfer design; an EU customer does not automatically authorize Indian staff access. If FX is introduced, preserve approved rate source/time, fees, rounding and conversion lineage rather than inventing a shared spendable balance.

## 7. Validation gates and adversarial disposition

Proposed gates, deliberately not market claims: interview at least 10 qualified buyers and 15 creators per candidate cohort; secure 3 paid design partners before country-specific operational investment; complete 3 end-to-end campaigns with reconciled obligations and rights evidence; seek at least 2 of those 3 brands renewing or commissioning a second brief within 60 days. Review failed matches and churn reasons, not just signups. Do not treat these small samples as statistical proof. Scale only after measured support/service cost, timely creator payments and retention support the price; stop or narrow if customers only buy one-off founder labour.

| Decision challenged | Adversarial objection | Response and reopening trigger |
|---|---|---|
| D26 subscription | Occasional brands will churn; free search already exists | Target recurring operations; test project pricing for occasional buyers; reopen if repeat briefs fail |
| D26 services | An agency business can masquerade as high-margin SaaS | Time-track and cap delivery; report software/services contributions separately; reprice after overrun |
| D26 combined fees | Subscription + services + percentage looks like triple charging | One clear launch quote; software/service choices explicit; sourcing-fee experiment substitutes for an agreed fee component |
| D26 regional prices | Attractive numbers ignore fixed regions, support and low-ticket fees | Independent willingness-to-pay tests, measured regional costs, adverse-case worksheet; no margin guarantee |
| D27 country rollout | Ireland may lack density; English UX does not establish local fit | Select by paid cohort and creator evidence; retain country/provider gates and local-language review |
| D27 global supply | Cross-border payments, data and contracts become implicit | One obligation owner; explicit country/corridor approval; local creator supply first |

Parent and platform adversarial reviews informed the fee simplification, small-ticket counterexamples, regional fixed-cost stress test and provisional country selection. Security review owns data-transfer constraints. Reopen D26/D27 when changing the payer, charging basis, operating entity, payout corridor, launch country or promised managed-service scope.
