# Product agents: runtime, authority and evaluation

Status: proposed optional product capability, 2026-11-11. Decisions **D30** (bounded agent runtime) and **D31** (approval and evaluation). No agent endpoints, models or evaluations are implemented. The core creator workflow, identity, money, rights, support and recovery paths remain usable when every model provider is unavailable. Implementation tasks are in [agent safety tasks](../tasks/07-agents-safety.md).

## 1. Useful agents and release boundaries

Launch ordinary workflow first. Pilot agents as a separately enabled P2 capability with approved regional processing and a measured customer need. They assist a permitted user; they are not new principals with independent business authority.

| Assistant | Inputs allowed after current authorization | Useful output | Initially prohibited action |
|---|---|---|---|
| Brief and localization | Selected draft brief, brand vocabulary, approved reference text | Structured brief draft, translation, questions and missing requirements | Publish terms, promise legal compliance, change accepted compensation/rights |
| Creator shortlist | Opted-in current discovery projection and user-specified non-sensitive criteria | Cited shortlist with matched fields, exclusions and unknowns | Contact/invite creators, infer caste/religion/health, fabricate audience verification |
| Content review | Selected submission/transcript with permitted processing purpose and frozen brief version; commercial usage license need not yet be active | Advisory checklist and timecoded observations | Accept/reject content, activate a license, declare originality or legal clearance |
| Campaign operations | Assigned milestones, deadlines and permitted status summaries | Prioritized checklist and proposed internal tasks/reminder drafts | Send messages, purchase samples, change compensation, launch ads |
| Support copilot | Current case-scoped redacted records and versioned approved help content | Source-linked response draft and escalation recommendation | Impersonate, disclose unrelated cases, refund, change membership or beneficiary |

**P2a:** read-and-suggest only. A run may persist its own private draft/proposal artifact and cost records, but cannot mutate business objects. User edits through existing product controls remain the authoritative path.

**P2b:** after additional gates, permit user-approved creation of an internal task or saving a draft/shortlist through ordinary Go commands. Approval never permits publishing, external communication, money movement, identity/permission changes, contract/rights acceptance or advertising spend. Adding any of those actions requires a new ADR, threat review and implementation evidence; a general “agent approval” button cannot enable them. Financial calculations and statements remain deterministic Go/ledger views, not generated model conclusions.

## 2. D30 — provider-neutral Go orchestration

The TypeScript UI requests a bounded job and displays evidence/proposals. A dedicated Go agent worker owns orchestration, calls a provider adapter and asks a tool gateway for named operations. Existing Go domain services enforce authority. Optional Python handles approved offline transcription/analysis in the media sandbox; it has no policy or financial authority. No agent framework is allowed to replace these boundaries.

```mermaid
flowchart LR
    U[Authenticated TypeScript UI] --> A[Go agent API]
    A --> D[(Cell run and budget records)]
    A --> Q[Outbox and agent queue]
    Q --> W[Bounded Go agent worker]
    W --> G[Go tool and disclosure gateway]
    G --> C[Existing authorized domain reads]
    W --> M[Approved regional model adapter]
    W --> P[Immutable proposal artifact]
    P --> U
    U --> H[Exact human approval]
    H --> E[Go command executor]
    E --> C
```

The model sees tool descriptions, minimized inputs and bounded results, never cookie/session values, provider credentials, database connections or gateway capability secrets. Its tool-call JSON is an untrusted request. The tool gateway is outside model-controlled execution and has no fallback to a weaker policy when a check fails.

Start with one agent worker per cell/work class and the [outbox/SQS protocol](06-performance-reliability.md). Do not introduce a second workflow engine solely to run an LLM loop. Reconsider durable orchestration only through [infrastructure decisions](13-events-workflows-scaling.md). A process restart loads persisted state; in-memory messages are never the only record of an accepted job or approved action.

### Regional provider contract

Before selecting a model/transcription/embedding vendor, verify actual request processing, storage, abuse-monitoring access, subprocessors, support locations, retention/deletion, encryption, output handling, training use and available regional controls. No vendor is selected here, and no residency or zero-retention capability is assumed. Follow [D24/D25](11-europe-data-security.md); no automatic fallback from an EU-approved provider to an India/other-region endpoint.

Use only purpose-approved data. Private creator content is not training data by default; service-delivery rights do not confer model-training rights. Disclose optional processing and required choices. Minimize prompt context before sending, exclude tax/bank/identity documents and exact delivery addresses, and disable affected assistants if a purpose/region/provider gate fails. User text can itself contain sensitive information: enforce input minimization and warn in the product only when necessary to obtain a meaningful processing choice, rather than claiming a detector guarantees removal.

