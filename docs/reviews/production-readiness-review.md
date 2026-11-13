# Production-readiness review before coding

Reviewed 11 November 2026 on Claude Fable 5.2. Five parallel domain reviews (identity/security/privacy, money/business, product/architecture/data/API, platform/reliability/operations/agents, plan scope/sequencing) read every file in `docs/` and `tasks/`. The highest-impact claims were then re-checked against the source text. Nothing in the design or task files was changed by this review. Items already found and fixed in the two earlier review records are not repeated.

**Update, same day:** the owner decided to build and launch the application directly, with no validation pilot (decision D34). The design and task documents were reworded accordingly: P0 is now the first production release. Finding B1 and decision D-A below are closed by that decision. Section 5 was revised, because some scope cuts that were safe for a handful of pilot customers are not safe for an open launch.

**Update, 12 November 2026:** the suggested defaults were applied. Decisions D-C and D-E to D-I are recorded as D35 to D40, and the scheduler and fairness changes as D41. Findings B2 to B16 and P1 to P13 were written into the design documents and task cards. The backlog is now 159 cards (P0 110, P1 21, P2 28), 214 engineer-days at label caps for P0. Cards free of all four decision cards rose from 13 to 48, and the first upload card (PRD-007) now has 19 upstream cards instead of 37. Still open: D-B (team), D-D (hosting, which follows from the team), D-J (name), the D34 review date, the three adviser questions, P14 (priced cost worksheet), creator statements and portfolio from P15, the product cuts in section 5 and the lighter process in section 5. The text below is the review as written and describes the documents before these changes.

Legend: **B** = resolve before coding starts, **P** = resolve before launch admits customers, **I** = improvement. Line references are `file:line`.

## 1. Verdict

**Not ready to start the 105-card P0. Ready to start a 13-card foundation slice plus the four decision cards, after the changes in sections 2 and 3.**

The security and money invariants are unusually well thought through. The weakness is the opposite of the usual one: the hard, later parts (provider payouts, multi-region cells, workflow engines, agents) are specified in more detail than the thing P0 actually ships. Five structural problems:

1. Closed by D34. The backlog started a build that document 18 said not to commit to yet; the owner has now decided to build directly and accepted that risk.
2. The domain model and API are prose inventories. The first domain migration and the OpenAPI spec cannot be written from them.
3. P0 carries machinery whose trigger does not exist until P1 (double-entry ledger, fake-payout harness, region locator, tenant fairness, projections).
4. Four open decisions transitively block about 110 of 150 cards, mostly through accidental dependencies.
5. Several runtime mechanisms have a stated rule but no design and no card: scheduler, staff plane, migrations, email, tenant fairness.

Numbers computed from `tasks/task-index.json`:

| Measure | Value |
|---|---|
| P0 size at label caps | 99 M + 6 S = 204 engineer-days (a floor: 143 of 150 cards are "M") |
| P0 critical path | 23 cards, 45 serial engineer-days, excluding all legal/vendor lead time |
| Cards free of all four decision cards | 13 (FND-001 to FND-012, WEB-001), 26 days |
| Cards downstream of IAM-001 / FIN-001 / REG-001 / PLT-017 | 116 / 108 / 93 / 78 |
| First card exercising deployed web + API + database together | REL-002, at depth 17 of 23 |

## 2. Decisions only you can make

Each of these is small to write down and unblocks a large part of the graph. Suggested defaults are given so work can proceed if you agree.

