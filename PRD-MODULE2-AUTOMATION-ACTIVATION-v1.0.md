# Product Requirements Document (PRD)
# Module 2 — Campaign Automation & Activation

## Document Control
| Field | Value |
|---|---|
| Document ID | PRD-CMP-MOD2-v1.2 |
| Version | 1.2 |
| Date | 30 March 2026 |
| Owner | [Product Lead — ACTION REQUIRED] |
| Approvers | Engineering Lead, Business/Revenue Lead |
| Status | Draft (Revised) |
| Platform | Campaign Management Platform (CMP) |
| Module | Module 2 — Campaign Automation & Activation |

---

## 1. Introduction

### 1.1 Scope

This revision narrows Module 2 to **only what needs to be built now**, based on current system state. Channels already working in production (Auto WhatsApp, Auto AI Calling, manual ECHO activation) are excluded from this build.

**Already Available — Not In Scope for This Build:**

| Feature | Status | Note |
|---|---|---|
| WhatsApp activation — Auto vertical | ✅ Live | No changes needed |
| AI Calling activation — Auto vertical | ✅ Live | No changes needed |
| ECHO on-site activation (manual) | ✅ Manual process works fine | API integration deferred to Phase 2 |
| Vendor activation (automated email briefing) | ✅ Automated emails work fine | Structured workflow deferred to Phase 2 |

**In Scope — To Be Built:**

| Feature | Priority | Notes |
|---|---|---|
| **Meta Lead Ads inbound integration** — webhook, attribution, deduplication, routing | Must Have | Highest priority |
| **DSP activation** — push campaign config to DSP, receive delivery metrics | Must Have | Programmatic buying via external DSPs |
| **WhatsApp activation — Education vertical** | Must Have | Auto is live; Education is next; need-basis per campaign |
| **WhatsApp activation — Real Estate vertical** | Must Have | Need-basis per campaign |
| **WhatsApp activation — Electronics, Lifestyle, Ecommerce** | Must Have | Need-basis; two objectives: lead intent verification + purchase verification |
| **RCS / SMS activation — non-Auto categories** | Must Have | Need-basis; same two objectives; channel waterfall: WhatsApp → RCS → SMS |
| **AI Calling — Real Estate vertical** | Need Basis | Optional per campaign; not mandatory for all RE campaigns |
| **AI Calling — Education vertical** | Need Basis | Optional per campaign; not mandatory for all Education campaigns |
| **Activation status tracking per channel per campaign** | Must Have | Needed for ops visibility |

**Deferred to Phase 2:**
- ECHO API integration (manual activation is sufficient now)
- Structured vendor activation workflow (automated emails are sufficient now)
- Activation scheduling (auto start/stop) — needs further scoping

**Future:**
- Outbound audience push to Meta Custom Audiences
- Vendor self-serve portal

| Teams Involved | Impact on Platform | Impact on Verticals |
|---|---|---|
| Product, Engineering (Backend + Integrations), Ops, DSP Partners | Off-site (WhatsApp, RCS, SMS, AI Calling), Programmatic (DSP), Third-party (Meta) | Auto (unchanged), Real Estate, Education, Electronics, Lifestyle, Ecommerce |

### 1.2 Definitions and Acronyms
| Term | Definition |
|---|---|
| ECHO | Internal first-party ad server controlling on-site inventory (manual activation only in this phase) |
| Meta Lead Ads | Facebook/Meta webhook API delivering leads captured from Meta lead forms in near-real-time |
| WhatsApp BSP | Business Solution Provider — the platform (e.g. Gupshup, WATI, Interakt) through which WhatsApp messages are sent |
| HSM Template | Highly Structured Message — pre-approved WhatsApp message template |
| AI Calling | Automated outbound calling using AI voice agent to engage a lead immediately after submission |
| Disposition | Outcome recorded after an AI calling attempt (interested, not interested, voicemail, etc.) |
| Activation Record | A system record linking a campaign to a specific activation channel with config and status |
| DNC | Do Not Call — user has requested not to be contacted; must be permanently honoured |
| HMAC | Hash-based Message Authentication Code — used to verify Meta webhook authenticity |
| DSP | Demand-Side Platform — a programmatic ad buying platform (e.g. DV360, The Trade Desk, Xandr) through which display/video inventory is purchased at scale |
| RCS | Rich Communication Services — next-generation SMS supporting images, buttons, and read receipts (Android native) |
| Intent Verification | A CMP-controlled messaging interaction that confirms a lead genuinely intended to submit an enquiry |
| Purchase Verification | A CMP-controlled messaging interaction that confirms a transaction or booking was completed by the user |
| Need Basis | A channel or feature that is available on a campaign but NOT automatically active — must be explicitly enabled by the campaign manager per campaign |
| CMP | Campaign Management Platform |

### 1.3 References
- [PRD v1.0 — Campaign Automation & Activation (baseline)](./PRD-MODULE2-AUTOMATION-ACTIVATION-v1.0.md)
- [Module 1 PRD (v1.1) — Campaign Configuration](./PRD-MODULE1-CAMPAIGN-CONFIG-v1.0.md)
- [Module 5 PRD — Reporting & Analytics](./PRD-MODULE5-REPORTING-ANALYTICS-v1.0.md)
- Meta Lead Ads developer documentation (external)
- WhatsApp BSP API documentation (vendor TBD)

---

## 2. Product Overview

### 2.1 Product Vision

Build a unified activation layer where every campaign — regardless of category — can be pushed to the right channel(s) from a single platform: programmatic via DSP, inbound leads via Meta, on-demand engagement via WhatsApp/RCS/SMS, and AI-powered follow-up via calling. No channel is always mandatory; each is enabled on a need basis per campaign by the ops team.

### 2.2 Product Objectives
1. **Meta Lead Ads:** Inbound leads deduplicated, attributed, and delivered to client automatically — replacing unattributed email batches
2. **DSP Activation:** Push campaign briefs and creatives to external DSPs (DV360, The Trade Desk, Xandr) from CMP, and receive delivery metrics back — giving one source of truth for programmatic campaigns
3. **WhatsApp / RCS / SMS for non-Auto categories:** Enable need-basis messaging activation across Education, Real Estate, Electronics, Lifestyle, Ecommerce — controlled by CMP with two standard objectives: (a) Lead Intent Verification and (b) Purchase Verification
4. **AI Calling (need basis):** Make AI Calling available for Real Estate and Education campaigns as an opt-in channel — not mandatory on every campaign
5. **Per-channel activation status tracking:** Every active campaign shows the live status of every enabled channel so ops teams never need to check outside systems

### 2.3 Target Users / Personas

**Persona 1 — Campaign Manager (Ops)**
- Manages activation across multiple clients and verticals simultaneously
- **New need:** see Meta lead flow status per campaign; configure WhatsApp/AI Calling for Education and Real Estate campaigns; see per-channel activation status without switching systems

**Persona 2 — Integration/Engineering Owner**
- Owns Meta webhook endpoint, WhatsApp BSP integration, AI Calling integration
- **New need:** cleanly defined webhook contracts, vertical expansion config (not code change), error handling specs

**Persona 3 — Client / Advertiser (indirect)**
- Receives leads delivered by the platform
- **New need:** leads arrive faster, deduplicated, and correctly attributed — not as unstructured email batches

### 2.4 User Stories

*User stories for ECHO activation, vendor briefing, and campaign auto-start/stop are excluded — either already working or deferred pending clarification.*

