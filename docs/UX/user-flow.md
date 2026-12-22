# Byfolk User Flow & Personas

## User Personas

### 1. Brands

#### Brand Owner

- **Role:** Founder, Head of Growth, or Marketing Lead (`owner` role in the brand organization).
- **Primary goal:** Verify the company, delegate campaign execution safely to teammates, and ensure licensed creator assets are paid for cleanly.
- **Entry trigger:** Needs repeatable, legally clear creator assets without ad-hoc DMs, scattered contracts, or shared logins.
- **Steps touched:** Step 1 (org setup, brand checks, teammate access), Step 2–4 (optional oversight), Step 5 (payment settlement).

#### Brand Teammate / Reviewer

- **Role:** In-house Brand Manager, Creative Producer, or Performance Marketer (`member` role in the brand organization).
- **Primary goal:** Draft briefs, commission multiple creators quickly, manage product samples, and turn around clean, usable assets on schedule.
- **Entry trigger:** Invited by the Brand Owner via verified company email to collaborate on product workspaces.
- **Steps touched:** Step 1 (joins org, drafts/previews briefs), Step 2 (sources/invites creators or creator agencies, sends offers), Step 3 (ships samples, tracks deadlines), Step 4 (reviews watermarked previews, requests revisions, approves), Step 5 (downloads final assets, tracks settlement).

---

### 2. Creator Agencies

#### Creator Agency Owner

- **Role:** Founder or Managing Partner of a talent/UGC agency (`owner` role in a separate Creator Agency organization).
- **Primary goal:** Set up the agency org, invite talent managers, affiliate with independent creators, get vetted for Byfolk's curated roster, and run brand deals cleanly at scale.
- **Entry trigger:** Signs up to represent affiliated creators on Byfolk, or is direct-invited by a brand for a campaign.
- **Steps touched:** Step 1 (creates agency org, invites talent managers, approves/sends creator affiliation links, completes agency vetting), Step 2–4 (oversight or direct deal management), Step 5 (tracks agency/creator payouts).

#### Talent Manager