| # | Decision | Suggested default | Unblocks |
|---|---|---|---|
| D-A | Closed: build directly (D34). Remaining part: set the post-launch review date and spend stop that D34 requires | A dated review about 90 days after the first paying customer | Document 18 section 6 |
| D-B | Team: how many people, who holds which role, and is there a named AWS operator? | One-page role-to-person table; state which roles one person may combine | 29 undefined P0 role labels; the hosting choice; on-call; two-person controls |
| D-C | P0 cell: where does launch data live and whose data is allowed in it? | One cell (Mumbai), India residents only, no EU-resident data until REG-009 | Principal/creator schema, IdP tenancy, hostnames, cookie host, CORS |
| D-D | Hosting | If D-B names an AWS operator, commit to AWS and shrink PLT-017 to a priced worksheet. Otherwise pick one managed container platform. Exclude beta worker runtimes for money and personal data | PLT track (34 P0 days) |
| D-E | Who verifies a direct payment | Creator acknowledgement verifies; staff verification is the documented fallback | FIN-003 schema; the staff role set |
| D-F | What activates a content license | Activates in the same transaction as acceptance of the exact version; non-payment handled by dispute | PRD-012 schema; whether PRD-012 depends on FIN-003 |
| D-G | Launch amendment and cancellation rules (B04) | Fee and terms snapshotted per creator offer; only amendment is a mutually accepted deadline change (agreement version n+1); kill fee is a fixed amount in the terms | PRD-005, PRD-006 |
| D-H | Session freshness against the identity provider | For P0: revalidate at natural token expiry or 30 to 60 minutes; fail closed only for privileged commands; tighten to 5 minutes when SSO ships | IAM-003, IAM-004; removes an availability coupling |
| D-I | Ledger at P0 | Append-only `financial_event` with unique business key and table constraints; move books, journal lines and posting function to P1 | FIN-002, PLT-009, PLT-014 |
| D-J | Product name and domain | Needed before PLT-018 and IAM-005, since the scheme fixes cookie host and IdP callbacks | Hostname contradiction in B7 |

Three questions need a qualified adviser, not a default. None of these terms appears anywhere in `docs/` or `tasks/`. The legal points below are recollection, not verified.

- **India:** whether the platform is an e-commerce operator for tax deduction and GST even though it never touches the money, and how brand-deducted TDS on creator fees is treated.
- **EU:** whether DAC7 platform reporting applies, since the product records creator consideration by design. That would require collecting creator tax identifiers.
- **P1 prefunding:** whether money held at a provider pending a milestone is permitted under current payment-aggregator rules and the provider's hold limits.

Add these as explicit acceptance lines on FIN-001, and make REG-001 consume the result.

## 3. Resolve before coding starts

### B1. Closed by D34: the plan contradicted its own validate-first recommendation
- `docs/18-business-viability-go-no-go.md:3`: "do not yet commit to building the full 150-task platform". `:76` permits the scoped build only after at least three brands pay and two repeat. `tasks/README.md:32` says "Start FND-001 and FIN-001" with no card or gate encoding those criteria.
- The go/no-go signal is also a service-package signal, while the break-even at `docs/18:68` needs 17 subscription accounts and subscriptions are P1. Build cost (about 204 days) appears in no scenario.
- **Remaining change:** add a build-cost line and a subscription-specific signal to doc 18 section 6, and record the post-launch review date.

### B2. The data model is a list of nouns that disagree across documents
- `docs/04-data-api-media.md:9-22` lists entity names with no columns, keys or cardinalities.
- Doc 01 defines Offer and Assignment aggregates; doc 04 has no assignment, offer, amendment or deliverable entity. `program_membership` appears nowhere else.
- Finance names drift: `payment_allocation` / `reconciliation_item` / `webhook_receipt` in 04 versus `allocation` / `reconciliation_case` / `webhook_inbox` in 05.
- No entity for the immutable agreement, direct-payment evidence, block/report or publishing evidence. Ownership class (brand, creator, shared) is never stated per table, and the RLS policies depend on it.
- **Change:** add to doc 04 a P0 entity diagram and a per-table sheet (primary key, tenant key, unique keys, owner class, RLS policy type) covering program, brief_version, offer, agreement, assignment, deliverable, submission, asset_version, review, license, obligation, payment_report. One name per concept; align doc 05. Make it a deliverable of FND-003 or a new card ahead of PRD-004.

### B3. State machines are linear strings with missing transitions
- `docs/01-product-requirements.md:83-89`. Assignment has no resubmit path and no direct submitted-to-accepted edge. One assignment state cannot represent three deliverables in three review states. Asset version has no failed state. Program has no resume. License has no stated trigger.
- **Change:** replace with transition tables (from, to, command, authorized role, guard, emitted event). Put review state on deliverable/submission and derive assignment state.

