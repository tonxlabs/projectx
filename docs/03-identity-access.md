# Identity, authentication, authorization and IAM

Status: proposed implementation contract, not implemented or security-certified. Reviewed 2026-11-11. Owners: backend lead and security lead. Decisions: D04–D07. Requirements apply to browser, API, jobs, exports, media links and administrative operations, not only UI navigation.

## 1. Security model and terms

Authentication establishes the principal. Authorization establishes whether that principal may perform a specific action on a specific resource now. Product entitlements establish whether the paying workspace may use a capability. These are three separate checks; paying for a plan never grants a user a role. Infrastructure IAM governs workloads and operators, not application membership.

A person may be a creator and belong to multiple brand or agency workspaces. A brand workspace is the tenant boundary. Agencies receive revocable, explicit grants into individual brands; an agency relationship must never imply access to all associated brands. A creator profile has a public discovery projection and private owner records; neither is a brand workspace. Accepted program membership creates narrowly scoped access to a brand's brief, that creator's submissions, messages, rights and earnings. It does not create general brand membership.

Use an internal immutable user UUID. Map identities by `(provider, issuer, subject)`; never by email alone. Email, domain and display name are mutable attributes. Users can see active sessions and revoke them. Identity linking requires proof of control of both identities, fresh authentication, notification and audit.

## 2. D04 — managed identity provider, local authorization