- **Role:** Agency Account or Talent Manager (`member` role in a Creator Agency organization).
- **Primary goal:** Manage creator affiliations, review and accept brand offers on behalf of affiliated creators, coordinate product samples and deadlines, and keep deliverables moving through review.
- **Entry trigger:** Invited into their Creator Agency organization by the Agency Owner.
- **Steps touched:** Step 1 (joins agency org, sends/approves creator affiliation requests), Step 2 (receives and evaluates offers routed to the agency; accepts or declines), Step 3 (confirms agreement terms on the creator's behalf, coordinates sample receipt), Step 4 (can upload bundled versions and manage revision feedback alongside the creator), Step 5 (tracks settlement).

---

### 3. Creators

#### Discovery Creator

- **Role:** Independent UGC or commercial creator looking to be discovered by vetted brands.
- **Primary goal:** Showcase language and format strengths to legitimate brands, get clear written terms up front, and get paid reliably for approved work.
- **Entry trigger:** Signs up independently on Byfolk to join the curated discovery roster.
- **Steps touched:** Step 1 (builds private profile, previews brand-facing fields, submits for curated roster), Step 2 (receives and evaluates private offers), Step 3 (accepts terms, confirms sample receipt), Step 4 (uploads bundled versions, handles bounded revisions), Step 5 (receives payment).

#### Direct-Invited Creator

- **Role:** Independent creator already known to a brand (via social, referral, or prior work) who is not on Byfolk's roster.
- **Primary goal:** Review a specific offer quickly with zero onboarding friction, deliver the work under clear terms, and get paid without being forced into a public marketplace.
- **Entry trigger:** Receives a private Byfolk offer link from a brand.
- **Steps touched:** Step 1 (verifies identity as intended recipient), Step 2 (reviews frozen offer terms before building any profile; accepts or declines), Step 3 (completes minimal agreement details, confirms terms; roster stays optional), Step 4 (uploads bundled versions, responds to revision feedback), Step 5 (receives payment).

#### Represented Creator

- **Role:** Independent creator who owns their own Byfolk profile and is linked to a Creator Agency via mutual affiliation (shown as an agency tag on their profile).
- **Primary goal:** Focus on producing great content from a clear brief and checklist while their affiliated agency handles deal review, terms, and administration.
- **Entry trigger:** Sends an affiliation request to a Creator Agency or accepts an affiliation invite from one.
- **Steps touched:** Step 1 (owns independent profile, links with agency via request/invite so the agency tag appears on their profile), Step 3 (reads brief & checklist, receives product sample and can confirm receipt), Step 4 (uploads bundled versions and reads revision feedback alongside their Talent Manager), Step 5 (sees approved asset and payout status).

---

### Internal Operator: Byfolk Staff (Ops / Trust & Safety)

- **Role:** Internal Byfolk operations and trust reviewer.
- **Primary goal:** Keep the marketplace high-trust by vetting brands, creator agencies, and roster creators, unblocking stalled assignments, and resolving disputes fairly.
- **Entry trigger:** New brand eligibility submission, creator/agency roster opt-in, overdue/silent review escalation, post-acceptance cancellation dispute, or payment dispute.
- **Steps touched:** Step 1 (brand checks, agency vetting & roster curation), Step 3–4 (overdue, cancellation & silent-review escalations), Step 5 (payment dispute resolution & eligibility enforcement).

---

## End-to-End UX Flow Chart

```mermaid
flowchart TD
    subgraph S1["1. Get Ready"]
        B1["Brand Owner creates Brand Org & Product Workspaces"] --> B2["Invites Brand Teammates"]
        B1 --> B3["Submits Brand Checks"]
        B3 --> B4{"Staff Brand Check"}
        B4 -- "Pending / Action Needed" --> B5["Draft & Preview Briefs Only"]
        B4 -- "Approved" --> B6["Brand Org Eligible to Commission"]

        C1["Creator signs up (Independent Profile)"] --> C2["Builds Private Profile & Previews Fields"]
        C2 --> C3{"Opt into Discovery?"}
        C3 -- "Yes" --> C4{"Staff Roster Curation"}
        C4 -- "Approved" --> C5["Individual Creator Card on Curated Roster (Shows Agency Tag if Affiliated)"]
        C3 -- "No" --> C6["Profile Stays Private"]

        A1["Creator Agency creates separate Agency Org"] --> A2["Invites Talent Managers & Completes Staff Agency Vetting"]
        A2 -. "Mutual Affiliation (Creator Request or Agency Invite)" .-> C2
    end

    subgraph S2["2. Find a Creator & Make an Offer"]
        B6 --> O1["Product Brief"]
        O1 --> O2["Browse Curated Roster (Individual Creator Cards)"]
        O1 --> O3["Invite Someone You Know (Creator or Creator Agency)"]
        C5 -.-> O2
        O2 --> O4["Send Private Offer (1..N Creators)"]
        O3 --> O4
        O4 --> O4R{"Represented by Agency?"}
        O4R -- "No" --> C7["Independent Creator Verifies Identity & Views Frozen Terms"]
        O4R -- "Yes" --> A5["Creator Agency (Talent Manager) Views Frozen Terms"]
        C7 --> O5{"Accept or Decline?"}
        A5 --> O5
        O5 -- "Decline / Auto-Expire / Brand Withdraws" --> O6["Offer Closed"]
    end

    subgraph S3["3. Start Work"]
        O5 -- "Accept" --> W1["Creator or Agency Completes Agreement Details & Confirms Terms"]
        W1 --> W2["Agreement Copy + Checklist + Assignment Created (Creator Has Read Access)"]
        W2 --> W3{"Product Sample Required?"}
        W3 -- "Yes" --> W4["Brand Ships Sample to Creator -> Creator or Agency Confirms Receipt -> Deadline Starts"]
        W3 -- "No" --> W5["Fixed Deadline Active"]
        W4 --> W6["Creator Produces Deliverables"]
        W5 --> W6
        W6 --> W7{"Missed Deadline or Cancellation?"}
        W7 -- "Yes" --> W8["Extend Deadline or Mutual / Staff-Mediated Cancellation"]
        W8 -- "Extended" --> W6
    end

    subgraph S4["4. Submit & Review"]
        W7 -- "No" --> R1["Creator or Talent Manager Uploads Bundled Version Privately"]
        R1 --> R2{"Processing Succeeded?"}
        R2 -- "Failed" --> R3["Free Replacement Upload (No Revision Spent)"]
        R3 --> R1
        R2 -- "Ready" --> R4["Brand Reviewer Views Watermarked Preview (No Raw Download)"]
        R4 --> R5{"Reviewer Action"}
        R5 -- "No Response Past Window" --> R6["Reminders -> Staff Escalation"]
        R6 --> R5
        R5 -- "Request Revision (Within Cap)" --> R7["Feedback Attached to Immutable Version"]
        R7 --> R1
        R5 -- "Revisions Exhausted & Unsatisfied" --> R8["Approve As-Is or Mutual Close / Staff Escalation"]
    end

    subgraph S5["5. Use the Asset & Pay"]
        R5 -- "Approve Exact Version" --> P1["License Activated + Raw Unwatermarked Download Unlocked"]
        P1 --> P2["Payment Obligation Recorded & Settled"]
        P2 --> P3["Assignment Complete"]
    end
```

---

## Core User Flow

| Step | Brand experience | Creator & Creator Agency experience |
| --- | --- | --- |
| **1. Get ready** | The Brand Owner creates one organization for the company, invites teammates, and creates product workspaces. Every teammate signs in with their own account (`owner` or `member` role) and can work across multiple brand organizations without permissions leaking between them. While Byfolk staff review the company's brand checks (`pending`, `action needed`, or `rejected`), teammates can save, reopen, and preview draft briefs. | **Creators** always live independently: a creator sets up their own private profile, previews brand-facing fields, and optionally submits for staff-curated discovery. **Creator Agencies** create their own separate Agency organization (Owner + Talent Managers) and complete staff vetting. A creator affiliates with an agency via mutual **request or invite**, which adds an **agency tag** to the creator's profile. **Direct-invited creators or agencies** bypass roster curation and go straight to their offer after verifying they are the intended recipient. |
| **2. Find a creator and make an offer** | From a product brief, an eligible brand selects **Find a creator** to browse the staff-curated roster of individual creator cards (filtered by language and content format; represented creators show their agency affiliation), or chooses **Invite someone you know** (direct-inviting a creator or creator agency). One brief can commission multiple creators in parallel. Offers are private and strictly accept/decline in v1; unaccepted offers can be withdrawn and auto-expire. | Before filling out a profile, the invited creator — or the **Creator Agency's Talent Manager** for a represented creator — views the frozen offer terms: commissioning brand, product, deliverables, fee and currency, deadline (fixed or sample-anchored), revision allowance, sample arrangements, and usage rights. They can decline immediately or continue toward acceptance. |
| **3. Start work** | Once accepted, the assignment appears in the brief's product workspace with its next action. If a physical product sample is required, the brand ships it to the creator's address and tracks receipt confirmation. If a deadline is missed, the assignment enters an overdue state where the brand can extend the deadline or request cancellation/staff mediation. | To accept, the independent creator — or the **Creator Agency** on a represented creator's behalf — completes the required agreement details and confirms the terms. An agreement copy and checklist with deliverables and deadlines are created (represented creators get read access). When a sample is required, the delivery clock starts once the creator or agency confirms receipt. Joining the discovery roster stays optional. |
| **4. Submit and review** | The brand reviewer opens the submitted bundle in a watermarked, preview-only view (no raw file download before approval), then approves the version or requests specific changes within the agreed revision allowance. Feedback stays attached to that immutable version. Once revisions are exhausted, there are no free extra rounds (approve as-is or mutually close/escalate). Silent reviewers trigger reminders and staff escalation rather than auto-approval. | The creator — or their **Talent Manager** — uploads all agreed deliverables for the assignment as one versioned bundle privately. If processing fails, a replacement can be uploaded without spending a revision. When processing succeeds, the submission is ready for review. If a revision is requested, either the creator or Talent Manager reads the feedback and submits a new version. |
| **5. Use the asset and pay** | Approving the exact asset version atomically activates its agreed license, unlocks raw unwatermarked downloads, and records the amount owed. *(Exact in-platform payment settlement mechanics to be finalized next.)* | The creator (and their Creator Agency, if represented) sees the approved asset, activated license, and payment status for the agreed fee. *(Exact in-platform payout mechanics to be finalized next.)* |

---