### B4. The only P0 money feature has no schema and an incoherent state set
- `docs/05-money-attribution.md:154` names evidence states; neither 05's schema table nor 04's finance list contains an evidence record. `:9` calls the state `reported_paid`, `:154` calls it `reported`.
- `verified_partial` / `verified_settled` describe obligation coverage, not an evidence item. No rejected or withdrawn state, no overpayment, no post-verification reversal. Dedupe scope is undefined, so one bank reference covering three obligations is either blocked or reusable to double-settle.
- Brand-deducted tax cannot be represented: the memorandum book at `:98` has two accounts, so a ₹90 proof against a ₹100 obligation is partial forever.
- **Change:** add a "Direct-payment evidence" section to 05: `payment_report`, `payment_report_allocation` (sum of allocations ≤ report amount and ≤ unpaid obligation), `verification_decision`; states `reported → under_review → verified | rejected | withdrawn`; coverage derived; `UNIQUE(payer, payee, normalized_reference)`; payer-asserted deductions with type, amount and certificate reference. Extend FIN-003 acceptance to cover each.

### B5. P0 builds a ledger and payout harness a direct-payment launch does not need
- FIN-002 (P0) builds per-book balanced posting. PLT-009 (P0) builds the unknown-outcome payout protocol; PLT-014 and REL-005 chain on it. The design's own staging at `docs/09-verification-rollout.md:11-12` puts "manual payment evidence" in stage 2 and "ledger" in stage 3.
- The memorandum journal always debits one account and credits its mirror, so "balanced" proves nothing and cannot detect drift.
- **Change (D-I):** keep the exact-money type, append-only events and no-update/delete grants in P0. Move books, journal lines, posting function and PLT-009 to P1 as prerequisites of FIN-007. Reword PLT-014's fake-provider clause to a non-money effect.

### B6. Request-to-workspace resolution and idempotency scope are unspecified
- Routes mix `/v1/workspaces/{id}/…` with bare `/v1/submissions`, `/v1/uploads` (`docs/04:81-86`). A reviewer must read an RLS-protected row to discover the tenant RLS needs.
- `docs/04:55` scopes idempotency by `workspace_id`, but workspace creation and creator commands have no workspace, and NULLs do not collide in a Postgres unique key.
- Lookups that must run before tenant context exists (session by hash, invitation by token, webhook to connection, outbox dispatch) have no stated mechanism. A permissive policy on `session` or `invitation` would be a quiet isolation hole.
- **Change:** one routing rule in doc 04 section 3 (brand routes under `/v1/workspaces/{wid}`, creator routes under `/v1/creators/me/…`). Idempotency scoped `(actor_id, operation, key)`. A closed list of pre-context lookups, each a fixed-shape `SECURITY DEFINER` function. Add a negative test to FND-004.

### B7. Cross-document contract contradictions
| Topic | One side | Other side | Resolve to |
|---|---|---|---|
| CSRF token source | `/v1/csrf` route, `docs/04:78` | returned by `/v1/session`, `docs/03:92` | Doc 03 (normative); delete the route |
| Stale edit status | "409 or 412", `docs/04:68` | 412, doc 12 and FND-012 | 412 |
| Version precondition | `If-Match`, `docs/12:91` | `expected_version` in body, `docs/12:98` | Pick one |
| Hostnames | `api.example.in`, docs 02 and 03 | `api.in.example.com`, docs 11 and 12 | Region-qualified, even with one cell |
| Role names | "Membership administrator", "Campaign editor" in 04 | Brand owner/admin, Campaign manager in `docs/03:116-128` | One list in doc 03 |
| Creator scope | "A creator is a global principal", `docs/04:7` | per-cell data, `docs/11:24,59` | Per-cell records |
| Commercial shape | "subscription plus … fixed service fees", `docs/05:158` | "do not stack", `docs/10:43`; P0 simple invoices | Tag each section of 05 as P0 or P1 |

### B8. The staff plane has no process, database role, RLS path or role set
- `docs/02:72` names `admin-api.example.in`. The workload table at `docs/03:152-162` has no staff principal; `docs/02:100-103` lists four binaries with none for staff; FND-003 creates no staff database role. `platform_admin` is referenced at `docs/03:108` and never defined. Breakglass says what it requires but not what it grants.
- P0 needs staff actions that have no command surface or card: brand verification, creator eligibility, payment-evidence verification. `docs/01:57` says "controlled runbooks", but locked-down runtime roles leave a runbook no legitimate way to write those states.
- **Change:** in doc 03 add a staff API principal with its own database role, an RLS rule keyed on a transaction-local case grant resolving to one workspace, and the staff roles P0 needs. Add one P0 card: admin commands plus a minimal queue screen.

