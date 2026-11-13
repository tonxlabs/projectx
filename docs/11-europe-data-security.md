# India and Europe: regional data and privacy design

Status: proposed design, reviewed 2026-11-11. No regional infrastructure or compliance controls have been deployed or tested. Owners: engineering, security, privacy/legal and finance leads. This extends [architecture](02-system-architecture.md), [identity](03-identity-access.md), [operations](07-deployment-operations.md) and [security/privacy](08-security-privacy.md) for an India **and Europe** product. Decisions D24–D25 are subject to the independent critique recorded below.

## 1. Market scope and legal boundaries

Use explicit launch-country configuration. EU/EEA, United Kingdom and Switzerland are not interchangeable legal regions. The EEA includes EU countries plus Iceland, Liechtenstein and Norway. Transfers outside the EEA need the applicable transfer analysis; the GDPR provides mechanisms rather than a universal EU-only hosting rule. Regional hosting is a proposed technical/customer-contract choice, not a compliance certificate. [European Commission transfer overview](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/rules-international-data-transfers_en?prefLang=mt)

Offering services to people in the EU or monitoring their behavior can bring a non-EU business within GDPR scope. Counsel must assess territorial application, an EU representative, applicable establishment/supervisory authority, DPO requirements and national rules before enabling each market. Citizenship or IP geolocation alone does not determine applicability. [GDPR official text, Articles 3, 27 and 37](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)

| Market configuration | Architecture starting point | Required approval before launch |
|---|---|---|
| India | India regional data plane, Mumbai candidate | Existing India privacy, payment, tax, advertising and processor gates |
| EU/EEA | EU home-region data plane when required by the approved customer/data policy; Frankfurt or Ireland evaluated, no region contracted yet | GDPR role/purpose map, processing agreements, transfers, tracking, rights, incident and sector/country review |
| UK | Explicit UK launch policy; hosting location chosen against actual contracts | UK GDPR and PECR review, transfer mechanism and current UK legislative guidance; do not assume EU documentation alone suffices |
| Switzerland | Separate Swiss launch policy | Swiss FADP applicability, cross-border disclosure, notices and processor requirements |

The Commission's live adequacy register must be rechecked at procurement and whenever a decision changes. It currently records the December 2025 UK renewal. Do not infer that a vendor's headquarters or a familiar country's name covers every recipient, purpose or onward transfer. [Commission adequacy register](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en)

