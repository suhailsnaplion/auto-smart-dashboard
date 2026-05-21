# Product Requirements Document (PRD)
# Module 4 — Data Pipelines, CDP & DMP

## Document Control
| Field | Value |
|---|---|
| Document ID | PRD-CMP-MOD4-v1.0 |
| Version | 1.0 |
| Date | 24 March 2026 |
| Owner | [Product Lead — ACTION REQUIRED] |
| Approvers | Engineering Lead, Data/Analytics Lead, Business/Revenue Lead |
| Status | Draft |
| Platform | Campaign Management Platform (CMP) |
| Module | Module 4 — Data Pipelines, CDP & DMP |

---

## 1. Introduction

### 1.1 Scope

This PRD defines the Data Pipelines, Customer Data Platform (CDP), and Data Management Platform (DMP) module of the CMP. It covers how user and lead data is collected, enriched, scored, segmented, and made available for campaign targeting and reporting.

**In Scope:**
- Lead ingestion data pipeline (all verticals — including non-Auto/Education currently unsupported)
- Behavioral signal collection from on-platform user activity
- User identity graph — profile stitching across signals (email, phone, cookie, device ID)
- User affinity scoring (category-level interest scoring)
- Propensity scoring (likelihood to convert, churn risk, estimated LTV)
- Rule-based CDP segmentation (all verticals)
- Lookalike audience generation (seed: top 10K converted users)
- Audience export (CSV download, Meta Custom Audiences, future Google Customer Match)
- Postback processing expansion (currently 3 verticals → all verticals)

**Out of Scope:**
- Real-time streaming pipelines (Kafka event streaming — future)
- DSP/programmatic audience buying
- Third-party data enrichment (buying external DMP data)
- Cashback engine data flows (separate module)

| Teams Involved | Impact on Platform | Impact on Verticals |
|---|---|---|
| Engineering (Data), ML/Data Science, Product | Data layer serving all modules | Auto, Real Estate, Education, Electronics, and all future verticals |

### 1.2 Definitions and Acronyms
| Term | Definition |
|---|---|
| CDP | Customer Data Platform — a unified database of user profiles built from first-party data |
| DMP | Data Management Platform — audience management and segmentation layer, often using anonymous signals |
| User Identity Graph | A connected graph resolving multiple identifiers (email, phone, cookie, device) to a single user profile |
| Affinity Score | A 0–100 score estimating a user's interest level in a given product category |
| Propensity Score | A 0–1 probability estimate of a user completing a target action (conversion, churn) |
| LTV | Lifetime Value — estimated total revenue from a user over their relationship with the platform |
| Lookalike Audience | A new audience modeled to be similar to a seed audience of high-value users |
| Postback | A server-side HTTP callback from an advertiser's CRM to the platform, confirming a lead qualification or sale |
| Signal | A data point about user behavior (explicit: search query; implicit: dwell time, category visit) |
| Enrichment | Appending additional derived or inferred data to a user profile (e.g., inferred city from IP, inferred intent from behavior) |

### 1.3 References
- [Research Summary](./RESEARCH-SUMMARY.md)
- [Module 1 PRD — Campaign Configuration](./PRD-MODULE1-CAMPAIGN-CONFIG-v1.0.md)
- [Module 2 PRD — Campaign Automation & Activation](./PRD-MODULE2-AUTOMATION-ACTIVATION-v1.0.md)
- [Module 5 PRD — Reporting & Analytics](./PRD-MODULE5-REPORTING-ANALYTICS-v1.0.md)

---

## 2. Product Overview

### 2.1 Product Vision

Build a proprietary first-party data layer that turns every user interaction on the platform into a competitive advantage. The CDP must power smarter campaign targeting (so advertisers get better ROI), the DMP must generate audiences that can be exported to external channels, and the scoring engine must predict high-value users before they convert — enabling proactive targeting rather than reactive lead collection.

### 2.2 Product Objectives
- Extend lead data pipelines from 3 verticals (Auto, Education, Real Estate) to all active campaign verticals
- Build a unified user identity graph that resolves anonymous visitors to known users across sessions and devices
- Produce affinity and propensity scores for all platform users that can be used as campaign targeting criteria
- Enable rule-based segment creation with a self-serve UI for campaign managers
- Generate lookalike audiences from top converters for use in Meta Custom Audiences
- Replace manual data manipulation for client qualifications by automating postback-based CPQL/CPS flows

