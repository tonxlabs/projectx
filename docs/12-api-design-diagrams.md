# API design, request flows and security boundaries

Status: proposed implementation specification, 2026-11-11. No endpoints are implemented or deployed by this document. It expands D22 and the regional-cell design D24. [Data/API contracts](04-data-api-media.md), [identity](03-identity-access.md), [money](05-money-attribution.md) and [European data design](11-europe-data-security.md) remain authoritative for their domain invariants. Diagrams show intended controls, not evidence they execute.

## 1. API planes and regional ownership

```mermaid
flowchart LR
  Browser["Browser"] --> UI["Vercel public pages and private app shell"]
  Browser --> Route["Minimal workspace region locator"]
  Route --> Selection["Resolve canonical workspace home cell"]
  Browser --> IN["India API ingress"]
  Browser --> EU["EU API ingress when enabled"]
  IN --> INAuth["India session and workspace authorization"]
  EU --> EUAuth["EU session and workspace authorization"]
  INAuth --> INDB[("India authoritative database")]
  EUAuth --> EUDB[("EU authoritative database")]
  Staff["Staff UI and workforce identity"] --> Admin["Separate region-bound admin API"]
  Admin --> Grants["Case-scoped authorization and audit"]
```

The locator is not an authorization service and never returns private profile, membership or finance records. Possessing a workspace ID or selecting a region grants no access. An API accepts only resources owned by its cell, checks the session's audience and verifies current relationships. Public and authenticated lookup responses must not leak a private organization's existence. Where region cannot be disclosed safely, use an authenticated selection workflow or generic failure.

Region-specific API hostnames are placeholders, for example `api.in.example.com` and `api.eu.example.com`, with explicitly registered UI origins and host-only cookies. Do not forward cookies, bearer credentials or private request bodies across cells on an HTTP redirect. A wrong-cell mutation fails safely with a non-sensitive problem response; the trusted client can initiate a new login/selection flow at the canonical cell. A session at one cell does not become a second cell's session. The IdP callback, issuer/connection evidence and local session record must meet that cell's policy. If one principal deliberately joins both cells, establish independent sessions and approved data flows.

Frontend delivery, identity and region-location metadata remain part of the processor/data-transfer inventory. This diagram does not imply an EU-only data guarantee. Cross-region collaboration is disabled initially; after the gates in D24/D25 pass, it uses approved explicit projections/events, never an unrestricted SQL join or a globally writable ledger. See D24/D25 before implementation.

## 2. Login and protected request

```mermaid
sequenceDiagram
  actor U as User browser
  participant G as Owning-cell Go API
  participant I as Managed IdP
  participant D as Cell PostgreSQL
  U->>G: GET auth/start with allowlisted return path
  G->>D: Store expiring browser-bound state and PKCE transaction
  G-->>U: Transaction cookie and hosted-login redirect
  U->>I: Authenticate with required enterprise connection and MFA
  I-->>U: One-use code and state
  U->>G: Callback with code, state and transaction cookie
  G->>D: Consume bound transaction atomically
  G->>I: Exchange code with PKCE verifier
  G->>G: Validate identity, issuer, assurance and connection binding
  G->>D: Save hashed opaque session and security event
  G-->>U: Host-only Secure HttpOnly cookie and allowed redirect
  U->>G: Credentialed GET session
  G->>D: Read current session and access context
  G-->>U: Minimal context and CSRF token, no-store
```

For each protected request: validate the local session and current provider-validation freshness; calculate the applicable role/session policy; verify workspace-specific SSO evidence; then evaluate entitlement and resource authorization separately. Genuine fresh authentication can begin a new authentication epoch; rotation alone cannot. Error paths must not reveal tokens, provider bodies or private workspace details.

```mermaid
flowchart TD
  R["Request"] --> Edge["TLS, body/header size and abuse budget"]
  Edge --> Kind{"Explicit route auth scheme"}
  Kind -->|Browser| Session["Host-only session, current state and provider freshness"]
  Kind -->|Provider webhook| Signature["Configured connection and raw-body signature"]
  Kind -->|Machine route when released| Machine["Scoped credential and workload identity"]
  Session --> Mutation{"State-changing browser request?"}
  Mutation -->|Yes| CSRF["Exact Origin and synchronizer CSRF token"]
  Mutation -->|No| Policy["Current actor, tenant, resource, state and entitlement"]
  CSRF --> Policy
  Machine --> Policy
  Policy --> Tx["Transaction-local scope, RLS and business invariants"]
  Signature --> Inbox["Durable verified inbox and deduplication"]
  Tx --> Audit["State, audit and outbox commit together"]
  Audit --> DTO["Allowed DTO only, private no-store response"]
```