**Decision:** provisionally adopt WorkOS AuthKit for hosted authentication and enterprise federation, accessed from Go through a small identity adapter. WorkOS documentation supports Go and PKCE integration, enterprise SSO and managed session primitives. Confirm the exact production plan before procurement. [Go integration](https://workos.com/docs/sdks/go), [AuthKit overview](https://workos.com/docs/authkit/overview).

Use email verification/social login for ordinary onboarding, passkeys where available and MFA for privileged users. Do not implement passwords, SAML parsing or cryptographic authenticators in this application. Password policies, recovery protection and breached-password checks are provider procurement requirements, not assumed features. Do not require phone/SMS as the primary factor; it creates SIM-swap and delivery risks. SMS recovery cannot bypass privileged-account MFA.

Alternatives considered:

| Option | Advantage | Adversarial objection / disposition |
|---|---|---|
| WorkOS AuthKit | Enterprise federation and managed user lifecycle in one provider | Dependency, residency and plan constraints; conditional selection with conformance tests and export plan |
| Auth0 / another mature managed IdP | Broad enterprise features | Equally requires price, hosting, SDK and lifecycle verification; preferred fallback if WorkOS gates fail |
| AWS Cognito | AWS operational alignment | Enterprise SSO and UX orchestration must be validated against requirements; not selected solely for cloud consistency |
| Self-hosted Keycloak | Control and portability | Adds identity patching, key rotation and HA ownership; defer unless residency/procurement requires it |
| Custom authentication | Complete customization | Disproportionate security burden; rejected |

Before production, prove: PKCE S256, exact redirect registration, issuer/audience/key verification; passkey/MFA/recovery behavior; SAML/OIDC SSO enforcement; revocation events or session validation API; SCIM lifecycle coverage; organization switching; event signature/ordering semantics; user/session export; breach notices, DPA, subprocessors and data locations. Record costs per active user, SSO connection and directory integration without assuming quoted public pricing. Provider failure is a launch blocker if no acceptable fallback passes these tests.

Identity-provider roles may help administration, but Go's local membership and resource policy is authoritative. Provider JWT role claims must not become long-lived grants.

## 3. D05 — Go-owned opaque sessions; frontend stays out of token custody

For India and European deployments, [regional identity boundaries](11-europe-data-security.md) extend these rules with per-cell host-only sessions, callbacks and exact UI origins; neither a global locator nor another cell session grants access. Production domains below are region-qualified placeholders: `app.in.example.com` for customer UI, `api.in.example.com` for Go, `auth.in.example.com` for provider-managed login; staff UI/API use a separately controlled staff origin and identity application. Vercel delivers the public site and an authenticated app shell. Private app data is fetched client-side from Go; it is not rendered into public HTML or cached RSC payloads. If authenticated SSR is introduced, it requires a new decision and session design; do not quietly add a second Next.js session.

Browser requests use `credentials: include` and a cookie scoped **only** to `api.in.example.com`:

```text
Set-Cookie: __Host-session=<256-bit random opaque value>; Path=/; Secure; HttpOnly; SameSite=Lax
```

No `Domain` attribute. No identity/access/refresh token in localStorage, sessionStorage, URL fragments or frontend environment variables. Store only SHA-256(session value) in PostgreSQL. Entropy makes a fast hash appropriate here; passwords are a different data class and remain IdP-owned. Store provider refresh tokens encrypted with envelope encryption, access limited to the auth component. Log neither tokens nor hashes that can be replayed. The session store is authoritative; Redis is not a session truth source in v1.

### Login flow

```mermaid
sequenceDiagram
  participant B as Browser
  participant G as Go API
  participant I as Managed IdP
  participant P as PostgreSQL
  B->>G: Top-level /auth/start with allowed return path
  G->>P: Save hashed state, PKCE verifier, nonce, expiry
  G-->>B: Bind transaction cookie; redirect to IdP
  B->>I: Hosted authentication / required SSO / MFA
  I-->>B: Redirect with single-use code and state
  B->>G: /auth/callback with code and transaction cookie
  G->>P: Atomically consume browser-bound auth transaction
  G->>I: Exchange code + verifier over TLS
  G->>G: Validate response, principal and enterprise policy
  G->>P: Create local session and audit login
  G-->>B: Host-only session cookie; redirect to allowlisted app path
  B->>G: GET /v1/session, credentialed request
  G-->>B: Minimal user/context + CSRF token; no-store
```

An auth transaction expires after 10 minutes and is one-time. Match state in constant time; bind to the browser's separate HttpOnly transaction cookie. Use PKCE S256 even with a confidential server client. Where the IdP issues OIDC ID tokens, validate signature, allowed algorithm, exact issuer, audience, authorized party where applicable, expiration, nonce and authentication context using a maintained library. Provider AuthKit responses must use the documented adapter contract; do not assume every proprietary response is a generic OIDC ID token. Fetch discovery/JWKS only from configured issuers, never an attacker-supplied URL. Use HTTPS, bounded key caching, single-flight refresh and rate-limited refresh for unknown key IDs. Reject `none`, algorithm confusion, unexpected issuers and token types. The OAuth security baseline is [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html).

Return locations are registered app origins plus validated relative paths; reject scheme-relative URLs, external hosts and encoded redirect tricks. Do not reflect arbitrary `return_to`. `GET /auth/callback` is the bounded protocol exception to normal mutation-CSRF controls; it has state, PKCE and transaction binding. IdP callbacks must not permit application state mutations beyond authentication.

### Session lifecycle and revocation contract

Session limits are keyed on the **action class** of the request, not on the person's role. One person can be a creator and a brand owner; the same session then gets the tier of whatever it is doing now. These are the P0 policies (D39).

| Action class | Examples | Idle / absolute limit | Extra proof |
|---|---|---|---|
| Ordinary | Browsing, briefs, uploads, reviews, messages | 12 hours / 7 days | None |
| Sensitive | Membership and role changes, payment reports and acknowledgements, exports, security settings | 30 minutes / 12 hours | One-use step-up proof no older than 5 minutes, bound to the command |
| Staff | Anything on the admin API | 15 minutes / 8 hours | Phishing-resistant MFA at login; step-up proof bound to the command and case |

The session row stores `last_activity_at` and `last_sensitive_activity_at`. A sensitive request is allowed only if the sensitive idle and absolute limits hold, measured from the last genuine authentication. If they do not, the response is `step_up_required`; the ordinary session stays valid. Staff sessions are separate rows on a separate host and never share a cookie with customer sessions. The cookie is persistent with `Max-Age` equal to the remaining ordinary absolute lifetime, so the 7-day limit holds across browser restarts; the server-side row remains the authority.

Successful fresh reauthentication may establish a new epoch; cookie rotation alone does not reset authentication time or satisfy reauthentication.

```mermaid
sequenceDiagram
  participant B as Browser
  participant G as Go API
  participant I as Identity provider
  participant P as PostgreSQL
  B->>G: Sensitive command, If-Match, Idempotency-Key
  G->>P: Session lookup, tier check
  G-->>B: 403 step_up_required, challenge id bound to (session, action, resource, payload digest)
  B->>I: Forced reauthentication with required factor
  I-->>B: Redirect with code
  B->>G: GET /auth/callback (step-up transaction)
  G->>I: Exchange code, read auth time and factor
  G->>P: Store one-use proof, 5-minute expiry, rotate session id
  B->>G: Retry same command with same Idempotency-Key
  G->>P: Consume proof if digest matches, run command, audit
  G-->>B: Result
```

Step-up depends on four provider capabilities that IAM-001 must prove: forced reauthentication on request, the factor used being reported, a trustworthy authentication time, and no provider-side linking of identities by email. If any is missing, the affected command class stays disabled or this decision is reopened.

Store session ID hash, user ID, provider session ID, encrypted refresh token, authentication time/method, MFA evidence, creation and both activity timestamps, absolute expiry, last provider validation, revoked timestamp and credential generation. Reduce activity write amplification with a bounded update interval without extending expiry incorrectly.

**Provider freshness (D39).** Every protected request checks the local session, user suspension, membership status and relevant revocation/version state in PostgreSQL; that check is the authority. The provider session is revalidated at natural token expiry or every 60 minutes, whichever is sooner, using only documented refresh/session APIs. If the provider is unreachable or cannot establish status, ordinary requests continue until the local limits; sensitive and staff commands fail closed. Token signature validity alone does not establish non-revocation. Signed provider security events revoke local sessions promptly; deduplicate events and reconcile missed ones. The bound tightens to five minutes, fail closed for all requests, when enterprise SSO ships (IAM-013). Do not advertise a directory-deprovisioning guarantee without evidence from that connection.

**Refresh lease.** No provider call runs inside a database transaction. A refresher first takes a lease with one short statement: `UPDATE session SET refresh_lease_until = now() + interval '30 seconds', refresh_lease_id = $new WHERE id = $id AND (refresh_lease_until IS NULL OR refresh_lease_until < now())`. Zero rows means another request is refreshing: proceed on the current validation if it is within the bound, otherwise return a retryable `503`. The lease holder calls the provider with no lock held, then in a second transaction writes the rotated token and validation time `WHERE refresh_lease_id = $new`, and clears the lease. A crash leaves a lease that expires on its own. Never refresh past local absolute expiry. Test crash/retry and provider grace semantics.

Logout is CSRF-protected POST, revokes local session before clearing the cookie, and attempts provider logout. Local logout remains effective if provider logout fails. Account disable, recovery, email/security-factor change, detected refresh-token reuse and staff action revoke all affected sessions; organization removal revokes access to that organization without deleting unrelated memberships. Rotate local session identifier after login, recovery, privilege elevation and step-up; old tokens stop working. Privileged commands bind a one-use, five-minute step-up proof to `(session, action, resource, payload digest)`; a generic recent-login flag cannot approve a changed payout destination.

### Cross-origin browser protection

`app.in.example.com` and `api.in.example.com` are different origins but same site. CORS permits only explicitly configured production UI origins, with credentials and `Vary: Origin`; never reflect an arbitrary origin or use wildcard credential rules. Validate Origin on all state-changing cookie-authenticated routes. Use synchronizer CSRF tokens returned by `/v1/session`, bound to the session and sent through `X-CSRF-Token`; validate in constant time. Require JSON for normal mutations and reject unsupported simple-form media types. OAuth/webhook routes have separate narrowly scoped verification policies. `SameSite` is defense in depth, not protection against a compromised sibling subdomain. [OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

Public CORS routes have a separate allowlist and expose no session-derived fields. Requests with missing Origin need an explicitly designated non-browser authentication mechanism; they do not bypass CSRF. Health probes are separate routes. Proxies strip untrusted forwarded identity/tenant headers and trust forwarded IP metadata only from the known ingress.

Vercel previews use isolated staging identity/API/storage and a stable custom staging origin. Do not allow `*.vercel.app` into production CORS or IdP redirects. No production cookies are copied to previews. No credentialed third-party embeds or cross-site UI domains in v1. Browser compatibility is tested across Safari, Chrome and Firefox.

## 4. Enterprise SSO, SCIM and invitations

A brand's security policy may require SAML/OIDC federation through its verified connection. A matching email domain is a discovery hint, not membership proof. Verifying a domain never transfers existing accounts or grants access to all matching addresses. Existing identities are linked only with explicit proof. Enterprise SSO requirements are enforced at resource access, so a social-login session cannot access an SSO-only brand simply by selecting its ID.

Persist verified enterprise authentication evidence bound to issuer, subject, provider organization and connection IDs, authentication time, assurance and policy version. Each SSO-only workspace request must match that workspace's configured connection and current policy, not a generic SSO flag. Authentication for brand A cannot satisfy brand B's different connection. Reconfiguration invalidates evidence for the previous connection; test cross-brand switching and configuration rotation.

SSO rollout: verified organization owner starts configuration; verify domain control and administrator identity; test with a separate account; designate recovery owners; then enforce. Disabling enforcement, replacing IdP metadata or changing directory mapping needs step-up, independent approval and notification. Separate identity applications and credentials per environment. Prefer service-provider-initiated login; enable IdP-initiated login only after account-confusion and unsolicited-response tests prove safe provider handling.

Invitation records carry tenant, exact normalized email, intended role/scopes, inviter, expiry and single-use token hash. Suggested expiry: 72 hours. The inviter cannot grant privileges they lack. Acceptance requires an authenticated verified identity matching the intended recipient and rechecks inviter authority and current tenant policy. Never trust a role in the invitation URL. Re-sending revokes the old token. Prevent invitation spam with principal, tenant and recipient limits.

SCIM/Directory Sync is an enterprise stage feature behind a release gate. Verify signed provider events, tenant-to-directory binding and supported immutable external identifiers. Do not confuse a directory object deletion with global user deletion. Deactivation removes membership and agency grants, increments authorization version and prevents pending jobs performing discretionary user actions. Map groups only to allowlisted roles, never Staff admin. Directory-owned memberships cannot be silently reactivated through JIT or invitations. Process event IDs idempotently, use provider versions/timestamps with documented precedence, quarantine contradictory state and periodically reconcile full directory state. Until supported, enterprise offboarding has an explicit manual revocation SLA and cannot be marketed as SCIM-enabled. A signed event proving that one account changed is not proof that no other account was revoked; session freshness needs its documented status mechanism, and upstream directory propagation is separately measured.

## 5. D06 — RBAC plus relationships, database isolation underneath

Policy input: authenticated actor, service identity (if present), selected tenant, action, resource facts, current membership/grants, auth strength, time and resource state. Deny by default. Policies are centrally implemented in Go and invoked by every handler and command consumer. Frontend permissions only control presentation. Check permission before returning existence-sensitive resources; respond 404 for another tenant's objects and audit the denial internally.

### Role baseline

This is the single list of role names. Other documents and the OpenAPI contract use exactly these names. Finance approver, Analyst and Agency member are not assignable at P0.

| Role | Allowed | Explicitly excluded |
|---|---|---|
| Brand owner | Membership, settings, programs, security-policy initiation | Unilateral platform payout approval or cross-brand access |
| Brand admin | Operational programs, creator management, reviews | Owner transfer, security downgrade and bank changes by default |
| Campaign manager | Assigned campaigns, briefs, applications, sample workflow | Finance settings, unrestricted exports, role grants |
| Reviewer | Assigned submissions, review comments, approve/reject within mandate | Campaign spend, rates, licenses beyond mandate, payouts |
| Finance operator | Billing, invoices, reconciliation, propose payouts | Self-approval; raw creator identity documents |
| Finance approver | Approve eligible payout batches with fresh step-up | Approve own proposal or altered beneficiary/batch |
| Analyst | Authorized aggregate campaign reporting | PII, chats, unrestricted raw orders or bank details |
| Agency member | Intersection of own agency role and each explicit brand grant | Automatic agency-wide brand inheritance |
| Creator | Own profile, applications, submissions, messages and earnings | Other creators' rates, submissions or brand finance |
| Support (staff) | Case-scoped, time-limited read views with redaction; the closed staff commands of the staff plane | Standing impersonation, bank modification or money release |
| Security operator (staff) | Session revocation, workspace suspension, incident controls, audit | Business approval or payouts |

Owner transfer requires target acceptance, fresh authentication, audit and notification; ordinary owner removal must not leave the workspace ownerless. Security can suspend a compromised sole owner immediately; freeze new discretionary work and route audited ownership recovery rather than preserve attacker access. Existing obligations remain recorded. Two-person controls may require a second platform finance operator for early small brands; do not implement an invisible bypass for single-user teams.

### Database enforcement contract

All tables are classified as tenant-owned, creator/user-owned, intentionally shared projections, or platform-control records. Migration checks fail for an unclassified table. Brand-owned tables carry non-null `workspace_id` (the tenant key); composite foreign keys include tenant where a child and parent must share ownership. UUID complexity is not access control.

Runtime DB roles are neither superuser, owner nor `BYPASSRLS`; migration ownership is separate. Enable and force RLS for classified protected tables. In each database transaction, establish actor and tenant using transaction-local `set_config(..., true)` from verified server context; missing/invalid context denies. No session-scoped context across pooled connections. Follow the [bootstrap transaction contract](04-data-api-media.md): narrow session-hash lookup, verified actor context, actor-owned membership/program-relation lookup, then authorized workspace context. Membership lookup must not require a workspace context that has not yet been authorized. Repository methods must accept the authorized scope rather than arbitrary client tenant strings. PostgreSQL explicitly documents owner and privileged-role bypass behavior. [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

A tenant equality policy alone does not authorize a creator. Creator-facing tables/policies also restrict actor ownership or an explicit collaboration relation. A creator sees brand brief snapshots only through their accepted program relation. Public discovery uses an explicitly published, minimized projection rather than disabling RLS on private profiles. Jobs use a service principal and exact job tenant/resource, not a generic global bypass. Finance reconciler cross-tenant reads, if necessary, use a dedicated role with a narrow audited query surface and no general HTTP route.

RLS with server-set variables protects against accidental missing filters, not a fully compromised runtime executing arbitrary SQL and choosing its own variables. Parameterized queries, no arbitrary SQL endpoints, least privilege and separate sensitive stores limit that residual risk. Evaluate database-per-tenant isolation for contracts requiring a stronger credential boundary. An external relationship engine (e.g. OpenFGA) is deferred until policies exceed the maintainable Go matrix; policy tests and resource models make later migration possible.

### Revocation and races

Authorization decisions that protect money, grants, license changes and publish/launch operations are rechecked inside the command transaction, locking the relevant membership/grant/security-policy rows or using an authorization version checked atomically. This defines command authorization at commit; revocation and concurrent privileged mutations serialize. Long jobs reauthorize before the irreversible provider call and record grant/version used. A short external-call race cannot be eliminated by DB locking alone: use cancellation states, conservative worker leases and reconciliation; document an operation already sent to a provider as potentially in flight.

User-discretionary jobs require current authority. Previously agreed financial settlement obligations are executed by a restricted service mandate even if the initiating employee leaves; this is not user impersonation. Every cross-tenant permission test covers listing, lookup, mutation, bulk operations, export, search, media signing, notifications and asynchronous workers.

## 6. D07 — infrastructure and service IAM

Use separate AWS accounts for production and nonproduction, federated workforce login with hardware-backed MFA, least-privilege permission sets and no routine root usage. Workload credentials come from task roles, not checked-in or persistent access keys. ECS task execution role and application task role have distinct purposes. [AWS ECS task IAM roles](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html).

| Principal | Minimum access |
|---|---|
| API task | Application DB role, upload signing bucket prefix, approved secrets; no queue send (publication is outbox-only) |
| Staff API task | Staff DB role, admin host only, workforce IdP application secrets; no queue send, no media master access |
| Media worker | Base role has no broad bucket access; broker-issued short-lived exact-input-version/output-key capabilities per job; no DB, payouts or identity tokens |
| Media capability broker | Authenticate assigned jobs, issue constrained capabilities and validate output association; separate from untrusted decoder task |
| Integration worker | Integration-token decryption for its provider, approved provider egress, scoped import jobs |
| Settlement worker | Ledger command surface and payment adapter secrets; no media or profile browsing |
| Worker task (dispatcher, scheduler, general consumers) | Worker DB role distinct from the API role; the only sender to queues; no upload signing |
| Migration pipeline | Time-limited DDL authority, protected environment approval; unavailable to runtime |
| CI build | Build/test only; no production secrets in pull requests |
| CI deploy | Federated OIDC session bound to repository/ref/environment; limited deploy permissions |

This table states intent. The normative inventory of binaries, task roles, database roles and queues is the [runtime inventory](07-deployment-operations.md); if the two differ, that one wins.

Each role constrains resources and actions; avoid `*` resources where the API supports scoping. KMS key policy separates decryption capability by workload and data purpose. Vercel has no direct production DB access or payment credentials in this design. `NEXT_PUBLIC_*` values are considered public; builds must fail on secret-pattern exposure. Deployment credentials should be short-lived federation where supported; any unavoidable vendor token is scoped, rotated and stored only in the deployment secret store.

Service endpoints require service identity as well as payload scope. Queue sender policy plus producer authorization establish provenance; a JSON `workspace_id` field does not. Webhooks use provider signature verification, timestamp/replay controls where supported and exact account mapping; they do not authenticate through browser sessions.

Staff administration uses a separate IdP application, separate host-only session cookie, workforce SSO, mandatory phishing-resistant MFA, network access controls where feasible, narrow case grants and exhaustive audit. Breakglass is time-bound (target 60 minutes), two-person approved, incident-linked and automatically revoked; secrets are separately escrowed and tested quarterly. It cannot bypass payout dual control. No generic “log in as user” feature in v1. Customer support can use a constrained read-only view carrying both operator and target identity.

### Staff plane

Staff work runs in its own process (`staff-api`, on `admin-api.in.example.com`) under its own database role, `app_staff`. That role is not the API role and has no `BYPASSRLS`.

- **Case grant.** A staff member opens or is assigned a case that names exactly one workspace or one creator, a reason and an expiry (default 60 minutes). Every staff transaction sets transaction-local `app.staff_id` and `app.case_id`. Row policies for `app_staff` admit a row only when a live `support_grant` for that case resolves to the row's `workspace_id` or `creator_id`. No case, no rows.
- **Staff roles at P0.** *Support*: read under a case grant; record brand verification, creator eligibility, and payment-report verify or reject with a reason. *Security operator*: revoke sessions, suspend or resume a workspace, read audit. *Staff admin* (the role earlier called `platform_admin`): assign staff roles and approve breakglass; cannot act on tenant data and cannot be mapped from any directory group. One person may hold Support and Security operator; Staff admin must be a different person once the team has two.
- **Commands, not SQL.** Each staff action is a closed command on `/staff/v1/cases/{cid}/…` listed in the [P0 route table](04-data-api-media.md). Runbooks call these commands. Nobody writes tenant state through a database console.
- **Breakglass** grants one thing: a time-boxed case grant created without the normal assignment step, for an incident, approved by a second person. It grants no extra command, no DDL and no payment authority.

IAM-016 builds these commands and a minimal queue screen.

## 7. Adversarial review and release evidence

These decisions were reviewed by the identity/security adversarial agent before finalization. Parent review must reconcile any changes with the global decision log.

| Decision | Attack against the choice | Required response | Residual risk / acceptance test |
|---|---|---|---|
| D04 | Compromised email/domain silently attaches victim to enterprise | Immutable subject mapping, proof for linking, explicit membership, enforced SSO | IdP/recovery compromise remains; test wrong issuer, stale identity, domain takeover and recovery bypass |
| D05 | Stolen session, malicious sibling origin, login CSRF, failed logout | Host-only opaque cookie, bound code flow, Origin + CSRF, revoke-first logout, bounded provider freshness | XSS can act as user while present; test Safari/CORS, rotation races, replay and outage beyond freshness bound |
| D06 | Guessed object ID, pooled tenant context leak, creator reads entire brand | Policy matrix, RLS, transaction-local actor/tenant, relationship filters | Runtime compromise can alter context; test all classified tables with deployed DB roles and reused pool connections |
| D07 | CI or media decoder compromise escalates to funds | Separate workload roles/secrets, protected deployment, no payout privileges in media path | Production deploy remains highly privileged; demonstrate role-denial tests and restoration of revoked credentials |

Release evidence: unit/property policy matrix tests; browser OAuth/CSRF tests; SSO-only access tests; invitation concurrency tests; deprovisioning within freshness bound; RLS schema inventory and real-role negative tests; security events redaction tests; CI/role permission simulation; external penetration test covering tenant escape and staff access. Review the [OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) and [multi-tenant guidance](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html) as control references, not certifications.