- As a Campaign Manager, I want Meta leads to automatically flow into CMP and be attributed to the correct campaign so that I don't receive unattributed lead batches via email. *(Must Have)*
- As an Integration Engineer, I want a clearly defined webhook endpoint for Meta Lead Ads so that I can configure it in Meta Business Manager once and it will work reliably. *(Must Have)*
- As a Campaign Manager, I want to push a campaign's creative, targeting, and budget to a DSP (e.g. DV360) from within CMP so that I don't have to log into the DSP separately to set it up. *(Must Have)*
- As a Campaign Manager, I want DSP delivery metrics (impressions, clicks, spend) to flow back into CMP automatically so that I have one reporting view for all campaign channels. *(Must Have)*
- As a Campaign Manager, I want to optionally enable WhatsApp or AI Calling on a Real Estate or Education campaign on a need basis — not every campaign requires it — so that I can tailor the activation to each client's brief. *(Must Have)*
- As a Campaign Manager, I want to enable Lead Intent Verification messaging for a non-Auto campaign so that leads who did not genuinely intend to enquire are filtered out before being counted toward the target. *(Must Have)*
- As a Campaign Manager, I want to enable Purchase Verification messaging for an Ecommerce or Lifestyle campaign so that the platform can confirm a purchase was completed by the user. *(Must Have)*
- As a Campaign Manager, I want the system to attempt WhatsApp first, fall back to RCS, and finally fall back to SMS for any messaging verification, so that the message reaches the user regardless of their device support. *(Must Have)*
- As a Campaign Manager, I want to see per-channel activation status (Meta: live, DSP: active, WhatsApp: enabled, AI Calling: disabled) for any campaign from a single screen. *(Must Have)*

### 2.5 Key Success Metrics (Measurable)

| Metric | Current Baseline | Target (Post-Launch) |
|---|---|---|
| Meta lead attribution accuracy | Unattributed batches via email (no structured baseline) | > 99% of Meta leads attributed to correct campaign automatically |
| Meta lead delivery latency | Email batch — hours | < 5 minutes from Meta form submission to CMP database |
| Duplicate Meta leads counted toward target | Unknown | 0% duplicates counted (deduped by leadgen_id + phone) |
| DSP campaign setup time (CMP → DSP live) | Manual, 30–60 min per DSP | < 15 minutes from CMP submission to DSP campaign active |
| DSP delivery data latency in CMP reporting | Not available (manual export) | Delivery metrics in CMP within 1 hour of DSP reporting cycle |
| Messaging activation setup time per campaign | N/A | < 10 minutes to configure WhatsApp/RCS/SMS objective and activate |
| Lead intent verification response rate | N/A (not measured) | > 40% of leads respond to intent verification message within 24 hours |
| Purchase verification confirmation rate | N/A | > 60% of purchase events confirmed via messaging within 1 hour |
| AI Calling — need-basis adoption rate (RE + Education) | 0% | Enabled on > 30% of RE and Education campaigns within 3 months of launch |
| Activation status visibility (campaigns with tracked per-channel status) | 0% | 100% of active campaigns show status per channel |

---

## 3. Market Analysis

### 3.1 Problem Statement

Currently, a configured campaign requires manual human action across multiple disconnected systems to go live:
1. Campaign manager logs into ECHO → manually creates the campaign there → no two-way sync with CMP
2. Meta leads arrive via email batches or an informal API setup → no structured attribution
3. Vendor activation is briefed via email → no tracking of whether the vendor acted on it, or when

As campaign volume grows to 200–300 concurrent campaigns, this manual activation process cannot scale. Ops team overhead grows linearly with campaign count rather than being managed by systems.

### 3.2 Competitive Analysis

| Platform | Activation Approach | Relevance to Our Platform |
|---|---|---|
| Google Ads | Fully automated — budget, creative, audience → campaign delivers immediately | Our model is managed-service + ops-driven; full automation is Phase 3+ target |
| Meta Ads Manager | Pixel + CAPI for conversion tracking; Lead Ads webhook for lead delivery | Meta webhook model is our direct reference for inbound lead integration |
| MoEngage | Campaign → multi-channel activation (push, email, SMS, WhatsApp) via single UI | Multi-channel activation UI model is our Phase 2 reference |
| HubSpot | CRM-native workflow — lead enters → automation triggers → channel activation | The vendor activation request workflow can borrow from HubSpot's deal pipeline model |
| Custom Integration Pattern | Many adtech platforms: API-first activation, webhook-based callbacks for delivery events | Our ECHO integration should follow this pattern: push campaign config, receive impression/click callbacks |

### 3.3 Market Opportunity

Building the ECHO API integration removes a significant bottleneck and allows the ops team to manage 3–4× more campaigns without adding headcount. Formalizing Meta Lead Ads integration directly reduces lead leakage and improves attribution quality. These two alone have direct revenue and quality impact.

---

## 4. Product Requirements

### 4.1 Functional Requirements

#### 4.1.1 Activation Record & Status Tracking

- **FR1.1 — Activation Record**
  - Priority: Must Have
  - Every campaign has one or more Activation Records — one per channel
  - An Activation Record captures: campaign ID, channel type, channel-specific config, status, created/updated timestamps
  - Channels supported in this build: `meta_leads_inbound`, `whatsapp`, `ai_calling`
  - Channels deferred to Phase 2: `echo_onsite` (currently manual), `vendor_formal`
  - Acceptance Criteria:
    - Given a campaign has a Meta integration configured, then an activation record for `meta_leads_inbound` is created with status `pending`
    - Given a campaign has both Meta and WhatsApp configured, then two separate activation records are tracked independently

- **FR1.2 — Activation Status Lifecycle**
  - Priority: Must Have
  - States per activation record:
  ```
  [Draft] → [Submitted] → [Active] → [Paused] ↔ [Active]
                                   → [Completed]
                                   → [Failed]
  ```
  - Status transitions driven by: manual ops action, system event (lead target met), or channel integration event (Meta webhook error)
  - Acceptance Criteria:
    - Given a campaign manager manually activates a channel, then the activation record moves from `submitted` to `active`
    - Given a Meta webhook fails 3 consecutive times, then the `meta_leads_inbound` activation record moves to `failed` and an alert is raised

- **FR1.3 — Per-Channel Activation Status Dashboard**
  - Priority: Must Have
  - Ops dashboard shows every campaign with a per-channel status row: channel name, status badge, last update time, lead count (for lead channels), impressions (for display channels — Phase 2)
  - Filter by status, vertical, date range
  - Acceptance Criteria:
    - Given a campaign has Meta live and WhatsApp in error, then the status board clearly shows two rows in different states
    - Given a campaign manager opens any campaign, then they can see per-channel status without leaving CMP

#### 4.1.2 Meta Lead Ads Inbound Integration *(Highest Priority)*

- **FR2.1 — Webhook Receiver Endpoint**
  - Priority: Must Have
  - CMP exposes: `POST /api/v1/webhooks/meta/leads`
  - Meta sends a lead payload within 5 minutes of form submission; CMP must respond with `200 OK` within 10 seconds or Meta retries
  - Write-ahead: raw payload stored to `raw_meta_events` collection before any processing — leads are never lost even if processing fails
  - Acceptance Criteria:
    - Given Meta sends a lead payload, then CMP responds 200 within 10 seconds and stores the raw payload atomically
    - Given the processing pipeline crashes after storing raw payload, then the raw event can be re-processed without data loss

- **FR2.2 — Webhook Signature Verification**
  - Priority: Must Have
  - CMP must verify the `X-Hub-Signature-256` header on every incoming Meta webhook request using HMAC-SHA256 with the configured app secret
  - Payloads failing signature verification are rejected with `403 Forbidden` and logged (not processed)
  - Acceptance Criteria:
    - Given Meta sends a valid signed payload, then CMP processes it
    - Given a payload with a missing or invalid signature arrives, then CMP returns 403 and logs the event with the source IP