Every failed check terminates the operation with the documented safe error. Webhooks do not inherit browser cookies, customer API keys do not satisfy step-up, and route code must not silently try a weaker scheme when one fails. Cookie-authenticated GET is read-only except the explicitly bound authentication protocol callback. Validate unauthenticated rate limits before expensive authentication/signature work and apply principal/tenant budgets after identifying the caller.

## 3. Contract examples and command semantics

The final OpenAPI source must specify each path's method, security scheme, schema, required headers, errors, limits and examples. These examples define the intended contract; they are not a complete OpenAPI file. Generate TS and Go bindings only after malformed-input and numeric round-trip conformance tests.

| Method and path | Required context | Successful semantics | Important failure |
|---|---|---|---|
| `POST /v1/workspaces/{wid}/programs` | Campaign manager, workspace, CSRF, idempotency key | `201`, draft program and version | Forbidden role, quota exhausted, conflicting replay |
| `PUT /v1/workspaces/{wid}/programs/{pid}/brief` | Same plus `If-Match` | `200`, updated version | `412` on stale version; accepted terms require a new agreement |
| `POST /v1/creators/me/offers/{oid}/accept` | Creator named on the offer, current terms, `If-Match` | `201`, agreement and assignment | Duplicate active application, closed program; never auto-approves |
| `POST /v1/workspaces/{wid}/asset-versions/{vid}/review` | Assigned reviewer, exact asset version, `If-Match` | `201`, immutable review event | Wrong asset version, invalid transition, no authority |
| `POST /v1/creators/me/deliverables/{did}/uploads` | Authorized creator/program, quota | `201`, upload session and short-lived instructions | Oversize/count quota; no public object URL |
| `POST /v1/workspaces/{wid}/asset-versions/{vid}/access` | Current preview/download right, CSRF | `200`, bounded version-specific grant | Expired right or inaccessible asset returns safe denial |
| `POST /v1/workspaces/{wid}/payout-intents` (P1) | Finance requester, fresh bound step-up | `202`, durable operation reference | No approved allocation, unfunded amount, active conflicting intent |
| `POST /v1/workspaces/{wid}/payout-intents/{id}/approve` (P1) | Independent approver, step-up bound to digest | `202`, approved intent pending execution | Self-approval, changed payload, held/suspended operation |
| `GET /v1/operations/{id}` | Current authority for referenced operation | `200`, pending/succeeded/failed/unknown state | Cross-tenant operation indistinguishable from missing |
| `POST /webhooks/{provider}` | Dedicated configured provider verification | `2xx` only after durable inbox commit | Invalid signature rejected; persistence failure retryable |

Use `If-Match` for optimistic concurrency; return `412` for a failed HTTP precondition and `409` for a business state/idempotency conflict. A protected endpoint never returns a saved response before checking current authorization. Field-level error details exclude private stored values.

Illustrative finance request fields (P1). The resource version travels in `If-Match`, never in the body. The normative P0 routes, roles and problem types are in [data and APIs section 3](04-data-api-media.md):

```json
{
  "allocation_id": "allocation-uuid",
  "beneficiary_version_id": "beneficiary-version-uuid"
}
```

The server derives amount, currency, tenant, entitlement and allowed destination from authoritative allocation records; a client cannot overwrite them. A response can display `{ "currency": "INR", "amount_minor": "125000" }` or the appropriate currency. Use integer strings to preserve precision in TypeScript. Do not perform implicit INR/EUR conversion or allocate one region's balance to another. Multi-currency conversion requires a separately approved provider flow, quoted rate/fees, timestamp and separately balanced currency books.

For a query cursor, bind actor/workspace/filter/sort and verify current authorization on every page. Signature validity does not restore a revoked grant. Return only permitted rows and counts. Public discovery uses a separate minimized projection with live publication checks, not the private creator DTO with fields hidden by frontend code.