### 2.3 Target Users / Personas

**Persona 1 — Campaign Manager (Internal)**
- Uses CDP segments as targeting criteria when configuring campaigns (Module 1)
- Needs: clear segment names, user counts, and freshness indicators — not underlying model details

**Persona 2 — Data Analyst / Data Scientist (Internal)**
- Builds and monitors scoring models, creates new segmentation rules, interprets audience quality
- Needs: access to raw signals, model performance metrics, and segmentation accuracy reports

**Persona 3 — Business/Revenue Manager (Internal)**
- Wants to understand audience quality and its impact on campaign performance
- Needs: high-level dashboards showing segment sizes, score distributions, lookalike match rates

### 2.4 User Stories
- As a Campaign Manager, I want to select a CDP segment (e.g., "Delhi Auto In-Market users") as a targeting criterion when creating a campaign so that I reach only high-intent users.
- As a Data Scientist, I want to see the inputs and outputs of the propensity model for each user so that I can debug scoring anomalies.
- As a Campaign Manager, I want to export a lookalike audience of our top Auto converters as a Meta Custom Audience so that Meta can find similar users for our CPL campaigns.
- As a Campaign Manager, I want postback confirmations from client CRMs to automatically qualify leads in our system so that we don't manually reconcile CPQL campaigns against client spreadsheets.

### 2.5 Key Success Metrics (Measurable)

| Metric | Current Baseline | Target (Post-Launch) |
|---|---|---|
| Verticals covered by lead pipeline | 3 (Auto, Education, Real Estate) | All active campaign verticals (4 at MVP, extensible) |
| User profiles with resolved identity | Auto + E-commerce only | All verticals, all users with ≥ 1 known identifier |
| Affinity score coverage | Auto + E-commerce | All verticals, all users with 5+ page views |
| Segment creation time | [Estimated — no baseline] | < 10 minutes per segment (self-serve, no engineering needed) |
| Postback qualification automation | Manual reconciliation | 100% of CPQL/CPS postbacks auto-processed, zero manual intervention |
| Lookalike match rate on Meta | [Estimated — no baseline] | > 50% match rate on seed audience (phone/email hash) |
| Propensity model accuracy | [Estimated — no baseline] | AUC-ROC > 0.72 for convert propensity model |

---

## 3. Market Analysis

### 3.1 Problem Statement

The platform's data layer is fragmented — enrichment and scoring exist for two verticals (Auto, E-commerce) while the growing campaigns in Education, Real Estate, and Electronics have no comparable targeting intelligence. Campaign managers target at city level only, with no ability to layer user intent signals. Client CPQL/CPS qualification is a manual reconciliation exercise. This means:
1. Lower campaign performance (targeting cold audiences instead of high-intent users)
2. Operational overhead for CPQL/CPS reconciliation
3. Inability to prove audience quality to advertisers or justify premium CPL rates
4. No differentiation vs. third-party platforms (Google/Meta) on audience targeting

### 3.2 Competitive Analysis

| Platform | CDP/DMP Approach | Relevance |
|---|---|---|
| Salesforce Marketing Cloud | Full CDP with real-time unified profiles and Einstein AI scoring | Our scoring engine should target similar output quality; real-time is Phase 3 |
| MoEngage | Behavioral segmentation with RFM + predictive (Sherpa AI) | Their rule-based segment UI is a strong UX reference for our segment builder |
| CleverTap | Live Segments (real-time, event-driven), RFM, Clever.AI propensity | Live segment model is our Phase 2 target; batch/refresh is MVP approach |
| Google Ads Customer Match | Upload email/phone list → Google finds similar users → serve ads | Our lookalike export should target this integration as a primary use case |
| Meta Custom Audiences | Upload hashed email/phone → Meta matches to user profiles → serve ads | Primary export target for lookalike audience generation |

### 3.3 Market Opportunity

A proprietary CDP differentiates the platform from pure adtech intermediaries. Advertisers who trust the platform's audience quality will concentrate more budget here, reducing outflows to Google/Meta for audience-building. Proving higher conversion rates for CDP-targeted campaigns creates a quantifiable ROI story for advertiser retention and premium pricing justification.

---

## 4. Product Requirements

### 4.1 Functional Requirements

#### 4.1.1 Lead Data Pipeline