- **FR2.3 — Lead Payload Processing & Attribution**
  - Priority: Must Have
  - Meta lead payload fields mapped: `leadgen_id` (unique Meta ID), `form_id`, `page_id`, `adgroup_id`, `ad_id`, user fields (name, phone, email, custom fields)
  - CMP resolves campaign via `form_id → CMP campaign mapping table` (configured via FR2.5)
  - Active-campaign gate: mapped campaign must have status `active` — leads for paused campaigns go to quarantine
  - Unmapped leads (no campaign for form_id) stored in quarantine bucket with alert raised
  - Acceptance Criteria:
    - Given Meta sends a lead with a known form_id where the campaign is active, then the lead is attributed to the correct campaign within 60 seconds
    - Given a lead arrives with a form_id that has no campaign mapping, then it is stored in quarantine and an alert is raised in the ops dashboard

- **FR2.4 — Lead Deduplication**
  - Priority: Must Have
  - Primary dedup: by `leadgen_id` — if same ID received twice, second is silently discarded
  - Cross-channel dedup: by normalized phone number within the same campaign — if same phone submitted via Meta AND on-site within 24 hours, flag as duplicate; count only once toward campaign target
  - Acceptance Criteria:
    - Given Meta retries the same `leadgen_id` after a transient error, then the duplicate is discarded and no error is raised
    - Given a user submits the same phone via Meta and an on-site form within 24 hours for the same campaign, then only one lead is counted toward the target

- **FR2.5 — Meta Form ID Mapping UI**
  - Priority: Must Have
  - Campaign managers map a Meta Ad Form ID to a CMP campaign from within the CMP admin interface
  - One Form ID maps to exactly one active CMP campaign; one campaign can have multiple Form IDs
  - Mapping table: columns `form_id`, `campaign_name`, `vertical`, `status`, `leads_received`, actions (edit / deactivate)
  - Acceptance Criteria:
    - Given a campaign manager adds a new Form ID mapping and Meta sends a lead for that form, then the lead is attributed to the correct campaign
    - Given a mapping is deactivated, then new leads for that form_id are quarantined

- **FR2.6 — Lead Routing to Client**
  - Priority: Must Have
  - After deduplication and attribution, lead is routed to client via existing delivery mechanism (postback URL or API)
  - Lead source tagged as `meta_lead_ads` for attribution
  - Delivery tracked: `delivered`, `failed` (with retry — max 3 attempts, exponential backoff), `quarantined`
  - Acceptance Criteria:
    - Given a valid attributed lead, then it is delivered to the client within 5 minutes of Meta form submission
    - Given delivery fails 3 times, then delivery status is set to `quarantined` and an alert is raised

#### 4.1.3 WhatsApp Activation — Expansion to Education, Real Estate, Electronics, Lifestyle & Ecommerce

*Auto vertical is already live. This section covers what needs to be built for all other verticals.*

> **Need Basis Policy:** WhatsApp activation is NOT automatically enabled on every campaign. Campaign managers explicitly toggle it on per campaign. A campaign without WhatsApp enabled has no WhatsApp activation record.

- **FR3.1 — Vertical-Specific WhatsApp Configuration**
  - Priority: Must Have
  - WhatsApp activation config is per-vertical and per-campaign. Each config contains:
    - `vertical`: `education` | `real_estate` | `electronics` | `lifestyle` | `ecommerce`
    - `enabled`: boolean — must be explicitly set to `true` by campaign manager (default: `false`)
    - `hsm_template_id`: ID of the pre-approved HSM template for that vertical
    - `opt_in_segment_id`: CDP audience segment of opted-in users
    - `messaging_objective`: `lead_intent_verification` | `purchase_verification` | `general_engagement` (see §4.1.6 for verification objectives)
    - `daily_message_cap_per_user`: max messages per user per day (default: 1)
    - `send_window_start` / `send_window_end`: IST delivery window (default: 09:00–21:00)
    - `retry_on_failure`: boolean, default `true`
  - Acceptance Criteria:
    - Given a campaign manager creates a WhatsApp config for an Education campaign with `enabled = true`, then all config fields are validated and saved before activation begins
    - Given `messaging_objective = lead_intent_verification`, then the system sends a verification message (per §4.1.6) instead of a general HSM on new lead receipt
    - Given `enabled = false` (default), then no WhatsApp messages are sent even if a lead is received

- **FR3.2 — HSM Template Management (per Vertical)**
  - Priority: Must Have
  - Templates are pre-approved by the WhatsApp BSP. CMP stores and displays approved templates per vertical
  - Template library UI: list by vertical, show approval status, preview message body with merge fields
  - Templates are read-only in CMP — edits go through BSP; CMP consumes the approved template ID
  - Vertical-specific template requirements:
    - Education: course inquiry CTA, callback request, intent verification question
    - Real Estate: property inquiry CTA, site visit request, intent verification question
    - Electronics / Lifestyle: product interest CTA, purchase confirmation link
    - Ecommerce: order confirmation, purchase verification question
  - Acceptance Criteria:
    - Given a template is approved by the BSP and added to CMP, then it is immediately available for its vertical with a preview
    - Given a campaign manager selects a template, then the exact message text (including merge field placeholders) is shown before saving

- **FR3.3 — WhatsApp Activation Trigger**
  - Priority: Must Have
  - Trigger: new lead received for a campaign where `whatsapp.enabled = true` → send WhatsApp message to the lead's phone if phone is in the opt-in segment, within the send window
  - If phone is NOT in opt-in segment → skip WhatsApp (log skip, no message sent)
  - If `messaging_objective` is `lead_intent_verification` or `purchase_verification` → route to §4.1.6 verification flow instead of standard HSM
  - Acceptance Criteria:
    - Given an Education lead arrives for a WhatsApp-enabled campaign and the phone is in the opt-in segment, then a WhatsApp message is queued within the send window
    - Given WhatApp is not enabled on the campaign (`enabled = false`), then no message is sent regardless of lead source

- **FR3.4 — WhatsApp Delivery Tracking**
  - Priority: Must Have
  - Per-message tracking via BSP webhook callbacks: `queued` → `sent` → `delivered` → `read` → `clicked`
  - Aggregate per campaign: delivery rate, read rate, click rate, verification response rate (for verification objectives)
  - Data feeds into Module 5 reporting

#### 4.1.4 AI Calling Activation — Real Estate & Education (Need Basis)

*Auto vertical is already live. AI Calling for Real Estate and Education is available as an **opt-in, need-basis** channel — not automatically enabled on every campaign.*

> **Need Basis Policy:** AI Calling is NOT automatically active on any Real Estate or Education campaign. Campaign managers must explicitly enable it per campaign. Campaigns without AI Calling enabled will not trigger any outbound calls.

- **FR4.1 — Vertical-Specific AI Calling Configuration**
  - Priority: Must Have
  - AI Calling config is per-vertical and per-campaign. Each config contains:
    - `vertical`: `real_estate` | `education`
    - `enabled`: boolean — must be explicitly set to `true` (default: `false`)
    - `script_template_id`: ID of the AI calling script for that vertical/category
    - `call_trigger_delay_minutes`: time from lead receipt to first call attempt (default: 5 minutes)
    - `max_attempts`: max call attempts per lead (default: 2)
    - `retry_after_minutes`: wait time before second attempt (default: 30 minutes)
    - `call_window_start` / `call_window_end`: IST time range for calls (default: 09:00–21:00)
  - Acceptance Criteria:
    - Given a campaign manager creates an AI Calling config with `enabled = true` for a Real Estate campaign, then all fields are validated before the campaign goes live
    - Given `enabled = false` (default), then no AI calls are placed even when new leads arrive