## 4. Campaign command, audit and asynchronous event

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as Go API
  participant D as PostgreSQL
  participant O as Outbox dispatcher
  participant Q as Queue
  participant W as Consumer
  B->>A: Command with CSRF, idempotency key and If-Match version
  A->>A: Session, origin, schema, budgets and policy checks
  A->>D: Begin, verified actor context, lock actor-owned grant
  A->>D: Set authorized workspace context and lock resource
  A->>D: Recheck permission, reserve key, enforce transition
  A->>D: Write state plus audit plus outbox
  D-->>A: Commit
  A-->>B: Result or durable operation reference
  O->>D: Lease committed outbox event
  O->>Q: Publish original event ID
  Q->>W: Deliver at least once
  W->>D: Check service mandate, ownership and current guards
  W->>D: Atomically write local effect and inbox completion
  W-->>Q: Acknowledge after commit
```

If dispatch succeeds but its acknowledgment is lost, publication repeats with the same event ID. Business invariant keys prevent a different actor/request key from duplicating the same effect. External writes use the separate intent/attempt protocol below; they cannot be made atomic by holding a database transaction open across the network.

## 5. Payout and webhook ambiguity

```mermaid
sequenceDiagram
  participant F as Finance request and independent approver
  participant A as Go financial command surface
  participant D as Cell ledger and intent store
  participant W as Isolated finance worker
  participant P as Approved payment provider
  participant H as Verified webhook inbox
  F->>A: Approve immutable allocation, destination and digest
  A->>D: Lock and validate obligation, settled funding, holds and approvals
  A->>D: Commit reservation, intent, audit and outbox
  W->>D: Recheck approved intent and current execution guards
  W->>D: Persist immutable attempt and provider key
  W->>P: Submit approved request using the attempt key
  alt Authoritative result received
    P-->>W: Known provider result
    W->>D: Guarded state transition and journal event
  else Timeout or uncertain response
    W->>D: Mark UNKNOWN, retain reservation
    W->>P: Lookup or reconcile same provider operation
  end
  P->>H: Signed event, possibly repeated or reordered
  H->>D: Commit authenticated receipt before 2xx
  W->>D: Reconcile provider evidence once against business key
```

UNKNOWN is not failure. It cannot trigger a new transfer key or release the reservation. Only a provider-proven final failure permitting no later disbursement can authorize a new independently approved attempt; a successful payment later returned by the bank is a new event/allocation. Record contractual obligations before checking funding. Financial correction and refund semantics remain separate from transit resolution. Hosted provider checkout completion in the browser never marks an invoice paid.

## 6. Media upload, validation and rights delivery

```mermaid
sequenceDiagram
  participant B as Creator browser
  participant A as Go API and trusted orchestrator
  participant S as Private quarantine storage
  participant M as Isolated decoder with per-job capabilities
  participant T as Private output staging
  participant V as Immutable approved storage
  participant R as Authorized reviewer
  B->>A: Create authorized upload session and reserve quota
  A-->>B: Exact-key short-lived upload instructions
  B->>S: Upload bytes directly
  B->>A: Complete upload session
  A->>S: Verify actual size and pin immutable input version
  A->>M: Job and exact-version input/output capabilities
  M->>S: Read only assigned version
  M->>T: Write only assigned staging output keys
  M-->>A: Report output metadata and checksums
  A->>T: Pin exact output version and independently validate
  A->>V: Promote that version to new immutable destination
  A->>A: Mark ready for review, not automatically licensed
  R->>A: Review exact immutable asset version
  A->>A: Commit review and applicable rights transition
  R->>A: Request current preview or download access
  A-->>R: Grant expires at earliest maximum, right or access expiry
```

The decoder cannot self-publish, write approved destinations or obtain another job's objects. Later staging overwrites cannot change the pinned approved version. The orchestrator is a privileged boundary with narrowly scoped permissions and tests. Antivirus is not proof that a decoder was uncompromised. Accepted media, license activation, ad authorization and financial eligibility are distinct states; one does not silently imply the others.

## 7. Security architecture verification record

Design review found and addressed: sibling-origin CSRF; preview access to production; tenant/RLS owner bypass; stale role and SSO connection evidence; cross-actor duplicate payouts; unfunded reversals; reused signed-upload overwrite; overbroad decoder credentials; recovery resurrecting erased or revoked records. The [adversarial ledger](reviews/adversarial-review.md) identifies reviewers and dispositions.

Implementation evidence is still required for every boundary. [SEC-01 through SEC-19](09-verification-rollout.md) cover the core attacks; European cell/transfer tests are defined in [the Europe design](11-europe-data-security.md). Add API-level tests that substitute every resource ID, change auth scheme, replay every command, downgrade roles mid-request and crash workers around provider calls. Run schema conformance and browser tests against the actual ingress configuration, not only handler mocks. No claim of verified production security, compliance or penetration testing follows from these diagrams.