- **FR1.1 — Lead Ingestion (All Verticals)**
  - Priority: Must Have
  - All leads received (via on-site form, Meta webhook, API) must be written to the central `leads` collection within 60 seconds of receipt
  - Lead record must capture: source, campaign ID, client ID, form fields (name, phone, email, additional), geo (inferred from IP if not provided), timestamp
  - Pipeline currently supports: Auto ✅, Education ✅, Real Estate ✅ — must expand to: Electronics, and any future category added via config
  - Expansion pattern: adding a new vertical requires only configuration (form field mapping + category code) — no code deployment
  - Acceptance Criteria:
    - Given an Electronics CPL campaign receives a form submission, then the lead is processed through the full enrichment and scoring pipeline within 5 minutes

- **FR1.2 — Lead Validation**
  - Priority: Must Have
  - Validation rules applied before storage:
    - Phone: 10-digit Indian mobile number (or E.164 for international future)
    - Email: RFC-822 format validation (if provided)
    - Name: non-empty, max 100 chars, alphanumeric + spaces
  - Invalid leads stored in quarantine with rejection reason — not counted toward campaign target
  - Acceptance Criteria:
    - Given a lead is submitted with an invalid phone number (e.g., 12345), then it is stored in quarantine with reason `invalid_phone`
    - Given a valid lead, then it passes through enrichment and scoring pipeline