For UK restricted transfers, EU SCCs alone are not the UK instrument; an appropriate UK IDTA or Addendum route and the applicable assessment may be needed. Use the current ICO materials, including changes under UK law, at contracting. [ICO guidance](https://app-ico-public-prod-uksouth.azurewebsites.net/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/appropriate-safeguards/what-are-standard-data-protection-clauses-the-uk-idta-and-the-addendum/). Switzerland has its own cross-border disclosure framework. [Swiss FADP Article 16](https://www.fedlex.admin.ch/eli/cc/2022/491/en)

## 2. D24 — regional cells with explicit data placement

**Decision:** preserve the Go modular monolith and deploy independently permissioned regional cells when the approved market/customer policy requires them. Each cell owns its PostgreSQL, cache/limiter, queues, object stores, keys, secrets, logs, backups, recovery records and workers. A workspace has a fixed `home_region` and `data_policy_version` at creation. Region relocation is unavailable in v1; a later migration needs a separately reviewed export/import, financial reconciliation, revocation and deletion protocol.

This is not active-active operation. Each workspace, program and its obligations have one authoritative cell. Cross-cell projections are read-only, versioned representations; they cannot grant membership, approve money or trigger payouts. There are no distributed joins or cross-cell atomic transactions in v1. Regionalization does not make a duplicate financial ledger safe, and business identifiers must remain stable when integrating providers. A cell outage does not automatically move processing or backups to India. Any recovery region must appear in the approved placement policy and tested recovery plan. If no permitted recovery region is available, disclose the resulting recovery limitation.

```mermaid
flowchart LR
    U[Browser] --> V[Vercel public site and private app shell]
    U --> R[Minimal regional locator]
    R --> O[Approved cell origin only]
    U --> IN[India Go API]
    U --> EU[EU Go API]
    IN --> IDB[(India database and sessions)]
    IN --> IQ[India queues and workers]
    IQ --> IS[India private media and recovery records]
    EU --> EDB[(EU database and sessions)]
    EU --> EQ[EU queues and workers]
    EQ --> ES[EU private media and recovery records]
    IN -. permitted disclosed integration .-> P[Contracted providers]
    EU -. permitted disclosed integration .-> P
```

The diagram's two API arrows represent explicit region selection, not data replication or permission to access both. Vercel serves no private API data through server rendering. Regional API origin examples are `api.in.example.com` and `api.eu.example.com`, with corresponding stable UI origins under an approved same-site production domain. These are placeholders. Each API issues its own host-only cookie; staff surfaces retain separate audiences and policies.

### Routing and identity invariants

- The global locator contains only an opaque workspace locator, region and routing-policy version. These can still be linkable personal/customer metadata; inventory their processing and access. Do not publish a directory of emails, member lists, creator profiles or company activity. Enumeration is rate-limited and responses do not expose private membership.
- An authenticated cell checks the stored workspace region and environment against its own configuration before queries or commands. A caller-controlled `region`, tenant header or object ID cannot select another database. Region mismatch yields a safe error and an allowlisted destination; do not redirect authenticated mutations with their bodies or credentials.
- Object-level requests at the wrong cell return a generic not-found response without disclosing remote existence. Only a separately authorized workspace-routing operation may disclose its approved destination. A locator outage can leave an already known cell/session usable under local authority; it cannot trigger relocation or bypass local checks. The global locator never caches authorization or security-policy authority.
- Cross-cell navigation starts a new browser-bound PKCE transaction at the destination cell's registered callback. No browser token/session cookie is forwarded across cells, and no global bearer token is accepted as application authorization. Managed IdP authentication may provide SSO UX, but destination-cell sessions and memberships are independently checked.
- The IdP may itself have global processing. A regional database does not resolve that. Minimize identity attributes, avoid copying whole tenant directories, document provider locations and access, and reject provider configurations that fail the approved policy. Any regional identity mapping uses verified issuer/subject and explicit linking, not email auto-merge.
- Queue consumers, object signing, exports, search and staff grants include the cell environment in their verified context. No cross-cell DB credential or default network path exists. CI deploy roles are constrained by cell/environment; adding a region is an explicit configuration change.
- Webhooks terminate at the registered connection's cell. Verify provider signature and connection/account ownership there; an untrusted tenant or region header cannot route an authenticated event elsewhere. If a provider supports only one callback, use a reviewed router that minimizes and explicitly inventories the payload flow; otherwise keep that integration disabled for the affected regional policy.

### Creator participation across regions

A creator's profile home region does not guarantee all program records stay there. An EU creator joining an Indian brand, an Indian creator joining an EU program, or staff viewing a foreign cell can create additional processing/disclosure. Program onboarding must identify the contracting parties, program data region, fields disclosed, recipients and permitted purpose. Legal basis and transfer approval are distinct from the creator clicking accept; consent is not a universal transfer bypass.

Cross-region participation is disabled initially. Enable it only after its explicit transfer/contract policy, provider capabilities and deletion/dispute routing are approved and implemented. Copy a minimized versioned program-participant projection through a dedicated adapter, with provenance, recipient, purpose, retention and deletion linkage. The program cell grants membership through its own acceptance flow and owns its obligations; the projection is not authority. Do not globally replicate profiles or run cross-cell SQL joins. No address or payout identifier travels solely to enable discovery. Until these gates pass, restrict collaboration to approved same-cell pairings and show the limitation before acceptance.

### Regional backups, analytics and support

Keep primary and recovery placement explicit for every dataset, including telemetry, crash reports, processor support tickets, tax exports, media derivatives and temporary Python datasets. A global dashboard receives only approved aggregates after disclosure-risk review; an opaque user ID is pseudonymous, not automatically anonymous. Disable session replay in private screens and scrub URLs/query strings before telemetry ingestion.

Support access uses the case-grant model, audited region-specific access and approved personnel locations. Remote staff access may require transfer analysis even without bulk download. No automatic global super-admin search. Region-specific deletion/hold/revocation records use the independent recovery protocol from [privacy](08-security-privacy.md); restored state stays fenced if the current record or its permitted source cannot be verified.

## 3. D25 — purpose, processor and transfer governance

**Decision:** maintain a purpose-based processing register and machine-readable regional policy beside the data schema. Do not label the whole platform simply a processor. Roles depend on who determines purposes and means; brand program instructions, platform account security, creator marketplace discovery and provider payment obligations may have different roles. Joint control must be assessed where purposes and means are jointly determined. [EDPB role guidance](https://www.edpb.europa.eu/sme/learn-the-basics/data-controller-or-data-processor_en)

The following are design hypotheses for counsel to resolve, not contractual conclusions:

| Processing | Candidate responsibility | Engineering consequence |
|---|---|---|
| Platform account, security, fraud cases and own billing | Platform controller for its defined purposes | Own notices, rights handling and approved retention; restrict reuse |
| Brand-directed campaign workspace and submitted content | Processor or separate/joint controller depending actual decisions | Record instructions and role determination; participant access stays purpose-limited |
| Optional creator discovery | Platform-defined purpose with explicit publication choice | Separate public projection; withdraw publication immediately at origin |
| Storefront attribution | Brand/provider/platform roles reviewed per integration | Minimized events, documented basis and tracking preference, no default buyer profile |
| Payment onboarding and verification | Provider/platform/brand obligations determined by operating model | Hosted provider flow, minimum references, region/currency/provider capability gates |

For each processing purpose record: subject categories, fields, source, purpose, lawful basis/assessment, notice version, controller/processor identities, instructions, system/cell, recipient/access countries, subprocessor chain, transfer mechanism, retention trigger, rights handler, security controls and accountable owner. No new SDK or provider is enabled merely because a developer has an API key.

Processor agreements must cover the actual instructions and services, assistance, security, deletion/return and subprocessor authorization/change procedure. Vendor marketing claims are not sufficient guarantees. [Commission processor-contract overview](https://europa.eu/youreurope/business/governance-and-sustainability/digital-and-data-compliance/data-protection-gdpr/index_en.htm)

### Transfer approval workflow

1. Inventory the specific export and onward access: exporter/importer legal entities, role, purpose, fields, countries, duration, support and backup paths. Public profiles and pseudonymous records are not automatically outside this inventory.
2. Confirm whether a current adequacy decision covers the recipient/processing; otherwise select an applicable lawful mechanism with counsel. SCC modules and annexes must match actual roles and processing. Do not use exceptional derogations as the default machinery for routine global replication. [Commission SCC framework](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/standard-contractual-clauses-scc_nl)
3. Assess the destination's relevant laws/practices and effective supplementary safeguards for the actual transfer. Encryption at rest does not remove a transfer where the recipient can decrypt the data. Record residual risk, approval, review trigger and suspension procedure. [EDPB supplementary-measures recommendations](https://www.edpb.europa.eu/documents/recommendation/recommendations-012020-on-measures-that-supplement-transfer-tools-to_en)
4. Enforce approved destinations and data classes in adapters, egress configuration, export jobs and support grants. Contract changes or an invalidated mechanism suspend affected new transfers; they do not cause silent fallback to another region.
5. Revalidate at vendor renewal, subprocessor change, new purpose, incident or material legal change. Preserve evidence without storing unnecessary copies of personal data.

## 4. Tracking, advertising and consent controls

Use essential session/security cookies only in the authenticated product by default. Keep advertising pixels, session replay, audience matching and optional analytics disabled until their purpose and consent policy are approved. Nonessential cookie/tracking choices must be specific and affirmative where required; strictly necessary service cookies are a separate category. [EU online privacy guidance](https://europa.eu/youreurope/business/growing/digitalising/online-privacy/index_en.htm)

Implement a purpose/vendor-version consent record with locale, timestamp, expiry/review policy and withdrawal history. Provide equally understandable accept/reject/settings controls; no preselected optional choices. Do not load a vendor script or send an optional server-side event before the required authorization exists. Server-side conversion APIs are not a way to bypass tracking rules. Default unavailable/unknown consent to no optional tracking. Essential security monitoring is separately minimized and purpose-documented.

Brand/storefront adapters must receive the permitted event fields and lawful processing/consent state relevant to that event; never invent consent because the brand connected its shop. Deleting a browser cookie alone does not cancel already queued optional advertising events: workers recheck suppression before dispatch. Withdrawal propagates to permitted downstream systems with receipts and exceptions. Dashboards show unattributed/unknown outcomes when measurement is unavailable; missing tracking does not justify fingerprinting or invented creator commissions.

Marketing email, WhatsApp and SMS permission is distinct from service notifications, profile publication and content licenses. National ePrivacy/direct-marketing rules and advertising disclosures are launch-country gates. Optional email-open pixels are off by default. Account closure, marketing withdrawal and license cancellation remain separate product actions with clear explanations.

## 5. Rights, retention and incident operations

Create one discoverable privacy-request entry point backed by a restricted coordinator. It routes cell-issued opaque request references to each permitted cell/processor and aggregates completion status, not a global raw-personal-data lake or lookup-by-email index. Each reference is bound to that cell's verified subject identifier; cross-cell linkage requires explicit proven identity linkage and never reveals another cell's membership merely because email matches. Its workload role cannot read cell content or mint user/export grants; each cell independently authorizes the request and delivers any export directly to the verified subject under its own policy. Coordinator metadata and access locations remain in the processing register. Verify identity proportionately, avoid collecting extra identity documents by default, and redact other participants' data. Access, correction, erasure, restriction, objection and portability need distinct workflows and applicability decisions. A workspace export is not a substitute for a subject-access response.

For GDPR requests, the ordinary response deadline is one month without undue delay; where the applicable conditions allow a two-month extension, notify with reasons within the initial month. Erasure has exceptions and is not automatic destruction of required financial evidence. Implement jurisdiction-aware deadlines, escalations, refusal reasons and complaint information. [Commission request guidance](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/dealing-requests-individuals_en), [EDPB request FAQ](https://www.edpb.europa.eu/sme/find-practical-info/faq_en)

Use the lifecycle and 30-day PITR/35-day snapshot limits in [privacy](08-security-privacy.md) as proposed defaults subject to approved country/record schedules. Apply holds narrowly, enumerate object versions and replicas, track recipient suppression/deletion, and preserve minimum recovery tombstones. Restriction of processing must gate jobs and new use, not just hide a UI field. Optional dispatch rechecks authoritative suppression immediately before sending. A processor's failed or unconfirmed deletion stays pending and escalated; an outbound request is not a deletion receipt. Financial records retained for an approved purpose remain restricted; they cannot continue supporting discovery or marketing.

Breach runbooks distinguish our controller and processor roles. Where GDPR controller notification is required, notify the supervisory authority without undue delay and, where feasible, within 72 hours after awareness; document reasons for delay. High-risk breaches can require communication to affected people without undue delay. Maintain an incident awareness timestamp and risk decisions even when notification is not required. [EDPB breach guidance](https://www.edpb.europa.eu/sme/assess-the-risks/data-breaches_en?trk=article-ssr-frontend-pulse_little-text-block)

As processor, notify the controller without undue delay after awareness; contractual escalation targets should leave the controller time for its own duties. Do not wait for complete forensic certainty or turn 72 hours into a universal permission to delay. Legal/incident owners determine applicable authorities, recipients and parallel India/UK/Swiss obligations. [GDPR Article 33](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)

Screen creator ranking, fraud scoring, behavioral attribution and future AI for high-risk processing before enabling them. Conduct a DPIA when required and address residual risk before launch. Keep consequential decisions reviewable by humans; no model gains payout/authentication authority. [EDPB DPIA guidance](https://www.edpb.europa.eu/topics/accountability-and-compliance-tools/data-protection-impact-assessment_en)

## 6. Security architecture verification and adversarial review

This is a **design review**, not a penetration test or proof of deployed isolation. Review of documents 02–04 retained Go as the single application authorization authority, private data outside Vercel SSR, host-only API cookies plus exact Origin/CORS and CSRF, live tenant/resource checks, non-owner RLS roles and bounded media grants. Regionalization adds scope; it does not replace any control. Review [API/security diagrams](12-api-design-diagrams.md) alongside the text before implementation.

| Independent platform critique | Adopted response | Evidence required before regional launch |
|---|---|---|
| Global identity/routing still exposes personal metadata | Minimized opaque locator, explicit IdP processing inventory; no claim of total residency | Inspect actual identity, browser, telemetry and support traffic against the processing register |
| A global session or redirect can bypass cell boundaries | Per-cell host-only sessions, new destination PKCE transaction, no credential/body forwarding | India cookie rejected at EU API; wrong-cell writes denied; redirect and callback tampering tests |
| Creator home region cannot guarantee all collaboration copies stay there | Approved minimal participant projection and recipient/deletion linkage; disabled otherwise | Cross-region acceptance disclosure, transfer gate and downstream erasure tests |
| Provider webhook header can choose the wrong tenant/region | Registered connection routing plus signature and ownership verification | Valid signed event with mismatched connection/region quarantined, no cross-cell financial effect |
| Backups or support silently export protected data | Explicit recovery/access locations, independent cell recovery records, no implicit India fallback | Restore location denial, operator-location policy tests and export inventory evidence |
| Two cells increase cost, drift and operational failure | Conditional rollout; same reviewed artifacts, isolated state/IAM and explicit operator ownership | Cell-by-cell migrations, IAM denials, restore drills and cost envelope accepted |
| Rights coordinator becomes a global subject index or export bypass | Cell-issued opaque references, status-only coordinator role, per-cell authorization and direct delivery | Coordinator denied content/export access; wrong-cell request and processor-failure tests |

Launch gates: named countries and contracting entities; role/purpose register; approved processors/transfers; region policy and identity compatibility; country-specific payment/tax/advertising review; consent and rights flows; incident contacts/deadlines; DPIA decision; cell isolation, recovery and deletion evidence; and independent deployed security assessment. UK/Swiss launch remains separately gated even if the UI language is English. No document may advertise GDPR compliance, EU-only processing or production-grade security merely because these controls are designed.