### B9. Session model is inconsistent and still marked unconfirmed
- `docs/03:74`: "to be confirmed … before implementation". The table mixes activity and role; five roles have no row; one stored `last_activity` cannot serve a 30-minute and a 12-hour idle tier for a person who is both creator and brand owner. The cookie has no persistence attribute against a 7-day policy.
- Step-up and absolute expiry assume identity-provider capabilities that IAM-001 never tests: forced re-authentication, factor reporting, trustworthy auth time, provider-side identity linking.
- Five-minute fail-closed revalidation (`docs/03:86`) makes any identity-provider incident longer than five minutes a full outage, and conflicts with "never place a provider call inside a lock-held transaction" (`docs/04:50`) unless a refresh lease is designed.
- **Change:** key tiers on action class, not role. Add the four capability checks to IAM-001 and a step-up sequence diagram to doc 03. Take decision D-H and specify the refresh lease.

### B10. Runtime inventory differs between documents
- Job classes in `docs/06:89-95`, the diagram at `docs/07:21-25`, task roles at `docs/07:61`, the workload table at `docs/03:154-159`, the binaries at `docs/02:100-103` and the grants in FND-003 each describe a different set of processes, queues and roles. The API row grants "specific queue send", which undermines outbox-only publication.
- **Change:** one normative table in doc 07 (binary, service, task role, database role, queues consumed, queues produced, egress). Everything else references it.

### B11. The scheduler has a rule but no mechanism, process or card
- `docs/06:107` requires "one scheduler owner per environment". An ECS rolling deploy runs old and new tasks together, so that is false on every deploy. No binary, no card. P0 needs time-triggered work (reminders, grant and upload expiry, retention sweeps), and SQS delays at most 15 minutes.
- **Change:** "any number of owners, serialized by the database": a `scheduled_action` table drained with `FOR UPDATE SKIP LOCKED`, recurring slots materialized under a row lock with `ON CONFLICT DO NOTHING`, a numeric catch-up window. Add a P0 card; make OPS-012 and REG-008 depend on it. This is the design that keeps Temporal and Hatchet unnecessary.

### B12. Tenant fairness as written cannot be built on SQS standard queues
- `docs/06:117` requires weighted round robin per tenant. A consumer cannot choose whose message it receives, so fairness must be applied before enqueue, which needs a database ready-queue nobody specified.
- **Change:** for launch, per-tenant active/pending caps plus a global concurrency cap. Your own doc 13 already names SQS fair queues as the escalation. Demote PLT-011 and remove it from PRD-007's dependencies.

### B13. Outbox and inbox retention are undefined, and their ordering is a correctness rule
- No number or pruning method for either table. If inbox rows are pruned before the last possible redelivery, effects repeat.
- **Change:** a retention table in doc 06: published outbox rows kept at least the point-in-time-restore window; inbox retention ≥ outbox + queue + dead-letter retention; both time-partitioned.

### B14. Migrations have a paragraph, not a design
- `docs/07:88` names expand-migrate-contract. No card covers where migrations run (a hosted CI runner cannot reach a private database), lock timeouts, concurrent index builds or backward-compatibility checks.
- **Change:** one-off ECS task with the DDL role; mandatory `lock_timeout`; a CI check running the previous release's tests against the migrated schema. Add as acceptance on FND-003.

### B15. The first vertical slice is not reachable as carded
- PRD-007 (upload) depends on PLT-004/010/011, which chain through cloud provisioning, the hosting bake-off, REG-001 and FIN-001's legal sign-off. First upload sits behind 37 cards; the full slice behind 54. FND-005 already provides local substitutes, but no product card depends on it.
- No walking skeleton: no card deploys web + API + database through CI early.
- All product work waits on a vendor conformance report because the authorization matrix (IAM-006, 19 dependents) chains to IAM-001.
- **Change:** re-point PRD-007 to PRD-012 at FND-005/FND-008; move PLT-004/010/011 to prerequisites of deployed evidence (REL-003/006). Build IAM-003/006 against a stub provider behind the adapter D04 already requires. Add a walking-skeleton card after FND-006. Split FIN-001 into the launch fund-flow decision and separate B01 to B05 policy gates. Make PLT-001 depend on PLT-017.

