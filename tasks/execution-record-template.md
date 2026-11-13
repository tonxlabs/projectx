# Task execution evidence template

Copy into the delivery tracking system or a release evidence folder when implementation begins. This is an empty template, not a completed task.

| Field | Record |
|---|---|
| Task and decision IDs | IDs from the backlog and architecture register |
| Scope | Cell, environment, capability, legal entity/provider where relevant |
| Owner / independent reviewer | Named people, not just team roles |
| State | Not started / in progress / blocked / done / deferred, with reason |
| Inputs | Source commit, artifact digest, IaC/config version, schema/provider/policy versions |
| Dependencies | Evidence references proving required upstream work in this scope |
| Change | Small implementation summary and affected threat boundaries |
| Acceptance evidence | Reproduction command, expected/observed result and durable output reference per criterion |
| Negative/failure tests | Denied authorization, concurrency, replay, outage or abuse case appropriate to scope |
| Data handling | Sanitized fixtures; restricted evidence location/retention; no secrets or raw customer data in tickets |
| Operations | Metrics/alerts, runbook, support effect and rollback/kill-switch behavior |
| Residual findings | Severity, reproduction, named remediation owner/card, deadline and compensating control |
| Decision | Reviewer disposition, timestamp and evidence expiry/retest trigger |

External capability failures reopen the relevant design. A provider saying “supported” is not a substitute for operation-specific conformance evidence. Completion of one task does not authorize unrelated deployment, real payments, messaging, data transfer or agent tools; activation follows the separately approved capability release record.