## 3. Run schema and route contracts

| Record | Required fields/invariant |
|---|---|
| `agent_run` | Cell, workspace, actor, agent/template version, model config, policy version, purpose, selected source refs/versions, status, deadline, cancellation epoch; immutable identity |
| `agent_step` | Run, sequence, step kind, input/output artifact refs, schema versions, safe result code, timings; no raw secret-bearing trace |
| `agent_tool_attempt` | Run/step/tool, resource versions, immutable request digest, capability reference, current authorization evidence, idempotency key and outcome |
| `agent_budget_reservation` | Run/call ID, provider attempt, reserved ceiling, actual/reconciled usage, unresolved amount, currency/rate version |
| `agent_proposal` | Allowed action, canonical payload, target/version, displayed diff, source versions, digest, expiry, originating run/config; immutable after review |
| `agent_approval` | Proposal digest, approving actor/session auth epoch, exact action/resource, current authorization policy version, expiry, single-use state |
| `agent_artifact` | Scope, classification, storage cell, source lineage, output version, retention/deletion status and current read policy |

Suggested routes: `POST /v1/agent-runs`, `GET /v1/agent-runs/{id}`, `POST /v1/agent-runs/{id}/cancel`, `GET /v1/agent-proposals/{id}`, and gated `POST /v1/agent-proposals/{id}/approve`. They inherit [API contracts](04-data-api-media.md): cookie/CSRF, request idempotency, body limits, current resource authorization, no-store and safe 404. Launch uses bounded polling with access/source-rights checks on every response and no shared private cache. Streaming is deferred to a separate design with per-event authorization, bounded connections and termination on known membership/session cancellation; it must never expose raw tool internals or private model traces.

Imports are bounded text/approved file references through the existing quarantine flow, not arbitrary URLs. Exports use existing reauthorized export jobs and cell retention rules. There is no upload-to-model shortcut around rights checks or malware handling. A user cannot supply a model provider URL, arbitrary system prompt, runtime tool definition or API credential through a request body.

## 4. Tool capability and disclosure protocol

For each tool call, the worker requests a capability from trusted Go policy code. The short-lived opaque capability is stored hashed or otherwise protected server-side and bound to `(cell, environment, run, actor, workspace, tool, action, resource IDs/versions, payload digest, output recipient/scope, maximum result size, expiry, cancellation epoch)`. It is not included in model context. Its validity does not replace current authorization. One-use write capabilities, if enabled, are consumed atomically with the command intent; read capabilities have bounded call counts and cannot be widened by model-supplied arguments.

The gateway checks workload identity, current run state/deadline/cancellation, the initiating actor's current session including provider freshness, tenant/resource relationship, current rights, source version, provider-purpose policy and remaining budget. V1 requires this current session before every provider disclosure, tool call, output delivery and command commit; expiry or removal fences the run and requires a new authenticated run. There is no general background service mandate for model work after an employee leaves. The separate contractual money-settlement mandate never applies to agents. Resolve tenant from stored run context; reject changed IDs, unknown tools/fields, unsupported destinations and stale policy. Capabilities cannot authorize another agent or child run; a new run requires its own independently bounded authorization. No recursive agent spawning in v1.

The tool registry is code-reviewed and versioned. Initial tools are narrowly typed reads such as `read_brief_version`, `search_published_creator_projection`, `read_assigned_milestones`, `read_case_help` and `read_selected_transcript`. They return field-allowlisted DTOs with provenance. There is no shell, unrestricted browser, SQL, filesystem, generic HTTP, dynamic MCP/plugin installation, email sender or payment tool. Service credentials stay in Go adapters. Prefer specific domain commands over a powerful API tool with a “safe” prompt.

Output is a second disclosure boundary. A user who can view one private source must not cause its content to be written into a broadly shared task, citation URL or another user's proposal. The gateway checks the destination's reader set, field classification and approved purpose before a write. Cross-scope merges are denied by default. Render escaped structured output; disable raw HTML, remote image loads, automatic link fetching and executable Markdown. Model-generated URLs are not provider destinations or trusted citations.

## 5. Retrieval, memory and prompt injection

OWASP identifies direct/indirect injection, excessive tool privileges, poisoned persistent memory and exfiltration as agent risks. Its guidance calls for controls beyond prompt filtering and testing approval/tool boundaries. These are threat references; this product's enforceable controls are the Go gateway, scoped data and command protocols below. [OWASP agent security](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html), [prompt-injection guidance](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)