- **FR4.2 — AI Script Template Management (per Vertical)**
  - Priority: Must Have
  - Script templates maintained per vertical and sub-category (e.g., residential vs commercial property; engineering vs MBA programs)
  - Template library UI: list by vertical, preview script introduction and key questions
  - Acceptance Criteria:
    - Given a new script template is added for Real Estate, it is available immediately for RE campaigns

- **FR4.3 — AI Call Trigger**
  - Priority: Must Have
  - Trigger: new lead received for a campaign where `ai_calling.enabled = true` → AI call triggered after `call_trigger_delay_minutes` if within call window
  - If lead arrives outside call window → schedule call for start of next call window (not dropped)
  - DNC check before calling: phone must NOT be on DNC list from any vertical (cross-vertical DNC enforcement)
  - Acceptance Criteria:
    - Given a Real Estate lead arrives at 14:30 IST for an AI-Calling-enabled campaign, then the AI call is triggered at approximately 14:35 IST
    - Given a lead arrives at 22:00 IST (outside call window), then the call is scheduled for 09:00 IST next day
    - Given the phone is on the DNC list from any vertical, then no AI call is placed and the block is logged
    - Given AI Calling is not enabled on the campaign, then no call is placed regardless of lead source

- **FR4.4 — Call Disposition Tracking**
  - Priority: Must Have
  - Dispositions: `connected_interested`, `connected_not_interested`, `voicemail`, `busy`, `no_answer`, `dnc_requested`
  - Disposition stored against the lead record and visible in lead detail view
  - `dnc_requested` during a call: phone added to cross-vertical DNC immediately; no further calls from any campaign
  - Retry: `busy` or `no_answer` → retry once after `retry_after_minutes`; max `max_attempts` total; after exhausting attempts, status = `no_contact`
  - Acceptance Criteria:
    - Given a lead says "don't call me" during the AI call, then the phone is added to the DNC list within 5 minutes and no further calls are placed across all verticals
    - Given a lead is busy on the first attempt, then exactly one retry is made after 30 minutes (with default config)

#### 4.1.5 DSP Activation *(Programmatic Buying via External DSPs)*

DSP activation enables campaign managers to push a CMP campaign to one or more external Demand-Side Platforms (DV360, The Trade Desk, Xandr, or others) and receive delivery metrics back — all from within CMP.

- **FR5.1 — DSP Vendor Registry**
  - Priority: Must Have
  - CMP maintains a registry of supported DSP vendors with their integration type:
    - `api_managed`: CMP calls DSP API directly to create/update/pause campaigns (e.g. DV360 API, TTD API)
    - `ops_managed`: Campaign is set up manually in the DSP UI by ops; CMP logs it as an activation record for tracking/reporting purposes
  - Fields per DSP entry: `dsp_name`, `dsp_code` (e.g. `dv360`, `ttd`, `xandr`), `integration_type`, `api_credentials_ref` (pointer to secrets manager), `is_active`
  - Acceptance Criteria:
    - Given ops selects a DSP for a campaign, only DSP vendors in the registry with `is_active = true` are shown
    - Given a DSP's API credentials expire, the system flags all active DSP activations for that vendor with a `credentials_expired` warning

- **FR5.2 — DSP Campaign Configuration**
  - Priority: Must Have
  - DSP activation config per campaign contains:
    - `dsp_code`: which DSP this activation targets
    - `line_item_type`: `display` | `video` | `native` | `ctv`
    - `budget`: `{ daily_budget_inr, total_budget_inr, pacing: even | front_loaded }`
    - `bid_strategy`: `cpm` | `cpc` | `cpa` (with target value)
    - `targeting`: `{ geos: [], device_types: [], audience_segments: [], brand_safety_level: standard | strict }`
    - `creatives`: array of CMP creative IDs to traffic to DSP (with size/format per line item type)
    - `frequency_cap`: `{ impressions, per: hour | day | week }`
    - `viewability_target`: minimum viewability % (e.g. 60%)
    - `flight_dates`: `{ start_at, end_at }` — pre-filled from campaign dates
    - `dsp_internal_id`: set by DSP on campaign creation; used for all subsequent API calls
  - Acceptance Criteria:
    - Given a campaign manager fills out DSP config and clicks "Submit to DSP" (API-managed), then CMP calls the DSP API within 60 seconds and stores the `dsp_internal_id` returned
    - Given a campaign is ops-managed, then the campaign manager enters the DSP's internal reference ID manually; the record is created with status `ops_managed_active`
    - Given a required creative format is missing for the selected `line_item_type`, then the form blocks submission and shows which formats are required

- **FR5.3 — DSP Campaign Push (API-Managed)**
  - Priority: Must Have
  - For `api_managed` DSPs, CMP calls the DSP API to create the line item:
    - **DV360:** Google Display & Video 360 API — create insertion order + line item + creative assignments
    - **The Trade Desk:** TTD API — create ad group + creative assignments + audience targeting
    - **Xandr (AppNexus):** Xandr API — create line item + creative trafficking
  - On success: DSP returns its internal campaign/line item ID → stored on activation record as `dsp_internal_id`; activation status moves to `active`
  - On failure: activation status moves to `failed`; error details logged; ops alerted
  - **Pause/Resume:** when campaign is paused in CMP, a pause signal is sent to DSP API; on resume, a resume signal is sent
  - **Budget update:** if campaign budget is modified in CMP, the updated budget is pushed to DSP API automatically
  - Acceptance Criteria:
    - Given CMP calls the DV360 API to create a line item and receives a 200 response with a line item ID, then the activation record status moves to `active` and the `dsp_internal_id` is stored
    - Given the DSP API returns an error (4xx/5xx), then the activation moves to `failed`, an alert is raised, and the raw error is logged for debugging
    - Given a campaign is paused in CMP, then the DSP line item is paused within 5 minutes via the DSP API

- **FR5.4 — DSP Delivery Metrics Ingestion**
  - Priority: Must Have
  - CMP pulls delivery metrics from DSP at a scheduled interval (every 1 hour for active campaigns, every 6 hours for completed):
    - **DV360:** DV360 Reporting API or Data Transfer (BigQuery export)
    - **The Trade Desk:** TTD Reporting API
    - **Xandr:** Xandr Reporting API
  - Metrics to ingest: `impressions`, `clicks`, `ctr`, `spend_inr`, `viewability_rate`, `reach`, `frequency`, `conversions` (if conversion tracking configured)
  - Metrics stored on the DSP activation record's `deliveryMetrics` field and available to Module 5 reporting
  - Acceptance Criteria:
    - Given an active DV360 campaign, then CMP pulls and stores updated delivery metrics at least every 1 hour
    - Given a campaign manager opens a DSP activation record, then they see impressions, clicks, spend, and viewability updated as of the last pull timestamp
    - Given two DSP activations exist for the same campaign (e.g., DV360 + TTD), then metrics from each are stored separately and aggregated for campaign-level reporting

- **FR5.5 — DSP Activation Status Dashboard**
  - Priority: Must Have
  - DSP activations shown in the campaign's activation channel list alongside Meta, WhatsApp, AI Calling
  - Status per DSP activation: `active` | `paused` | `completed` | `failed` | `ops_managed_active` | `credentials_expired`
  - Last metrics pull timestamp shown so ops know data freshness
  - Acceptance Criteria:
    - Given a campaign has DSP activations on DV360 and TTD, then both appear as separate rows with their individual status and latest metrics