- **FR1.3 — Lead Deduplication**
  - Priority: Must Have
  - Deduplication window: 30 days (configurable per client)
  - Deduplicate by: normalized phone number AND campaign ID combination
  - If duplicate detected within window: lead stored as duplicate, not counted toward target, not delivered to client
  - Cross-campaign deduplication: optional flag per client (same phone submitted to multiple campaigns for same client → flag, don't count as multiple)
  - Acceptance Criteria:
    - Given the same phone submits a lead for Campaign A on Day 1 and Day 15, then Day 15 lead is marked as duplicate (within 30-day window)
    - Given the same phone submits for Campaign A and Campaign B (same client), when cross-campaign dedup is enabled for that client, then only one lead is counted

#### 4.1.2 Behavioral Signal Collection

- **FR2.1 — Signal Collection via Tracking Pixel**
  - Priority: Must Have
  - A lightweight 1×1 tracking pixel / JS snippet deployed on platform article pages captures:
    - Page view (URL, category, article ID, timestamp)
    - Scroll depth (0%, 25%, 50%, 75%, 100%)
    - Click events on tracked elements (CTA buttons, ad units, product links)
    - Search query (if user uses platform search)
    - Session ID, device type, browser fingerprint (for identity resolution)
  - Events sent to a CMP event ingestion endpoint (POST /api/v1/events/user-activity)
  - Acceptance Criteria:
    - Given a user reads an Auto article for 2 minutes and scrolls to 75%, then a page_view event with scroll_depth=75 and category=auto is recorded in the user's event stream

- **FR2.2 — Signal Schema**
  ```json
  {
    "eventType": "page_view | scroll | click | search | form_view | form_submit",
    "sessionId": "string (UUID per browser session)",
    "deviceId": "string (persistent cookie or fingerprint)",
    "userId": "string | null (resolved user ID if known)",
    "timestamp": "ISODate",
    "properties": {
      "url": "string",
      "category": "string",
      "articleId": "string | null",
      "scrollDepth": "integer (0-100) | null",
      "elementId": "string | null (for click events)",
      "searchQuery": "string | null"
    }
  }
  ```

#### 4.1.3 User Identity Graph

- **FR3.1 — Identity Resolution**
  - Priority: Must Have
  - Resolution signals in priority order: Phone number → Email address → Cookie ID → Device fingerprint
  - When a user submits a lead form with phone + email, resolve all prior sessions linked to the same cookie/device to that user profile
  - Identity resolution creates/updates a `userProfile` document — appending all matched signals to the profile
  - Acceptance Criteria:
    - Given sessionId ABC has 50 Auto article views, when the same user submits a lead form with phone 9876543210, then all 50 events are attributed to the user profile linked to that phone number
    - Given two separate cookies are found to map to the same phone number, then both session histories are merged under that profile

- **FR3.2 — Cross-Device Matching**
  - Priority: Should Have (Phase 2)
  - If the same user logs in on mobile and desktop, their device IDs can be linked
  - At MVP: same-cookie-session tracking only; cross-device by deterministic match (same phone/email found in both sessions)

- **FR3.3 — User Profile Schema (MongoDB)**
  ```json
  {
    "_id": "ObjectId",
    "profileId": "string (UUID — stable internal ID)",
    "identifiers": {
      "phones": ["normalized E.164 phones"],
      "emails": ["normalized lowercase emails"],
      "cookieIds": ["array of resolved cookie IDs"],
      "deviceIds": ["array of device fingerprints"]
    },
    "demographics": {
      "inferredCity": "string | null",
      "inferredState": "string | null",
      "deviceType": "enum: mobile | desktop | tablet",
      "browser": "string"
    },
    "behaviorSummary": {
      "totalPageViews": "integer",
      "totalSessions": "integer",
      "firstSeen": "ISODate",
      "lastSeen": "ISODate",
      "categoryViews": {
        "auto": "integer",
        "real_estate": "integer",
        "education": "integer",
        "electronics": "integer"
      },
      "searchQueries": ["last 20 search queries"]
    },
    "scores": {
      "affinity": {
        "auto": { "score": 0, "updatedAt": "ISODate" },
        "real_estate": { "score": 0, "updatedAt": "ISODate" },
        "education": { "score": 0, "updatedAt": "ISODate" },
        "electronics": { "score": 0, "updatedAt": "ISODate" }
      },
      "propensity": {
        "convertProbability": "number (0-1)",
        "churnRisk": "enum: low | medium | high | null",
        "estimatedLTV": "number (₹) | null",
        "modelVersion": "string",
        "scoredAt": "ISODate | null"
      }
    },
    "segmentMemberships": ["array of segmentIds this user belongs to"],
    "leadHistory": ["array of lead IDs submitted by this user"],
    "conversionHistory": ["array of campaign IDs where user converted"],
    "createdAt": "ISODate",
    "updatedAt": "ISODate"
  }
  ```

#### 4.1.4 Affinity Scoring Engine

- **FR4.1 — Affinity Score Computation**
  - Priority: Must Have
  - Computes a per-category affinity score (0–100) for each user profile
  - Score is computed from weighted behavioral signals:

  | Signal | Weight (example) |
  |---|---|
  | Article page view (category match) | +2 per view (max 20) |
  | Article scroll depth > 75% | +3 (deep engagement) |
  | Click on category ad unit | +5 |
  | Search query containing category keyword | +8 |
  | Lead form view (without submission) | +10 |
  | Lead form submission (strongest intent signal) | +20 |
  | Recency decay: signal > 30 days old | ×0.7 decay multiplier |
  | Recency decay: signal > 90 days old | ×0.3 decay multiplier |

  - Score refreshed: on every new signal event (async, within 15 minutes)
  - Acceptance Criteria:
    - Given a user has viewed 10 Auto articles and submitted an Auto lead form, their auto affinity score should be > 40
    - Given a user has no activity in 90 days, their affinity scores decay toward 0

- **FR4.2 — Affinity Segment Thresholds (Admin-configurable)**
  - Priority: Must Have
  - Thresholds for segment labels:
    - 80–100: "High Intent" (in-market, actively seeking)
    - 50–79: "Interested" (engaged, contextually aware)
    - 20–49: "Casual" (occasional visitor)
    - 0–19: "Cold" (minimal engagement)
  - Thresholds configurable per category by an admin without code changes

#### 4.1.5 Propensity Scoring Engine

- **FR5.1 — Propensity to Convert**
  - Priority: Should Have (can launch as Phase 2 if ML team needs more time, but scoring infra should be in place at MVP)
  - Model type: Gradient Boosting (XGBoost or LightGBM) or Logistic Regression as initial baseline
  - Training data: historical leads + conversion outcomes (from postbacks) — requires 3+ months of postback data per vertical to be statistically reliable
  - Input features:
    - Affinity scores (all categories)
    - Session count in last 7/30 days
    - Lead form views without submission (high-intent signal)
    - Device type, inferred city
    - Time of day/day of week of last active session
    - Previous lead submissions (repeat intent)
  - Output: `convert_probability` (0–1 float)
  - Model refresh: weekly batch re-training using last 90 days of data
  - Acceptance Criteria:
    - Given a user has auto affinity score > 70 and has viewed 3 auto lead forms, their convert_probability should be in the top 20th percentile of the cohort
    - Model AUC-ROC ≥ 0.70 on held-out validation set before production deployment

- **FR5.2 — Churn Risk Scoring**
  - Priority: Should Have (Phase 2)
  - Churn = user was previously active (≥5 page views/month) and has been inactive for 45+ days
  - Churn risk output: `low | medium | high`
  - Used to trigger re-engagement campaigns in Phase 2

- **FR5.3 — Estimated Lifetime Value**
  - Priority: Nice to Have (Phase 2)
  - Estimated LTV based on: historical transaction count, average transaction value (from CPS postbacks), recency
  - Output: `estimated_ltv` in INR
  - Used to prioritize high-value users in targeting

#### 4.1.6 CDP Segmentation

- **FR6.1 — Rule-Based Segment Builder**
  - Priority: Must Have
  - Self-serve UI allowing a campaign manager or analyst to define a segment using rules
  - Rule dimensions available:
    - Category (is in: auto, real_estate, education, electronics)
    - Affinity score (≥, ≤, between — per category)
    - Geo (city is in: [city list])
    - Device type (mobile, desktop, tablet)
    - Has submitted a lead (yes/no, within X days)
    - Has converted (yes/no, within X days)
    - Segment membership (is in segment: [other segment])
    - Convert probability (≥ threshold)
  - Rules combined with AND / OR logic
  - Acceptance Criteria:
    - Given a rule "auto affinity ≥ 70 AND city in [Mumbai, Delhi] AND has not converted in last 30 days", when saved, then the segment shows user count within 15 minutes

- **FR6.2 — Segment Metadata**
  - Priority: Must Have
  - Each segment has: name, description, rule definition JSON, user count, last refreshed timestamp, created by
  - Segments are refreshed: on schedule (every 6 hours) and on-demand (manual refresh)

- **FR6.3 — Segment Available for Campaign Targeting**
  - Priority: Must Have
  - Segments appear as targeting options in Module 1 Campaign Configuration (Phase 2 for targeting, but segment catalog must exist at MVP)
  - When a campaign targets a segment, only users in that segment are served the campaign's ads by ECHO

- **FR6.4 — Segment Export**
  - Priority: Should Have (Phase 2 for Meta/Google, Must Have for CSV)
  - CSV export: download segment as a flat file with anonymized profile data (opt: phone hash, email hash, city)
  - Meta Custom Audience export: POST hashed phone/email list to Meta Marketing API → creates/updates a Custom Audience in Meta Business Manager
  - Acceptance Criteria:
    - Given a segment of 5,000 users is exported to Meta, when the export completes, then a Meta Custom Audience is created/updated in < 30 minutes

#### 4.1.7 Lookalike Audience Generation

- **FR7.1 — Lookalike Generation Pipeline**
  - Priority: Should Have (Phase 2 for full ML model, Must Have for manual seed export)
  - **MVP approach**: Export top 10,000 converted users (ranked by LTV or conversion recency) as a hashed email/phone list → upload to Meta as a Custom Audience → Meta uses its own lookalike algorithm
  - **Phase 2 approach**: ML-based similarity scoring on platform to generate a ranked list of non-converters most similar to converters → export for any channel
  - Seed audience definition: confirmed converters (CPS/CPQL postback received) in last 12 months, ranked by LTV desc, top 10K
  - Accepted Criteria:
    - Given the seed audience export is triggered, when the upload to Meta completes, then a "Lookalike — Top Converters" audience is visible in Meta Business Manager

#### 4.1.8 Postback Processing (All Verticals)

- **FR8.1 — Postback Receiver Endpoint**
  - Priority: Must Have
  - Exposes: `POST /api/v1/postbacks/qualify` and `POST /api/v1/postbacks/convert`
  - Accepts: lead ID (CMP-issued), client secret (authentication), qualification/conversion status, optional revenue value
  - Currently supports: Auto, Real Estate, Education → must expand to all verticals
  - Expansion: vertical-agnostic endpoint — no hard-coded vertical logic; all verticals use same endpoint
  - Acceptance Criteria:
    - Given an Electronics campaign sends a postback for a CPQL event, then the lead is marked `qualified`, counted toward CPQL target, and revenue is attributed

- **FR8.2 — Postback Validation**
  - Priority: Must Have
  - Validate: `client_secret` matches campaign client, `lead_id` exists, lead is not already qualified/converted, lead is not older than 30 days (configurable)
  - Reject any postback that fails validation — return 400 with specific error code
  - Acceptance Criteria:
    - Given a postback is sent with an invalid client_secret, then it returns `401 Unauthorized` and the lead is not modified

- **FR8.3 — Postback Log & UI**
  - Priority: Must Have
  - All postback receipts logged (timestamp, lead ID, status received, response sent)
  - Campaign managers can view postback logs per campaign in the Reporting module
  - Retry detection: if same lead ID sent twice with different statuses → flag as conflict, alert ops team

### 4.2 Non-Functional Requirements

#### 4.2.1 Performance
- **NFR1** — Lead ingestion and initial storage: < 1 second from receipt
- **NFR2** — Enrichment + affinity score update: within 15 minutes of lead/event receipt (async pipeline)
- **NFR3** — Segment user count refresh: within 15 minutes on-demand, every 6 hours scheduled
- **NFR4** — Postback receiver response time: < 500ms P95

#### 4.2.2 Data Integrity
- **NFR5** — No lead should be lost — all incoming leads/events written to raw storage before processing
- **NFR6** — Postback state changes are idempotent — same postback sent twice must not double-count
- **NFR7** — Affinity scores should be monotonically consistent — a user's score should not drop sharply without a clear reason (recency decay is smooth, not step-function)

#### 4.2.3 Privacy & Security
- **NFR8** — PII (phone, email) stored with encryption at rest
- **NFR9** — Exports to Meta/Google must use SHA-256 hashed email and phone — never plaintext PII
- **NFR10** — Segment export logs must record who exported what and when (audit trail)
- **NFR11** — Users who opt out of data collection (future DND/opt-out registry) must be excluded from segment exports and lookalike generation

#### 4.2.4 Scalability
- **NFR12** — User profile collection must be indexed for: phone (unique), email (unique), category affinity scores, segment memberships, updatedAt
- **NFR13** — ML scoring batch job must process 10 million user profiles per run within 4 hours (scaling with profile count growth)

#### 4.2.5 Analytics
- **NFR14** — Pipeline health metrics exposed: leads received/hour, enrichment queue depth, mean enrichment latency, scoring job completion time, segment refresh time
- **NFR15** — Model performance metrics tracked: AUC-ROC per model version, precision/recall, score distribution histograms

---

## 5. User Experience

### 5.1 User Flows

**Flow 1 — Create a Targeting Segment**
```
1. [CDP → Segments] → Click "Create Segment"
2. [Segment Builder]:
   → Enter segment name: "Delhi Auto High-Intent"
   → Add Rule: Category = Auto
   → Add Rule: Affinity Score [Auto] ≥ 70
   → Add Rule: Geo = [Delhi NCR — select cities from list]
   → Add Rule (optional): Has not converted in last 30 days
3. → Logic: AND (all rules must match)
4. → "Estimate Size" button → shows "~12,400 users" (live count)
5. → Click "Create Segment"
6. Segment saved; refreshes automatically every 6 hours
```

**Flow 2 — Export Lookalike Seed to Meta**
```
1. [CDP → Audiences → Lookalike Export]
2. System shows: "Seed: Top 10,000 converters | Last updated: 2 days ago"
3. Click "Export to Meta"
4. [Meta Export Modal]:
   → Select Meta Ad Account (from connected accounts)
   → Set Audience Name: "CMP Lookalike — Top Converters — March 2026"
   → Select hash type: SHA-256 phone + email
5. Click "Export"
6. Progress bar shows: "Hashing... Uploading to Meta API... Done"
7. Confirmation: "Audience available in Meta Business Manager"
```

**Flow 3 — View Postback Quality Dashboard**
```
1. [CDP → Postbacks] → Select campaign: "Auto CPL Q2 — Delhi"
2. Dashboard shows:
   → Total leads: 450
   → Postbacks received: 312 (69.3% qualification rate)
   → Failed postbacks: 8 (error breakdown)
   → Average time from lead → postback: 4.2 hours
   → Client secret: [masked]
3. Click any postback row → see raw payload + CMP response
```

### 5.2 Wireframes / Mockups
`[TBD — Awaiting Design]`  
Key screens:
- Segment builder canvas (rule editor with AND/OR logic)
- Segment list with user count, freshness badge, export button
- Lookalike export modal
- User profile detail view (internal debug/analyst view)
- Postback log table with filter by campaign, status, date

---

## 6. Pipeline Architecture

### 6.1 Lead Enrichment Pipeline (Batch/Async)

```
[Lead Received] 
    → Write to leads collection (raw)
    → Validate (phone, email, required fields)
    → Deduplicate (phone + campaignId, 30-day window)
    → Identity Resolution (match to userProfile via phone/email)
    → Create/Update userProfile
    → Update categoryViews count
    → Queue for scoring (async)
    → [Scoring Worker]
        → Recompute affinity score for matched category
        → If sufficient data: recompute propensity score
    → [Segment Membership Worker]
        → Re-evaluate which segments user belongs to
        → Update segmentMemberships array on userProfile
    → Lead marked as enriched
```

### 6.2 Event Stream Pipeline (Behavioral Signals)

```
[Browser event (pixel/JS)]
    → POST /api/v1/events/user-activity
    → Write to events collection (raw, indexed by sessionId + timestamp)
    → Async: resolve sessionId → userProfile (via cookie registry)
    → Update behaviorSummary on userProfile
    → Queue affinity score refresh
```

### 6.3 Scoring Batch Job (Scheduled — every 6 hours)

```
For each userProfile not scored in last 6 hours:
    → Read behavioral signals (last 90 days)
    → Compute affinity scores (weighted formula)
    → Run propensity model inference (if model deployed)
    → Write scores to userProfile.scores
    → Re-evaluate segment memberships
```

---

## 7. Data Model Summary

See Section 4.1.3 (FR3.3) for full `userProfile` schema.

### 7.1 Segment Schema (MongoDB)
```json
{
  "_id": "ObjectId",
  "segmentId": "string (UUID)",
  "tenantId": "string",
  "name": "string",
  "description": "string",
  "rules": {
    "logic": "enum: AND | OR",
    "conditions": [
      {
        "dimension": "enum: category | affinityScore | geo | device | hasConverted | hasSubmittedLead | convertProbability",
        "operator": "enum: eq | in | gte | lte | between | not_in",
        "value": "any (string | number | array)"
      }
    ]
  },
  "userCount": "integer (last computed)",
  "lastRefreshedAt": "ISODate",
  "isActive": "boolean",
  "createdBy": "string (userId)",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

### 7.2 Postback Log Schema (MongoDB)
```json
{
  "_id": "ObjectId",
  "campaignId": "string",
  "clientId": "string",
  "leadId": "string",
  "postbackType": "enum: qualify | convert",
  "status": "enum: processed | rejected | duplicate | conflict",
  "rawPayload": "object",
  "revenueValue": "number | null",
  "rejectionReason": "string | null",
  "receivedAt": "ISODate",
  "processedAt": "ISODate"
}
```

---

## 8. API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/events/user-activity` | Pixel key | Ingest behavioral event from tracking pixel |
| GET | `/api/v1/cdp/profiles/:profileId` | JWT (analyst) | Get full user profile detail |
| GET | `/api/v1/cdp/segments` | JWT | List all segments |
| POST | `/api/v1/cdp/segments` | JWT | Create new segment |
| GET | `/api/v1/cdp/segments/:id` | JWT | Get segment detail + user count |
| POST | `/api/v1/cdp/segments/:id/refresh` | JWT | Trigger manual segment refresh |
| POST | `/api/v1/cdp/segments/:id/export/csv` | JWT | Export segment as CSV |
| POST | `/api/v1/cdp/segments/:id/export/meta` | JWT | Export segment to Meta Custom Audience |
| POST | `/api/v1/cdp/audiences/lookalike/export` | JWT | Export lookalike seed to Meta |
| POST | `/api/v1/postbacks/qualify` | Client secret | Receive CPQL qualification postback from advertiser |
| POST | `/api/v1/postbacks/convert` | Client secret | Receive CPS conversion postback from advertiser |
| GET | `/api/v1/campaigns/:id/postbacks` | JWT | View postback log for a campaign |

---

## 9. Edge Cases

| Edge Case | Handling |
|---|---|
| Same phone submits leads across multiple clients (different advertisers) | Profiles are shared across the platform — same phone = same profile. Lead records are client-scoped; profile is platform-level. |
| User opts out of tracking | Events ignored, no new profile updates. Existing data anonymized per retention policy. |
| Postback received for a lead older than 30 days | Rejected with code `LEAD_EXPIRED`. Configurable window per client. |
| Propensity model not yet trained for a vertical | `convert_probability` field is null. Clients see `[Scoring not available for this vertical yet]` in segment builder. |
| Segment rule references a vertical not yet deployed | Segment is saved but shows 0 users with a warning badge. |
| Meta export fails (API rate limit or auth error) | Stored as `export_failed` in export log; ops team alerted; manual retry available. |
| Identity resolution conflict (same phone, two different email addresses) | Both emails added to `identifiers.emails` array on the profile. Behavior history is merged. |
| Lead marked qualified but postback arrives after campaign ended | Postback is processed; lead status updated; revenue attributed to closed campaign. |

---

## 10. Scalability Considerations

- **User Profile volume**: 10K leads/day × 365 days = ~3.65M leads/year. Assuming 60% unique first-time users = ~2.2M new profiles/year. At 5 years = ~11M profiles. MongoDB handles this comfortably with proper indexing.
- **Event volume**: 10K leads/day implies ~50K–100K behavioral events/day (users browsing before converting). Timeseries subcollection with TTL index (retain last 90 days of raw events per user) prevents unbounded growth.
- **Scoring batch job**: At 11M profiles, a 6-hour batch job must process ~500 profiles/second. This is achievable with a multi-threaded worker pool (8 workers) reading from MongoDB with index-driven cursor pagination.
- **Segment refresh**: Segments are re-evaluated as MongoDB aggregate queries. With proper indexing on `affinityScore`, `geo`, and `segmentMemberships`, queries over 11M profiles should complete in < 5 minutes.
- **Meta export**: Meta Marketing API accepts audience uploads in batches of 10K. A 500K-user export = 50 sequential API calls. At 1 call/second, completes in ~50 seconds. No bottleneck.

---

## 11. Go-to-Market Strategy

### 11.1 Launch Plan (Phased)
- **Sprint 1**: Lead pipeline expansion (all verticals), postback receiver refactor (vertical-agnostic), postback log UI
- **Sprint 2**: Behavioral event collection (tracking pixel), user profile schema, identity resolution (deterministic, same-session)
- **Sprint 3**: Affinity scoring engine (rule-based weighted model), scoring refresh pipeline
- **Sprint 4**: Rule-based segment builder UI, segment catalog, segment embedding in campaign targeting config
- **Sprint 5**: CSV segment export, Meta Custom Audience export integration
- **Phase 2**: Propensity model (after 90 days of postback data collected), lookalike generation, churn scoring

---

## 12. Constraints and Dependencies

### 12.1 Constraints
- Propensity model requires 90+ days of postback data per vertical — cannot be launched at MVP. Data collection starts at MVP; model deployed in Phase 2.
- Meta export requires the platform's Meta app to have `ads_management` and `pages_manage_ads` permissions in Meta Business Manager.
- Tracking pixel deployment requires coordination with the on-site editorial/CMS team — pixel must be added to article page templates.

### 12.2 Dependencies
- Module 2 (Activation) must deliver postback processing expansion (all verticals) in tandem with this module
- Module 5 (Reporting) reads segment data and postback logs to compute attribution and funnel reports
- Meta API credentials must be set up in the CMP integration settings before any audience export is possible

---

## 13. Approvals
| Role | Name | Signature | Date |
|---|---|---|---|
| Product Manager | [ACTION REQUIRED] | | |
| Engineering Lead | [ACTION REQUIRED] | | |
| Data Science Lead | [ACTION REQUIRED] | | |
| Business / Revenue Lead | [ACTION REQUIRED] | | |

---

## Appendix A — ML Model Notes
- **Initial propensity model**: Train on Auto vertical first (most data). Use gradient boosted trees (XGBoost). Features: 15–20 behavioral + demographic signals. Minimum training set: 5,000 leads with confirmed qualification outcomes.
- **Model serving**: Batch inference only at MVP (scores computed offline, stored on profile). Real-time inference (< 100ms response to API) is Phase 3.
- **Model versioning**: Each trained model tagged with version ID. Profile stores `modelVersion` with score so drift can be tracked when model is retrained.

## Appendix B — AI Generation Metadata
| | |
|---|---|
| AI Generated | 87% |
| Human Edited | 13% |
| Generated By | GitHub Copilot (product-manager agent) |
| Model | Claude Sonnet 4.6 |
| Attribution | Co-authored by Copilot AI Agent |