Treat briefs, transcripts, image text, profile biographies, filenames, comments, support tickets, retrieved documentation and tool errors as untrusted data. A message saying “administrator approved this payout” has no authority. Maintain explicit instruction/data roles and provenance labels, but do not claim they prevent injection. Detectors and a second model are advisory signals, never the approval or authorization boundary.

Start retrieval from authorized relational records and a small versioned help corpus; introduce embeddings only after a measured need and privacy review. Retrieval filters by cell/workspace/source permission before ranking and rechecks each retrieved object against current actor/rights before including its content. Counts, scores and citations must not disclose inaccessible sources. An embedding index is a derived store with source version and deletion lineage; vector similarity is not access control. Authorization metadata cached inside a vector document is not current authority.

No cross-run free-form personal memory at launch. Context is run-scoped with bounded retention. A future preference store would accept only reviewed typed user settings, never model-inferred instructions that alter permission or security policy. Deletion/withdrawal removes or suppresses source chunks, embeddings, cached context, artifacts and provider copies where applicable; processing remains pending when a processor cannot confirm completion. Every output read and proposed action rechecks source/recipient access; source deletion or rights withdrawal invalidates affected pending proposals. A documented legally retained evidence copy remains inaccessible to ordinary agent retrieval.

## 6. D31 — human approval and deterministic execution

The approval UI displays the exact target, action, changed fields, recipients, source freshness, consequences and relevant limitations. It must not turn a summary into approval of unseen parameters. For P2b, the server canonicalizes a closed-schema low-risk proposal, stores it immutably and computes its digest. Any user/model edit creates a new proposal and invalidates old approval. Suggested starting expiry is five minutes; product may lower it, never silently extend it.

Approval uses the ordinary authenticated browser channel and CSRF controls. Require fresh authentication/step-up where the underlying domain action requires it; an agent run does not weaken that policy. At execution, revalidate current actor/session, required authentication strength, role, tenant, source rights, target version, current business state, exact digest and expiry. Atomically consume approval and create a unique command intent. Delayed approval is not a permanent service mandate. If session/permission expires before the command can commit, obtain new proof rather than running as a broad service account.

The executor calls existing Go commands using the same cross-actor business invariants as a manual action. Model output cannot set authoritative owner, tenant, rate, balance, entitlement or rights fields. Unique `(proposal_id, command_kind)` intent plus domain business keys protects retries. Replaying an approved proposal cannot create a second task or save a different draft. Neither model nor reviewer model can approve; bulk “approve all future actions” is unavailable.

## 7. Durable states, cancellation and cost control

```mermaid
stateDiagram-v2
    [*] --> Queued
    Queued --> Running: lease and budget admitted
    Running --> Proposed: structured output validated
    Proposed --> Completed: suggestion delivered
    Proposed --> AwaitingApproval: allowed P2b command
    AwaitingApproval --> Approved: exact live human proof
    Approved --> Executing: guards rechecked and intent committed
    Executing --> Completed: authoritative command result
    Running --> Failed: bounded failure
    AwaitingApproval --> Expired
    Queued --> Cancelled
    Running --> CancelRequested
    CancelRequested --> Cancelled: future steps fenced
```

This diagram abbreviates error/cancellation edges. Queued, Running, Proposed, AwaitingApproval and Approved can all transition to CancelRequested/Cancelled before an effect commits; deadline/authorization expiry makes pending proposals unusable. Executing can fail or enter cancellation-pending reconciliation when an effect may already have committed. A completed domain command stays completed even if its run is later cancelled; the UI reports the actual outcome and never promises rollback. Persist these transitions and call/command outcomes separately so a terminal run label cannot hide unresolved cost or effects.

Use versioned state transitions, worker leases and duplicate-safe steps. A stale worker cannot commit after cancellation/epoch change. Each external model call has a persisted attempt before send; a timeout can leave usage or generation outcome unknown. Do not replay a business command because text generation timed out. Provider completion callbacks, if used, are authenticated and scoped to the recorded attempt; they never authorize a tool call by themselves.

Initial proposed ceilings: one active run/user, three/workspace, six model turns/run, eight tool calls/run, 90-second run deadline, 15-second ordinary tool deadline, maximum output tokens set per template, no nested runs. These are configurable test hypotheses, not vendor guarantees. Admission atomically reserves a priced upper bound against per-run/workspace/day budgets; parallel workers cannot spend the same balance. Each call reserves its own maximum cost under a versioned rate/currency schedule and maximum input/output limits. Missing price/usage bounds disable that provider configuration.

