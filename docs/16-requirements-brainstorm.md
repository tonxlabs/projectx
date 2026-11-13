# Additional requirements: unresolved product-policy decisions

Status: brainstorm and decision snapshot, 11 November 2026. These recommendations are **proposals**, not accepted legal terms, implementation commitments or additional completed tasks. The existing [150-task backlog](../tasks/README.md) remains unchanged. Five policy choices below need resolution for the affected paid workflow; optional experiments and deferred capabilities do not become P0 by appearing here.

Method: the linked [brainstorm skill source](https://raw.githubusercontent.com/SeoJaeWan/claude-code-status/main/.codex/skills/brainstorm/SKILL.md) informed this focused comparison of unresolved policies, alternatives, risks and a decision snapshot. This user-requested document belongs in `docs/`; no skill was installed and no implementation plan or code was added by this brainstorm.

## 1. Request lock and scope

**Outcome:** identify meaningful gaps that could still surprise a creator, brand or operator after implementing the current design. Compare choices before changing behavior. Naming is a separate research stream.

**Locked context:** TypeScript frontend, Go domain authority, private media, current authorization, separate obligations/eligibility/funding/rights, India plus explicitly selected European-country cohorts, regional gates, and advisory-only agents. Existing documents already cover accessibility, localization, rate limits, queues, SSO, billing, privacy, retention and ordinary disputes; listing them again would not add requirements.

**Public surface:** creator and brand settings, accepted agreements, change requests, block/report controls, case status, rights summaries and necessary notices. This exercise does not introduce a public social feed, new payment custody, a new cloud service or a cross-region data exception.

**State ownership:** Go domain records remain authoritative. Product/legal define permissible contract behavior; finance controls monetary adjustment authority; trust/support controls narrowly scoped case handling; security controls access. An operator note, dashboard task, email or agent recommendation cannot independently alter debt, rights or permission.

## 2. Existing design clarifications to preserve

These are already-established design invariants, not newly accepted commercial policies:

- Closing or suspending an account does not erase earned debt or silently cancel licensed rights. [Financial design](05-money-attribution.md)
- A block prevents harassment; a dispute does not grant support arbitrary financial or impersonation authority. [Product](01-product-requirements.md), [identity](03-identity-access.md)
- Changed terms require a new accepted version; approval applies to an exact asset. [Data/media](04-data-api-media.md)
- A timer, failed integration or refund webhook cannot by itself settle money or decide a contract dispute. [Reliability](06-performance-reliability.md), [money](05-money-attribution.md)
- Country/corridor and processing approvals apply to manual/direct workflows too. [Regional business model](10-business-model-india-europe.md), [European data policy](11-europe-data-security.md)

## 3. Five policies to resolve

### B01 — Unpaid obligations when an account closes or is suspended

**Value and missing rule:** the current design preserves debt and denies suspended sessions, but the safe route for someone to obtain a statement or pursue that debt needs an explicit operating policy. “Keep access” must not become an exception that restores a compromised account.

| Option | Benefit | Cost, drawback and risk |
|---|---|---|
| Verified case-mediated access | Reuse restricted support and privacy-request mechanisms; smallest launch scope | Human verification and response time; social engineering if a claimed closure email is accepted as identity proof |
| Dedicated restricted exit portal | Self-service statements, claim status and permitted evidence submission | Additional authentication/recovery/read-policy surface; risk of accidentally restoring ordinary account powers |

**Recommendation:** case-mediated access for launch. A fresh, documented identity-verification process authorizes only the subject's permitted statement/dispute material. Closing an account revokes ordinary sessions; the case does not undo suspension, recreate membership or expose fraud-sensitive rationale. Offer a clear reference and next step before voluntary closure. A person cannot be forced to retain an active marketing/profile account merely because financial evidence must lawfully remain.

**State owner and authority:** identity owns suspension/session status; finance owns obligations; privacy/trust owns the verified case and retained subject linkage under approved policy. No permanent “closed but privileged” account flag.

**Failure test:** an attacker holding a stale session and the victim's email address cannot obtain the statement; verified partial payment remains visible to the legitimate claimant without exposing the brand's unrelated records. Erased profile fields are not resurrected to service the case.

**Release gate / existing coverage:** resolve the evidence standard, identity-verification route and response owner before accepting paid engagements with account closure. Add policy acceptance examples to `IAM-010/012`, `PRD-017`, `FIN-003`, `REG-004/006` and `OPS-013`; a new portal is deferred rather than automatically added.

### B02 — Necessary contract notices after one party blocks another

**Value and missing rule:** blocking must work across messages, mentions and notification relays, while a person still needs a safe way to receive a payment/dispute outcome. “Transactional” is not permission for a blocked sender to keep contacting someone.

| Option | Benefit | Cost, drawback and risk |
|---|---|---|
| Mediated platform notices | Necessary updates can continue with narrow templates, safe links and an audited recipient decision | Human triage and template maintenance; malicious users may try to launder harassment through evidence fields |
| Verified external representative channel | Parties handle necessary notices through an explicitly appointed representative or agreed external process | Less platform mediation, but verification, contact disclosure and outcome capture become harder; no automatic export of addresses |

**Recommendation:** mediated notices for launch. Block ordinary direct contact immediately, including mention/digest routes. A case-authorized operator may send only a necessary contract/dispute update using approved fields, without copying arbitrary counterparty text, personal contact details or attachments into the notice. Preserve current recipient preferences where applicable and avoid exposing whether someone blocked a particular sender.

**State owner and authority:** trust owns the block/case; notification service enforces the current audience decision and channel rules at send time. Case evidence access is separately authorized; a notice grants no new document access.

**Failure test:** repeated edits to a blocked sender's comment cannot generate repeated emails, mentions or push-like notices; a neutral dispute-status update reaches the legitimate recipient once under the approved policy without revealing an address.

**Release gate / existing coverage:** agree permitted categories, escalation owner and rate/duplication policy before enabling block within active paid assignments. Refine `PRD-015/017`, `OPS-011/012/013`; no new communication provider is required.

### B03 — What a dispute decision actually authorizes

**Value and missing rule:** the current dispute state machine has a “decision”, but the product must distinguish operational assessment from legally binding adjudication. A support operator cannot manufacture authority to change compensation by closing a case.

| Option | Benefit | Cost, drawback and risk |
|---|---|---|
| Facilitation with documented party agreement / applicable external authority | Clear launch boundary; record facts, proposed resolution and authorized resulting commands | Some cases remain unresolved; needs an escalation path and honest UI wording |
| Contractually authorized platform determination | More predictable in-platform resolution where valid and properly scoped | Greater legal, staffing, conflicts and appeal burden; not enabled merely by adding a terms checkbox |

**Recommendation:** facilitation for launch unless qualified review approves a specific binding process. The UI labels a recommendation, party-accepted resolution and enforceable instruction separately. The relevant authorized domain owner executes any correction using the existing invariants; case closure itself posts no journal and activates no license. An appeal reviewer must be independent of the disputed operational decision.

**State owner and authority:** trust owns evidence and recommendation; designated legal/contract authority determines the permissible resolution basis; finance and rights services separately validate resulting commands. Each hold has scope, owner and review deadline. A missed review deadline escalates, not automatically releases a payout or erases debt.

**Failure test:** support closes a case recommending a refund, but no refund occurs without the required authority and approvals. An appeal cannot be self-reviewed by the original decision-maker; a timer firing during an UNKNOWN payout cannot release its reserve.

**Release gate / existing coverage:** settle decision language, authority evidence, appeal independence and hold escalation before charging for a mediated engagement. Refine `PRD-017`, `FIN-003/011/012`, `OPS-013/014` and the applicable operating-model record. Automated payouts remain separately gated; this policy does not make P1 finance work a launch prerequisite.

### B04 — Scope changes and replacement creators

**Value and missing rule:** versioning already protects terms, but the workflow still needs a rule for a brand requesting extra work or substituting a creator after acceptance. A replacement cannot inherit another person's accepted obligations or licensed assets by changing an assignee ID.

| Option | Benefit | Cost, drawback and risk |
|---|---|---|
| Explicit amendment for the same parties | Retains one engagement history and makes additional fee/deadline/revision consequences visible | More amendment states; ambiguous outstanding work if the old and proposed scopes are mixed |
| Close the affected scope and issue a new work order | Clear separation for materially different work or a new creator | Additional agreements and reconciliation; accidental double capacity/budget reservations if closure is not explicit |

**Recommendation:** an accepted amendment for a bounded same-party scope change; a new agreement for a replacement creator. Until amendment acceptance, original terms remain in force and new discretionary work is not commissioned. For replacement, preserve the original creator's earned fee, dispute and any valid license; calculate cancellation consequences from accepted terms rather than resetting the engagement. New creator work receives new acceptance, asset versions and rights evidence.

**State owner and authority:** assignment/contract service owns current and proposed versions, capacity and accepted change; finance derives only the contract-supported earning events. Staff cannot move an obligation by reassigning a task.

**Failure test:** acceptance races cancellation/change proposal; exactly one valid versioned transition commits. The new creator cannot read old private negotiation or receive the old creator's payout. Extra revisions cannot be silently charged or demanded beyond the agreed scope.

**Release gate / existing coverage:** choose what qualifies as an amendment, who consents, the outstanding-work rule and cancellation handling before offering paid revisions/replacements. Refine `PRD-004/005/006/011/017`, `FIN-003` and `WEB-004/005`; do not create a new orchestration service.

### B05 — License start clock and payment reversals

**Value and missing rule:** channel/territory/dates/payment conditions exist, but the start-clock convention and effect of a later refund must be unambiguous in both contract and UI. “Three months' usage” is incomplete if the parties mean different start events.

| Option | Benefit | Cost, drawback and risk |
|---|---|---|
| Explicit fixed start/end instants | Simple to display, enforce and audit | Delayed approval/payment can shorten or exhaust the agreed window; extension needs consent |
| Duration anchored to a specified verified event | Can align the window to delivery, acceptance or payment | More event/version/correction semantics; webhook receipt time or client time can wrongly extend rights |

**Recommendation:** fixed explicit instants for launch, with visible activation conditions and an amendment path if delays require a different window. Event-relative windows remain a later contract option requiring a defined authoritative domain event/version. Neither late payment nor a refund extends, terminates or reassigns rights unless the accepted terms and authorized rights transition establish that outcome. A disputed payment creates a visible rights-review exception where appropriate, not an automatic global asset deletion.

**State owner and authority:** rights service owns the accepted schedule and activation/termination state; finance supplies verified facts only. A refund webhook is not the license decision-maker. External ad-stop attempts retain pending/failed enforcement status; issued files cannot be recalled by changing a date.

**Failure test:** late/out-of-order payment events cannot restart an expired license; repeated refund callbacks cannot produce duplicate termination actions; a refund during an unresolved payout preserves the required financial reservation. A late activation after the end instant produces no new grant without a valid amendment.

**Release gate / existing coverage:** choose the clock and refund/termination contract clauses before selling usage rights in that cohort. Refine `PRD-004/005/012/013`, `FIN-003/011`, `OPS-009` and `WEB-005`. This is policy precision within existing rights controls, not approval of an unreviewed universal license.

## 4. Priced experiments and deferred ideas

| ID / status | Value and proposed behavior | Owner/authority; failure case and gate |
|---|---|---|
| **B06 — Commercial experiment: revision-support package** | Compare a clearly bounded managed-service package against a separately quoted same-party amendment fee. Measure operator hours, extra revisions and repeat purchase rather than assuming a take rate covers support. | Product/commercial owns the quote; creator compensation remains a separate accepted obligation. No automatic overage or retroactive fee. Use [existing pricing experiments](10-business-model-india-europe.md) and B04; no new fee until the buyer accepts an itemized quote. |
| **B07 — Clarification: verification badge semantics** | Display what was verified, by which process, as of when and whether stale/revoked. Brand-domain ownership, connected social account and verified payment recipient are different claims. | Trust owns evidence; UI cannot turn a domain check into a financial-safety guarantee. Test expired/disconnected evidence and unapproved badge editing. Refine existing `PRD-001/002/019` before displaying that badge; not a new paid verification business. |
| **B08 — Deferred: public ratings/reputation** | Could help repeat matching; compare private structured delivery feedback with public ratings only after enough completed engagements. | Trust/product owns consent, moderation, retaliation and appeals policy. A disputed payment or protected complaint must not automatically damage public reputation. Existing delivery metrics suffice; no rating surface is added now. |
| **B09 — Deferred: synthetic voice/likeness and audiovisual identity transformations** | Could help localization, but ordinary editing rights must not imply voice cloning, identity simulation or new testimonial claims. | Rights/privacy owns separately explicit purpose, permissions, revocation and disclosure design. No such transformation is offered without that feature-specific review; disable it rather than adding speculative P0 work. Ordinary authorized textual brief translation remains in `AGT-009`; it cannot introduce new claims or identity permissions. Existing `PRD-012` boundaries remain in force. |

## 5. Independent critique and decision snapshot

Security and platform critics challenged the proposals before this document was finalized. Their findings changed the recommended defaults: B01 uses fresh verified case access rather than a surviving suspended session; B02 covers notification laundering and hides contact details; B03 separates hold review deadlines from automatic payout release; B04 preserves original creator debt and licensed work; B05 uses versioned authoritative events if event-relative rights are ever offered. The security critic also identified B07/B09 as important claim/purpose boundaries, without making their optional features launch requirements.

**Confirmed context:** current architecture and security/financial invariants remain unchanged; backlog items are all still not started. Existing scoped support, contracts and rights records can carry most of this policy evidence.

**Not yet resolved:** the exact B01 verification standard, B02 permitted notice categories, B03 dispute authority/appeal process, B04 amendment/cancellation terms and B05 license clock/termination clauses require accountable product, finance and qualified legal decisions for the chosen launch cohort. Recommendations above are not their approval. These choices block implementation or activation of the affected ambiguous behavior, not unrelated engineering or completion of the already-requested design.

**Deferred:** the exit portal, binding platform adjudication, event-relative license clocks, public reputation and synthetic identity capabilities. B06 remains an itemized commercial test; B07 is a clarification whenever a badge is actually shown.

**Assumptions:** adult creators; fixed-fee launch; no platform custody or guaranteed recovery; limited staffed mediation; separate country/corridor approvals. No invented universal legal deadline or cancellation percentage is introduced.

**Recommended next step:** record the responsible owners' decisions on B01–B05 and attach a worked ordinary case plus the listed counterexample to the existing task evidence. Ask only the unresolved high-impact policy choices when implementation reaches that boundary. Do not hand an unresolved policy to engineering as an implied default, and do not expand the 150-card backlog merely to make this brainstorm appear comprehensive.