- **FR5.6 — Creative Trafficking to DSP**
  - Priority: Must Have
  - Creatives approved in Module 1 are uploaded to DSP's creative library via the DSP API before the campaign goes live
  - Creative format validation: CMP checks that uploaded creative dimensions match the line item type's requirements (e.g., 300×250 for Display, 1920×1080 for CTV)
  - Creative status tracked: `pending_upload` → `uploaded` → `under_review_by_dsp` → `approved` → `rejected`
  - If DSP rejects a creative: ops alerted with rejection reason; campaign delivery continues with remaining approved creatives; ops must re-upload a corrected version
  - Acceptance Criteria:
    - Given a creative is approved in CMP for a DSP campaign, then CMP uploads it to the DSP's creative library and updates the creative status to `pending_dsp_review`
    - Given the DSP rejects a creative, then ops receive an alert with the rejection reason within 30 minutes of the DSP's decision

#### 4.1.6 RCS / SMS / WhatsApp Messaging — Two Platform-Controlled Objectives (Non-Auto Categories)

> **Need Basis Policy:** This channel is NOT automatically enabled on every campaign. It is activated explicitly per campaign. Two objectives are supported \u2014 campaign managers choose one per activation.

> **Channel Waterfall:** The platform always attempts delivery in this order: WhatsApp first (highest engagement) \u2192 RCS if WhatsApp undeliverable or user not on WhatsApp \u2192 SMS as final fallback (universal reach). The user receives the message via exactly one channel.

**Applicable verticals:** Education, Real Estate, Electronics, Lifestyle, Ecommerce. Not applicable to Auto (handled separately).

- **FR6.1 — Messaging Objective Selection**
  - Priority: Must Have
  - When enabling this channel on a campaign, the campaign manager selects exactly one objective:
    - **Objective A: Lead Intent Verification** — confirms a lead genuinely intended to submit an enquiry
    - **Objective B: Purchase Verification** — confirms a transaction or booking was completed
  - The objective determines the message template, trigger event, and expected user response
  - Acceptance Criteria:
    - Given a campaign manager enables messaging on an Education campaign, then they must select exactly one of the two objectives before the config is saved
    - Given Objective A is selected for an Ecommerce campaign, a system warning is shown: "Intent Verification is typically used for lead campaigns. Purchase Verification may be more appropriate" — warning is non-blocking

- **FR6.2 — Objective A: Lead Intent Verification**
  - Priority: Must Have
  - **Trigger:** New lead received for a campaign with intent verification enabled
  - **Message sent within 10 minutes of lead receipt:**
    > *"Hi [First Name], we received an enquiry from you about [Campaign Subject / Product / Course Name]. Was this you? Reply YES to confirm your interest, or NO if this was a mistake."*
  - **User response handling:**
    - `YES` reply → lead status updated to `intent_verified`; lead is marked high-priority for follow-up; if AI Calling is enabled, call can be triggered (if also enabled)
    - `NO` reply → lead status updated to `intent_rejected`; lead is NOT delivered to client; NOT counted toward campaign target; logged for quality tracking
    - No reply within 24 hours → lead status updated to `intent_unverified`; treated as a regular unverified lead (ops decision on whether to deliver)
  - `intent_rejected` leads are removed from the campaign's delivered lead count retroactively if already delivered
  - Acceptance Criteria:
    - Given a new Real Estate lead is received and intent verification is enabled, then a verification message is sent within 10 minutes via the channel waterfall
    - Given the user replies NO, then the lead is marked `intent_rejected` and is NOT counted toward the campaign's lead target
    - Given the user replies YES, then the lead is marked `intent_verified` and delivered to the client with the `verified` flag set