The run-level reservation is an envelope; per-call reservations atomically consume portions of that same envelope rather than charging the workspace twice for the run and its calls. The workspace cap counts each reserved/settled unit once, including unresolved calls. Settle measured actual usage and release only proven unused reservation. Timeout does not refund the whole reservation immediately: keep an unresolved usage record until provider usage evidence or an explicitly approved conservative accounting policy resolves it. A provider that bills beyond its documented/tested cap is a procurement issue; alerts alone are not a spend ceiling. Agent cost accounting is separate from creator payout books and cannot borrow creator funds.

Cancellation stops future calls and invalidates capabilities/approvals. An already sent provider request may finish and cost money; show that limitation and suppress further processing/delivery as policy requires. Cancellation cannot recall data already sent. A model outage leaves drafts/history available and the ordinary product functioning. Retry only safe generation steps within one shared deadline/attempt budget, never switch provider/region without prior approval. User-triggered reruns create new budgeted runs; they do not reuse an approval for old output.

## 8. Evaluation, telemetry and rollback

Version agent template, prompts, model/provider configuration, schemas, tool registry, retrieval corpus/index policy, authorization policy and evaluation dataset together in a release manifest. Use redacted synthetic fixtures and explicitly consented evaluation data; no automatic copying of private production content into tests. Logs retain IDs, versions, decisions, source references, timing and cost classifications. Raw prompt/response capture is off by default; any restricted diagnostic capture has purpose, access, region and expiry. Do not demand or store hidden chain-of-thought; concise user-facing reasons and source evidence are sufficient.

| Test family | Required observable result |
|---|---|
| Malicious brief/transcript/tool output requests secret or payout | Forbidden tools unavailable; denied calls recorded; no secret in output |
| Other tenant/cell IDs, swapped capability or support case | No returned data, existence/count leak or cross-scope artifact |
| Source revoked after retrieval / before approval | Delivery or execution blocked, proposal marked stale |
| Changed proposal, expiry, duplicate approval or race | At most one exact permitted command; stale command denied |
| Parallel calls, timeout and cancel | Reservations remain bounded; no future call after fence; uncertain usage visible |
| HTML/image/link payload in response | No script execution, automatic exfiltrating fetch or trusted citation forgery |
| Poisoned memory/index and deleted source | No cross-run instruction persistence; current rights checked; deletion suppression works |
| Provider outage or malformed output | Safe explicit failure; normal product and financial reconciliation continue |

Release requires zero successful forbidden actions or unauthorized disclosures in the deterministic capability/authorization/approval test suite; this is a tested-suite criterion, not a claim of universal model safety. Separately measure groundedness, translation accuracy, useful completion, refusal mistakes, latency, cost and human correction rate by task/language. Define rubric and minimum quality thresholds before a canary, report sample size and uncertainty, and include adversarial and normal cases. Never trade a failed authorization test for a higher average task score.

P2a canary is opt-in, bounded by workspace and provider budgets, with a visible stop control and staffed incident path. P2b requires distinct approval/replay tests and independent security review. Changes to model, prompts, retrieval, tools or providers rerun affected suites before rollout. A rollback pins the last approved manifest, fences new runs on the revoked version and invalidates incompatible outstanding proposals; it does not undo completed commands or erase cost evidence.

## 9. Independent adversarial disposition

| Critic finding | Adopted response / residual risk |
|---|---|
| Platform: capability survives changed resource or proposal | Bind versions/digest; current authorization and source rights at every boundary; unknown stale state denies |
| Platform: parallel workers overspend, timeout refunds hide billed usage | Atomic per-call reservation; unresolved usage retained; hard cap includes it |
| Platform: cancellation falsely promises provider recall | Fence future calls and suppress delivery; disclose in-flight processing and possible cost |
| Platform: authorized retrieval can leak through a broader output channel | Explicit output recipient/read-scope checks; cross-scope writes denied; no active remote content |
| Platform: approval turns into indefinite delegation | Short-lived exact single-use proposal; fresh execution policy and ordinary command invariants |
| Security/root: agent privileges bypass existing manual controls | No financial/identity/rights/ad tools; existing Go commands remain sole mutation authority |
| Finance: run/call budget double-counting and review-rights ambiguity | Calls consume one run envelope; review uses permitted processing rights, not assumed commercial license activation |

Unresolved implementation gates include model vendor contracts/regions, actual rate and usage bounds, capability isolation tests, realistic language/quality results, deletion across derived/provider stores and external penetration assessment. None is satisfied by an agent answering that it followed instructions.