### B16. The P0 API surface is not specified
- `docs/04:76-94` details payout intents, ad intents and billing checkout (P1/P2). It has no route for assignments, agreements, licenses, obligations, payment evidence or report/block. No error-code catalogue.
- **Change:** a P0 route table in doc 04 (method, path, role, idempotency, precondition, success code, problem types). Add contract-first cards producing OpenAPI plus DDL so frontend cards can run against mocks.

## 4. Resolve before launch

| # | Gap | Change |
|---|---|---|
| P1 | No card sends email, yet invitations, review decisions and payment notices need it. OPS-012 says "using existing provider adapter" | P0 card: email adapter plus four transactional templates |
| P2 | Infrastructure with no card: managed cache, WAF, database failover exercise, synthetic probe, cross-region backup copy, browser-test harness, runbooks | Add cards, or explicitly downgrade in doc 07 |
| P3 | Media: no scan card, no review rendition or thumbnail, and a 5-minute signed URL with no refresh for video review | Extend PRD-009; specify grant refresh in doc 04 section 5 |
| P4 | Amendment, cancellation/kill fee, offer decline/expiry: required at P0 (`docs/01:42`, scenario 4), zero occurrences of "amend" in any task file | Decision D-G, then extend PRD-005/006 |
| P5 | Refund and return-payment path: stage exit requires "disputes/refunds demonstrated", but refunds are P1 and provider-only | Add return-payment event to FIN-003, or strike "refunds" from `docs/09:11` |
| P6 | Invoice legal requirements (consecutive series, seller entity, tax fields) left to the engineer | For P0, issue from the accountant's invoicing system; store external number, hash, status |
| P7 | Obligation on acceptance: same transaction or outbox? Docs read either way | Synchronous closed command `record_fixed_fee_earning`; add the grant to FND-003 |
| P8 | Field-level envelope encryption has no spec and no card | Short contract in doc 08 section 4; extend IAM-003 with negative decrypt tests |
| P9 | Erasure never deletes the identity provider's copy of the user | Add the step to `docs/08:104`; name the P0 processor list in REG-011 |
| P10 | Frontend hosting account is not in the threat model, though it can serve script that rides every session, including staff | Add a threat row and controls in doc 07: SSO and MFA, CI-only production promotion, deploy alerts |
| P11 | P0 gate evidence depends on P1/P2 features (agency revocation, SCIM, integration callback) | Restate REL-002 as the P0 subset |
| P12 | 99.9% end-to-end target against a multi-dependency chain and no 24-hour cover | 99.5%, or 99.9% in staffed hours; keep the financial invariants absolute |
| P13 | Retry counting ignores that SQS counts receives, not attempts; Fargate kills at about 120 seconds | Attempt count in the database row; high receive count as backstop; checkpoint long jobs |
| P14 | Cost worksheet has no numbers and omits staging, WAF, NAT, endpoints, audit services. Rough estimate is $750 to $1,300 a month against the ₹60,000 assumption (unverified, from memory of list prices) | Fill the worksheet with quoted prices; reconcile docs 10 and 18 |
| P15 | Smaller uncovered requirements: spreadsheet formula neutralisation, separate origin for attachments, audit archive and gap detection, vulnerability-reporting channel, DPIA screening, license expiry alerts, creator statements, portfolio, tenant suspension | Add acceptance lines or cards, or strike for P0 |

## 5. Thinner P0

Revised after D34. The first proposal assumed a handful of hand-picked pilot customers and cut about 25 cards. An open launch has unknown tenants and unknown load, so these cuts are withdrawn: a reduced load test (PLT-012, REL-006), self-service privacy export (REG-005, WEB-007), and the support case view (OPS-013). That leaves about 85 cards. The critical path barely shrinks either way, because media → deletion → restore → assessment is the real spine.

Whether the remaining cuts are acceptable depends on how open the launch is. If sign-up is invite-only at first, all of them hold.