- **FR6.3 — Objective B: Purchase Verification**
  - Priority: Must Have
  - **Trigger:** A purchase or booking event is received for a campaign with purchase verification enabled (event from client's postback or conversion tracking)
  - **Message sent within 10 minutes of purchase event:**
    > *"Hi [First Name], we noticed a [Product / Course / Booking] was recently completed using your contact details. Did you make this purchase? Reply YES to confirm, or NO if this is incorrect."*
  - **User response handling:**
    - `YES` reply → purchase marked `purchase_confirmed`; downstream fulfillment or reporting event triggered
    - `NO` reply → purchase marked `purchase_disputed`; ops alerted; possible fraud/error flag raised for manual review
    - No reply within 24 hours → purchase marked `purchase_unverified`; ops decide whether to fulfil
  - Acceptance Criteria:
    - Given a purchase event arrives for an Ecommerce campaign with purchase verification enabled, then the verification message is sent within 10 minutes
    - Given the user replies NO, then the purchase is flagged as `purchase_disputed` and an ops alert is raised

- **FR6.4 — Channel Waterfall Execution**
  - Priority: Must Have
  - For each message to send, CMP executes in order:
    1. **WhatsApp:** Check if phone has WhatsApp (via BSP phone check API). If yes, send via WhatsApp BSP. If delivered → stop. If undeliverable → proceed to step 2.
    2. **RCS:** Check if device supports RCS (via RCS business messaging API or carrier lookup). If yes, send via RCS provider. If delivered → stop. If unsupported/undeliverable → proceed to step 3.
    3. **SMS:** Send via SMS gateway (Twilio / vendor). SMS has universal delivery; this is the final fallback.
  - Each attempt is logged: channel tried, outcome, timestamp
  - If all three channels fail → message status = `all_channels_failed`; ops alerted
  - Acceptance Criteria:
    - Given a user has WhatsApp, then the message is delivered via WhatsApp and no RCS/SMS is sent
    - Given a user doesn't have WhatsApp but supports RCS, then the message is delivered via RCS and no SMS is sent
    - Given neither WhatsApp nor RCS is available, then SMS is sent as the final fallback
    - Given all three channels fail, then the message status is `all_channels_failed` and an ops alert is raised

- **FR6.5 — Response Capture & Routing**
  - Priority: Must Have
  - Inbound replies (WhatsApp, RCS, SMS) are received at a dedicated webhook endpoint: `POST /api/v1/webhooks/messaging/inbound`
  - Reply is matched to the originating message by phone number + campaign context
  - Text normalization: `"yes"`, `"y"`, `"YES"`, `"haan"`, `"ha"` → parsed as affirmative; `"no"`, `"n"`, `"NO"`, `"nahi"`, `"nope"` → parsed as negative; anything else → `ambiguous_reply` (ops review queue)
  - Acceptance Criteria:
    - Given a user replies "ha" to a WhatsApp intent verification message, then the lead is marked `intent_verified`
    - Given a user replies "not me" to a purchase verification, the reply is captured as `ambiguous_reply` and placed in the ops review queue

- **FR6.6 — Messaging Activation Config**
  - Priority: Must Have
  - Messaging config per campaign:
    - `enabled`: boolean (default `false`)
    - `objective`: `lead_intent_verification` | `purchase_verification`
    - `channels_enabled`: list from `[whatsapp, rcs, sms]` — default all three enabled (waterfall)
    - `response_window_hours`: time to wait for user reply before marking as unverified (default: 24)
    - `send_window_start` / `send_window_end`: IST window (default: 09:00–21:00; messages queued outside window)
  - Acceptance Criteria:
    - Given messaging is not enabled (`enabled = false`), then no messages are sent even on lead/purchase events
    - Given `channels_enabled = [whatsapp, sms]` (RCS excluded), then only WhatsApp and SMS are tried in that order

#### 4.1.7 ECHO On-Site Activation *(Deferred — Phase 2)*

Manual ECHO activation via the ECHO admin interface continues for now. No API integration between CMP and ECHO will be built in this phase.

**When to revisit:** ECHO API integration moves to Phase 2 when the ECHO team is ready to expose a campaign management API. At that point, §4.1.2 from v1.0 of this PRD provides the full specification.

#### 4.1.8 Vendor Activation *(Deferred — Phase 2)*

Automated email briefings to vendors continue to work as is. No structured vendor activation workflow in CMP will be built in this phase.

**When to revisit:** If vendor campaign volume grows and email briefing becomes a bottleneck, a structured VAR workflow can be added. Full specification is in §4.1.4 of v1.0 of this PRD.

### 4.2 Non-Functional Requirements

#### 4.2.1 Performance
- **NFR1** — Meta webhook receiver must respond with `200` within 10 seconds (Meta enforced timeout)
- **NFR2** — Lead ingestion and attribution pipeline: end-to-end processing in < 60 seconds from receipt
- **NFR3** — WhatsApp message queuing: call queued within 30 seconds of lead receipt
- **NFR4** — AI call trigger: call initiated within `call_trigger_delay_minutes` ± 30 seconds of lead receipt

#### 4.2.2 Reliability
- **NFR5** — Meta leads are never lost: raw payloads written to `raw_meta_events` collection before processing (write-ahead log)
- **NFR6** — Meta webhook delivery failures: 3 retries with exponential backoff (5s, 15s, 60s), then quarantine
- **NFR7** — WhatsApp BSP and AI Calling provider failures: retry once after 30 minutes; alert ops if second attempt fails
- **NFR8** — DNC checks must be synchronous and must complete before any call is placed — no async race condition

#### 4.2.3 Security
- **NFR9** — Meta webhook: validate `X-Hub-Signature-256` HMAC on every request; reject unsigned payloads with 403
- **NFR10** — WhatsApp BSP API key and AI Calling provider credentials stored in secrets manager (not hardcoded)
- **NFR11** — All lead data (phone, email, name) encrypted at rest; access to decrypted data logged

#### 4.2.4 Analytics
- **NFR12** — Every activation event logged with timestamp: created, triggered, delivered, failed, retried
- **NFR13** — Meta lead pipeline tracks: `received_at`, `validated_at`, `attributed_at`, `delivered_at` — latency queryable for SLA monitoring
- **NFR14** — DNC events logged: who was added, when, from which vertical, by which trigger (call, manual, import)

---

## 5. User Experience

### 5.1 User Flows

**Flow 1 — Map Meta Form ID to Campaign**
```
1. [Settings → Integrations → Meta Lead Ads]
2. [Mapping Table] shows existing mappings: form_id | campaign | vertical | status | leads_received
3. Click "Add Mapping"
4. Enter Meta Form ID (copied from Meta Business Manager)
5. Select campaign from dropdown (active CPL/CPQL campaigns only)
6. Save → system validates no other active campaign uses the same Form ID
7. Mapping activated → Meta leads for this form will now be attributed to this campaign
8. Leads arriving from Meta are shown in Campaign Detail → Leads tab, source: "Meta Lead Ads"
```

**Flow 2 — Configure WhatsApp Activation for an Education/Real Estate Campaign**
```
1. [Campaign Detail] — Campaign status is Active + CPL type
2. Click "Add Activation Channel" → Select "WhatsApp"
3. [WhatsApp Config Panel]:
   → Vertical: auto-detected from campaign (Education / Real Estate)
   → Select HSM Template: dropdown filtered to approved templates for this vertical
   → Preview template text
   → Opt-in audience segment: select from CDP segments
   → Daily message cap per user: [default: 1, max: 3]
   → Send window: [09:00–21:00 IST, editable]
4. Click "Save & Activate"
5. Activation record created (status: active)
6. Campaign detail shows "WhatsApp: ✅ Active"
7. Messages begin triggering on each new lead received where phone is in opt-in segment
```

**Flow 3 — Configure AI Calling for a Real Estate/Education Campaign**
```
1. [Campaign Detail] → Click "Add Activation Channel" → Select "AI Calling"
2. [AI Calling Config Panel]:
   → Vertical: auto-detected from campaign (Real Estate / Education)
   → Script template: dropdown filtered to approved scripts for this vertical
   → Preview script introduction text
   → Call trigger delay: [default: 5 minutes, configurable]
   → Call window: [09:00–21:00 IST, editable]
   → Max attempts: [default: 2]
   → Retry after: [default: 30 minutes]
3. Click "Save & Activate"
4. Activation record created (status: active)
5. Campaign detail shows "AI Calling: ✅ Active"
6. AI calls triggered on every new lead within the call window after the trigger delay
```

**Flow 4 — Ops Activation Status Dashboard**
```
1. [Activation Dashboard] — shows all active campaigns
2. Each row: Campaign Name | Vertical | Meta Status | WhatsApp Status | AI Calling Status | ECHO (manual)
3. Any channel in "Failed" state shows a red badge with "Action Required"
4. Click a campaign row → Campaign Detail with per-channel breakdown and lead counts
```

### 5.2 Wireframes / Mockups
`[TBD — Awaiting Design]`  
Key screens:
- Campaign detail page — "Activation Channels" section showing per-channel status + lead counts
- Meta Form ID → Campaign mapping table (with add/edit/deactivate actions)
- WhatsApp activation config panel (template picker with preview)
- AI Calling activation config panel (script picker with preview)
- Activation status dashboard (all active campaigns × all channels)
- Lead detail view (source attribution, WhatsApp delivery status, AI call disposition)

### 5.3 Design Requirements
- Each activation channel shown as a status badge on the campaign list view: Meta: ✅, WhatsApp: ✅, AI Calling: ⏳, ECHO: (manual)
- Failed states must be visually prominent — red badge with "Action Required" and error summary
- Lead source must be clearly labelled on every lead record: `meta_lead_ads` | `on_site` | `direct`

---

## 6. Data Model

### 6.1 Activation Record Schema (MongoDB)
```json
{
  "_id": "ObjectId",
  "campaignId": "string (ref to campaigns collection)",
  "tenantId": "string",
  "clientId": "string",
  "channel": "enum: echo_onsite | meta_leads_inbound | vendor_manual | whatsapp | ai_calling",
  "status": "enum: draft | submitted | active | paused | completed | failed",
  "channelConfig": {
    "echo": {
      "echoInternalId": "string (returned by ECHO on creation)",
      "placementType": "enum: in_article_banner | sponsored_slot | btf_product_block | native_cta",
      "creativeIds": ["array of CMP creativeId references"],
      "dailyImpressionCap": "integer"
    },
    "meta": {
      "metaFormId": "string",
      "metaPageId": "string",
      "metaAdAccountId": "string"
    },
    "vendor": {
      "vendorId": "string",
      "vendorName": "string",
      "contactEmail": "string",
      "briefSentAt": "ISODate",
      "acknowledgedAt": "ISODate | null",
      "externalReferenceId": "string | null"
    }
  },
  "deliveryMetrics": {
    "impressions": "integer",
    "clicks": "integer",
    "leadsDelivered": "integer",
    "spendToDate": "number"
  },
  "events": [
    {
      "event": "string (e.g., activation_pushed, paused, delivery_callback)",
      "timestamp": "ISODate",
      "actorUserId": "string | system",
      "payload": "object (event-specific details)",
      "error": "string | null"
    }
  ],
  "createdBy": "string (userId)",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

### 6.2 Inbound Lead Schema (MongoDB)
```json
{
  "_id": "ObjectId",
  "source": "enum: meta_lead_ads | onsite_form | whatsapp | ai_calling | vendor",
  "rawPayload": "object (full raw webhook/API payload — preserved for debugging)",
  "campaignId": "string | null (null = unattributed / quarantine)",
  "clientId": "string | null",
  "tenantId": "string | null",
  "leadgenId": "string (Meta leadgen_id or internal form submission ID — dedupe key)",
  "normalizedPhone": "string (E.164 format — dedupe + routing key)",
  "normalizedEmail": "string (lowercase trimmed)",
  "formData": "object (user-submitted fields — name, phone, email, custom fields)",
  "status": "enum: received | processing | attributed | delivered | failed | quarantined | duplicate",
  "dedupeStatus": "enum: unique | duplicate_by_leadgen_id | duplicate_by_phone",
  "deliveryStatus": {
    "postbackUrl": "string",
    "attempts": "integer",
    "lastAttemptAt": "ISODate | null",
    "lastResponseCode": "integer | null",
    "deliveredAt": "ISODate | null"
  },
  "receivedAt": "ISODate",
  "processedAt": "ISODate | null",
  "attributedAt": "ISODate | null",
  "deliveredAt": "ISODate | null"
}
```

### 6.3 Meta Form Mapping Schema (MongoDB)
```json
{
  "_id": "ObjectId",
  "metaFormId": "string (unique)",
  "campaignId": "string",
  "vertical": "string",
  "status": "enum: active | deactivated",
  "leadsReceived": "integer",
  "createdBy": "string",
  "createdAt": "ISODate",
  "deactivatedAt": "ISODate | null"
}
```

### 6.4 DNC Registry Schema (MongoDB)
```json
{
  "_id": "ObjectId",
  "normalizedPhone": "string (E.164, indexed unique)",
  "addedFromVertical": "string",
  "addedBy": "enum: ai_call_request | manual_import | user_opt_out | ops_team",
  "addedAt": "ISODate",
  "notes": "string | null"
}
```

### 6.5 Messaging Verification Event Schema (MongoDB)
```json
{
  "_id": "ObjectId",
  "leadId": "string (ref to inbound lead)",
  "campaignId": "string",
  "objective": "enum: lead_intent_verification | purchase_verification",
  "channelAttempts": [
    {
      "channel": "enum: whatsapp | rcs | sms",
      "attemptedAt": "ISODate",
      "outcome": "enum: delivered | failed | unsupported"
    }
  ],
  "finalChannel": "enum: whatsapp | rcs | sms | all_channels_failed",
  "sentAt": "ISODate",
  "userReply": "string | null",
  "parsedReply": "enum: affirmative | negative | ambiguous | no_reply",
  "outcome": "enum: intent_verified | intent_rejected | intent_unverified | purchase_confirmed | purchase_disputed | purchase_unverified",
  "outcomeSetAt": "ISODate",
  "responseWindowExpiredAt": "ISODate"
}
```

### 6.6 DSP Vendor Registry Schema (MongoDB)
```json
{
  "_id": "ObjectId",
  "dspName": "string",
  "dspCode": "string (e.g. dv360, ttd, xandr)",
  "integrationType": "enum: api_managed | ops_managed",
  "apiCredentialsRef": "string (pointer to secrets manager key)",
  "reportingApiConfig": {
    "endpoint": "string",
    "pullIntervalMinutes": "integer (default: 60)",
    "authType": "enum: oauth2 | api_key | service_account"
  },
  "isActive": "boolean",
  "supportedLineItemTypes": ["display", "video", "native", "ctv"],
  "createdAt": "ISODate"
}
```

---

## 7. API Reference

### 7.1 Activation Management APIs
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/campaigns/:id/activations` | JWT | Create activation record for a channel |
| GET | `/api/v1/campaigns/:id/activations` | JWT | List all activation records for a campaign |
| GET | `/api/v1/activations/:activationId` | JWT | Get activation record detail |
| PUT | `/api/v1/activations/:activationId` | JWT | Update activation config |
| POST | `/api/v1/activations/:activationId/pause` | JWT | Pause a channel activation |
| POST | `/api/v1/activations/:activationId/resume` | JWT | Resume a paused activation |

### 7.2 Meta Webhook APIs
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/webhooks/meta/leads` | HMAC challenge | Meta webhook verification handshake (one-time setup) |
| POST | `/api/v1/webhooks/meta/leads` | HMAC-SHA256 | Receive inbound lead from Meta Lead Ads |

### 7.3 Meta Form Mapping APIs
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/integrations/meta/mappings` | JWT | List all Meta Form → Campaign mappings |
| POST | `/api/v1/integrations/meta/mappings` | JWT | Create a new mapping |
| PUT | `/api/v1/integrations/meta/mappings/:id` | JWT | Update a mapping |
| DELETE | `/api/v1/integrations/meta/mappings/:id` | JWT | Deactivate a mapping |

### 7.4 WhatsApp & AI Calling Config APIs
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/templates/whatsapp?vertical=education` | JWT | List approved WhatsApp templates for a vertical |
| GET | `/api/v1/templates/ai-calling?vertical=real_estate` | JWT | List approved calling scripts for a vertical |

### 7.5 DNC APIs
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/dnc/check?phone=+91XXXXXXXX` | Internal | Check if a phone is on DNC (returns boolean) |
| POST | `/api/v1/dnc` | Internal/JWT | Add phone to DNC registry |

### 7.6 DSP Activation APIs
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/dsps` | JWT | List DSP vendors in registry |
| POST | `/api/v1/campaigns/:id/activations/dsp` | JWT | Create DSP activation config + push to DSP |
| GET | `/api/v1/activations/:id/dsp/metrics` | JWT | Get latest DSP delivery metrics |
| POST | `/api/v1/activations/:id/dsp/sync-metrics` | JWT | Force pull latest metrics from DSP API |
| POST | `/api/v1/activations/:id/dsp/pause` | JWT | Pause DSP campaign via DSP API |
| POST | `/api/v1/activations/:id/dsp/resume` | JWT | Resume DSP campaign via DSP API |

### 7.7 Messaging (RCS/SMS/WhatsApp Verification) APIs
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/campaigns/:id/activations/messaging` | JWT | Enable messaging objective on a campaign |
| GET | `/api/v1/webhooks/messaging/inbound` | Provider HMAC | Inbound reply webhook (WhatsApp / RCS / SMS) |
| POST | `/api/v1/webhooks/messaging/inbound` | Provider HMAC | Receive inbound user reply |
| GET | `/api/v1/campaigns/:id/messaging/outcomes` | JWT | Get intent/purchase verification outcomes for campaign |

---

## 8. Edge Cases

| Edge Case | Handling |
|---|---|
| Meta sends the same `leadgen_id` twice (retry after timeout) | Idempotent: second receipt returns 200, no new lead created, no duplicate alert |
| Lead arrives from Meta but `form_id` has no active campaign mapping | Stored in quarantine; ops dashboard alerts with count of unmapped leads |
| Lead arrives for a valid mapping but campaign is paused | Stored in quarantine; included in ops alert |
| Lead phone number is on DNC list (any vertical) | Lead attributed and delivered to client; AI call blocked; DNC block logged |
| AI calling not enabled on campaign (`enabled = false`) | No call placed regardless of lead; no error raised |
| AI call attempted outside call window | Call scheduled for start of next call window; not dropped |
| AI caller receives DNC request during live call | Phone added to DNC within 5 min; all future calls across all verticals blocked |
| WhatsApp not enabled on campaign (`enabled = false`) | No WhatsApp message sent; no error raised |
| WhatsApp message sent to phone not in opt-in segment | Message not sent; skip logged; no BSP cost incurred |
| WhatsApp BSP returns "template not approved" for a vertical | Activation moves to `failed`; ops alerted to get template approved before re-activating |
| Messaging objective: user replies ambiguously (e.g. "call me") | Reply captured as `ambiguous_reply`; placed in ops review queue; no automatic pass/fail |
| Messaging: WhatsApp fails, RCS unsupported, SMS fails | All-channels-failed status set; ops alerted; message not delivered |
| Purchase verification: user replies NO | Purchase flagged as `purchase_disputed`; ops alerted; NOT automatically reversed |
| Intent verification: user replies NO after lead was already delivered to client | Lead marked `intent_rejected` retroactively; lead count decremented; client notified via standard lead delta reporting |
| DSP API push fails (API down, credentials expired) | 3 retries with backoff; if all fail: activation moves to `failed`, ops alert raised with error details |
| DSP creative rejected by DSP after trafficking | Ops alerted with rejection reason; delivery continues with remaining approved creatives; ops must re-upload |
| DSP campaign paused in CMP but DSP doesn't confirm | After 10 min: activation flagged as `pause_unconfirmed`; ops notified to verify in DSP UI |
| DSP metrics pull fails (DSP reporting API down) | Last successful pull data retained; pull retried on next schedule; ops alerted if gap > 3 hours |
| Same phone submits via Meta and on-site within 24 hours (same campaign) | Cross-channel dedup: second lead marked as duplicate; only one delivered to client |
| Meta form mapping deactivated while campaign is still live | New leads for that form_id go to quarantine; existing attributed leads unaffected |

---

## 9. Scalability Considerations

- **Meta webhook throughput:** At 10K leads/day, ~0.12 req/sec average. Write-ahead to `raw_meta_events` before processing — no lead lost during spikes.
- **WhatsApp/RCS/SMS — all verticals:** Expect ~5K–50K per blast. CMP batches the audience list and hands off to providers; each provider handles queueing and rate limits (WhatsApp BSP: ~1K/min; RCS: carrier-dependent; SMS: unlimited via Twilio).
- **Messaging verification inbound replies:** Low volume (< 5K/day). Webhook handler is stateless; reply matched by phone + campaign context via indexed lookup.
- **AI Calling (need-basis):** ~500–2,000 calls/day for RE + Education combined. Calling provider handles concurrency; CMP only schedules triggers.
- **DSP metrics pulls:** 1 pull/hour per active DSP activation. At 100 active DSP campaigns × 3 DSPs = 300 pull jobs/hour. These are background jobs; no user-facing latency impact. Use a job queue (e.g., Bull) to manage concurrency.
- **DNC Registry:** Grows over time but remains small. Index on `normalizedPhone` (unique); lookup is O(1). Shared cross-vertical; single collection.

---

## 10. Go-to-Market Strategy

### 10.1 Sprint Plan (Revised)

| Sprint | Deliverables |
|---|---|
| **Sprint 1** | Meta webhook receiver + write-ahead storage + HMAC verification + form_id mapping UI |
| **Sprint 2** | Lead attribution pipeline + deduplication + client delivery routing + quarantine dashboard |
| **Sprint 3** | DSP vendor registry + DV360 API-managed activation + creative trafficking + ops-managed DSP record |
| **Sprint 4** | DSP delivery metrics pull (DV360 + TTD) + DSP activation status dashboard + pause/resume via API |
| **Sprint 5** | WhatsApp activation for Education + Real Estate (need basis; general engagement + intent verification) |
| **Sprint 6** | RCS/SMS channel waterfall + inbound reply capture + intent/purchase verification outcomes |
| **Sprint 7** | WhatsApp + RCS/SMS for Electronics, Lifestyle, Ecommerce (need basis; purchase verification) |
| **Sprint 8** | AI Calling for Real Estate + Education (need basis; need-basis flag, DNC, dispositions) |
| **Sprint 9** | End-to-end testing + per-channel activation status dashboard + TTD/Xandr DSP onboarding |
| **Phase 2** | ECHO API integration; vendor activation workflow; Xandr API-managed; AI Calling for Ecom/Lifestyle/Electronics |

---

## 11. Constraints and Dependencies

### 11.1 Constraints
- WhatsApp activation requires BSP-approved HSM templates **before** any messages go live. Template approval: 2–4 weeks per template per vertical. Initiate immediately for Education, Real Estate, Electronics, Lifestyle, Ecommerce in parallel with development.
- RCS activation requires a registered RCS Business Messaging sender ID with carriers. Lead time: 3–6 weeks. Must be initiated in parallel.
- AI Calling expansion to new verticals may require legal documentation per vertical (TRAI DNC compliance). Confirm with legal before committing timelines.
- DSP API-managed integration (DV360, TTD) requires API credentials and approved DSP partnerships. DV360 requires a Google Marketing Platform partnership. Must be confirmed and contracted before Sprint 3.
- Meta webhook URL must be registered in Meta Business Manager after endpoint deployment (manual step — include in launch checklist).

### 11.2 Dependencies
- Module 1 (Campaign Configuration) must be complete — campaigns must have a vertical, category, and approved creatives before DSP or messaging activation config is possible
- Module 5 (Reporting) reads per-channel delivery metrics (Meta, DSP, WhatsApp, AI Calling, messaging outcomes) written by this module
- WhatsApp BSP vendor must be selected and contracted before Sprint 5; BSP API credentials required
- RCS provider must be selected and sender IDs registered before Sprint 6
- DSP partnerships (DV360, TTD) must be active and API credentials available before Sprint 3
- AI Calling provider must have vertical-specific script templates configured before Sprint 8

### 11.3 Assumptions
- Auto vertical's WhatsApp and AI Calling infrastructure is already in place — Education, Real Estate, and other verticals reuse the same BSP and calling provider integrations via vertical-config expansion
- DSP campaigns are predominantly managed-service (ops sets up creatives and targeting); full self-serve DSP is not a requirement in this phase
- DNC registry from Auto vertical is shared cross-vertically — a single DNC list covers all verticals in the same system
- RCS penetration is significant enough to justify the waterfall (Android user base in India); iOS users will fall through to SMS which is always available
- Meta Lead Ads webhook continues to use Meta's standard HMAC-SHA256 verification scheme
- Purchase verification is only relevant for Ecommerce and Lifestyle at MVP; other verticals use intent verification

---

## 12. Approvals
| Role | Name | Signature | Date |
|---|---|---|---|
| Product Manager | [ACTION REQUIRED] | | |
| Engineering Lead | [ACTION REQUIRED] | | |
| Business / Revenue Lead | [ACTION REQUIRED] | | |

---

## Appendix A — Phase 2 Features
- ECHO on-site activation API integration (manual activation continues until then)
- Structured vendor activation workflow in CMP (automated emails continue until then)
- Activation scheduling (auto start/stop) — scoping required before re-adding to roadmap
- AI Calling for Electronics, Lifestyle, and Ecommerce verticals (need-basis)
- Xandr API-managed DSP integration (ops-managed available in Phase 1)
- Outbound audience push to Meta Custom Audiences (from CDP segment)
- Self-serve DSP campaign creation for advertisers

## Appendix B — AI Generation Metadata
| | |
|---|---|
| AI Generated | 80% |
| Human Edited | 20% |
| Generated By | GitHub Copilot (product-manager agent) |
| Model | Claude Sonnet 4.6 |
| Attribution | Co-authored by Copilot AI Agent |