| Demote to P1 | Risk accepted |
|---|---|
| FIN-002 (ledger part), PLT-009, PLT-014 | None at P0: no external money effect exists |
| REG-002 locator and two-cell simulation | Single cell; keep the `home_region` column and cell self-check |
| PLT-011 | Weighted tenant fairness; replaced by per-tenant caps, a global concurrency cap and upload quotas |
| PLT-013 | No response cache; keep the no-store header test |
| OPS-006 to OPS-009, OPS-011 | Metrics by SQL; no evidence graph (D33 calls it a product hypothesis) |
| PRD-003, PRD-014, PRD-015, PRD-016, WEB-006 | Staff curate; samples and messaging stay off-platform at first. Reconsider if launch is self-service |
| FIN-004, FIN-019 | Platform invoices from an accounting tool |

Minimal launch topology: one customer and one staff frontend project; `api` ×2; one `worker` service (dispatcher, scheduler, general consumers) under a database role distinct from the API; media orchestrator plus isolated per-job decoder tasks; two queues with dead-letter queues; Multi-AZ Postgres; one small cache for limits only; three Terraform states.

**Do not cut:** forced RLS with non-owner roles and real-role negative tests; opaque host-only sessions with Origin and CSRF checks; separate staff authentication with MFA and case-scoped grants; in-transaction audit; transactional outbox/inbox; immutable agreement hash; exact-version review; quarantine with immutable promotion; obligation recording; reported-versus-verified payment evidence; decoder isolation; deletion tombstones that survive restore; one timed restore with fencing; the independent assessment.

**Process:** 13-field execution records per task × environment and independent reviewers on 46 P0 cards are not workable for a small team. Lightest version that keeps the guarantees: two-person review and a recorded negative test on about 15 invariant cards (FND-003/004, IAM-003/005/006/008/011, FIN-002/003, PRD-007/010/012, REG-007/011, PLT-005); one evidence record per release-gate row per environment; everything else uses the PR and CI run. Re-estimate with S/M/L/XL plus an external-lead-time field. Put this folder under git.

## 6. Found sound

- Session custody: one authority in PostgreSQL, no second session store.
- RLS context: transaction-local `set_config`, session-scoped state prohibited, pooled-connection tests.
- Browser-to-API boundary: host-only cookie, exact-origin CORS, Origin check plus synchronizer token, previews excluded.
- Login flow: PKCE, state, single-use transaction, return-path allowlist.
- Outbox publish-then-mark with intentional duplicates; inbox and effect in one transaction; no reliance on ordering.
- External-effect protocol and unknown-outcome handling, consistent across docs 04, 05, 06 and 12.
- Upload integrity: pin version, validate, promote to a new immutable key, bind review to it.
- Direct payment correctly avoids custody at P0. All posting examples in 05 balance. All arithmetic in docs 10 and 18 recomputes.
- Restore and financial fencing runbook. CI trust model.
- Workflow engines, SNS, EventBridge, FIFO and agents correctly deferred. All 16 agent cards are P2 and cannot delay P0.
- The task graph is acyclic and phase-consistent; `check_plan.py --self-test` passes (150 tasks, 202 local links).

## 7. Not verified

- Current Indian tax and payment rules, EU DAC7 and payment-services scope. Adviser questions only.
- Identity-provider behaviour (forced re-authentication, factor reporting, email-based identity linking). IAM-001 must settle these.
- AWS and Vercel prices and limits. Figures are from memory of public list prices.
- Legal adequacy of click-acceptance, log retention windows, and transfer mechanisms.
- Real effort per card, which depends on the team.

## 8. Suggested order of work

1. Take decisions D-A to D-J; write the role-to-person table; put the folder under git.
2. Edit the design: B2 to B4 and B16 (data model, state machines, payment evidence, P0 routes), B6 to B10 (contracts, staff plane, sessions, runtime inventory), B11 to B14 (scheduler, fairness, retention, migrations).
3. Re-cut the backlog: validation gate, walking skeleton, missing infrastructure cards, the thinner P0, the dependency rewiring in B15. Run `python3 tasks/scripts/check_plan.py --self-test --write-index`.
4. Start the 13-card foundation slice and the paper versions of IAM-001, PLT-017 and FIN-001.
